import { useState } from 'react'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import { Icon } from '../../components/Icon'
import { at, dateOf, formatDay, formatTime, monthName, startOfDay, yearOf } from '../../lib/time'
import type { Call, DaysOff } from './data'
import {
  callsWithin,
  describeRange,
  describeTaken,
  isWithin,
  monthGrid,
  overlaps,
  pickDay,
  type Range,
} from './daysOff'

type DaysOffDialogProps = {
  now: number
  daysOff: DaysOff[]
  calls: Call[]
  defaultRange?: Range
  defaultNote?: string
  top?: number
  onAdd: (added: Omit<DaysOff, 'id'>) => void
  onClose: () => void
}

const monthAfter = (month: number, step: number) => {
  const date = new Date(month)
  return at(date.getUTCFullYear(), date.getUTCMonth() + 1 + step, 1)
}

export function DaysOffDialog(props: DaysOffDialogProps) {
  const { now, daysOff, calls, defaultRange, defaultNote = '', top, onAdd, onClose } = props
  const thisMonth = at(yearOf(now), new Date(now).getUTCMonth() + 1, 1)
  const [month, setMonth] = useState(thisMonth)
  const [range, setRange] = useState(defaultRange)
  const [note, setNote] = useState(defaultNote)
  const booked = range ? callsWithin(calls, range) : []
  const clashes = range && daysOff.some((item) => overlaps(item, range))

  return (
    <Dialog
      labelledBy="days-title"
      onClose={onClose}
      top={top}
      className="w-[560px] rounded-[18px] shadow-dialog backdrop:bg-ink/45"
    >
      <form
        className="flex flex-col gap-[18px] p-5 sm:p-7"
        onSubmit={(event) => {
          event.preventDefault()
          if (range && !clashes) onAdd({ ...range, note: note.trim() || 'Unavailable' })
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="days-title" className="text-20 font-semibold text-ink">
              Add unavailable days
            </h2>
            <p className="mt-1 text-13 text-soft">
              Pick the days you’re not available. No one can book you on these days.
            </p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="mt-0.5 -mr-0.5 text-soft">
            <Icon name="close" size={17} />
          </button>
        </div>

        <div className="rounded-xl border border-line p-4">
          <div className="flex items-center justify-between text-soft">
            <button
              type="button"
              aria-label="Month before"
              disabled={month <= thisMonth}
              onClick={() => setMonth(monthAfter(month, -1))}
              className="-m-2 p-2"
            >
              <Icon name="chevronRight" size={14} className="rotate-180" />
            </button>
            <h3 aria-live="polite" className="text-14 font-semibold text-ink">
              {monthName(month)} {yearOf(month)}
            </h3>
            <button
              type="button"
              aria-label="Month after"
              onClick={() => setMonth(monthAfter(month, 1))}
              className="-m-2 p-2"
            >
              <Icon name="chevronRight" size={14} />
            </button>
          </div>
          <div
            aria-hidden="true"
            className="mt-[11px] grid grid-cols-7 text-center text-11 font-medium text-faint"
          >
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          <div className="mt-[11px] grid grid-cols-7 gap-y-1.5">
            {monthGrid(month).map((date, index) => {
              if (date === undefined) return <span key={`blank-${index}`} />
              const past = date < startOfDay(now)
              const taken = daysOff.some((item) => isWithin(date, item))
              const isFirst = date === range?.from
              const isLast = date === range?.to
              const inRange = range && isWithin(date, range)
              const look =
                isFirst || isLast
                  ? `bg-ink font-semibold text-white ${isFirst ? 'rounded-l-lg' : ''} ${isLast ? 'rounded-r-lg' : ''}`
                  : inRange
                    ? 'bg-[#e2e0e6] font-semibold text-ink'
                    : taken
                      ? 'text-faint'
                      : past
                        ? 'text-off'
                        : 'rounded-lg text-ink hover:bg-tint'

              return (
                <button
                  key={date}
                  type="button"
                  disabled={past || taken}
                  aria-label={formatDay(date)}
                  aria-pressed={Boolean(inRange)}
                  onClick={() => setRange(pickDay(range, date))}
                  className={`h-9 text-13 ${look}`}
                >
                  {dateOf(date)}
                </button>
              )
            })}
          </div>
          {describeTaken(daysOff, month).map((line) => (
            <p key={line} className="mt-1.5 text-11 text-faint">
              {line}
            </p>
          ))}
        </div>

        <p
          aria-live="polite"
          className="flex items-center gap-2 rounded-[10px] bg-tint px-3 py-2.5 text-13 text-ink"
        >
          <Icon name="calendar" size={14} className="text-body" />
          {range ? <b className="font-semibold">{describeRange(range)}</b> : 'Pick a first and a last day.'}
        </p>

        <label className="flex flex-col gap-1.5 text-12 font-semibold">
          Note for yourself (optional)
          <input
            value={note}
            maxLength={60}
            onChange={(event) => setNote(event.target.value)}
            className="h-10 rounded-[10px] bg-white px-[13px] text-14 font-normal text-ink inset-ring inset-ring-line outline-none focus:inset-ring-[1.5px] focus:inset-ring-ink"
          />
        </label>

        {clashes && (
          <p role="alert" className="rounded-xl bg-warn-soft px-4 py-3.5 text-13 text-warn">
            Some of these days are already marked as unavailable. Pick a range without them.
          </p>
        )}
        {booked.length > 0 && !clashes && (
          <div className="rounded-xl bg-warn-soft px-4 py-3.5">
            <p className="flex items-center gap-2 text-13 font-semibold text-warn">
              <Icon name="warning" size={14} />
              {booked.length} booked {booked.length === 1 ? 'call falls' : 'calls fall'} on these days
            </p>
            <ul className="my-2.5 flex flex-col gap-2.5">
              {booked.map((call) => (
                <li key={call.id} className="flex flex-wrap items-center gap-x-2 text-12 text-soft">
                  <b className="text-13 font-semibold text-ink">{call.person.name}</b>
                  {formatDay(call.start)} · {formatTime(call.start)} · {call.kind}
                </li>
              ))}
            </ul>
            <p className="text-13 leading-[19px] text-warn">
              These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your
              booking link to pick another time.
            </p>
          </div>
        )}

        <div className="flex items-start justify-end gap-2.5">
          <Button tone="outline" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="md" disabled={!range || clashes}>
            Add unavailable days
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
