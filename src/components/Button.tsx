import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: keyof typeof tones
  size?: keyof typeof sizes
}

const tones = {
  dark: 'bg-ink text-white hover:bg-body',
  outline: 'border border-line bg-white text-ink hover:bg-tint',
  danger: 'bg-danger text-white hover:bg-danger-ink',
  light: 'bg-white text-ink hover:bg-tint',
  brand: 'bg-brand text-white hover:brightness-90',
}

// Outlined buttons are 2px larger than filled ones in the design: their border is added on top.
const sizes = {
  sm: 'rounded-[10px] px-3.5 py-2 text-13',
  md: 'rounded-[10px] px-[18px] py-[11px] text-14',
  lg: 'w-full rounded-lg px-4 py-3 text-base',
}

export function Button({
  tone = 'dark',
  size = 'sm',
  type = 'button',
  className = '',
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors disabled:bg-disabled disabled:text-on-disabled ${tones[tone]} ${sizes[size]} ${className}`}
    />
  )
}
