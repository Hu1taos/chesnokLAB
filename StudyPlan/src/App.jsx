import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Menu,
  Bell,
  ChevronDown,
  CodeXml,
  Database,
  BookOpen,
  Monitor,
  Dumbbell,
  MapPin,
  EllipsisVertical,
  CheckCircle2,
  Circle,
  Clock3,
  ChartPie,
  Plus,
  Trash2,
  X,
  Check,
  ArrowRight,
  CalendarDays,
} from "lucide-react";
import Sidebar, { pages } from "./components/Sidebar";
import SearchBar from "./components/SearchBar";
import ScheduleTabs from "./components/ScheduleTabs";
import Calendar from "./components/Calendar";
import AddClassButton from "./components/AddClassButton";
import { now, shift, range, fmt } from "./dates";
import "./style.css";

const subjects = [
  "Веб-программирование",
  "Базы данных",
  "Английский язык",
  "Разработка интерфейсов",
  "Физическая культура",
];
const icons = [CodeXml, Database, BookOpen, Monitor, Dumbbell];
const levels = ["Высокий", "Средний", "Низкий"];
const uid = () => Date.now() + "-" + Math.random();
function seed() {
  const lessons = [];
  const times = [
    ["09:00", "10:30", "Лекция", "Ауд. 301"],
    ["11:00", "12:30", "Практика", "Ауд. 405"],
    ["13:00", "14:00", "Семинар", "Ауд. 210"],
    ["15:00", "16:30", "Лабораторная", "Ауд. 301"],
    ["17:00", "18:00", "Практика", "Стадион"],
  ];
  for (const offset of [0, 1, 2, 4, 7, 9, -2, -4, -7]) {
    times.forEach(([start, end, type, room], i) => {
      if (offset && i >= 2 + (Math.abs(offset) % 2)) return;
      const color = (i + Math.abs(offset)) % 5,
        title = subjects[color];
      lessons.push({
        id: uid(),
        title,
        subject: title,
        day: shift(now(), offset),
        start,
        end,
        type,
        room,
        color,
        done: offset < 0 || (!offset && i < 2),
      });
    });
  }
  return {
    lessons,
    tasks: [
      "Подготовить отчёт по БД",
      "Прочитать главу 5",
      "Подготовить презентацию",
      "Сдать лабораторную работу",
    ].map((title, i) => ({
      id: uid(),
      title,
      day: shift(now(), i),
      priority: [0, 2, 1, 0][i],
      done: i === 1,
    })),
    notes: [],
    name: "Иван Петров",
    role: "Студент",
  };
}
function Modal({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
    >
      <div>
        <div className="between">
          <h2>{title}</h2>
          <button aria-label="Закрыть" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function LessonForm({ value, options, save, remove, close }) {
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    for (const k in data) data[k] = data[k].trim();
    if (!data.title) return setError("Введите название занятия.");
    if (data.end <= data.start)
      return setError("Окончание должно быть позже начала.");
    data.subject = data.subject || data.title;
    save({
      ...value,
      ...data,
      id: value.id || uid(),
      done: !!data.done,
      color: Math.max(0, options.indexOf(data.subject)) % 5,
    });
  }
  return (
    <Modal
      title={value.id ? "Изменить занятие" : "Добавить занятие"}
      close={close}
    >
      <form onSubmit={submit}>
        <label>
          Название занятия
          <input
            required
            name="title"
            defaultValue={value.title}
            maxLength="90"
            placeholder="Например, алгоритмы"
          />
        </label>
        <div className="pair">
          <label>
            Предмет
            <input
              list="options"
              name="subject"
              defaultValue={value.subject}
              maxLength="60"
              placeholder="Выберите или введите"
            />
            <datalist id="options">
              {options.map((x) => (
                <option key={x} value={x} />
              ))}
            </datalist>
          </label>
          <label>
            Дата
            <input required type="date" name="day" defaultValue={value.day} />
          </label>
        </div>
        <div className="pair">
          <label>
            Начало
            <input
              required
              type="time"
              name="start"
              defaultValue={value.start}
            />
          </label>
          <label>
            Окончание
            <input required type="time" name="end" defaultValue={value.end} />
          </label>
        </div>
        <div className="pair">
          <label>
            Тип занятия
            <select name="type" defaultValue={value.type}>
              {[
                "Лекция",
                "Практика",
                "Семинар",
                "Лабораторная",
                "Экзамен",
                "Другое",
              ].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Место
            <input
              name="room"
              maxLength="50"
              defaultValue={value.room}
              placeholder="Ауд. 301"
            />
          </label>
        </div>
        <label>
          Примечание
          <textarea name="note" defaultValue={value.note} maxLength="500" />
        </label>
        <label className="line">
          <input type="checkbox" name="done" defaultChecked={value.done} />
          Выполнено
        </label>
        {error && <span role="alert">{error}</span>}
        <div className="between">
          {value.id ? (
            <button className="danger" type="button" onClick={remove}>
              Удалить
            </button>
          ) : (
            <button type="button" onClick={close}>
              Отмена
            </button>
          )}
          <button className="primary">Сохранить</button>
        </div>
      </form>
    </Modal>
  );
}
function Lesson({ x, edit, toggle }) {
  const Icon = icons[x.color];
  return (
    <article>
      <time>
        {x.start}
        <br />
        {x.end}
      </time>
      <div className={"lesson c" + x.color}>
        <b className="symbol">
          <Icon size={23} />
        </b>
        <div className="info">
          <strong>{x.title}</strong>
          <div className="meta">
            <span>{x.type}</span>
            {x.room && (
              <small>
                <MapPin size={14} />
                {x.room}
              </small>
            )}
          </div>
          {x.subject !== x.title && <small>{x.subject}</small>}
          {x.note && <p>{x.note}</p>}
        </div>
        <button
          className={"status " + (x.done ? "done" : "")}
          onClick={toggle}
          aria-pressed={x.done}
        >
          {x.done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
          {x.done ? "Выполнено" : "Отметить"}
        </button>
        <button aria-label={"Изменить " + x.title} onClick={edit}>
          <EllipsisVertical />
        </button>
      </div>
    </article>
  );
}
function Stats({ rows }) {
  const done = rows.filter((x) => x.done).length;
  const mins = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const total = rows.reduce((n, x) => n + mins(x.end) - mins(x.start), 0);
  return (
    <div className="stats">
      {[BookOpen, CheckCircle2, Clock3, ChartPie].map((Icon, i) => (
        <div key={i} className={"panel c" + [0, 1, 2, 4][i]}>
          <Icon size={23} />
          <div>
            <b>
              {
                [
                  rows.length,
                  done,
                  rows.length - done,
                  Math.floor(total / 60) +
                    " ч" +
                    (total % 60 ? " " + (total % 60) + " мин" : ""),
                ][i]
              }
            </b>
            <small>{["Занятий", "Выполнено", "Осталось", "Нагрузка"][i]}</small>
          </div>
        </div>
      ))}
    </div>
  );
}
function Tasks({ tasks, update, all }) {
  return (
    <section className="panel tasks">
      <div className="between">
        <h2>{all ? "Все задачи" : "Ближайшие задачи"}</h2>
        {!all && (
          <button className="link" onClick={() => update("open")}>
            Все <ArrowRight size={15} />
          </button>
        )}
      </div>
      {all && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const obj = Object.fromEntries(new FormData(e.target));
            if (!obj.title.trim()) return;
            update([...tasks, { ...obj, id: uid(), done: false }]);
            e.target.reset();
          }}
        >
          <label>
            Новая задача
            <input required pattern=".*\S.*" name="title" maxLength="140" />
          </label>
          <div className="pair">
            <input
              aria-label="Срок"
              type="date"
              name="day"
              required
              defaultValue={now()}
            />
            <select aria-label="Приоритет" name="priority">
              {levels.map((x, i) => (
                <option key={i} value={i}>
                  {x}
                </option>
              ))}
            </select>
          </div>
          <button className="primary">
            <Plus />
            Добавить задачу
          </button>
        </form>
      )}
      {[...tasks]
        .sort((a, b) => a.day.localeCompare(b.day))
        .slice(0, all ? tasks.length : 4)
        .map((t) => (
          <div key={t.id} className="task">
            <label>
              <input
                type="checkbox"
                checked={t.done}
                onChange={() =>
                  update(
                    tasks.map((o) =>
                      o.id === t.id ? { ...o, done: !o.done } : o,
                    ),
                  )
                }
              />
              <span>{t.title}</span>
            </label>
            <small className={"priority c" + [3, 2, 1][t.priority]}>
              {levels[t.priority]}
            </small>
            <small>{fmt(t.day, { day: "numeric", month: "short" })}</small>
            {all && (
              <button
                aria-label="Удалить задачу"
                onClick={() => update(tasks.filter((o) => o.id !== t.id))}
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        ))}
      {!tasks.length && <p>Задач пока нет</p>}
    </section>
  );
}
function App() {
  const [db, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("studyplan-v1")) || seed();
    } catch {
      return seed();
    }
  });
  const [page, go] = useState(0),
    [menu, showMenu] = useState(false),
    [day, setDay] = useState(now),
    [period, setPeriod] = useState("day"),
    [query, search] = useState(""),
    [subject, filter] = useState(""),
    [editing, edit] = useState(null),
    [notice, notify] = useState(false),
    [storage, ok] = useState(true),
    [saved, mark] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem("studyplan-v1", JSON.stringify(db));
    } catch {
      ok(false);
    }
  }, [db]);
  const options = [
    ...new Set([...subjects, ...db.lessons.map((x) => x.subject)]),
  ];
  const matches = db.lessons
    .filter(
      (x) =>
        (!subject || subject === x.subject) &&
        x.title.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => (a.day + a.start).localeCompare(b.day + b.start));
  const [from, to] = range(day, period),
    rows = matches.filter((x) => x.day >= from && x.day <= to);
  const days = [...new Set(rows.map((x) => x.day))];
  function navigate(i) {
    go(i);
    showMenu(false);
    notify(false);
    mark(false);
    window.scrollTo(0, 0);
  }
  function change(d, p = "day") {
    setDay(d);
    setPeriod(p);
    if (![0, 1, 5].includes(page)) navigate(0);
    window.scrollTo(0, 0);
  }
  function save(x) {
    if (
      db.lessons.some(
        (l) =>
          l.id !== x.id &&
          l.day === x.day &&
          l.start < x.end &&
          l.end > x.start,
      ) &&
      !confirm("Занятия пересекаются по времени. Всё равно сохранить?")
    )
      return;
    set({ ...db, lessons: [...db.lessons.filter((l) => l.id !== x.id), x] });
    edit(null);
    filter("");
    search("");
    navigate(0);
    change(x.day);
  }
  const tasks = (
    <Tasks
      tasks={db.tasks}
      all={page === 2}
      update={(v) => (v === "open" ? navigate(2) : set({ ...db, tasks: v }))}
    />
  );
  const pending = db.tasks
    .filter((t) => !t.done)
    .sort((a, b) => a.day.localeCompare(b.day));
  const group = [0, 1, 5].includes(page);
  return (
    <>
      <Sidebar page={page} open={menu} onSelect={navigate} />
      <header>
        <button
          className="mobile"
          aria-label="Меню"
          onClick={() => showMenu(true)}
        >
          <Menu />
        </button>
        <SearchBar
          query={query}
          subject={subject}
          subjects={options}
          onQuery={(q) => {
            search(q);
            if (!group) navigate(0);
          }}
          onSubject={(s) => {
            filter(s);
            if (!group) navigate(0);
          }}
        />
        <AddClassButton onAdd={() => edit({ day, subject })} />
        <button
          className="bell"
          aria-label="Уведомления"
          onClick={() => notify(true)}
        >
          <Bell />
          {!!pending.length && <i />}
        </button>
        <button className="profile" onClick={() => navigate(6)}>
          <b>
            {db.name
              .split(/\s+/)
              .slice(0, 2)
              .map((x) => x[0])
              .join("")
              .toUpperCase()}
          </b>
          <span>
            {db.name}
            <small>{db.role}</small>
          </span>
          <ChevronDown size={16} />
        </button>
      </header>
      <main>
        <div className="content">
          {!storage && (
            <p role="alert">
              Браузер заблокировал сохранение. Данные доступны до перезагрузки.
            </p>
          )}
          {group && (
            <>
              <h1>{page === 0 ? "Моё расписание" : pages[page]}</h1>
              <ScheduleTabs day={day} period={period} onChange={change} />
              {page === 5 ? (
                <>
                  <Stats rows={rows} />
                  <section className="panel">
                    <h2>Выполнение по предметам</h2>
                    {options.map((s) => {
                      const ls = rows.filter((x) => x.subject === s),
                        n = ls.filter((x) => x.done).length;
                      return ls.length ? (
                        <p key={s}>
                          {s} · {n} из {ls.length}
                          <progress value={n} max={ls.length} />
                        </p>
                      ) : null;
                    })}
                    {!rows.length && <p>Нет занятий за этот период</p>}
                  </section>
                </>
              ) : (
                <>
                  {days.map((d) => (
                    <section key={d}>
                      {period !== "day" && (
                        <button className="day" onClick={() => change(d)}>
                          {fmt(d, {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                          })}
                        </button>
                      )}
                      {rows
                        .filter((x) => x.day === d)
                        .map((x) => (
                          <Lesson
                            key={x.id}
                            x={x}
                            edit={() => edit(x)}
                            toggle={() =>
                              set({
                                ...db,
                                lessons: db.lessons.map((l) =>
                                  l.id === x.id ? { ...l, done: !l.done } : l,
                                ),
                              })
                            }
                          />
                        ))}
                    </section>
                  ))}
                  {!rows.length && (
                    <section className="empty panel">
                      <CalendarDays size={34} />
                      <h2>
                        {query || subject
                          ? "Совпадений за этот период нет"
                          : "Занятий пока нет"}
                      </h2>
                      {query || subject ? (
                        <button
                          className="link"
                          onClick={() => {
                            search("");
                            filter("");
                          }}
                        >
                          Сбросить фильтры
                        </button>
                      ) : (
                        <AddClassButton onAdd={() => edit({ day })} />
                      )}
                    </section>
                  )}
                  <Stats rows={rows} />
                </>
              )}
            </>
          )}
          {page === 2 && tasks}
          {page === 3 && (
            <section className="panel">
              <h1>Предметы</h1>
              {options.map((s, i) => {
                const Icon = icons[i % 5];
                return (
                  <button
                    key={s}
                    className={"subject c" + (i % 5)}
                    onClick={() => {
                      filter(s);
                      search("");
                      navigate(1);
                      change(day, "month");
                    }}
                  >
                    <Icon />
                    {s}
                    <ArrowRight />
                  </button>
                );
              })}
            </section>
          )}
          {page === 4 && (
            <section className="panel">
              <h1>Заметки</h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = e.target.elements.note.value.trim();
                  if (text) {
                    set({ ...db, notes: [{ id: uid(), text }, ...db.notes] });
                    e.target.reset();
                  }
                }}
              >
                <textarea
                  required
                  name="note"
                  aria-label="Заметка"
                  placeholder="Что нужно запомнить?"
                />
                <button className="primary">Добавить заметку</button>
              </form>
              {db.notes.map((n) => (
                <div className="between note" key={n.id}>
                  {n.text}
                  <button
                    aria-label="Удалить заметку"
                    onClick={() =>
                      set({
                        ...db,
                        notes: db.notes.filter((o) => o.id !== n.id),
                      })
                    }
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
            </section>
          )}
          {page === 6 && (
            <section className="panel">
              <h1>Настройки</h1>
              <form
                onChange={() => mark(false)}
                onSubmit={(e) => {
                  e.preventDefault();
                  const { name, role } = Object.fromEntries(
                    new FormData(e.target),
                  );
                  if (name.trim() && role.trim()) {
                    set({ ...db, name: name.trim(), role: role.trim() });
                    mark(true);
                  }
                }}
              >
                <label>
                  Имя и фамилия
                  <input
                    name="name"
                    required
                    maxLength={40}
                    defaultValue={db.name}
                  />
                </label>
                <label>
                  Роль
                  <input
                    name="role"
                    required
                    maxLength={28}
                    defaultValue={db.role}
                  />
                </label>
                <button className="primary">Сохранить</button>
                {saved && storage && <span>Настройки сохранены</span>}
              </form>
              <p>Расписание, задачи и заметки хранятся в этом браузере.</p>
            </section>
          )}
        </div>
        <div className="right">
          <Calendar
            day={day}
            items={group ? matches : db.lessons}
            onSelect={(d) => {
              navigate(0);
              change(d);
            }}
          />
          {page !== 2 && tasks}
        </div>
      </main>
      {editing && (
        <LessonForm
          value={editing}
          options={options}
          close={() => edit(null)}
          save={save}
          remove={() => {
            if (confirm("Удалить занятие?")) {
              set({
                ...db,
                lessons: db.lessons.filter((x) => x.id !== editing.id),
              });
              edit(null);
              filter("");
            }
          }}
        />
      )}
      {notice && (
        <Modal title="Ближайшие сроки" close={() => notify(false)}>
          {pending.map((t) => (
            <p key={t.id}>
              {fmt(t.day)} · {t.title}
            </p>
          ))}
          {!pending.length && <p>Все задачи выполнены</p>}
          <button className="link" onClick={() => navigate(2)}>
            Открыть задачи
          </button>
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
