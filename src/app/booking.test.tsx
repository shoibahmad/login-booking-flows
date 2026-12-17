import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { accountsStore, demoEmail } from '../features/auth/accounts'
import { setClock } from '../features/bookings/clock'
import { demoNow } from '../features/bookings/data'
import { bookingsStore, resetBookings } from '../features/bookings/state'
import { defaultLook } from '../features/website/look'
import { at } from '../lib/time'
import { openApp } from '../test/openApp'

const profile = { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya', photo: 'photo.jpg' }
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const row = (name: string) => screen.getByRole('checkbox', { name }).closest('li')!
const started = () => bookingsStore.set((state) => ({ ...state, started: true }))

beforeEach(() => {
  accountsStore.set({
    accounts: { [demoEmail]: { id: demoEmail, look: defaultLook, profile } },
    signedIn: demoEmail,
  })
  resetBookings()
  setClock(demoNow)
})
afterEach(() => vi.useRealTimers())

it('sets up hours on the first visit and lands on the dashboard after it', async () => {
  const { user, path } = openApp('/bookings')
  await user.click(button('Set up bookings'))
  expect(path()).toBe('/bookings/availability')
  expect(button('Save availability')).toBeDisabled()

  await user.click(button('Add hours on Monday'))
  expect(screen.getByRole('option', { name: /6:00 PM/ })).toHaveAttribute('aria-disabled', 'true')
  await user.click(screen.getByRole('option', { name: '7:30 PM' }))
  await user.click(button('Save these hours'))
  expect(within(row('Monday')).getByText('7:30 – 9:30 PM')).toBeInTheDocument()
  expect(button('Add hours on Monday')).toHaveFocus()

  await user.click(button('Save availability'))
  expect(button('Saving…')).toBeInTheDocument()
  expect(await screen.findByText(/Availability saved/)).toBeInTheDocument()
  expect(bookingsStore.get().hours[0].slots).toHaveLength(3)

  await user.click(screen.getAllByRole('link', { name: 'Bookings' }).at(-1)!)
  expect(screen.getByRole('heading', { name: /Needs your response/ })).toBeInTheDocument()
})

it('copies Monday’s hours to the days that are ticked', async () => {
  started()
  const { user } = openApp('/bookings/availability')
  await user.click(button('Copy Monday’s hours'))
  const list = screen.getByRole('dialog', { name: 'Copy Monday’s hours to' })
  await user.click(within(list).getByRole('checkbox', { name: /Sunday/ }))
  await user.click(within(list).getByRole('button', { name: 'Copy to 5 days' }))
  expect(within(row('Sunday')).getByText('3:00 – 6:00 PM')).toBeInTheDocument()

  await user.click(button('Copy Tuesday’s hours'))
  expect(screen.getByText(/Mon, Wed, Thu, Fri and Sun already have these hours/)).toBeInTheDocument()
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(button('Copy Tuesday’s hours')).toHaveFocus()
})

it('asks before unsaved hours are lost', async () => {
  started()
  const { user, path } = openApp('/bookings/availability')
  await user.click(screen.getByRole('checkbox', { name: 'Saturday' }))

  await user.click(screen.getByRole('link', { name: 'Home' }))
  expect(screen.getByRole('dialog')).toHaveTextContent('If you leave now, these changes won’t be saved.')
  await user.click(button('Keep editing'))
  expect(path()).toBe('/bookings/availability')

  await user.click(screen.getByRole('link', { name: 'Pricing' }))
  expect(screen.getByRole('dialog')).toHaveTextContent('Save them before you switch to Pricing')
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save availability' }))
  await waitFor(() => expect(path()).toBe('/bookings/pricing'))
  expect(bookingsStore.get().hours[5].on).toBe(false)
})

it('adds days off and warns about the calls on them', async () => {
  started()
  const { user } = openApp('/bookings/availability')
  await user.click(button('Add unavailable days'))
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getByRole('button', { name: 'Add unavailable days' })).toBeDisabled()
  expect(dialog.getByRole('button', { name: 'Sun, Oct 4' })).toBeDisabled()
  expect(dialog.getByRole('button', { name: 'Thu, Oct 15' })).toBeDisabled()

  await user.click(dialog.getByRole('button', { name: 'Wed, Oct 7' }))
  await user.click(dialog.getByRole('button', { name: 'Sat, Oct 10' }))
  expect(dialog.getByText('2 booked calls fall on these days')).toBeInTheDocument()
  await user.type(dialog.getByLabelText('Note for yourself (optional)'), 'Goa shoot')
  await user.click(dialog.getByRole('button', { name: 'Add unavailable days' }))

  expect(screen.getByText('Goa shoot')).toBeInTheDocument()
  expect(bookingsStore.get().daysOff).toHaveLength(2)
})

it('declines a request from its details, and can undo it', async () => {
  started()
  const { user } = openApp('/bookings')
  await user.click(screen.getAllByRole('button', { name: 'View details' })[0])
  const panel = within(screen.getByRole('dialog', { name: 'Priya Sharma' }))
  await user.click(panel.getByRole('button', { name: 'Decline' }))

  const dialog = within(screen.getByRole('dialog', { name: 'Decline Priya’s request?' }))
  await user.type(dialog.getByLabelText(/Message for Priya/), 'Sorry!')
  expect(dialog.getByText('6 / 300')).toBeInTheDocument()
  await user.click(dialog.getByRole('button', { name: 'Decline request' }))

  expect(screen.getByText('Request declined · Priya is refunded ₹1,500')).toBeInTheDocument()
  expect(screen.queryByText('Priya Sharma')).not.toBeInTheDocument()
  await user.click(button('Undo'))
  expect(screen.getByText('Priya Sharma')).toBeInTheDocument()
})

it('moves an accepted request into upcoming calls', async () => {
  started()
  const { user } = openApp('/bookings')
  await user.click(screen.getAllByRole('button', { name: 'Accept' })[0])
  expect(bookingsStore.get().calls.map((call) => call.id)).toContain('priya')
  expect(button('More for Priya Sharma')).toBeInTheDocument()
})

it('cancels every upcoming call only after a second yes', async () => {
  started()
  const { user } = openApp('/bookings')
  await user.click(button('Cancel all upcoming calls'))
  expect(bookingsStore.get().calls).toHaveLength(3)
  await user.click(button('Cancel calls'))
  expect(bookingsStore.get().calls).toHaveLength(0)
  await user.click(button('Undo'))
  expect(bookingsStore.get().calls).toHaveLength(3)
})

it('reminds people ten minutes before a call, and again when it starts', async () => {
  started()
  setClock(at(2026, 10, 5, 15, 50))
  const { user } = openApp('/home')
  const notice = screen.getByRole('alert')
  expect(notice).toHaveTextContent('STARTS IN 10 MIN')
  await user.click(within(notice).getByRole('button', { name: 'Close' }))
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()

  setClock(at(2026, 10, 5, 16, 1))
  expect(await screen.findByRole('alert')).toHaveTextContent('Kabir is waiting — your call has started')
})
