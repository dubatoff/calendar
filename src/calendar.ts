import data from "../poslania.json";

export type Message = { date: string; id: number; text: string; sources?: { credit: string; url?: string }[] };
const entries = data.messages as Message[];
const byDate = new Map(entries.map((entry) => [entry.date, entry]));

export function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function messageForDate(key: string) { return byDate.get(key) ?? null; }
export function prettyDate(key: string) { const [y, m, d] = key.split("-"); return `${d}.${m}.${y.slice(-2)}`; }
export function validateCalendar() {
  const expected: Record<string, number> = { "2026-12-29": 250, "2026-12-31": 479, "2027-01-01": 61, "2027-12-31": 478 };
  for (const [date, id] of Object.entries(expected)) if (byDate.get(date)?.id !== id) throw new Error(`Wrong message for ${date}`);
  if (entries.length !== 383) throw new Error("Calendar must contain 383 messages");
  return { count: entries.length, start: entries[0]?.date, end: entries.at(-1)?.date };
}
