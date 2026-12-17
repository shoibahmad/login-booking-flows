import { useId, useState, type FormEventHandler, type InputHTMLAttributes, type ReactNode } from 'react'
import { Icon } from '../../components/Icon'
import { TextInput } from '../../components/TextInput'

type AuthCardProps = { onSubmit?: FormEventHandler<HTMLFormElement>; className?: string; children: ReactNode }

/** The white sign-in card. Everything inside sits 24px apart. */
export function AuthCard({ onSubmit, className = 'pb-8 sm:pb-12', children }: AuthCardProps) {
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit?.(event)
      }}
      className={`flex w-full max-w-[560px] flex-col gap-6 rounded-3xl border border-line bg-white px-5 pt-8 shadow-card sm:px-12 sm:pt-12 ${className}`}
    >
      {children}
    </form>
  )
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Back" className="size-4 self-start text-soft">
      <Icon name="arrowLeft" />
    </button>
  )
}

/** The email picked in the first step, with a way back to change it. */
export function EmailPill({ email, onEdit }: { email: string; onEdit: () => void }) {
  return (
    <div className="flex h-14 items-center justify-between gap-4 rounded-lg bg-sand px-4">
      <span className="truncate">{email}</span>
      <button type="button" onClick={onEdit} className="font-semibold text-ink">
        Edit
      </button>
    </div>
  )
}

export function CardHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-lg font-medium">{title}</h1>
      <p className="text-soft">{children}</p>
    </div>
  )
}

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string
  invalid?: boolean
  defaultShown?: boolean
}

export function PasswordInput({ label, defaultShown = false, ...rest }: PasswordInputProps) {
  const id = useId()
  const [shown, setShown] = useState(defaultShown)

  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <TextInput {...rest} id={id} type={shown ? 'text' : 'password'} placeholder={label} className="pr-13" />
      <button
        type="button"
        onClick={() => setShown(!shown)}
        aria-label="Show password"
        aria-pressed={shown}
        className="absolute top-[18px] right-4 size-5"
      >
        <Icon name="eye" size={20} />
      </button>
    </div>
  )
}
