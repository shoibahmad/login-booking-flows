import type { InputHTMLAttributes } from 'react'
import { Icon } from './Icon'

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & { size?: 18 | 20 }

/** A real checkbox with the design's box drawn over it. */
export function Checkbox({ size = 18, checked, disabled, ...rest }: CheckboxProps) {
  const look = disabled
    ? 'bg-tint text-off inset-ring inset-ring-line-strong'
    : checked
      ? 'bg-ink text-white'
      : `bg-white inset-ring-line-strong ${size === 20 ? 'inset-ring-[1.5px]' : 'inset-ring'}`

  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <input
        {...rest}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        className="peer absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none grid size-full place-items-center rounded-[5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink ${look}`}
      >
        {checked && <Icon name="check" size={size === 20 ? 14 : 13} />}
      </span>
    </span>
  )
}
