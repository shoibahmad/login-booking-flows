import { useEffect, useState } from 'react'

/** Copies a web address. `copied` stays true for two seconds, so the button can say so. */
export function useCopy(address: string): [copied: boolean, copy: () => void] {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  return [
    copied,
    () =>
      navigator.clipboard?.writeText(`https://${address}`).then(
        () => setCopied(true),
        () => {},
      ),
  ]
}
