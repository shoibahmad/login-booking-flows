/* eslint-disable react/only-export-components */
import { useState, type CSSProperties, type ReactNode } from 'react'
import { ToastProvider } from '../components/Toast'
import type { ToastMessage } from '../components/toastContext'
import { AvailabilityPage } from '../features/bookings/AvailabilityPage'
import { BookingsIntro } from '../features/bookings/BookingsIntro'
import { FixedTime } from '../features/bookings/clock'
import { demoHours, demoNow, demoState, type BookingsState } from '../features/bookings/data'
import { slot, type DayHours } from '../features/bookings/hours'
import { RequestsPage, type RequestsLook } from '../features/bookings/RequestsPage'
import { BookingsStore } from '../features/bookings/state'
import { CallNotice } from '../features/shell/CallNotice'
import { Shell } from '../features/shell/Shell'
import type { SidebarLook } from '../features/shell/Sidebar'
import { SkeletonPage } from '../features/shell/SkeletonPage'
import { createStore } from '../lib/store'
import { at } from '../lib/time'
import { numbered } from './types'

const nothing = () => {}
const link = 'creator.link/aisha'
const owner = {
  siteInitials: 'AK',
  username: 'aanya',
  initials: 'KD',
  name: 'Karina Dang',
  email: 'karinadang.design@gmail.com',
}

type FrameProps = {
  sidebar?: SidebarLook
  state?: Partial<BookingsState>
  now?: number
  toast?: ToastMessage
  /** Distances that only this screen of the design has. */
  tweak?: CSSProperties
  children: ReactNode
}

/** One screen: the live page with its own data, its own time and the sidebar the design gives it. */
function Frame({ sidebar, state, now = demoNow, toast, tweak, children }: FrameProps) {
  const [store] = useState(() => createStore<BookingsState>({ ...demoState, started: true, ...state }))
  // The plain screens use a warmer grey for soft surfaces and lines.
  const warm = { '--color-tint': 'var(--color-warm)', '--color-line': 'var(--color-line-warm)' }
  const style = { ...(sidebar?.plain ? warm : {}), ...tweak } as CSSProperties

  return (
    <FixedTime value={now}>
      <BookingsStore value={store}>
        <ToastProvider initial={toast}>
          <Shell owner={owner} sidebar={{ selected: 'Bookings', ...sidebar }}>
            <div style={style}>{children}</div>
          </Shell>
        </ToastProvider>
      </BookingsStore>
    </FixedTime>
  )
}

const vars = (values: Record<`--${string}`, string>) => values as CSSProperties

const hours = (changes: Record<number, DayHours>) => demoHours.map((day, index) => changes[index] ?? day)
const open = (...slots: DayHours['slots']): DayHours => ({ on: true, slots })
const shortWeek = hours({ 2: open(slot(10, 14)), 3: open(slot(11, 13)) })
const evenDay = open(slot(10, 13), slot(15, 18))
const evenWeek = hours({ 1: evenDay, 2: evenDay, 3: evenDay, 4: evenDay })

const initials = { photos: false }
const withQuotes = { ...initials, quotes: true, rivals: 'white' } as const
const call = demoState.calls[0]

const requests = (look: RequestsLook, frame: Partial<FrameProps> = {}, preset = {}) => (
  <Frame {...frame}>
    <RequestsPage link={link} look={{ cancelAll: false, ...look }} preset={preset} />
  </Frame>
)

const home = (now: number) => (
  <Frame now={now}>
    <SkeletonPage title="Good afternoon, Aanya" subtitle="Here’s what’s happening with your page today." />
    <CallNotice call={call} now={now} onClose={nothing} onSnooze={nothing} onJoin={nothing} />
  </Frame>
)

export const bookingScreens = numbered('booking', [
  [
    'Bookings, first visit',
    () => (
      <Frame>
        <BookingsIntro onStart={nothing} />
      </Frame>
    ),
  ],
  [
    'Availability',
    () => (
      <Frame>
        <AvailabilityPage link={link} withPricing={false} />
      </Frame>
    ),
  ],
  [
    'Add hours from the list',
    () => (
      <Frame
        sidebar={{ plain: true, short: true }}
        state={{ hours: shortWeek }}
        tweak={vars({ '--time-list-gap': '45px' })}
      >
        <AvailabilityPage
          link={link}
          withPricing={false}
          preset={{
            hours: demoHours,
            editing: { day: 0, slot: slot(19, 21), listOpen: true },
            hideBarter: true,
          }}
        />
      </Frame>
    ),
  ],
  [
    'Copy Monday’s hours',
    () => (
      <Frame
        sidebar={{ plain: true, short: true }}
        state={{ hours: shortWeek }}
        tweak={vars({ '--copy-list-gap': '55.5px' })}
      >
        <AvailabilityPage
          link={link}
          withPricing={false}
          preset={{ hours: demoHours, copying: 0, hideBarter: true }}
        />
      </Frame>
    ),
  ],
  [
    'Copy Tuesday’s hours',
    () => (
      <Frame sidebar={{ plain: true, short: true }} tweak={vars({ '--copy-list-gap': '55.5px' })}>
        <AvailabilityPage
          link={link}
          withPricing={false}
          preset={{ hours: evenWeek, copying: 1, hideBarter: true, resetLabel: 'Reset' }}
        />
      </Frame>
    ),
  ],
  [
    'Add unavailable days',
    () => (
      <Frame
        sidebar={{ plain: true }}
        now={at(2026, 10, 12, 9)}
        state={{
          hours: shortWeek,
          calls: [
            { ...demoState.calls[1], start: at(2026, 10, 21, 18) },
            {
              ...demoState.calls[2],
              id: 'mamaearth',
              person: { name: 'Mamaearth', handle: '@mamaearth', their: 'their' },
              start: at(2026, 10, 22, 14),
            },
          ],
        }}
      >
        <AvailabilityPage
          link={link}
          withPricing
          preset={{
            hours: demoHours,
            daysOff: { range: { from: at(2026, 10, 20), to: at(2026, 10, 22) }, note: 'Goa shoot', top: 60 },
            hideBarter: true,
          }}
        />
      </Frame>
    ),
  ],
  [
    'Saving hours',
    () => (
      <Frame sidebar={{ short: true }} state={{ hours: shortWeek }}>
        <AvailabilityPage link={link} withPricing={false} preset={{ saving: true, hideBarter: true }} />
      </Frame>
    ),
  ],
  [
    'Hours saved',
    () => (
      <Frame
        sidebar={{ short: true }}
        state={{ hours: shortWeek }}
        toast={{ text: 'Availability saved · Your booked calls stay as they are' }}
      >
        <AvailabilityPage link={link} withPricing={false} preset={{ hideBarter: true }} />
      </Frame>
    ),
  ],
  [
    'Unsaved changes, leaving',
    () => (
      <Frame>
        <AvailabilityPage
          link={link}
          withPricing
          preset={{ hours: shortWeek, leaving: 'away', hideBarter: true }}
        />
      </Frame>
    ),
  ],
  [
    'Unsaved changes, switching to Pricing',
    () => (
      <Frame>
        <AvailabilityPage
          link={link}
          withPricing
          preset={{ hours: shortWeek, leaving: 'pricing', hideBarter: true }}
        />
      </Frame>
    ),
  ],
  ['Requests and calls', () => requests({})],
  [
    'Call starts in 8 minutes',
    () => requests({ cards: { ...initials, rivals: 'hidden' } }, { now: at(2026, 10, 5, 15, 52) }),
  ],
  [
    'Call is live',
    () => requests({ cards: { ...initials, rivals: 'hidden' } }, { now: at(2026, 10, 5, 16, 2) }),
  ],
  [
    'Request details',
    () =>
      requests(
        { cards: withQuotes, totals: false, fansTab: true, brandCall: true, month: '04' },
        { tweak: vars({ '--columns-gap': '24px', '--section-gap': '20px' }) },
        { open: 'priya' },
      ),
  ],
  [
    'Decline a request',
    () =>
      requests(
        { cards: withQuotes, totals: false, fansTab: true, brandCall: true, linkCard: true },
        { tweak: vars({ '--section-gap': '20px' }) },
        { declining: 'priya', declineTop: 245 },
      ),
  ],
  [
    'Request declined',
    () =>
      requests(
        { cards: withQuotes, month: '03' },
        {
          state: { requests: [demoState.requests[1]] },
          tweak: vars({ '--totals-gap': '24px', '--columns-gap': '24px', '--section-gap': '20px' }),
          toast: { text: 'Request declined · Priya is refunded ₹1,500', tone: 'refund', onUndo: nothing },
        },
      ),
  ],
  [
    'Cancel all upcoming calls',
    () =>
      requests(
        { cards: { ...initials, rivals: 'white' }, totals: false, cancelAll: true },
        { tweak: vars({ '--section-gap': '20px' }) },
      ),
  ],
  ['Reminder: 10 minutes before', () => home(at(2026, 10, 5, 15, 50))],
  ['Reminder: call is live', () => home(at(2026, 10, 5, 16, 1))],
])
