import { useEffect, useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { ToastContext, type ToastMessage } from './toastContext'

const tones = { good: 'bg-good', refund: 'bg-[#1a9e58]', plain: 'bg-ink' }

type ToastProviderProps = { initial?: ToastMessage; children: ReactNode }

/** Shows one short message at a time at the bottom of the window. */
export function ToastProvider({ initial, children }: ToastProviderProps) {
  const [message, show] = useState(initial)

  useEffect(() => {
    // Messages that are part of a screen in the list stay put.
    if (!message || message === initial) return
    const timer = setTimeout(() => show(undefined), message.onUndo ? 8000 : 4000)
    return () => clearTimeout(timer)
  }, [message, initial])

  return (
    <ToastContext value={{ message, show }}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-8 z-50 flex justify-center px-4"
      >
        {message && (
          <div
            key={message.text}
            className={`pointer-events-auto flex items-center gap-[11px] rounded-xl px-4 py-3 text-13 font-medium text-white shadow-toast motion-safe:animate-[rise_180ms_ease-out] ${tones[message.tone ?? 'good']}`}
          >
            {message.tone !== 'plain' && <Icon name="check" size={17} />}
            {message.text}
            {message.onUndo && (
              <button
                type="button"
                onClick={() => {
                  message.onUndo?.()
                  show(undefined)
                }}
                className="ml-px font-bold underline focus-visible:outline-white"
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext>
  )
}
