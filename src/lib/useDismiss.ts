import { useEffect, useEffectEvent, type RefObject } from 'react'

/** Closes a small pop-up on Escape, or on a press anywhere outside `root`. */
export function useDismiss(
  open: boolean,
  root: RefObject<HTMLElement | null>,
  close: (byKeyboard: boolean) => void,
) {
  const dismiss = useEffectEvent(close)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) dismiss(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss(true)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, root])
}
