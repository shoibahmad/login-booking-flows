import { useRef, useState } from 'react'
import { Checkbox } from '../../components/Checkbox'
import { Icon } from '../../components/Icon'
import { formatRange, weekdays } from '../../lib/time'
import { CopyHours } from './CopyHours'
import {
  copyHours,
  endOptions,
  putSlot,
  removeSlot,
  startOptions,
  suggestSlot,
  toggleDay,
  type Slot,
  type WeeklyHours as Week,
} from './hours'
import { TimeSelect } from './TimeSelect'

/** Which hours are being typed in. `replaces` is set when they are a change to existing ones. */
export type Editing = { day: number; slot: Slot; replaces?: number; listOpen?: boolean }

type WeeklyHoursProps = {
  week: Week
  onChange: (week: Week) => void
  defaultEditing?: Editing
  defaultCopying?: number
}

export function WeeklyHours({ week, onChange, defaultEditing, defaultCopying }: WeeklyHoursProps) {
  const [editing, setEditing] = useState(defaultEditing)
  const [copying, setCopying] = useState(defaultCopying)
  const copyingRow = useRef<HTMLLIElement>(null)
  const copyButton = useRef<HTMLButtonElement>(null)
  // The day whose hours were just edited. Its "+" button takes the focus when the editor closes.
  const [justEdited, setJustEdited] = useState<number>()

  function closeEditor(day: number) {
    setEditing(undefined)
    setJustEdited(day)
  }

  function closeCopying(returnFocus = true) {
    if (returnFocus) copyButton.current?.focus()
    setCopying(undefined)
  }

  return (
    <section aria-labelledby="weekly-title" className="rounded-[14px] border border-line bg-white p-4 sm:p-6">
      <h2 id="weekly-title" className="text-16 font-semibold text-ink">
        Weekly hours
      </h2>
      <p className="mt-[5px] text-13 leading-[18px] text-soft">
        Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls
        follow your AI agent’s hours while it’s on.
      </p>

      <ul className="mt-[17px]">
        {week.map((day, index) => {
          const name = weekdays[index]
          const edited = editing?.day === index ? editing : undefined
          const suggestion = suggestSlot(day.slots)

          return (
            <li
              key={name}
              ref={copying === index ? copyingRow : undefined}
              className="relative flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-3 last:border-0 sm:flex-nowrap"
            >
              <label className="flex items-center gap-4">
                <Checkbox
                  size={20}
                  checked={day.on}
                  onChange={() => {
                    setEditing(undefined)
                    setJustEdited(undefined)
                    onChange(toggleDay(week, index))
                  }}
                />
                <span
                  className={`text-14 sm:w-[100px] ${day.on ? 'font-semibold text-ink' : 'font-medium text-faint'}`}
                >
                  {name}
                </span>
              </label>

              {day.on ? (
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 max-sm:order-1 max-sm:basis-full">
                  {day.slots.map((slot, slotIndex) =>
                    slotIndex === edited?.replaces ? null : (
                      <SlotChip
                        key={slot.start}
                        day={name}
                        slot={slot}
                        onEdit={() => setEditing({ day: index, slot, replaces: slotIndex })}
                        onRemove={() => onChange(removeSlot(week, index, slotIndex))}
                      />
                    ),
                  )}
                  {edited ? (
                    <div className="basis-full">
                      <SlotEditor
                        key={edited.replaces ?? 'new'}
                        editing={edited}
                        others={day.slots.filter((_, slotIndex) => slotIndex !== edited.replaces)}
                        onCancel={() => closeEditor(index)}
                        onConfirm={(slot) => {
                          onChange(putSlot(week, index, slot, edited.replaces))
                          closeEditor(index)
                        }}
                      />
                    </div>
                  ) : (
                    suggestion && (
                      <button
                        type="button"
                        aria-label={`Add hours on ${name}`}
                        autoFocus={justEdited === index}
                        onClick={() => setEditing({ day: index, slot: suggestion, listOpen: true })}
                        className="grid size-[30px] place-items-center rounded-lg border border-line hover:bg-tint"
                      >
                        <Icon name="plus" />
                      </button>
                    )
                  )}
                </div>
              ) : (
                <p className="flex-1 text-13 text-faint">Unavailable</p>
              )}

              <button
                ref={copying === index ? copyButton : undefined}
                type="button"
                aria-label={`Copy ${name}’s hours`}
                aria-expanded={copying === index}
                disabled={!day.on}
                onClick={() => setCopying(copying === index ? undefined : index)}
                className={`ml-auto w-[30px] text-left text-12 font-medium hover:text-ink ${copying === index ? 'text-ink' : 'text-faint'}`}
              >
                Copy
              </button>

              {copying === index && (
                <CopyHours
                  week={week}
                  from={index}
                  row={copyingRow}
                  onClose={closeCopying}
                  onCopy={(days) => {
                    onChange(copyHours(week, index, days))
                    closeCopying()
                  }}
                />
              )}
            </li>
          )
        })}
      </ul>

      <p className="mt-[18px] flex gap-2.5 rounded-[10px] bg-tint px-3.5 py-3 text-12 leading-[18px]">
        <Icon name="shield" size={14} className="mt-px" />
        Changes to your hours only apply to new bookings — calls already booked won’t change. Every request
        needs your approval, and unanswered requests expire after 48h or 2h before the call.
      </p>
    </section>
  )
}

type SlotChipProps = { day: string; slot: Slot; onEdit: () => void; onRemove: () => void }

/** Press the hours to change them. The small cross shows on hover, on focus, and always on touch screens. */
function SlotChip({ day, slot, onEdit, onRemove }: SlotChipProps) {
  const text = formatRange(slot.start, slot.end)

  return (
    <span className="group relative">
      <button
        type="button"
        aria-label={`Change ${text} on ${day}`}
        onClick={onEdit}
        className="rounded-lg border border-line-strong bg-white px-3 py-[7px] text-13 font-medium whitespace-nowrap text-ink hover:bg-tint"
      >
        {text}
      </button>
      <button
        type="button"
        aria-label={`Remove ${text} on ${day}`}
        onClick={onRemove}
        className="absolute -top-1.5 -right-1.5 grid size-4 place-items-center rounded-full bg-ink text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
      >
        <Icon name="close" size={10} />
      </button>
    </span>
  )
}

type SlotEditorProps = {
  editing: Editing
  others: Slot[]
  onConfirm: (slot: Slot) => void
  onCancel: () => void
}

function SlotEditor({ editing, others, onConfirm, onCancel }: SlotEditorProps) {
  const [{ start, end }, setSlot] = useState(editing.slot)
  const ends = endOptions(start, others)

  /** Keeps the length when the start moves, unless the next hours are in the way. */
  function moveStart(next: number) {
    const possible = endOptions(next, others).map((option) => option.minutes)
    const wanted = next + (end - start)
    setSlot({ start: next, end: possible.includes(wanted) ? wanted : (possible.at(-1) ?? next + 30) })
  }

  return (
    <div className="inline-flex h-[42px] items-center gap-1.5 rounded-[10px] bg-tint px-1.5">
      <TimeSelect
        label="Starts at"
        value={start}
        options={startOptions(others)}
        onChange={moveStart}
        defaultOpen={editing.listOpen}
      />
      <span className="text-13 text-soft">–</span>
      <TimeSelect
        label="Ends at"
        value={end}
        options={ends}
        onChange={(next) => setSlot({ start, end: next })}
      />
      <button
        type="button"
        aria-label="Save these hours"
        onClick={() => onConfirm({ start, end })}
        className="grid size-7 place-items-center rounded-lg bg-ink text-white"
      >
        <Icon name="check" size={15} />
      </button>
      <button
        type="button"
        aria-label="Cancel"
        onClick={onCancel}
        className="grid size-7 place-items-center rounded-lg border border-line bg-white text-soft"
      >
        <Icon name="close" size={13} />
      </button>
    </div>
  )
}
