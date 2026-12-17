import { expect, it } from 'vitest'
import { at } from '../../lib/time'
import { demoState } from './data'
import { callsWithin, describeRange, describeTaken, monthGrid, overlaps, pickDay } from './daysOff'

const oct = (date: number) => at(2026, 10, date)

it('builds a range from two presses, in either order', () => {
  const first = pickDay(undefined, oct(20))
  expect(first).toEqual({ from: oct(20), to: oct(20) })
  expect(pickDay(first, oct(22))).toEqual({ from: oct(20), to: oct(22) })
  expect(pickDay(first, oct(12))).toEqual({ from: oct(12), to: oct(20) })
})

it('starts a new range on the third press', () => {
  expect(pickDay({ from: oct(20), to: oct(22) }, oct(27))).toEqual({ from: oct(27), to: oct(27) })
})

it('puts the first of the month under its weekday', () => {
  const grid = monthGrid(oct(1))
  expect(grid.indexOf(oct(1))).toBe(3) // A Thursday, with Monday first.
  expect(grid).toHaveLength(3 + 31)
})

it('describes a range and what is already taken', () => {
  expect(describeRange({ from: oct(20), to: oct(22) })).toBe('Tue, Oct 20 – Thu, Oct 22 · 3 days unavailable')
  expect(describeRange({ from: oct(20), to: oct(20) })).toBe('Tue, Oct 20 · 1 day unavailable')
  expect(describeTaken(demoState.daysOff, oct(1))).toEqual(['Oct 15–18 is already unavailable (Travelling)'])
})

it('finds booked calls and other days off inside a range', () => {
  const week = { from: oct(7), to: oct(10) }
  expect(callsWithin(demoState.calls, week).map((call) => call.id)).toEqual(['ananya', 'meera'])
  expect(overlaps(week, demoState.daysOff[0])).toBe(false)
  expect(overlaps({ from: oct(18), to: oct(19) }, demoState.daysOff[0])).toBe(true)
})
