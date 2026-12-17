import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Icon } from '../../components/Icon'
import { formatMinutes } from '../../lib/time'
import { useDismiss } from '../../lib/useDismiss'
import type { TimeOption } from './hours'

type TimeSelectProps = {
  label: string
  value: number
  options: TimeOption[]
  onChange: (minutes: number) => void
  defaultOpen?: boolean
}

const rowHeight = 33

/** The half-hour list from the design. Works with the mouse and with the arrow keys. */
export function TimeSelect({ label, value, options, onChange, defaultOpen = false }: TimeSelectProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(defaultOpen)
  const [active, setActive] = useState(value)
  const hasTaken = options.some((option) => option.inUse)

  useDismiss(open, root, () => setOpen(false))

  // Keeps the marked time in view, with two earlier ones above it.
  useEffect(() => {
    const index = options.findIndex((option) => option.minutes === active)
    if (open && list.current) list.current.scrollTop = (index - 2) * rowHeight
  }, [open, active, options])

  function choose(minutes: number) {
    onChange(minutes)
    setActive(minutes)
    setOpen(false)
  }

  function pressKey(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      const free = options.filter((option) => !option.inUse)
      const index = free.findIndex((option) => option.minutes === active)
      setActive(free[index + (event.key === 'ArrowDown' ? 1 : -1)]?.minutes ?? active)
    }
    if ((event.key === 'Enter' || event.key === ' ') && open) {
      event.preventDefault()
      choose(active)
    }
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={pressKey}
        className={`flex h-[33px] w-[92px] items-center justify-between rounded-lg bg-white px-[11px] text-13 font-medium text-ink ${
          open ? 'h-[34px]! inset-ring-[1.5px] inset-ring-ink' : 'inset-ring inset-ring-line'
        }`}
      >
        {formatMinutes(value)}
        <Icon name="chevronDown" size={11} className="text-soft" />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+var(--time-list-gap,6px))] left-0 z-30 w-[190px] rounded-[10px] border border-line bg-white p-1.5 shadow-menu">
          <div
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            className="flex max-h-[196px] flex-col gap-0.5 overflow-y-auto [scrollbar-width:none]"
          >
            {options.map(({ minutes, inUse }) => (
              <div
                key={minutes}
                id={`${id}-${minutes}`}
                role="option"
                aria-selected={minutes === value}
                aria-disabled={inUse || undefined}
                onClick={() => !inUse && choose(minutes)}
                className={`flex h-[31px] shrink-0 items-center justify-between rounded-md px-2.5 text-13 ${
                  inUse
                    ? 'text-off'
                    : minutes === value
                      ? 'bg-tint font-medium text-ink'
                      : `text-ink hover:bg-tint ${minutes === active ? 'bg-tint' : ''}`
                }`}
              >
                {formatMinutes(minutes)}
                {inUse && <span className="text-10 font-medium">In use</span>}
                {minutes === value && <Icon name="check" size={13} />}
              </div>
            ))}
          </div>
          {hasTaken && (
            <p className="mt-0.5 border-t border-line pt-0.5 pb-[5px] text-11 text-faint">
              Times already in your hours are greyed out.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
