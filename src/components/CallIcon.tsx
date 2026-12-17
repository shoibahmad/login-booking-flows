import { Icon } from './Icon'

/** Camera or phone. The camera is drawn a little larger, as in the design, without taking more room. */
export function CallIcon({
  kind,
  size = 14,
  className = '',
}: {
  kind: 'Video' | 'Voice'
  size?: number
  className?: string
}) {
  const video = kind === 'Video'
  const drawn = video ? (size * 7) / 6 : size

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <Icon name={video ? 'video' : 'call'} size={drawn} className="max-w-none" />
    </span>
  )
}
