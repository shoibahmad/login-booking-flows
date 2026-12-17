import { useLayoutEffect, useRef, useState } from 'react'

/** For content drawn at a fixed width: how much to scale it so it fills the element it sits in. */
export function useScale(drawnWidth: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const measure = () => setScale(element.clientWidth / drawnWidth || 1)
    const observer = new ResizeObserver(measure)
    measure()
    observer.observe(element)
    return () => observer.disconnect()
  }, [drawnWidth])

  return [ref, scale] as const
}
