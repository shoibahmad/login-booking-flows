import type { Person } from './data'
import { photos } from './photos'

type AvatarProps = { person: Person; photo?: boolean; className?: string }

/** A photo, or the first letter of the name. */
export function Avatar({ person, photo = true, className = 'size-6 text-13' }: AvatarProps) {
  return person.photo && photo ? (
    <img src={photos[person.photo]} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />
  ) : (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-tint font-semibold text-body ${className}`}
    >
      {person.name[0]}
    </span>
  )
}
