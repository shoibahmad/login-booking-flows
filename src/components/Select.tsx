import type { ReactNode } from 'react'
import { Icon } from './Icon'

type SelectProps = {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
  icon?: ReactNode
  chevron?: number
  className?: string
}

/** Looks like the design's small pickers, but opens the list every phone and browser already knows. */
export function Select({ label, value, options, onChange, icon, chevron = 11, className = '' }: SelectProps) {
  return (
    <span
      className={`relative inline-flex items-center text-13 font-medium whitespace-nowrap has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${className}`}
    >
      {icon}
      {value}
      <Icon name="chevronDown" size={chevron} className="text-soft" />
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </span>
  )
}
