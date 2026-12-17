import cv2
import easyocr
import matplotlib.pyplot as plt
import numpy as np


def merge_boxes(boxes, dist_thresh=4):
    merged = True
    while merged:
        merged = False
        new_boxes = []
        used = [False] * len(boxes)

        for i in range(len(boxes)):
            if used[i]:
                continue
            x1, y1, w1, h1 = boxes[i]
            r1_x1, r1_y1, r1_x2, r1_y2 = x1, y1, x1 + w1, y1 + h1

            for j in range(i + 1, len(boxes)):
                if used[j]:
                    continue
                x2, y2, w2, h2 = boxes[j]
                r2_x1, r2_y1, r2_x2, r2_y2 = x2, y2, x2 + w2, y2 + h2

                if not (
                    r1_x2 + dist_thresh < r2_x1
                    or r2_x2 + dist_thresh < r1_x1
                    or r1_y2 + dist_thresh < r2_y1
                    or r2_y2 + dist_thresh < r1_y1
                ):
                    nx1 = min(r1_x1, r2_x1)
                    ny1 = min(r1_y1, r2_y1)
                    nx2 = max(r1_x2, r2_x2)
                    ny2 = max(r1_y2, r2_y2)
                    r1_x1, r1_y1, r1_x2, r1_y2 = nx1, ny1, nx2, ny2
                    used[j] = True
                    merged = True

            used[i] = True
            new_boxes.append((r1_x1, r1_y1, r1_x2 - r1_x1, r1_y2 - r1_y1))
        boxes = new_boxes
    return boxes


def estimate_skew_pca(boxes):
    if len(boxes) < 2:
        return 0.0
    centers = np.array(
        [[x + w / 2.0, y + h / 2.0] for (x, y, w, h) in boxes], dtype=np.float32
    )
    mean = np.mean(centers, axis=0)
    centered = centers - mean
    cov = np.cov(centered, rowvar=False)
    eigenvalues, eigenvectors = np.linalg.eigh(cov)
    principal_vec = eigenvectors[:, np.argmax(eigenvalues)]
    angle_rad = np.arctan2(principal_vec[1], principal_vec[0])
    angle_deg = np.degrees(angle_rad)
    if angle_deg > 45:
        angle_deg -= 90
    elif angle_deg < -45:
        angle_deg += 90
    return angle_deg


def process_image(image_path, dist_thresh=3):
    data = np.fromfile(image_path, dtype=np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if img is None:
        raise FileNotFoundError(
            f"Не удалось открыть картинку: {image_path}. Проверьте имя файла!"
        )

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (3, 3), 0)

    # Адаптивная бинаризация (подходит и для тёмного текста на светлом фоне, и наоборот)
    binary = cv2.adaptiveThreshold(
        blurred,
        255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY_INV,
        25,
        12,
    )

    # 1. Находим зоны с текстом через EasyOCR, чтобы отсечь рисунки и линии схемы
    print("Поиск текстовых областей и распознавание (EasyOCR)...")
    reader = easyocr.Reader(["ru", "en"], gpu=False)
    ocr_results = reader.readtext(img)

    text_mask = np.zeros_like(binary)
    print("\n=== РАСПОЗНАННЫЙ ТЕКСТ ===")
    if not ocr_results:
        print("Текст не найден.")
    else:
        for bbox, text, confidence in ocr_results:
            print(f"{text}  (уверенность: {confidence:.2f})")
            pts = np.array(bbox, dtype=np.int32)
            # Закрашиваем область строки текста на маске с небольшим отступом
            cv2.fillPoly(text_mask, [pts], 255)
    print("==========================\n")

    # Немного расширяем маску текста, чтобы края букв не обрезались
    kernel = np.ones((7, 7), np.uint8)
    text_mask = cv2.dilate(text_mask, kernel, iterations=1)

    # Оставляем на бинарном изображении ТОЛЬКО пиксели внутри текстовых зон
    text_only_binary = cv2.bitwise_and(binary, text_mask)

    # 2. Ищем контуры только среди символов текста
    contours, _ = cv2.findContours(
        text_only_binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
    )
    raw_boxes = []
    for cnt in contours:
        x, y, w, h = cv2.boundingRect(cnt)
        area = cv2.contourArea(cnt)
        if 8 < area < 5000 and 2 < w < 150 and 4 < h < 150:
            raw_boxes.append((x, y, w, h))

    # Объединяем части одного символа (отверстия, штрихи, точки)
    symbol_boxes = merge_boxes(raw_boxes, dist_thresh=dist_thresh)

    printed_group = []
    handwritten_group = []
    vis_img = img.copy()

    for x, y, w, h in symbol_boxes:
        roi = text_only_binary[y : y + h, x : x + w]
        sub_contours, _ = cv2.findContours(
            roi, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE
        )
        area = sum(cv2.contourArea(c) for c in sub_contours)
        perimeter = sum(cv2.arcLength(c, True) for c in sub_contours)

        if area == 0:
            continue

        aspect_ratio = w / float(h)
        extent = area / float(w * h)
        shifted_contours = [c + np.array([[[x, y]]]) for c in sub_contours]

        if 0.35 <= aspect_ratio <= 1.15 and extent > 0.25 and 14 <= h <= 60:
            printed_group.append(((x, y, w, h), area, perimeter))
            cv2.drawContours(vis_img, shifted_contours, -1, (0, 220, 0), 2)
        else:
            handwritten_group.append(((x, y, w, h), area, perimeter))
            cv2.drawContours(vis_img, shifted_contours, -1, (0, 0, 255), 2)

    skew_angle = estimate_skew_pca(symbol_boxes)
    print(
        f"Найдено символов текста: {len(symbol_boxes)} "
        f"(Печатные: {len(printed_group)}, Рукописные/формулы: {len(handwritten_group)})"
    )
    print(f"Угол наклона текста (PCA): {skew_angle:.2f}°")

    # 3. Вывод результатов на экран
    fig, axes = plt.subplots(2, 2, figsize=(14, 10))

    axes[0, 0].imshow(text_only_binary, cmap="gray")
    axes[0, 0].set_title("1. Бинарная маска только текста")
    axes[0, 0].axis("off")

    axes[0, 1].imshow(cv2.cvtColor(vis_img, cv2.COLOR_BGR2RGB))
    axes[0, 1].set_title(
        f"2. Контуры текста (Зелёный: печатные, Красный: рукописные)\nУгол наклона: {skew_angle:.2f}°"
    )
    axes[0, 1].axis("off")

    p_areas = [item[1] for item in printed_group]
    h_areas = [item[1] for item in handwritten_group]
    p_perims = [item[2] for item in printed_group]
    h_perims = [item[2] for item in handwritten_group]

    axes[1, 0].hist(
        p_areas, bins=15, alpha=0.6, color="green", label="Печатные"
    )
    axes[1, 0].hist(
        h_areas, bins=15, alpha=0.6, color="red", label="Рукописные/формулы"
    )
    axes[1, 0].set_title("3. Гистограмма площадей символов")
    axes[1, 0].set_xlabel("Площадь")
    axes[1, 0].set_ylabel("Количество")
    axes[1, 0].legend()

    axes[1, 1].scatter(
        p_areas, p_perims, color="green", alpha=0.7, label="Печатные"
    )
    axes[1, 1].scatter(
        h_areas, h_perims, color="red", alpha=0.7, label="Рукописные/формулы"
    )
    axes[1, 1].set_title("4. График разброса: Площадь vs Периметр")
    axes[1, 1].set_xlabel("Площадь")
    axes[1, 1].set_ylabel("Периметр")
    axes[1, 1].legend()

    plt.tight_layout()
    plt.show()


# ЗАПУСК:
process_image("Contours8.png", dist_thresh=3)
