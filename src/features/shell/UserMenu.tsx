import { useNavigate } from 'react-router'
import { Icon } from '../../components/Icon'
import { Menu } from '../../components/Menu'
import { at } from '../../lib/time'
import { logOut } from '../auth/accounts'
import { setClock } from '../bookings/clock'
import { demoNow } from '../bookings/data'
import { resetBookings } from '../bookings/state'
import type { Owner } from './Sidebar'

/** The card at the foot of the sidebar. Its menu also moves the demo clock, so calls can be tried out. */
export function UserMenu({ owner, className }: { owner: Owner; className: string }) {
  const navigate = useNavigate()

  return (
    <Menu
      className="mt-auto pt-6"
      placement="bottom-full left-0 w-full"
      buttonClassName={`flex h-[63px] w-full items-center rounded-xl border px-2.5 text-left font-manrope ${className}`}
      button={
        <>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2b2b2b] text-12 font-semibold text-white">
            {owner.initials}
          </span>
          <span className="ml-3 flex min-w-0 flex-1 flex-col gap-1.5 pt-px">
            <span className="truncate text-14 leading-[19px] font-semibold">{owner.name}</span>
            <span
              title={owner.email}
              className="h-[15px] overflow-hidden text-11 leading-[15px] break-all text-label"
            >
              {owner.email}
            </span>
          </span>
          <span className="ml-2.5 flex flex-col gap-0.5 text-soft">
            <Icon name="chevronUp" />
            <Icon name="chevronDown" />
          </span>
        </>
      }
      items={[
        { label: 'Demo: 10 min before a call', onSelect: () => setClock(at(2026, 10, 5, 15, 50)) },
        { label: 'Demo: call is live', onSelect: () => setClock(at(2026, 10, 5, 16, 2)) },
        {
          label: 'Demo: start over',
          onSelect: () => {
            setClock(demoNow)
            resetBookings()
            navigate('/bookings')
          },
        },
        { label: 'All screens', onSelect: () => navigate('/screens') },
        // The dashboard sends anyone who is not signed in back to the first step.
        { label: 'Log out', danger: true, onSelect: logOut },
      ]}
    />
  )
}
