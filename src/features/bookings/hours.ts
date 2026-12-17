/** Everything that can happen to weekly hours. No React in here, so each rule is easy to test. */
import { weekdays } from '../../lib/time'

/** Minutes from midnight. */
export type Slot = { start: number; end: number }
export type DayHours = { on: boolean; slots: Slot[] }
/** Monday first. */
export type WeeklyHours = DayHours[]

export const step = 30
const dayEnd = 24 * 60

export const slot = (from: number, to: number): Slot => ({ start: from * 60, end: to * 60 })

function sameHours(a: DayHours, b: DayHours): boolean {
  return (
    a.on === b.on &&
    (!a.on ||
      (a.slots.length === b.slots.length &&
        a.slots.every(({ start, end }, i) => start === b.slots[i].start && end === b.slots[i].end)))
  )
}

export function sameWeek(a: WeeklyHours, b: WeeklyHours): boolean {
  return a.every((day, index) => sameHours(day, b[index]))
}

const changeDay = (week: WeeklyHours, index: number, change: (day: DayHours) => DayHours) =>
  week.map((day, i) => (i === index ? change(day) : day))

/** A day that is switched on gets its old hours back, or a full day if it never had any. */
export function toggleDay(week: WeeklyHours, index: number): WeeklyHours {
  return changeDay(week, index, ({ on, slots }) => ({
    on: !on,
    slots: slots.length > 0 ? slots : [slot(10, 18)],
  }))
}

/** The last slot going also switches the day off. */
export function removeSlot(week: WeeklyHours, index: number, slotIndex: number): WeeklyHours {
  return changeDay(week, index, ({ slots }) => {
    const left = slots.filter((_, i) => i !== slotIndex)
    return { on: left.length > 0, slots: left }
  })
}

export function putSlot(week: WeeklyHours, index: number, added: Slot, replaces?: number): WeeklyHours {
  return changeDay(week, index, ({ slots }) => ({
    on: true,
    slots: [...slots.filter((_, i) => i !== replaces), added].sort((a, b) => a.start - b.start),
  }))
}

export type TimeOption = { minutes: number; inUse: boolean }

/** Every half hour a slot could start at. Times inside the day's other hours are marked. */
export function startOptions(others: Slot[]): TimeOption[] {
  return Array.from({ length: (dayEnd - step) / step }, (_, i) => i * step).map((minutes) => ({
    minutes,
    inUse: others.some(({ start, end }) => minutes >= start && minutes <= end),
  }))
}

/** A slot can run until the next hours of that day begin. */
export function endOptions(start: number, others: Slot[]): TimeOption[] {
  const limit = Math.min(
    dayEnd - step,
    ...others.filter((other) => other.start > start).map((other) => other.start),
  )
  const count = Math.max(0, (limit - start) / step)
  return Array.from({ length: count }, (_, i) => ({ minutes: start + (i + 1) * step, inUse: false }))
}

/**
 * New hours begin an hour after the last ones and run for two, as far as the day allows. When it is
 * too late for that, the first free time from 6 AM is used. Nothing comes back for a full day.
 */
export function suggestSlot(slots: Slot[]): Slot | undefined {
  const free = startOptions(slots)
    .filter(({ minutes, inUse }) => !inUse && endOptions(minutes, slots).length > 0)
    .map(({ minutes }) => minutes)
  const last = slots.at(-1)?.end ?? 9 * 60
  const start = free.find((time) => time >= last + 60) ?? free.find((time) => time >= 6 * 60) ?? free[0]
  if (start === undefined) return
  return { start, end: Math.min(start + 120, endOptions(start, slots).at(-1)!.minutes) }
}

type CopyTarget = { index: number; name: string; same: boolean; off: boolean; picked: boolean }

/**
 * Days that hours can be copied to. Working days that differ are ticked to begin with. When there
 * are none, the rest of the days that are on are ticked instead.
 */
export function copyTargets(week: WeeklyHours, from: number): CopyTarget[] {
  const targets = week
    .map((day, index) => ({ index, name: weekdays[index], same: sameHours(day, week[from]), off: !day.on }))
    .filter(({ index }) => index !== from)
  const open = targets.filter(({ same, off }) => !same && !off)
  const working = open.filter(({ index }) => index < 5)
  const picked = working.length > 0 ? working : open
  return targets.map((target) => ({ ...target, picked: picked.includes(target as never) }))
}

export function copyHours(week: WeeklyHours, from: number, to: number[]): WeeklyHours {
  return week.map((day, index) => (to.includes(index) ? { on: true, slots: [...week[from].slots] } : day))
}

export function copyLabel(days: string[]): string {
  if (days.length === 1) return `Copy to ${days[0]}`
  return days.length === 0 ? 'Copy' : `Copy to ${days.length} days`
}
