import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Icon } from '../../components/Icon'
import { Tabs } from '../../components/Tabs'

type AvailabilityHeaderProps = {
  /** The open tab. Without one there are no tabs, as on the first visit. */
  tab?: 'Availability' | 'Pricing'
  /** Controls on the right. */
  children?: ReactNode
}

export function AvailabilityHeader({ tab, children }: AvailabilityHeaderProps) {
  return (
    <>
      <Link
        to="/bookings"
        className="flex w-fit items-center gap-1.5 pt-7 text-13 font-medium text-soft hover:text-ink"
      >
        <Icon name="arrowLeft" size={14} />
        Bookings
      </Link>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-24 font-semibold text-ink">
            {tab ? 'Availability & pricing' : 'Availability'}
          </h1>
          <p className="mt-1.5 text-14 text-soft">Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">{children}</div>
      </div>
      {tab && (
        <Tabs
          label="Availability and pricing"
          current={tab}
          tabs={[
            { label: 'Availability', icon: 'calendar', to: '/bookings/availability' },
            { label: 'Pricing', icon: 'dollar', to: '/bookings/pricing' },
          ]}
          className="mt-6 [--tab-space:9px]"
        />
      )}
    </>
  )
}
