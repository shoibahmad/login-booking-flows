/**
 * The design takes place on Monday 5 October 2026, so the demo has its own clock. It starts at
 * 1:45 PM, ticks at normal speed, and can be moved to the moments where a call is about to begin.
 */
import { createContext, use, useSyncExternalStore } from 'react'
import { minute } from '../../lib/time'
import { demoNow } from './data'

const key = 'creators.clock'

/** How far the demo clock is from the real one. Kept for this tab, so a refresh does not rewind it. */
let shift = demoNow - Date.now()
const listeners = new Set<() => void>()

try {
  shift = Number(sessionStorage.getItem(key) ?? shift)
} catch {
  // Without storage the clock simply starts over on refresh.
}

export function setClock(time: number) {
  shift = time - Date.now()
  try {
    sessionStorage.setItem(key, String(shift))
  } catch {
    // See above.
  }
  for (const listener of listeners) listener()
}

/** Whole minutes only: nothing on screen shows seconds, so nothing has to redraw in between. */
const readClock = () => Math.floor((Date.now() + shift) / minute) * minute

function subscribe(listener: () => void) {
  listeners.add(listener)
  const timer = setInterval(listener, 1000)
  return () => {
    listeners.delete(listener)
    clearInterval(timer)
  }
}

/** Holds the clock still, for the screen list and for tests. */
export const FixedTime = createContext<number | undefined>(undefined)

export function useNow(): number {
  const fixed = use(FixedTime)
  const running = useSyncExternalStore(subscribe, readClock)
  return fixed ?? running
}
