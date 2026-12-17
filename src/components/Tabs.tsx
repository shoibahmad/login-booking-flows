import { Link } from 'react-router'
import { Icon } from './Icon'
import type { IconName } from './icons'

type Tab = { label: string; icon?: IconName; to?: string; onSelect?: () => void }

type TabsProps = { label: string; tabs: Tab[]; current: string; className?: string }

/** Two or three views side by side. Each tab either goes to an address or runs an action. */
export function Tabs({ label, tabs, current, className = '' }: TabsProps) {
  return (
    <nav
      aria-label={label}
      className={`inline-flex gap-1 rounded-xl border border-line bg-white p-1 ${className}`}
    >
      {tabs.map(({ label: name, icon, to, onSelect }) => {
        const selected = name === current
        const look = `flex items-center gap-2 rounded-[9px] px-[18px] py-(--tab-space) text-14 ${
          selected ? 'bg-ink font-semibold text-white' : 'font-medium text-soft hover:bg-tint'
        }`
        const content = (
          <>
            {icon && <Icon name={icon} size={15} />}
            {name}
          </>
        )
        return to ? (
          <Link key={name} to={to} aria-current={selected ? 'page' : undefined} className={look}>
            {content}
          </Link>
        ) : (
          <button key={name} type="button" aria-pressed={selected} onClick={onSelect} className={look}>
            {content}
          </button>
        )
      })}
    </nav>
  )
}
