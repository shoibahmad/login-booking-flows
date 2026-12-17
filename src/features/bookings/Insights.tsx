import { Button } from '../../components/Button'
import { Icon } from '../../components/Icon'
import { Pill } from '../../components/Pill'
import { formatTime, formatWait, minute } from '../../lib/time'
import { useCopy } from '../../lib/useCopy'
import { lobbyTime, stageOf } from './calls'
import { firstNameOf, type Call } from './data'

const totals = ['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings']

/** The four numbers at the top of the page. */
export function Totals() {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-4 xl:mr-[7px] xl:grid-cols-4">
      {totals.map((name) => (
        <li key={name} className="rounded-[7px] border border-[#ededed] bg-white p-2.5">
          <div className="flex h-16 gap-[5px] rounded bg-[#f5f5f5] p-1.5">
            <span className="grid size-[19px] shrink-0 place-items-center rounded bg-[#e5deeb] text-[#613584]">
              <Icon name="live" size={17} />
            </span>
            <div className="min-w-0 pt-px">
              <p className="text-15 text-[#757575] max-sm:text-12 max-sm:leading-5">{name}</p>
              <p className="mt-px text-18 font-semibold text-black">1,000</p>
            </div>
          </div>
          <p className="mt-[21px] mb-1.5 flex items-center gap-[5px] pl-0.5 text-16 text-[#929292] max-sm:text-12 max-sm:leading-[21px]">
            <Icon name="trend" size={18} className="text-[#393]" />
            <span>
              <span className="font-medium text-[#393]">+12</span> from last week
            </span>
          </p>
        </li>
      ))}
    </ul>
  )
}

type NextCallProps = { call: Call | undefined; now: number; onJoin: () => void }

/** Follows the next call from hours away, to the open lobby, to live. */
export function NextCall({ call, now, onJoin }: NextCallProps) {
  if (!call) {
    return (
      <section className="rounded-[14px] bg-ink p-5 text-12 text-on-dark">
        <Pill tone="dark">Next call</Pill>
        <p className="mt-3.5 text-15 font-semibold text-white">No calls coming up</p>
        <p className="mt-[3px]">Accept a request and it shows up here.</p>
      </section>
    )
  }

  const stage = stageOf(call, now)
  const firstName = firstNameOf(call.person)
  const started = Math.floor((now - call.start) / minute)

  return (
    <section aria-label="Next call" className="rounded-[14px] bg-ink p-5">
      <div className="flex items-center justify-between">
        <Pill tone="dark">{stage === 'live' ? 'Live now' : 'Next call'}</Pill>
        <p className="text-12 font-medium text-on-dark">
          {stage !== 'live' && `in ${formatWait(call.start - now)}`}
          {stage === 'live' && (started === 0 ? 'Just started' : `Started ${started} min ago`)}
        </p>
      </div>
      <div className="mt-3.5 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-panel text-15 font-semibold text-white">
          {firstName[0]}
        </span>
        <div>
          <p className="text-15 font-semibold text-white">{call.person.name}</p>
          <p className="mt-[3px] text-12 text-on-dark">
            {formatCallDay(call, now)} · {formatTime(call.start)} · {call.kind} · {call.minutes} min
          </p>
        </div>
      </div>
      {stage === 'waiting' ? (
        <Button disabled className="mt-3.5 w-full disabled:bg-panel! disabled:text-on-dark!">
          Opens at {formatTime(lobbyTime(call))}
        </Button>
      ) : (
        <Button
          tone={stage === 'live' ? 'danger' : 'light'}
          onClick={onJoin}
          className="mt-3.5 w-full focus-visible:outline-white"
        >
          {stage === 'live' ? 'Join now' : 'Join call'}
        </Button>
      )}
      <p className="mt-3.5 text-11 text-faint">
        {stage === 'waiting' && 'You can join 10 minutes before the call.'}
        {stage === 'soon' && `Check your camera and mic in the lobby before ${firstName} joins.`}
        {stage === 'live' && `${firstName} is waiting for you.`}
      </p>
    </section>
  )
}

const formatCallDay = (call: Call, now: number) =>
  new Date(call.start).getUTCDate() === new Date(now).getUTCDate()
    ? 'Today'
    : new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }).format(call.start)

export function AgentCard({ onOpen }: { onOpen: () => void }) {
  return (
    <section
      aria-label="AI agent"
      className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3"
    >
      <Icon name="sparkles" className="text-ink" />
      <p className="max-w-[200px] flex-1 text-13 font-medium text-ink">
        Your AI agent spoke with 2 brands — Zomato and Lenskart
      </p>
      <button
        type="button"
        onClick={onOpen}
        className="ml-auto flex items-center gap-1 text-13 font-semibold whitespace-nowrap text-ink hover:underline"
      >
        View all
        <Icon name="chevronRight" size={12} />
      </button>
    </section>
  )
}

/** Three more numbers that two of the design's screens show above the next call. */
export function MonthCards({ waiting }: { waiting: string }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-4">
      {[
        {
          icon: 'bell' as const,
          name: 'Needs your response',
          value: waiting,
          note: '2 from fans · 2 from brands',
        },
        { icon: 'calendar' as const, name: 'Upcoming this week', value: '05', note: 'Next: Today, 4:00 PM' },
      ].map((item) => (
        <section key={item.name} className="rounded-[14px] border border-line bg-white px-3 py-3">
          <h3 className="flex items-center gap-2 text-13 font-medium text-soft">
            <Icon name={item.icon} />
            {item.name}
          </h3>
          <p className="mt-2 text-24 font-semibold text-ink">{item.value}</p>
          <p className="mt-2 text-12 text-faint">{item.note}</p>
        </section>
      ))}
      <section className="col-span-2 rounded-[14px] border border-line bg-white p-5">
        <h3 className="flex items-center gap-2 text-13 font-medium text-soft">
          <Icon name="wallet" />
          Earned from calls · Oct
        </h3>
        <p className="mt-2 text-24 font-semibold text-ink">₹24,300</p>
        <p className="mt-2 text-12 text-faint">+18% vs September</p>
      </section>
    </div>
  )
}

export function LinkCard({ link, onPreview }: { link: string; onPreview: () => void }) {
  const [copied, copy] = useCopy(link)

  return (
    <section aria-labelledby="link-title" className="rounded-[14px] border border-line bg-white p-5">
      <h2 id="link-title" className="text-14 font-semibold text-ink">
        Your booking link
      </h2>
      <p className="mt-[13px] text-12 leading-[17px] text-soft">
        One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same hours and
        tell us who they are when booking.
      </p>
      <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-tint py-1.5 pr-1.5 pl-3">
        <Icon name="link" size={14} className="text-soft" />
        <span className="flex-1 truncate text-13 font-medium text-ink">{link}</span>
        <Button tone="outline" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <button
        type="button"
        onClick={onPreview}
        className="mt-3 flex items-center gap-1 text-12 font-medium hover:underline"
      >
        <Icon name="arrowUpRight" size={12} />
        Preview booking page
      </button>
    </section>
  )
}
