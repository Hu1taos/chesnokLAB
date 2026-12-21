import { Search, Tag, ChevronDown } from "lucide-react";
export default function SearchBar({
  query,
  subject,
  subjects,
  onQuery,
  onSubject,
}) {
  return (
    <div className="search">
      <label>
        <Search />
        <input
          type="search"
          aria-label="Поиск занятий"
          placeholder="Поиск по занятиям..."
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
      </label>
      <label>
        <Tag />
        <select
          aria-label="Фильтр по предмету"
          value={subject}
          onChange={(e) => onSubject(e.target.value)}
        >
          <option value="">Все предметы</option>
          {subjects.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <ChevronDown size={16} />
      </label>
    </div>
  );
}
