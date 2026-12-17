import { useState, type RefObject } from 'react'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { formatRange, listDays, weekdays } from '../../lib/time'
import { useDismiss } from '../../lib/useDismiss'
import { copyLabel, copyTargets, type WeeklyHours } from './hours'

type CopyHoursProps = {
  week: WeeklyHours
  from: number
  /** The row this belongs to. Presses inside it do not close the pop-up. */
  row: RefObject<HTMLElement | null>
  onCopy: (days: number[]) => void
  /** `returnFocus` is false when the person pressed somewhere else on the page. */
  onClose: (returnFocus: boolean) => void
}

export function CopyHours({ week, from, row, onCopy, onClose }: CopyHoursProps) {
  const [targets, setTargets] = useState(() => copyTargets(week, from))
  const picked = targets.filter((target) => target.picked)
  const same = targets.filter((target) => target.same)

  useDismiss(true, row, onClose)

  return (
    <div
      role="dialog"
      aria-labelledby="copy-title"
      className="absolute top-[calc(50%+var(--copy-list-gap,16px))] right-0 z-30 w-[280px] rounded-xl border border-line bg-white p-4 shadow-[0_8px_24px_rgb(0_0_0/0.16)]"
    >
      <h3 id="copy-title" className="text-14 font-semibold text-ink">
        Copy {weekdays[from]}’s hours to
      </h3>
      <p className="mt-2.5 text-12 text-soft">
        {week[from].slots.map(({ start, end }) => formatRange(start, end)).join(', ')}
      </p>
      {same.length > 0 && (
        <p className="mt-2.5 rounded-lg bg-tint px-2.5 py-2 text-12">
          {listDays(same.map((target) => target.name))} already {same.length === 1 ? 'has' : 'have'} these
          hours — nothing to copy there.
        </p>
      )}
      <ul className="my-[5px]">
        {targets.map((target) => (
          <li key={target.name}>
            <label
              className={`flex h-9 items-center gap-2.5 text-13 font-medium ${target.same ? 'text-faint' : ''}`}
            >
              <Checkbox
                checked={target.picked || target.same}
                disabled={target.same}
                onChange={() =>
                  setTargets(
                    targets.map((item) => (item === target ? { ...item, picked: !item.picked } : item)),
                  )
                }
              />
              {target.name}
              <span className="ml-auto text-11 text-faint">
                {target.same ? 'Same hours' : target.off ? 'Turns it on' : ''}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p className="text-11 text-faint">Replaces the hours on the days you pick.</p>
      <div className="mt-2.5 flex items-start justify-end gap-2">
        <Button tone="outline" onClick={() => onClose(true)}>
          Cancel
        </Button>
        <Button disabled={picked.length === 0} onClick={() => onCopy(picked.map((target) => target.index))}>
          {copyLabel(picked.map((target) => target.name))}
        </Button>
      </div>
    </div>
  )
}
