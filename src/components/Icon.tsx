import { icons, type IconName } from './icons'

type IconProps = {
  name: IconName
  /** Pixels, width and height. */
  size?: number
  className?: string
}

/** Always decorative: the text or label next to it carries the meaning. */
export function Icon({ name, size = 16, className = '' }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={icons[name]} />
    </svg>
  )
}
