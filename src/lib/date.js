// Local-date helpers. Everything user-facing uses the device's local calendar day.

export function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date, amount) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + amount);
  return next;
}

export function weekStartKey(date = new Date()) {
  // Week starts on Monday.
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return dateKey(addDays(date, diff));
}

export function weekDayKeys(date = new Date()) {
  const start = parseDateKey(weekStartKey(date));
  const keys = [];
  for (let i = 0; i < 7; i += 1) keys.push(dateKey(addDays(start, i)));
  return keys;
}

export function lastNDayKeys(days, date = new Date()) {
  const keys = [];
  for (let i = days - 1; i >= 0; i -= 1) keys.push(dateKey(addDays(date, -i)));
  return keys;
}

export function formatDate(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
