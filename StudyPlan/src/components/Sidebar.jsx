import {
  House,
  CalendarDays,
  ListChecks,
  BookOpen,
  NotebookPen,
  ChartNoAxesColumn,
  Settings,
  GraduationCap,
} from "lucide-react";
const icons = [
  House,
  CalendarDays,
  ListChecks,
  BookOpen,
  NotebookPen,
  ChartNoAxesColumn,
  Settings,
];
export const pages = [
  "Главная",
  "Расписание",
  "Задачи",
  "Предметы",
  "Заметки",
  "Статистика",
  "Настройки",
];
export default function Sidebar({ page, onSelect, open }) {
  return (
    <>
      <aside className={open ? "open" : ""}>
        <div className="brand">
          <b>
            <GraduationCap size={29} />
          </b>
          StudyPlan
        </div>
        <nav>
          {pages.map((label, i) => {
            const Icon = icons[i];
            return (
              <button
                key={label}
                aria-current={page === i ? "page" : undefined}
                onClick={() => onSelect(i)}
              >
                <Icon />
                {label}
              </button>
            );
          })}
        </nav>
      </aside>
      {open && (
        <button
          className="shade"
          aria-label="Закрыть меню"
          onClick={() => onSelect(page)}
        />
      )}
    </>
  );
}
