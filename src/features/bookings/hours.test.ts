import { describe, expect, it } from 'vitest'
import { demoHours } from './data'
import {
  copyHours,
  copyLabel,
  copyTargets,
  endOptions,
  putSlot,
  removeSlot,
  sameWeek,
  slot,
  startOptions,
  suggestSlot,
  toggleDay,
} from './hours'

const [monday, tuesday, , , , saturday, sunday] = [0, 1, 2, 3, 4, 5, 6]

describe('switching days', () => {
  it('gives a day its old hours back', () => {
    const off = toggleDay(demoHours, monday)
    expect(off[monday].on).toBe(false)
    expect(sameWeek(toggleDay(off, monday), demoHours)).toBe(true)
  })

  it('starts a day that never had hours with 10 to 6', () => {
    expect(toggleDay(demoHours, sunday)[sunday]).toEqual({ on: true, slots: [slot(10, 18)] })
  })

  it('switches a day off when its last hours go', () => {
    expect(removeSlot(demoHours, saturday, 0)[saturday]).toEqual({ on: false, slots: [] })
    expect(removeSlot(demoHours, monday, 0)[monday]).toEqual({ on: true, slots: [slot(15, 18)] })
  })
})

describe('adding hours', () => {
  it('keeps the hours of a day in order', () => {
    expect(putSlot(demoHours, monday, slot(8, 9))[monday].slots).toEqual([
      slot(8, 9),
      slot(10, 13),
      slot(15, 18),
    ])
  })

  it('swaps hours when it changes existing ones', () => {
    expect(putSlot(demoHours, monday, slot(16, 20), 1)[monday].slots).toEqual([slot(10, 13), slot(16, 20)])
  })

  it('suggests the design’s 7 to 9 PM after hours that end at 6', () => {
    expect(suggestSlot(demoHours[monday].slots)).toEqual(slot(19, 21))
  })

  it('suggests free time when the evening is already taken', () => {
    expect(suggestSlot([slot(10, 21)])).toEqual({ start: 22 * 60, end: 23.5 * 60 })
    expect(suggestSlot([slot(20, 23)])).toEqual(slot(6, 8))
    expect(suggestSlot([slot(7, 23)])).toEqual(slot(6, 7))
    expect(suggestSlot([slot(0, 23.5)])).toBeUndefined()
  })

  it('marks times inside other hours as in use, up to and including their end', () => {
    const inUse = startOptions([slot(15, 18)]).filter((option) => option.inUse)
    expect(inUse.map((option) => option.minutes / 60)).toEqual([15, 15.5, 16, 16.5, 17, 17.5, 18])
  })

  it('lets hours run only until the next ones begin', () => {
    expect(endOptions(13 * 60, [slot(15, 18)]).map((option) => option.minutes / 60)).toEqual([
      13.5, 14, 14.5, 15,
    ])
    expect(endOptions(23 * 60, []).map((option) => option.minutes / 60)).toEqual([23.5])
  })
})

describe('copying hours', () => {
  const picked = (from: number, week = demoHours) =>
    copyTargets(week, from)
      .filter((target) => target.picked)
      .map((target) => target.name)

  it('ticks the working days that differ', () => {
    expect(picked(monday)).toEqual(['Tuesday', 'Wednesday', 'Thursday', 'Friday'])
  })

  it('ticks Saturday when all working days already match', () => {
    const even = copyHours(demoHours, monday, [1, 2, 3, 4])
    expect(picked(tuesday, even)).toEqual(['Saturday'])
    expect(copyTargets(even, tuesday).filter((target) => target.same)).toHaveLength(4)
  })

  it('replaces hours and switches days on', () => {
    const copied = copyHours(demoHours, monday, [sunday])
    expect(copied[sunday]).toEqual({ on: true, slots: demoHours[monday].slots })
    expect(copied[tuesday]).toBe(demoHours[tuesday])
  })

  it.each([
    [[], 'Copy'],
    [['Saturday'], 'Copy to Saturday'],
    [['Tuesday', 'Friday'], 'Copy to 2 days'],
  ])('labels the button for %j', (days, label) => {
    expect(copyLabel(days)).toBe(label)
  })
})
