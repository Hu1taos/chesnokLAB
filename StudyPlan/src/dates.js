export const iso = (d) =>
  [
    String(d.getFullYear()).padStart(4, "0"),
    ...[d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, "0")),
  ].join("-");
export const now = () => iso(new Date());
export const date = (s) => new Date(s + "T12:00:00");
export function shift(s, n, months = false) {
  const d = date(s);
  if (months) {
    const day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + n);
    const last = new Date(d);
    last.setMonth(last.getMonth() + 1, 0);
    d.setDate(Math.min(day, last.getDate()));
  } else d.setDate(d.getDate() + n);
  return iso(d);
}
export const monday = (s) => shift(s, -((date(s).getDay() + 6) % 7));
export const fmt = (
  s,
  opt = { day: "numeric", month: "long", year: "numeric" },
) => date(s).toLocaleDateString("ru-RU", opt).replace(/ г\.$/, "");
export const monthName = (s) =>
  fmt(s, { month: "long", year: "numeric" }).replace(/^./, (x) =>
    x.toUpperCase(),
  );
export function range(s, p) {
  if (p === "week") return [monday(s), shift(monday(s), 6)];
  if (p === "month") return [s.slice(0, 7) + "-01", s.slice(0, 7) + "-31"];
  return [s, s];
}
