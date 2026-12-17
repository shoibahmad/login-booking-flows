import { Button } from '../../components/Button'
import { Icon } from '../../components/Icon'
import { Select } from '../../components/Select'
import { monthName } from '../../lib/time'
import { recommendedRules, ruleOptions, type DaysOff, type Rules } from './data'
import { shortRange } from './daysOff'

const card = 'rounded-[14px] border border-line bg-white p-5'

type DaysOffCardProps = { daysOff: DaysOff[]; onAdd: () => void; onRemove: (item: DaysOff) => void }

export function DaysOffCard({ daysOff, onAdd, onRemove }: DaysOffCardProps) {
  return (
    <section aria-labelledby="off-title" className={`${card} flex flex-col gap-3`}>
      <h2 id="off-title" className="text-15 font-semibold text-ink">
        Unavailable days
      </h2>
      <p className="text-12 text-soft">
        No one can book you on these days. If your AI agent is on, it still takes brand calls.
      </p>
      {daysOff.map((item) => (
        <div key={item.id} className="flex items-center gap-3.5 rounded-[10px] bg-tint py-2.5 pr-3 pl-[13px]">
          <p className="text-center font-semibold">
            <span className="block text-10 text-faint">{monthName(item.from).slice(0, 3).toUpperCase()}</span>
            <span className="block text-15 text-ink">{shortRange(item)}</span>
          </p>
          <p className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-13 font-semibold text-ink">{item.note}</span>
            <span className="text-12 text-soft">Unavailable all day</span>
          </p>
          <button
            type="button"
            aria-label={`Remove ${item.note}`}
            onClick={() => onRemove(item)}
            className="grid size-3 place-items-center text-faint hover:text-ink"
          >
            <Icon name="close" size={14} className="max-w-none" />
          </button>
        </div>
      ))}
      <Button tone="outline" onClick={onAdd} className="w-full">
        Add unavailable days
      </Button>
    </section>
  )
}

const ruleNames: [keyof Rules, string][] = [
  ['gap', 'Break between calls'],
  ['notice', 'Notice before a booking'],
  ['ahead', 'Book up to'],
]

type RulesCardProps = { rules: Rules; onChange: (rules: Rules) => void; resetLabel?: string }

export function RulesCard({ rules, onChange, resetLabel = 'Reset to recommended' }: RulesCardProps) {
  return (
    <section aria-labelledby="rules-title" className={`${card} flex flex-col items-start gap-3.5`}>
      <h2 id="rules-title" className="text-15 font-semibold text-ink">
        Booking rules
      </h2>
      <p className="text-12 text-soft">Recommended settings — most creators keep these.</p>
      {ruleNames.map(([key, name]) => (
        <div key={key} className="flex w-full items-center justify-between text-13 font-medium">
          {name}
          <Select
            label={name}
            value={rules[key]}
            options={ruleOptions[key]}
            onChange={(value) => onChange({ ...rules, [key]: value })}
            className="gap-1.5 rounded-lg bg-tint px-2.5 py-[7px] text-ink"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange(recommendedRules)}
        className="text-12 font-semibold hover:underline"
      >
        {resetLabel}
      </button>
    </section>
  )
}

export function BarterCard() {
  return (
    <section aria-labelledby="barter-title" className={`${card} flex flex-col gap-2.5 text-12 text-soft`}>
      <h2 id="barter-title" className="text-15 font-semibold text-ink">
        Barter collaborations
      </h2>
      <p>
        Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram
        follower count.
      </p>
      {/* One size down from the design, where this line runs out of the card. */}
      <p className="flex h-[17px] items-center gap-2 font-semibold text-ink">
        <span className="size-2 shrink-0 rounded-full bg-ink" />
        Available to you — under 10,000 Instagram followers
      </p>
      <p>AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
    </section>
  )
}
