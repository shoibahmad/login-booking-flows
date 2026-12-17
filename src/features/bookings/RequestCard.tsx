import { Button } from '../../components/Button'
import { CallIcon } from '../../components/CallIcon'
import { Icon } from '../../components/Icon'
import { Pill } from '../../components/Pill'
import { formatDay, formatSpan } from '../../lib/time'
import { formatPrice, type CallRequest } from './data'
import { Avatar } from './people'

/** What the design adds to or leaves out of the cards from screen to screen. */
export type CardLook = { photos?: boolean; quotes?: boolean; rivals?: 'tint' | 'white' | 'hidden' }

type RequestCardProps = {
  request: CallRequest
  look?: CardLook
  selected?: boolean
  onOpen: () => void
  onAccept: () => void
  onDecline: () => void
}

export function RequestCard({
  request,
  look = {},
  selected = false,
  onOpen,
  onAccept,
  onDecline,
}: RequestCardProps) {
  const { photos = true, quotes = false, rivals = 'tint' } = look
  const { person, kind, minutes, price, start, history, answerIn, quote } = request

  return (
    <li
      className={`rounded-[14px] bg-white p-5 ${selected ? 'border-2 border-ink' : 'border border-line'}`}
      aria-label={`Request from ${person.name}`}
    >
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-2">
        <div className="flex gap-2">
          <Avatar person={person} photo={photos} />
          <div>
            <div className="flex h-[22px] items-center gap-2">
              <h3 className="text-15 font-semibold text-ink">{person.name}</h3>
              <Pill tone="white">
                <CallIcon kind={kind} size={12} />
                {kind} · {minutes} min
              </Pill>
            </div>
            <p className="mt-1 text-13 text-soft">
              {person.handle} · {history}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 max-sm:flex-row max-sm:items-center max-sm:pl-8">
          <p className="text-15 font-semibold text-ink">{formatPrice(price)}</p>
          <Pill tone="warn">
            <Icon name="clock" size={11} />
            Respond in {answerIn}h
          </Pill>
        </div>
      </div>

      <p className="mt-3.5 flex items-center gap-1.5 text-13 font-medium">
        <Icon name="calendar" size={14} className="text-soft" />
        {formatDay(start)} · {formatSpan(start, minutes)}
      </p>
      {request.rivals > 0 && rivals !== 'hidden' && (
        <p
          className={`mt-2 flex w-fit items-center gap-1.5 rounded-md px-2 py-1 text-11 font-medium ${
            rivals === 'tint' ? 'bg-tint' : 'bg-white'
          }`}
        >
          <Icon name="clock" size={11} />
          {request.rivals} other {request.rivals === 1 ? 'request' : 'requests'} for this time · the first one
          you accept gets the slot
        </p>
      )}
      {quotes && <p className="mt-[9px] text-13 leading-[18px] text-soft">"{quote}"</p>}

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="flex items-center gap-1 text-13 font-medium hover:underline"
        >
          View details
          <Icon name="chevronRight" size={12} />
        </button>
        <div className="flex items-center gap-2.5">
          <Button tone="outline" onClick={onDecline}>
            Decline
          </Button>
          <Button onClick={onAccept}>
            {quotes && <Icon name="check" size={15} />}
            Accept
          </Button>
        </div>
      </div>
    </li>
  )
}
