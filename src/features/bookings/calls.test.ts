import { expect, it } from 'vitest'
import { at } from '../../lib/time'
import { stageOf, upcoming } from './calls'
import { demoNow, demoState } from './data'

const [kabir] = demoState.calls

it.each([
  ['waiting', at(2026, 10, 5, 15, 49)],
  ['soon', at(2026, 10, 5, 15, 50)],
  ['live', at(2026, 10, 5, 16, 0)],
  ['live', at(2026, 10, 5, 16, 29)],
  ['over', at(2026, 10, 5, 16, 30)],
])('is %s at the right minute', (stage, now) => {
  expect(stageOf(kabir, now)).toBe(stage)
})

it('sorts calls by time and drops the ones that are over', () => {
  const mixed = [...demoState.calls].reverse()
  expect(upcoming(mixed, demoNow).map((call) => call.id)).toEqual(['kabir', 'ananya', 'meera'])
  expect(upcoming(mixed, at(2026, 10, 6)).map((call) => call.id)).toEqual(['ananya', 'meera'])
})
