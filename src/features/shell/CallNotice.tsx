import { Button } from '../../components/Button'
import { CallIcon } from '../../components/CallIcon'
import { Icon } from '../../components/Icon'
import { formatWait } from '../../lib/time'
import { firstNameOf, type Call } from '../bookings/data'

type CallNoticeProps = {
  call: Call
  now: number
  onClose: () => void
  onSnooze: () => void
  onJoin: () => void
}

/** Shown on every dashboard page ten minutes before a call, and again when it starts. */
export function CallNotice({ call, now, onClose, onSnooze, onJoin }: CallNoticeProps) {
  const firstName = firstNameOf(call.person)
  const live = now >= call.start

  return (
    <section
      role="alert"
      className="fixed top-6 right-6 z-40 flex w-[360px] max-w-[calc(100vw-2rem)] gap-3 rounded-2xl border border-line bg-white p-4 shadow-notice motion-safe:animate-[rise_200ms_ease-out] max-sm:right-4"
    >
      <span className="absolute top-4 left-4 grid size-10 place-items-center rounded-full bg-tint text-15 font-semibold">
        {firstName[0]}
      </span>
      <div className="min-w-0 flex-1">
        <div className="ml-[52px] flex flex-col items-start">
          <p
            className={`flex items-center gap-1.5 text-11 font-semibold tracking-[0.037em] ${live ? 'text-danger-ink' : 'text-soft'}`}
          >
            {live && <span className="size-2 rounded-full bg-danger" />}
            {live ? 'LIVE NOW' : `STARTS IN ${formatWait(call.start - now).toUpperCase()}`}
          </p>
          <h2 className="mt-[3px] text-15 font-semibold text-ink">
            {live
              ? `${firstName} is waiting — your call has started`
              : `Your call with ${firstName} is coming up`}
          </h2>
          <p className="mt-[3px] text-12 text-soft">
            {call.person.name} · {call.kind} · {call.minutes} min
          </p>
        </div>
        <div className="mt-3 grid grid-cols-2 items-center gap-2">
          <Button tone="outline" onClick={live ? onClose : onSnooze}>
            {live ? 'Dismiss' : 'Remind me in 5 min'}
          </Button>
          <Button tone={live ? 'danger' : 'dark'} onClick={onJoin}>
            <CallIcon kind={call.kind} />
            {live ? 'Join now' : 'Open lobby'}
          </Button>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-3.5 right-3.5 grid size-5 place-items-center text-faint"
      >
        <Icon name="close" />
      </button>
    </section>
  )
}
