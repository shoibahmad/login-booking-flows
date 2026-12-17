import { expect, it } from 'vitest'
import {
  at,
  formatDay,
  formatMinutes,
  formatRange,
  formatSpan,
  formatTime,
  formatWait,
  hour,
  listDays,
  minute,
} from './time'

it('writes times on a 12-hour clock', () => {
  expect(formatMinutes(0)).toBe('12:00 AM')
  expect(formatMinutes(12 * 60)).toBe('12:00 PM')
  expect(formatTime(at(2026, 10, 5, 16, 5))).toBe('4:05 PM')
})

it('names the half of the day once when both ends share it', () => {
  expect(formatRange(15 * 60, 18 * 60)).toBe('3:00 – 6:00 PM')
  expect(formatRange(10 * 60, 13 * 60)).toBe('10:00 AM – 1:00 PM')
  expect(formatSpan(at(2026, 10, 9, 11), 15)).toBe('11:00 – 11:15 AM')
})

it('writes dates the way the design does', () => {
  expect(formatDay(at(2026, 10, 8))).toBe('Thu, Oct 8')
})

it.each([
  [2 * hour + 15 * minute, '2h 15m'],
  [2 * hour, '2h'],
  [8 * minute, '8 min'],
  [30_000, '1 min'],
  [-5 * minute, '0 min'],
  [50 * hour, '2d'],
])('writes a wait of %d ms as %s', (wait, text) => {
  expect(formatWait(wait)).toBe(text)
})

it('lists days in a sentence', () => {
  expect(listDays(['Monday', 'Wednesday', 'Friday'])).toBe('Mon, Wed and Fri')
  expect(listDays(['Monday'])).toBe('Mon')
  expect(listDays([])).toBe('')
})
