import type { ReactNode } from 'react'

const tones = {
  tint: 'bg-tint text-body',
  white: 'bg-white text-body',
  warn: 'bg-warn-soft text-warn',
  good: 'bg-good-soft text-good',
  danger: 'bg-danger-soft text-danger-ink',
  dark: 'bg-panel text-on-dark',
}

type PillProps = { tone?: keyof typeof tones; className?: string; children: ReactNode }

export function Pill({ tone = 'tint', className = 'h-[22px] text-11', children }: PillProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 font-medium whitespace-nowrap ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
