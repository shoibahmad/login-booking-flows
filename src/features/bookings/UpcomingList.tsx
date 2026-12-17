import { Button } from '../../components/Button'
import { CallIcon } from '../../components/CallIcon'
import { Icon } from '../../components/Icon'
import { Menu } from '../../components/Menu'
import { Pill } from '../../components/Pill'
import { dateOf, formatSpan, formatWait, startOfDay, weekdayName } from '../../lib/time'
import { stageOf } from './calls'
import { formatPrice, type Call } from './data'
import { Avatar } from './people'

type UpcomingListProps = {
  calls: Call[]
  now: number
  photos?: boolean
  onJoin: () => void
  onOpen: (call: Call) => void
  onCancel: (call: Call) => void
}

export function UpcomingList({ calls, now, photos = true, onJoin, onOpen, onCancel }: UpcomingListProps) {
  if (calls.length === 0) {
    return (
      <p className="rounded-[14px] border border-line px-5 py-8 text-center text-14 text-soft">
        No upcoming calls. Accepted requests show up here.
      </p>
    )
  }

  return (
    <ul className="rounded-[14px] border border-line bg-white">
      {calls.map((call) => {
        const { person, kind, minutes, price, start } = call
        const today = startOfDay(start) === startOfDay(now)
        const stage = stageOf(call, now)

        return (
          <li
            key={call.id}
            className="flex flex-wrap items-center gap-4 border-b border-line px-5 py-4 last:border-0 sm:flex-nowrap"
          >
            <p
              className={`flex h-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[10px] font-semibold ${
                photos ? 'w-[54px]' : 'w-14'
              } ${today ? 'bg-ink text-white' : 'bg-tint text-ink'}`}
            >
              <span className={`text-10 tracking-[0.05em] ${today ? 'text-on-dark' : 'text-faint'}`}>
                {today ? 'TODAY' : weekdayName(start).slice(0, 3).toUpperCase()}
              </span>
              <span className="text-18">{dateOf(start)}</span>
            </p>
            <div className="flex min-w-0 flex-1 gap-2 max-sm:basis-[calc(100%-4.5rem)]">
              <Avatar person={person} photo={photos} />
              <div className="min-w-0">
                <h3 className="text-14 font-semibold text-ink">{person.name}</h3>
                <p className="mt-1 flex items-center gap-2 text-13 text-soft">
                  <CallIcon kind={kind} size={13} />
                  {formatSpan(start, minutes)} · {kind} · {minutes} min · {formatPrice(price)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 max-sm:ml-auto">
              {stage === 'live' && (
                <>
                  <Pill tone="danger" className="h-7 text-12">
                    <span className="size-1.5 rounded-full bg-danger" />
                    Live
                  </Pill>
                  <Button tone="danger" onClick={onJoin}>
                    <CallIcon kind={kind} />
                    Join now
                  </Button>
                </>
              )}
              {stage === 'soon' && (
                <>
                  <Pill tone="good" className="h-7 text-12">
                    <Icon name="clock" size={12} />
                    Starts in {formatWait(start - now)}
                  </Pill>
                  <Button onClick={onJoin}>
                    <CallIcon kind={kind} />
                    Join
                  </Button>
                </>
              )}
              {stage === 'waiting' && today && (
                <Pill tone="white" className="h-7 text-12">
                  <Icon name="clock" size={12} />
                  Starts in {formatWait(start - now)}
                </Pill>
              )}
              {stage === 'waiting' && !today && (
                <Button tone="outline" onClick={() => onOpen(call)}>
                  Details
                </Button>
              )}
              <Menu
                label={`More for ${person.name}`}
                placement="top-full right-0"
                buttonClassName="grid h-[34px] w-[34px] place-items-center rounded-lg hover:bg-tint"
                button={<Icon name="more" className="translate-y-[3px]" />}
                items={[
                  { label: 'View details', onSelect: () => onOpen(call) },
                  { label: 'Cancel call', danger: true, onSelect: () => onCancel(call) },
                ]}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
