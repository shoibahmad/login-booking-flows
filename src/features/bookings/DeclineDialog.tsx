import { useId, useState } from 'react'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { Dialog } from '../../components/Dialog'
import { Icon } from '../../components/Icon'
import { formatDay, formatTime } from '../../lib/time'
import { firstNameOf, formatPrice, type CallRequest } from './data'

const reasons = ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other']
const longest = 300

export type Decline = { reason: string; message: string; sendLink: boolean }

type DeclineDialogProps = {
  request: CallRequest
  top?: number
  onDecline: (answer: Decline) => void
  onClose: () => void
}

export function DeclineDialog({ request, top, onDecline, onClose }: DeclineDialogProps) {
  const id = useId()
  const [reason, setReason] = useState(reasons[0])
  const [message, setMessage] = useState('')
  const [sendLink, setSendLink] = useState(true)
  const { person, start, kind, minutes, price } = request
  const firstName = firstNameOf(person)

  return (
    <Dialog
      labelledBy={`${id}-title`}
      onClose={onClose}
      top={top}
      className="w-[560px] rounded-[18px] shadow-dialog backdrop:bg-ink/45"
    >
      <form
        className="flex flex-col gap-[18px] p-5 sm:p-7"
        onSubmit={(event) => {
          event.preventDefault()
          onDecline({ reason, message: message.trim(), sendLink })
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id={`${id}-title`} className="text-19 font-semibold text-ink">
              Decline {firstName}’s request?
            </h2>
            <p className="mt-[3px] text-13 text-soft">
              {formatDay(start)} · {formatTime(start)} · {kind} · {minutes} min · {formatPrice(price)}
            </p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="-mr-0.5 text-soft">
            <Icon name="close" size={17} />
          </button>
        </div>

        <fieldset>
          <legend className="mb-2 text-13 font-semibold">Reason</legend>
          <div className="flex flex-wrap items-start gap-2">
            {reasons.map((item) => (
              <label
                key={item}
                className={`rounded-full px-3 py-[7px] text-13 font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${
                  item === reason ? 'bg-ink text-white' : 'border border-line bg-white hover:bg-tint'
                }`}
              >
                <input
                  type="radio"
                  name="reason"
                  checked={item === reason}
                  onChange={() => setReason(item)}
                  className="sr-only"
                />
                {item}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor={`${id}-message`} className="block text-13 font-semibold">
            Message for {firstName} <span className="font-normal text-soft">&nbsp;(optional)</span>
          </label>
          <p id={`${id}-help`} className="mt-[7px] text-12 text-soft">
            {firstName} will see this. A short note on why helps.
          </p>
          <div className="relative mt-1.5">
            <textarea
              id={`${id}-message`}
              aria-describedby={`${id}-help`}
              rows={3}
              maxLength={longest}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={`e.g. “So sorry ${firstName}, I’m travelling that day — would love to chat another time!”`}
              className="block h-[91px] w-full resize-none rounded-[10px] bg-white px-[19px] pt-[13px] pb-6 text-14 leading-[21px] text-ink inset-ring inset-ring-line outline-none placeholder:text-[#a09fa8] focus:inset-ring-[1.5px] focus:inset-ring-ink"
              // The design opens with this field ready to type in.
              data-autofocus
            />
            <span className="absolute right-4 bottom-[11px] text-11 text-faint">
              {message.length} / {longest}
            </span>
          </div>
        </div>

        <label className="flex gap-2.5">
          <Checkbox checked={sendLink} onChange={() => setSendLink(!sendLink)} />
          <span>
            <span className="block text-14 font-medium text-ink">
              Send my booking link so {firstName} can pick another time
            </span>
            <span className="mt-0.5 block text-12 text-soft">
              They’ll see your open times for the next 30 days.
            </span>
          </span>
        </label>

        <p className="flex items-center gap-2 rounded-[10px] bg-tint px-3 py-2.5 text-12 leading-[17px]">
          <Icon name="wallet" size={14} />
          {firstName} gets {person.their} {formatPrice(price)} back automatically. The slot opens up for
          others.
        </p>

        <div className="flex items-start justify-end gap-2.5">
          <Button tone="outline" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" tone="danger" size="md">
            Decline request
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
