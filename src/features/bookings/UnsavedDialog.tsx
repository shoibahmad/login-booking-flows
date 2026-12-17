import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'

const wording = {
  pricing: {
    text: 'You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost.',
    save: 'Save availability',
    stay: 'Stay on Availability',
  },
  away: {
    text: 'You changed your weekly hours. If you leave now, these changes won’t be saved.',
    save: 'Save and leave',
    stay: 'Keep editing',
  },
}

type UnsavedDialogProps = {
  /** Where the person is heading: the tab next door, or somewhere else. */
  to: keyof typeof wording
  onDiscard: () => void
  onSave: () => void
  onStay: () => void
}

export function UnsavedDialog({ to, onDiscard, onSave, onStay }: UnsavedDialogProps) {
  const { text, save, stay } = wording[to]

  return (
    <Dialog
      labelledBy="unsaved-title"
      onClose={onStay}
      className="w-[440px] rounded-[18px] shadow-dialog backdrop:bg-ink/45"
    >
      <div className="p-6">
        <h2 id="unsaved-title" className="text-18 font-semibold text-ink">
          Save changes to availability?
        </h2>
        <p className="mt-3.5 text-14 leading-[21px] text-soft">{text}</p>
        <div className="mt-3.5 grid grid-cols-2 items-start gap-2.5">
          <Button tone="outline" size="md" onClick={onDiscard}>
            Discard
          </Button>
          <Button size="md" onClick={onSave}>
            {save}
          </Button>
        </div>
        <button
          type="button"
          onClick={onStay}
          className="mx-auto mt-3.5 block text-13 font-semibold hover:underline"
        >
          {stay}
        </button>
      </div>
    </Dialog>
  )
}
