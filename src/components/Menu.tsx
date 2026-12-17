import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useDismiss } from '../lib/useDismiss'

type MenuItem = { label: string; onSelect: () => void; danger?: boolean }

type MenuProps = {
  /** Name of the button for people who cannot see it. Leave out when the button has text. */
  label?: string
  button: ReactNode
  buttonClassName?: string
  className?: string
  /** Where the list opens, as position classes. */
  placement: string
  items: MenuItem[]
}

/** A button that opens a short list of actions. Arrow keys move, Escape closes. */
export function Menu({ label, button, buttonClassName, className = '', placement, items }: MenuProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open) root.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
  }, [open])

  useDismiss(open, root, (byKeyboard) => {
    setOpen(false)
    if (byKeyboard) trigger.current?.focus()
  })

  function moveWithKeys(event: KeyboardEvent) {
    const entries = [...(root.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])]
    const current = entries.indexOf(document.activeElement as HTMLElement)
    const next = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: entries.length - 1 }[event.key]
    if (next !== undefined && open) {
      event.preventDefault()
      entries[(next + entries.length) % entries.length]?.focus()
    }
  }

  return (
    <div ref={root} className={`relative ${className}`} onKeyDown={moveWithKeys}>
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={buttonClassName}
      >
        {button}
      </button>
      {open && (
        <div
          role="menu"
          className={`absolute z-30 min-w-44 rounded-[10px] border border-line bg-white p-1.5 shadow-menu ${placement}`}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                setOpen(false)
                trigger.current?.focus()
                item.onSelect()
              }}
              className={`block w-full rounded-md px-2.5 py-2 text-left text-13 whitespace-nowrap hover:bg-tint focus:bg-tint focus:outline-none ${
                item.danger ? 'text-danger-ink' : 'text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
