/**
 * Times are "wall clock" times in the creator's own time zone. They are stored as UTC milliseconds
 * and always read back as UTC, so the visitor's computer settings never shift them.
 */
export const minute = 60_000
export const hour = 60 * minute
export const day = 24 * hour

export const weekdays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const
const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** Month is 1 to 12. */
export function at(year: number, month: number, date: number, hours = 0, minutes = 0): number {
  return Date.UTC(year, month - 1, date, hours, minutes)
}

export const startOfDay = (time: number) => Math.floor(time / day) * day
export const monthName = (time: number) => months[new Date(time).getUTCMonth()]
export const yearOf = (time: number) => new Date(time).getUTCFullYear()
export const dateOf = (time: number) => new Date(time).getUTCDate()

/** 0 is Monday. */
export const weekdayOf = (time: number) => (new Date(time).getUTCDay() + 6) % 7
export const weekdayName = (time: number) => weekdays[weekdayOf(time)]

/** 900 → 3:00 PM. Counts minutes from midnight. */
export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60) % 24
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`
}

/** 3:00 – 6:00 PM, or 10:00 AM – 1:00 PM when the halves of the day differ. */
export function formatRange(start: number, end: number): string {
  const [from, to] = [formatMinutes(start), formatMinutes(end)]
  return `${from.slice(-2) === to.slice(-2) ? from.slice(0, -3) : from} – ${to}`
}

const minutesOf = (time: number) => (time - startOfDay(time)) / minute
export const formatTime = (time: number) => formatMinutes(Math.floor(minutesOf(time)))
export const formatSpan = (start: number, minutes: number) =>
  formatRange(minutesOf(start), minutesOf(start) + minutes)

/** Thu, Oct 8 */
export function formatDay(time: number): string {
  return `${weekdayName(time).slice(0, 3)}, ${monthName(time).slice(0, 3)} ${dateOf(time)}`
}

/** 2h 15m, or 8 min under an hour. */
export function formatWait(milliseconds: number): string {
  const total = Math.max(0, Math.ceil(milliseconds / minute))
  const hours = Math.floor(total / 60)
  if (hours >= 24) return `${Math.floor(hours / 24)}d`
  return hours === 0 ? `${total} min` : `${hours}h${total % 60 ? ` ${total % 60}m` : ''}`
}

/** Mon, Wed, Thu and Fri */
export function listDays(names: string[]): string {
  const short = names.map((name) => name.slice(0, 3))
  return short.length < 2 ? short.join('') : `${short.slice(0, -1).join(', ')} and ${short.at(-1)}`
}
