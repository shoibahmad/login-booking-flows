/** What the demo starts with. Names, prices and dates are the ones in the design. */
import { at } from '../../lib/time'
import { slot, type DayHours, type WeeklyHours } from './hours'
import type { photos } from './photos'

export type CallKind = 'Video' | 'Voice'
export type Person = {
  name: string
  handle: string
  their: 'her' | 'his' | 'their'
  /** Which picture to show. The name is saved, not the file, so saved data survives new builds. */
  photo?: keyof typeof photos
}

export type Call = {
  id: string
  person: Person
  kind: CallKind
  minutes: number
  price: number
  start: number
}

export type CallRequest = Call & {
  history: string
  since: string
  /** Hours left to answer. */
  answerIn: number
  /** Other people asking for the same time. */
  rivals: number
  quote: string
  message: string
}

export const isRequest = (call: Call | CallRequest): call is CallRequest => 'message' in call

/** First and last day, both at midnight. */
export type DaysOff = { id: string; from: number; to: number; note: string }

export type Rules = { gap: string; notice: string; ahead: string }

export type BookingsState = {
  /** False until the person has been through setting their hours once. */
  started: boolean
  timezone: string
  hours: WeeklyHours
  rules: Rules
  daysOff: DaysOff[]
  requests: CallRequest[]
  calls: Call[]
}

export const demoNow = at(2026, 10, 5, 13, 45)

export const recommendedRules: Rules = { gap: '15 min', notice: '24 hours', ahead: '30 days ahead' }

export const ruleOptions: Record<keyof Rules, string[]> = {
  gap: ['No break', '5 min', '15 min', '30 min', '1 hour'],
  notice: ['1 hour', '12 hours', '24 hours', '48 hours', '1 week'],
  ahead: ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead', '90 days ahead'],
}

export const timezones = [
  'Asia/Kolkata (IST)',
  'Asia/Dubai (GST)',
  'Asia/Singapore (SGT)',
  'Europe/London (BST)',
  'America/New_York (EDT)',
]

const on = (...slots: DayHours['slots']): DayHours => ({ on: true, slots })
const dayOff: DayHours = { on: false, slots: [] }

export const demoHours: WeeklyHours = [
  on(slot(10, 13), slot(15, 18)),
  on(slot(10, 13), slot(14, 18)),
  on(slot(10, 18)),
  on(slot(11, 13), slot(14, 18)),
  on(slot(10, 16)),
  on(slot(11, 14)),
  dayOff,
]

const people = {
  priya: { name: 'Priya Sharma', handle: '@priya.wellness', their: 'her', photo: 'priya' },
  rohan: { name: 'Rohan Mehta', handle: '@rohan.lifts', their: 'his', photo: 'rohan' },
  kabir: { name: 'Kabir Singh', handle: '@kabir.codes', their: 'his', photo: 'kabir' },
  ananya: { name: 'Ananya Rao', handle: '@ananya.reads', their: 'her', photo: 'ananya' },
  meera: { name: 'Meera Iyer', handle: '@meera.cooks', their: 'her', photo: 'meera' },
} satisfies Record<string, Person>

const call = (id: keyof typeof people, kind: CallKind, start: number): Call => ({
  id,
  person: people[id],
  kind,
  minutes: kind === 'Video' ? 30 : 15,
  price: kind === 'Video' ? 1500 : 800,
  start,
})

export const demoState: BookingsState = {
  started: false,
  timezone: timezones[0],
  hours: demoHours,
  rules: recommendedRules,
  daysOff: [{ id: 'travelling', from: at(2026, 10, 15), to: at(2026, 10, 18), note: 'Travelling' }],
  requests: [
    {
      ...call('priya', 'Video', at(2026, 10, 8, 16)),
      history: 'First-time booking',
      since: 'Fan since Aug 2026',
      answerIn: 22,
      rivals: 1,
      quote: 'Excited to chat about my wellness routine — first time booking!',
      message:
        'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.',
    },
    {
      ...call('rohan', 'Voice', at(2026, 10, 9, 11)),
      history: 'Booked 2 calls before',
      since: 'Fan since Mar 2026',
      answerIn: 40,
      rivals: 0,
      quote: 'Quick fitness Q&A, following up on your last reel.',
      message: 'Quick fitness Q&A, following up on your last reel.',
    },
  ],
  calls: [
    call('kabir', 'Video', at(2026, 10, 5, 16)),
    call('ananya', 'Voice', at(2026, 10, 7, 18)),
    call('meera', 'Video', at(2026, 10, 10, 12)),
  ],
}

export const firstNameOf = (person: Person) => person.name.split(' ')[0]
export const formatPrice = (price: number) => `₹${price.toLocaleString('en-IN')}`
