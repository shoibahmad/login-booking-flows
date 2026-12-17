import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'

type DialogProps = {
  onClose: () => void
  /** Id of the heading that names the dialog. */
  labelledBy: string
  /** `center` is a pop-up; `side` is a panel fixed to the right edge. */
  placement?: keyof typeof placements
  className?: string
  /** Distance from the top of the window. Centred when absent. */
  top?: number
  children: ReactNode
}

const placements = {
  center:
    'm-auto max-h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] motion-safe:animate-[pop_160ms_ease-out]',
  side: 'my-0 mr-0 ml-auto h-dvh max-h-none max-w-full motion-safe:animate-[slide_220ms_ease-out]',
}

/**
 * Built on the native dialog element, which keeps focus inside, closes on Escape and gives focus
 * back to the button that opened it. Render it only while it is open.
 */
export function Dialog({
  onClose,
  labelledBy,
  placement = 'center',
  className = '',
  top,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  // A layout effect closes the dialog while it is still on the page. Only then does the browser
  // hand the focus back.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) {
      dialog.showModal()
      // Start on the marked field, or on the dialog itself so that no button looks pressed.
      const first = dialog.querySelector<HTMLElement>('[data-autofocus]') ?? dialog
      first.focus()
    }
    return () => dialog?.close()
  }, [])

  const style: CSSProperties | undefined = top === undefined ? undefined : { marginTop: top }

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-labelledby={labelledBy}
      style={style}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // The dialog element itself is only hit when the click lands on the dimmed backdrop.
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      className={`overflow-y-auto bg-white p-0 text-body outline-none ${placements[placement]} ${className}`}
    >
      {children}
    </dialog>
  )
}
