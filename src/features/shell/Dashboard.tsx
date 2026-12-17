import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate, useOutletContext } from 'react-router'
import { ToastProvider } from '../../components/Toast'
import { useToast } from '../../components/toastContext'
import { minute, startOfDay, hour } from '../../lib/time'
import { useAccount, type Account } from '../auth/accounts'
import { AvailabilityPage } from '../bookings/AvailabilityPage'
import { BookingsIntro } from '../bookings/BookingsIntro'
import { stageOf } from '../bookings/calls'
import { useNow } from '../bookings/clock'
import { RequestsPage } from '../bookings/RequestsPage'
import { useBookings } from '../bookings/state'
import { CallNotice } from './CallNotice'
import { Shell } from './Shell'
import type { Owner } from './Sidebar'
import { SkeletonPage } from './SkeletonPage'

function ownerOf({ id, profile }: Account): Owner {
  const { firstName, lastName, username } = profile!
  const initials = (firstName[0] + lastName[0]).toUpperCase()
  const email = id.endsWith('-demo') ? `Signed in with ${id.startsWith('google') ? 'Google' : 'Apple'}` : id
  return { siteInitials: initials, initials, username, name: `${firstName} ${lastName}`, email }
}

/** Everything behind the login: sidebar, messages and the call reminder around the open page. */
export function Dashboard() {
  const account = useAccount()
  if (!account) return <Navigate to="/sign-in" replace />
  if (!account.profile) return <Navigate to="/welcome/profile" replace />

  return (
    <ToastProvider>
      <Shell owner={ownerOf(account)}>
        <Outlet context={account.profile} />
      </Shell>
      <CallReminder />
    </ToastProvider>
  )
}

function CallReminder() {
  const now = useNow()
  const navigate = useNavigate()
  const toast = useToast()
  const { calls } = useBookings()
  const [closed, setClosed] = useState<string[]>([])
  const [quietUntil, setQuietUntil] = useState(0)

  const call = calls.find((item) => ['soon', 'live'].includes(stageOf(item, now)))
  if (!call) return null

  // Closing the early reminder does not silence the one for the start of the call.
  const key = `${call.id} ${stageOf(call, now)}`
  if (closed.includes(key) || (now < quietUntil && now < call.start)) return null

  return (
    <CallNotice
      call={call}
      now={now}
      onClose={() => setClosed([...closed, key])}
      onSnooze={() => setQuietUntil(now + 5 * minute)}
      onJoin={() => {
        setClosed([...closed, key])
        navigate('/bookings')
        toast.show({ text: 'The call room isn’t part of this design', tone: 'plain' })
      }}
    />
  )
}

const useProfile = () => useOutletContext<NonNullable<Account['profile']>>()
const linkOf = (username: string) => `creator.link/${username}`

export function BookingsRoute() {
  const navigate = useNavigate()
  const { username } = useProfile()
  const { started } = useBookings()

  return started ? (
    <RequestsPage link={linkOf(username)} />
  ) : (
    <BookingsIntro onStart={() => navigate('/bookings/availability', { state: { firstVisit: true } })} />
  )
}

export function AvailabilityRoute() {
  const { username } = useProfile()
  const { started, start } = useBookings()
  const firstVisit = Boolean(useLocation().state?.firstVisit)

  // Having seen the hours is enough. The suggested ones count until they are changed.
  useEffect(() => {
    if (!started) start()
  })

  return <AvailabilityPage link={linkOf(username)} withPricing={!firstVisit} />
}

export function HomeRoute() {
  const now = useNow()
  const { firstName } = useProfile()
  const hours = (now - startOfDay(now)) / hour
  const greeting = hours < 12 ? 'Good morning' : hours < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <SkeletonPage
      title={`${greeting}, ${firstName}`}
      subtitle="Here’s what’s happening with your page today."
    />
  )
}
