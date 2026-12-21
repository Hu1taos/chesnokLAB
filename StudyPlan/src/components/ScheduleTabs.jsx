import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { now, shift, fmt, monthName, range } from "../dates";
export default function ScheduleTabs({ day, period, onChange }) {
  const [a, b] = range(day, period),
    step = (n) =>
      onChange(
        shift(day, period === "week" ? 7 * n : n, period === "month"),
        period,
      );
  return (
    <div className="tabs">
      <div>
        {["Сегодня", "Завтра", "Неделя", "Месяц"].map((l, i) => {
          const p = ["day", "day", "week", "month"][i],
            d = i < 2 ? shift(now(), i) : day;
          return (
            <button
              key={l}
              aria-pressed={p === period && day === d}
              onClick={() => onChange(d, p)}
            >
              {l}
            </button>
          );
        })}
      </div>
      <div className="picker">
        <button aria-label="Назад" onClick={() => step(-1)}>
          <ChevronLeft />
        </button>
        <label>
          <CalendarDays size={17} />
          {period === "month"
            ? monthName(day)
            : period === "week"
              ? fmt(a, { day: "numeric", month: "short" }) +
                " – " +
                fmt(b, { day: "numeric", month: "short" })
              : fmt(day)}
          <input
            type="date"
            aria-label="Выбрать дату"
            value={day}
            onChange={(e) => e.target.value && onChange(e.target.value, "day")}
          />
        </label>
        <button aria-label="Вперёд" onClick={() => step(1)}>
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}
