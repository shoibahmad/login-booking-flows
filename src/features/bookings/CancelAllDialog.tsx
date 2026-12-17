import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import type { Call } from './data'

type CancelAllDialogProps = { calls: Call[]; onConfirm: () => void; onClose: () => void }

/** Not drawn in the design. Cancelling everything is a big step, so it asks first. */
export function CancelAllDialog({ calls, onConfirm, onClose }: CancelAllDialogProps) {
  const names = new Intl.ListFormat('en-GB').format(calls.map((call) => call.person.name))

  return (
    <Dialog
      labelledBy="cancel-all-title"
      onClose={onClose}
      className="w-[440px] rounded-[18px] shadow-dialog backdrop:bg-ink/45"
    >
      <div className="p-6">
        <h2 id="cancel-all-title" className="text-18 font-semibold text-ink">
          Cancel {calls.length === 1 ? 'your upcoming call' : `all ${calls.length} upcoming calls`}?
        </h2>
        <p className="mt-3.5 text-14 leading-[21px] text-soft">
          {names} will be told and refunded in full. They’ll get your booking link to pick another time.
        </p>
        <div className="mt-3.5 grid grid-cols-2 items-start gap-2.5">
          <Button tone="outline" size="md" onClick={onClose}>
            Keep calls
          </Button>
          <Button tone="danger" size="md" onClick={onConfirm}>
            Cancel calls
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
