import { useState, useEffect } from "react";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { shift, date, monthName, monday, fmt, now } from "../dates";
export default function Calendar({ day, items, onSelect }) {
  const [cursor, setCursor] = useState(day);
  useEffect(() => setCursor(day), [day]);
  const start = monday(cursor.slice(0, 7) + "-01");
  return (
    <section className="panel calendar">
      <h2>Календарь</h2>
      <div className="month">
        <button
          aria-label="Предыдущий месяц"
          onClick={() => setCursor(shift(cursor, -1, true))}
        >
          <ChevronLeft />
        </button>
        {monthName(cursor)}
        <button
          aria-label="Следующий месяц"
          onClick={() => setCursor(shift(cursor, 1, true))}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="grid">
        {"Пн Вт Ср Чт Пт Сб Вс".split(" ").map((w) => (
          <span key={w}>{w}</span>
        ))}
        {Array.from({ length: 42 }, (_, i) => {
          const d = shift(start, i),
            dots = [
              ...new Set(items.filter((x) => x.day === d).map((x) => x.color)),
            ].slice(0, 3);
          if (i >= 35 && shift(start, 35).slice(0, 7) !== cursor.slice(0, 7))
            return null;
          return (
            <button
              key={d}
              aria-label={fmt(d)}
              aria-pressed={day === d}
              className={
                d.slice(0, 7) !== cursor.slice(0, 7)
                  ? "muted"
                  : d === now()
                    ? "today"
                    : ""
              }
              onClick={() => {
                setCursor(d);
                onSelect(d);
              }}
            >
              {date(d).getDate()}
              <small>
                {dots.map((c) => (
                  <i key={c} className={"c" + c} />
                ))}
              </small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
