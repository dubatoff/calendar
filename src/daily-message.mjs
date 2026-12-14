/** The chosen calendar is keyed by local civil date, not UTC or visit count. */
export function localDateKey(date = new Date()) {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) return null;
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Supply the approved calendar's messages array; the separate reserve is not selected. */
export function createDailyMessageLookup(messages) {
  const byDate = new Map();
  for (const { date, id, text, sources } of messages) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !text || byDate.has(date)) {
      throw new Error(`Invalid or duplicate Dear Darling message: ${date}`);
    }
    byDate.set(date, Object.freeze({ date, id, text, ...(sources?.length ? { sources } : {}) }));
  }
  return (date = new Date()) => byDate.get(
    typeof date === 'string' ? date : localDateKey(date)
  ) ?? null;
}
