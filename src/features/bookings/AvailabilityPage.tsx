import { useEffect, useState } from 'react'
import { useBlocker } from 'react-router'
import { Button } from '../../components/Button'
import { Icon } from '../../components/Icon'
import { Select } from '../../components/Select'
import { useToast } from '../../components/toastContext'
import { AvailabilityHeader } from './AvailabilityHeader'
import { BookingBar } from './BookingBar'
import { useNow } from './clock'
import { timezones, type DaysOff } from './data'
import { DaysOffDialog } from './DaysOffDialog'
import type { Range } from './daysOff'
import { sameWeek, type WeeklyHours as Week } from './hours'
import { BarterCard, DaysOffCard, RulesCard } from './SideCards'
import { useBookings } from './state'
import { UnsavedDialog } from './UnsavedDialog'
import { WeeklyHours, type Editing } from './WeeklyHours'

type AvailabilityPageProps = {
  link: string
  /** The first visit is a single page. Later visits have Pricing next to it. */
  withPricing: boolean
  /** States from the design, for the screen list. */
  preset?: {
    hours?: Week
    editing?: Editing
    copying?: number
    daysOff?: { range: Range; note: string; top: number }
    leaving?: 'pricing' | 'away'
    saving?: boolean
    hideBar?: boolean
    hideBarter?: boolean
    resetLabel?: string
  }
}

export function AvailabilityPage({ link, withPricing, preset: given }: AvailabilityPageProps) {
  const preset = given ?? {}
  const now = useNow()
  const toast = useToast()
  const bookings = useBookings()
  const [hours, setHours] = useState(preset.hours ?? bookings.hours)
  const [rules, setRules] = useState(bookings.rules)
  const [timezone, setTimezone] = useState(bookings.timezone)
  const [saving, setSaving] = useState(preset.saving ?? false)
  const [addingDaysOff, setAddingDaysOff] = useState(Boolean(preset.daysOff))

  const changed =
    !sameWeek(hours, bookings.hours) ||
    timezone !== bookings.timezone ||
    JSON.stringify(rules) !== JSON.stringify(bookings.rules)

  // Screens from the list are only for looking at, so they never hold anyone back.
  const guarded = changed && !given
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => guarded && currentLocation.pathname !== nextLocation.pathname,
  )
  const heading = blocker.state === 'blocked' ? blocker.location.pathname : undefined

  useEffect(() => {
    if (!guarded) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [guarded])

  function save() {
    bookings.saveAvailability({ hours, rules, timezone })
    toast.show({ text: 'Availability saved · Your booked calls stay as they are' })
  }

  function removeDaysOff(item: DaysOff) {
    bookings.removeDaysOff(item.id)
    toast.show({ text: `${item.note} removed`, tone: 'plain', onUndo: () => bookings.addDaysOff(item) })
  }

  return (
    <>
      <AvailabilityHeader tab={withPricing ? 'Availability' : undefined}>
        <Select
          label="Time zone"
          value={timezone}
          options={timezones}
          onChange={setTimezone}
          chevron={12}
          icon={<Icon name="globe" size={14} className="text-soft" />}
          className="gap-2 rounded-[10px] border border-line bg-white px-3.5 py-2.5"
        />
        <Button
          size="md"
          disabled={!changed && !saving}
          aria-busy={saving}
          onClick={() => {
            if (saving) return
            setSaving(true)
            // Stands in for the time a real save takes.
            setTimeout(() => {
              setSaving(false)
              save()
            }, 700)
          }}
          className={`disabled:bg-[#eceae7]! disabled:text-[#a09fa8]! ${saving ? 'bg-body!' : ''}`}
        >
          {saving ? 'Saving…' : 'Save availability'}
        </Button>
      </AvailabilityHeader>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,716fr)_minmax(0,360fr)]">
        <WeeklyHours
          week={hours}
          onChange={setHours}
          defaultEditing={preset.editing}
          defaultCopying={preset.copying}
        />
        <div className="flex flex-col gap-4">
          <DaysOffCard
            daysOff={bookings.daysOff}
            onAdd={() => setAddingDaysOff(true)}
            onRemove={removeDaysOff}
          />
          <RulesCard rules={rules} onChange={setRules} resetLabel={preset.resetLabel} />
          {!preset.hideBarter && <BarterCard />}
        </div>
      </div>

      {!preset.hideBar && !toast.message && (
        <BookingBar
          link={link}
          onOpen={() =>
            toast.show({ text: 'The public booking page isn’t part of this design', tone: 'plain' })
          }
        />
      )}

      {addingDaysOff && (
        <DaysOffDialog
          now={now}
          daysOff={bookings.daysOff}
          calls={bookings.calls}
          defaultRange={preset.daysOff?.range}
          defaultNote={preset.daysOff?.note}
          top={preset.daysOff?.top}
          onClose={() => setAddingDaysOff(false)}
          onAdd={(added) => {
            bookings.addDaysOff(added)
            setAddingDaysOff(false)
            toast.show({ text: 'Unavailable days added · Your booked calls stay as they are' })
          }}
        />
      )}

      {(blocker.state === 'blocked' || preset.leaving) && (
        <UnsavedDialog
          to={preset.leaving ?? (heading === '/bookings/pricing' ? 'pricing' : 'away')}
          onStay={() => blocker.reset?.()}
          onDiscard={() => blocker.proceed?.()}
          onSave={() => {
            save()
            blocker.proceed?.()
          }}
        />
      )}
    </>
  )
}
