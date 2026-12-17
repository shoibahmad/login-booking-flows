import { createContext, use } from 'react'
import { createStore, useStore, type Store } from '../../lib/store'
import { demoState, type BookingsState, type CallRequest, type DaysOff, type Rules } from './data'
import type { WeeklyHours } from './hours'

export const bookingsStore = createStore<BookingsState>(demoState, 'creators.bookings')

/** The app uses the saved store. The screen list swaps in one of its own for every screen. */
export const BookingsStore = createContext<Store<BookingsState>>(bookingsStore)

export function useBookings() {
  const store = use(BookingsStore)
  const state = useStore(store)
  const change = (changes: Partial<BookingsState>) => store.set((current) => ({ ...current, ...changes }))

  return {
    ...state,
    start: () => change({ started: true }),
    saveAvailability: (saved: { hours: WeeklyHours; rules: Rules; timezone: string }) =>
      change({ ...saved, started: true }),

    addDaysOff: (added: Omit<DaysOff, 'id'>) =>
      store.set((current) => ({
        ...current,
        daysOff: [...current.daysOff, { ...added, id: `${added.from}` }].sort((a, b) => a.from - b.from),
      })),
    removeDaysOff: (id: string) =>
      store.set((current) => ({ ...current, daysOff: current.daysOff.filter((item) => item.id !== id) })),

    acceptRequest: ({ id, person, kind, minutes, price, start }: CallRequest) =>
      store.set((current) => ({
        ...current,
        requests: current.requests.filter((item) => item.id !== id),
        calls: [...current.calls, { id, person, kind, minutes, price, start }],
      })),
    declineRequest: (id: string) =>
      store.set((current) => ({ ...current, requests: current.requests.filter((item) => item.id !== id) })),
    cancelCall: (id: string) =>
      store.set((current) => ({ ...current, calls: current.calls.filter((item) => item.id !== id) })),
    cancelAllCalls: () => change({ calls: [] }),

    /** Puts everything back to how it was, for "Undo". */
    restore: () => store.set(state),
  }
}

export function resetBookings() {
  bookingsStore.set(demoState)
}
