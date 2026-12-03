// Turns the Registrar's "1130-1PM" into { start: "11:30", end: "13:00" }.
// The AM/PM belongs to the END time, so the start has to be worked out.
export function parseTimeRange(raw: string): { start: string; end: string } | null {
  const text = raw.trim();
  // "ARR" means arranged. "1-1AM" appears to be a placeholder.
  if (text === "ARR" || text === "1-1AM") return null;

  const match = text.match(/^(\d{1,4})-(\d{1,4})(AM|PM)$/);
  if (!match) throw new Error(`Unrecognized time: "${raw}"`);
  const [, from, to, half] = match;

  const toMinutes = (value: string) => {
    const hour = Number(value.length > 2 ? value.slice(0, -2) : value);
    const minute = value.length > 2 ? Number(value.slice(-2)) : 0;
    return ((hour % 12) + (half === "PM" ? 12 : 0)) * 60 + minute;
  };

  const end = toMinutes(to);
  let start = toMinutes(from);
  if (start >= end) start -= 12 * 60; // e.g. 1130-1PM starts in the morning
  if (start < 0) throw new Error(`Unrecognized time: "${raw}"`);

  const format = (m: number) =>
    `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  return { start: format(start), end: format(end) };
}