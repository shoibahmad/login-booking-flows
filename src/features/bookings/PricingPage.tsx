import { CallIcon } from '../../components/CallIcon'
import { AvailabilityHeader } from './AvailabilityHeader'
import { formatPrice, type CallKind } from './data'

const prices: { kind: CallKind; minutes: number; price: number }[] = [
  { kind: 'Video', minutes: 30, price: 1500 },
  { kind: 'Voice', minutes: 15, price: 800 },
]

/** The design has this tab but no screen for it, so it only lists the prices used elsewhere. */
export function PricingPage() {
  return (
    <>
      <AvailabilityHeader tab="Pricing" />
      <section
        aria-labelledby="prices-title"
        className="mt-6 max-w-[716px] rounded-[14px] border border-line p-6"
      >
        <h2 id="prices-title" className="text-16 font-semibold text-ink">
          Call prices
        </h2>
        <p className="mt-[5px] text-13 text-soft">
          What fans pay for each kind of call. Changing prices isn’t part of this design.
        </p>
        <ul className="mt-4">
          {prices.map(({ kind, minutes, price }) => (
            <li
              key={kind}
              className="flex items-center gap-3 border-b border-line py-3 last:border-0 last:pb-0"
            >
              <span className="grid size-8 place-items-center rounded-lg bg-tint">
                <CallIcon kind={kind} size={15} />
              </span>
              <span className="flex-1 text-14 font-semibold text-ink">
                {kind} call · {minutes} min
              </span>
              <span className="text-15 font-semibold text-ink">{formatPrice(price)}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
