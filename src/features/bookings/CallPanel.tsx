import type { ReactNode } from 'react'
import { Button } from '../../components/Button'
import { CallIcon } from '../../components/CallIcon'
import { Dialog } from '../../components/Dialog'
import { Icon } from '../../components/Icon'
import { Pill } from '../../components/Pill'
import { formatDay, formatSpan } from '../../lib/time'
import { firstNameOf, formatPrice, isRequest, type Call, type CallRequest } from './data'
import { Avatar } from './people'

type CallPanelProps = {
  call: Call | CallRequest
  /** IST, from "Asia/Kolkata (IST)". */
  zone: string
  photo?: boolean
  onClose: () => void
  /** The two buttons at the foot. */
  children: ReactNode
}

/** Slides in from the right with everything about one request or one booked call. */
export function CallPanel({ call, zone, photo, onClose, children }: CallPanelProps) {
  const { person, kind, minutes, price, start } = call
  const request = isRequest(call) ? call : undefined
  const firstName = firstNameOf(person)

  return (
    <Dialog
      labelledBy="panel-title"
      placement="side"
      onClose={onClose}
      className="w-[500px] rounded-l-2xl shadow-drawer backdrop:bg-ink/22"
    >
      <div className="flex min-h-full flex-col px-5 py-7 sm:px-7">
        <div className="relative flex gap-3.5 border-b border-line pb-5">
          <Avatar person={person} photo={photo} className="size-[52px] text-20" />
          <div>
            <h2 id="panel-title" className="text-19 font-semibold text-ink">
              {person.name}
            </h2>
            <p className="mt-1 text-13 text-soft">
              {person.handle} · {request?.since ?? 'Booked call'}
            </p>
            {request && (
              <p className="mt-1 flex flex-wrap gap-1.5">
                <Pill>{request.history}</Pill>
                <Pill tone="warn">
                  <Icon name="clock" size={11} />
                  Respond in {request.answerIn}h
                </Pill>
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute top-0.5 -right-0.5 grid size-[18px] place-items-center text-soft"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <ul className="mt-5 flex flex-col gap-3.5">
          <Fact
            icon={<CallIcon kind={kind} size={15} />}
            name="Call"
            value={`${kind} call · ${minutes} min`}
          />
          <Fact
            icon={<Icon name="calendar" size={15} />}
            name="When"
            value={`${formatDay(start)} · ${formatSpan(start, minutes)} ${zone}`}
            note={
              request && request.rivals > 0
                ? `${request.rivals} other ${request.rivals === 1 ? 'request' : 'requests'} for this time — the first one you accept gets the slot`
                : undefined
            }
          />
          <Fact
            icon={<Icon name="wallet" size={15} />}
            name="Payment"
            value={`${formatPrice(price)} paid`}
            note={
              request
                ? `Held safely until you accept. Refunded to ${firstName} automatically if you decline.`
                : `Refunded to ${firstName} automatically if you cancel.`
            }
          />
        </ul>

        {request && (
          <div className="mt-[19px] rounded-xl bg-tint px-4 py-3.5">
            <h3 className="text-12 font-semibold text-soft">Message from {firstName}</h3>
            <p className="mt-1.5 text-14 leading-[21px]">“{request.message}”</p>
          </div>
        )}

        <div className="mt-auto flex items-center justify-end gap-2.5 pt-8">
          <div className="absolute right-5 bottom-[86px] left-5 border-t border-line sm:right-7 sm:left-7" />
          {children}
        </div>
      </div>
    </Dialog>
  )
}

function Fact({ icon, name, value, note }: { icon: ReactNode; name: string; value: string; note?: string }) {
  return (
    <li className="flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-tint">{icon}</span>
      <div>
        <p className="text-12 text-soft">{name}</p>
        <p className="mt-0.5 text-14 font-semibold text-ink">{value}</p>
        {note && <p className="mt-[3px] text-12 leading-[17px] text-faint">{note}</p>}
      </div>
    </li>
  )
}

export function PanelButtons({
  no,
  yes,
  onNo,
  onYes,
}: {
  no: string
  yes: string
  onNo: () => void
  onYes: () => void
}) {
  return (
    <>
      <Button tone="outline" size="md" onClick={onNo} className="border-danger! text-danger!">
        {no}
      </Button>
      <Button size="md" onClick={onYes}>
        {yes}
      </Button>
    </>
  )
}
