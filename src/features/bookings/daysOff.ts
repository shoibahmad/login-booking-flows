/** Date ranges for "Add unavailable days". */
import { dateOf, day, formatDay, monthName, startOfDay, weekdayOf } from '../../lib/time'
import type { Call, DaysOff } from './data'

export type Range = { from: number; to: number }

/** The first press picks a day, the second one ends the range. A third starts again. */
export function pickDay(range: Range | undefined, date: number): Range {
  if (!range || range.from !== range.to) return { from: date, to: date }
  return date < range.from ? { from: date, to: range.from } : { from: range.from, to: date }
}

export const isWithin = (time: number, { from, to }: Range) =>
  startOfDay(time) >= from && startOfDay(time) <= to

export const overlaps = (a: Range, b: Range) => a.from <= b.to && b.from <= a.to

/** Every date of a month, with blanks in front so the first one lands on its weekday. */
export function monthGrid(month: number): (number | undefined)[] {
  const days: number[] = []
  for (let date = month; monthName(date) === monthName(month); date += day) days.push(date)
  return [...Array.from({ length: weekdayOf(month) }, () => undefined), ...days]
}

/** 15–18, or just 15 for a single day. */
export function shortRange({ from, to }: Range): string {
  return from === to ? String(dateOf(from)) : `${dateOf(from)}–${dateOf(to)}`
}

/** Tue, Oct 20 – Thu, Oct 22 · 3 days unavailable */
export function describeRange({ from, to }: Range): string {
  const count = (to - from) / day + 1
  return `${formatDay(from)}${from === to ? '' : ` – ${formatDay(to)}`} · ${count} ${count === 1 ? 'day' : 'days'} unavailable`
}

export const callsWithin = (calls: Call[], range: Range) =>
  calls.filter((call) => isWithin(call.start, range))

/** Oct 15–18 is already unavailable (Travelling) */
export function describeTaken(daysOff: DaysOff[], month: number): string[] {
  return daysOff
    .filter(({ from }) => monthName(from) === monthName(month))
    .map(
      (item) =>
        `${monthName(item.from).slice(0, 3)} ${shortRange(item)} is already unavailable (${item.note})`,
    )
}
