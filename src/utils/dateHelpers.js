// Dates are stored as plain "YYYY-MM-DD" text, so a sale never shifts day with the time zone.
const pad = (n) => String(n).padStart(2, '0')

export const toKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const todayKey = () => toKey(new Date())

export function addDays(key, amount) {
  const date = parseKey(key)
  date.setDate(date.getDate() + amount)
  return toKey(date)
}

export const formatDay = (key) =>
  parseKey(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export const formatFull = (key) =>
  parseKey(key).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
