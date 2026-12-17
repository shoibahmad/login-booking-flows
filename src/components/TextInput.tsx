import type { InputHTMLAttributes } from 'react'

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }

/** The 56px field used across sign-in. Its outline is drawn inside, so errors do not shift the text. */
export function TextInput({ invalid = false, className = '', ...rest }: TextInputProps) {
  return (
    <input
      {...rest}
      aria-invalid={invalid || undefined}
      className={`h-14 w-full min-w-0 rounded-lg bg-white px-4 text-base text-body inset-ring outline-none placeholder:text-label focus:inset-ring-[1.5px] ${
        invalid ? 'inset-ring-[1.5px] inset-ring-error' : 'inset-ring-line focus:inset-ring-ink'
      } ${className}`}
    />
  )
}
