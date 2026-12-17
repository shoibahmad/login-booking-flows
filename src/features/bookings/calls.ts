/** Where a call stands right now: far away, open for joining, or running. */
import { minute } from '../../lib/time'
import type { Call } from './data'

const lobbyOpens = 10 * minute

type Stage = 'waiting' | 'soon' | 'live' | 'over'

export const lobbyTime = (call: Call) => call.start - lobbyOpens

export function stageOf(call: Call, now: number): Stage {
  if (now >= call.start + call.minutes * minute) return 'over'
  if (now >= call.start) return 'live'
  return now >= lobbyTime(call) ? 'soon' : 'waiting'
}

export function upcoming(calls: Call[], now: number): Call[] {
  return calls.filter((call) => stageOf(call, now) !== 'over').sort((a, b) => a.start - b.start)
}
