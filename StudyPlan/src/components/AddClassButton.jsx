import { Plus } from "lucide-react";
export default function AddClassButton({ onAdd }) {
  return (
    <button
      className="primary add"
      aria-label="Добавить занятие"
      onClick={onAdd}
    >
      <Plus />
      <span>Добавить занятие</span>
    </button>
  );
}
