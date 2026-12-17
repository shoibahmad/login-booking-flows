import { Icon } from './Icon'

type ErrorTextProps = { id?: string; children: string; className?: string }

export function ErrorText({ id, children, className = '' }: ErrorTextProps) {
  return (
    <p
      id={id}
      role="alert"
      className={`flex gap-1.5 font-inter text-12 leading-[15px] text-error sm:whitespace-nowrap ${className}`}
    >
      <Icon name="warning" size={14} className="text-body" />
      {children}
    </p>
  )
}
