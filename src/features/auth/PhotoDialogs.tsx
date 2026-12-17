import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import { Icon } from '../../components/Icon'
import { useScale } from '../../lib/useScale'
import { circleSize, cutOut, keepInCircle, shownSize, viewSize, zoomRange, type Crop } from './cropPhoto'

type PhotoDialogProps = {
  title: string
  note: string
  action: string
  onAction: () => void
  onCancel: () => void
  top?: number
  children: ReactNode
}

function PhotoDialog({ title, note, action, onAction, onCancel, top, children }: PhotoDialogProps) {
  const titleId = useId()

  return (
    <Dialog
      labelledBy={titleId}
      onClose={onCancel}
      top={top}
      className="w-[440px] rounded-[20px] font-inter shadow-photo backdrop:bg-white/17"
    >
      <div className="flex flex-col gap-5 p-8">
        <h2 id={titleId} className="-mb-px text-center text-[22px] leading-[28px] font-bold">
          {title}
        </h2>
        <p className="text-center text-13 leading-4 text-soft">{note}</p>
        {children}
        <div className="flex items-center gap-3">
          <button type="button" onClick={onCancel} className="h-12 w-[158px] text-14 font-medium text-soft">
            Cancel
          </button>
          <Button size="lg" onClick={onAction} className="flex-1 font-medium!">
            {action}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}

type CropPhotoDialogProps = {
  photo: HTMLImageElement
  top?: number
  onSave: (photo: string) => void
  onCancel: () => void
}

export function CropPhotoDialog({ photo, top, onSave, onCancel }: CropPhotoDialogProps) {
  const natural = { width: photo.naturalWidth, height: photo.naturalHeight }
  const [crop, setCrop] = useState<Crop>({ zoom: zoomRange.start, x: 0, y: 0 })
  const dragFrom = useRef<{ x: number; y: number }>(undefined)
  // The crop is worked out at the design's size. On narrow phones the whole picture is scaled down.
  const [view, scale] = useScale(viewSize)
  const { width, height } = shownSize(natural, crop.zoom)

  const change = (changes: Partial<Crop>) => setCrop(keepInCircle(natural, { ...crop, ...changes }))

  function startDrag(event: PointerEvent) {
    event.currentTarget.setPointerCapture(event.pointerId)
    dragFrom.current = { x: event.clientX / scale - crop.x, y: event.clientY / scale - crop.y }
  }

  function drag(event: PointerEvent) {
    const from = dragFrom.current
    if (from) change({ x: event.clientX / scale - from.x, y: event.clientY / scale - from.y })
  }

  function moveWithKeys(event: KeyboardEvent) {
    const step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[event.key]
    if (!step) return
    event.preventDefault()
    change({ x: crop.x + step[0], y: crop.y + step[1] })
  }

  return (
    <PhotoDialog
      title="Crop your photo"
      note="For best results, use a PNG or JPG image at least 300 × 300px."
      action="Save Photo"
      onAction={() => onSave(cutOut(photo, crop))}
      onCancel={onCancel}
      top={top}
    >
      <div
        ref={view}
        role="img"
        tabIndex={0}
        aria-label="Your photo. Drag it, or use the arrow keys, to choose what shows in the circle."
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={() => (dragFrom.current = undefined)}
        onPointerCancel={() => (dragFrom.current = undefined)}
        onKeyDown={moveWithKeys}
        className="relative aspect-square cursor-grab touch-none overflow-hidden rounded-xl bg-sand active:cursor-grabbing"
      >
        <img
          src={photo.src}
          alt=""
          draggable={false}
          className="absolute top-1/2 left-1/2 max-w-none"
          style={{
            width,
            height,
            transform: `translate(-50%, -50%) scale(${scale}) translate(${crop.x}px, ${crop.y}px)`,
          }}
        />
        <div className="absolute inset-0 bg-black/30" />
        <div
          className="absolute top-1/2 left-1/2 -translate-1/2 rounded-full border-2 border-white"
          style={{ width: circleSize * scale, height: circleSize * scale }}
        />
      </div>
      <div className="flex h-5 items-center gap-3.5">
        <Icon name="image" />
        <input
          type="range"
          aria-label="Zoom"
          min={zoomRange.min}
          max={zoomRange.max}
          step={0.01}
          value={crop.zoom}
          onChange={(event) => change({ zoom: event.target.valueAsNumber })}
          className="slider min-w-0 flex-1"
        />
        <Icon name="image" size={20} />
      </div>
    </PhotoDialog>
  )
}

type UploadFailedDialogProps = { top?: number; onRetry: () => void; onCancel: () => void }

export function UploadFailedDialog({ top, onRetry, onCancel }: UploadFailedDialogProps) {
  return (
    <PhotoDialog
      title="Upload failed"
      note="Check your connection and try again."
      action="Try Again"
      onAction={onRetry}
      onCancel={onCancel}
      top={top}
    >
      <div className="flex aspect-square flex-col items-center gap-3.5 rounded-xl bg-sand pt-[140px]">
        <span className="grid size-14 place-items-center rounded-full bg-white">
          <Icon name="warning" size={28} />
        </span>
        <p className="text-14 leading-[17px] font-medium">Upload failed</p>
      </div>
    </PhotoDialog>
  )
}
