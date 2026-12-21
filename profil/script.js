document.addEventListener('DOMContentLoaded', function () {
    const toastEl = document.getElementById('liveToast');
    const toastBody = document.getElementById('toastMessage');
    const toast = new bootstrap.Toast(toastEl);

    // 1. Демонстрационная отправка контактной формы
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const name = document.getElementById('userName').value;
            toastBody.textContent = `Спасибо, ${name}! Ваше сообщение отправлено.`;
            toast.show();
            this.reset();
        });
    }

    // 2. Демонстрационное скачивание резюме
    const downloadResumeBtn = document.getElementById('downloadResumeBtn');
    if (downloadResumeBtn) {
        downloadResumeBtn.addEventListener('click', function () {
            toastBody.textContent = 'Файл резюме (Иван_Смирнов_CV.pdf) подготовлен к скачиванию.';
            toast.show();
        });
    }

    // 3. Передача данных в модальное окно проекта
    const projectModal = document.getElementById('projectModal');
    if (projectModal) {
        projectModal.addEventListener('show.bs.modal', function (event) {
            const button = event.relatedTarget;
            const title = button.getAttribute('data-title');
            const desc = button.getAttribute('data-desc');

            document.getElementById('projectModalTitle').textContent = title;
            document.getElementById('projectModalDesc').textContent = desc;
        });
    }
});
