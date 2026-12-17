import { screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { accountsStore, demoEmail } from '../features/auth/accounts'
import { defaultLook } from '../features/website/look'
import { openApp } from '../test/openApp'

vi.mock('../features/auth/cropPhoto', async (original) => ({
  ...(await original<object>()),
  cutOut: () => 'data:image/jpeg;base64,cropped',
}))

const profile = { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya', photo: 'photo.jpg' }
const button = (name: string) => screen.getByRole('button', { name })

beforeEach(() => {
  accountsStore.set({ accounts: { [demoEmail]: { id: demoEmail, look: defaultLook } } })
})

it('signs a known person in and sends them to finish their profile', async () => {
  const { user, path } = openApp('/')
  await user.click(screen.getAllByRole('link', { name: 'Sign In' })[0])

  expect(button('Continue with Email')).toBeDisabled()
  await user.type(screen.getByLabelText('Email'), 'aanya.kapoor{Enter}')
  expect(screen.getByRole('alert')).toHaveTextContent('Please enter a valid email address.')

  await user.clear(screen.getByLabelText('Email'))
  await user.type(screen.getByLabelText('Email'), 'Aanya@example.com{Enter}')
  expect(path()).toBe('/sign-in/password')

  await user.type(screen.getByLabelText('Enter your password'), 'short{Enter}')
  expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect password. Try again or reset it.')

  await user.type(screen.getByLabelText('Enter your password'), '-but-longer{Enter}')
  await waitFor(() => expect(path()).toBe('/welcome/profile'))
})

it('takes someone with a profile straight to their bookings', async () => {
  accountsStore.set({ accounts: { [demoEmail]: { id: demoEmail, look: defaultLook, profile } } })
  const { user, path } = openApp('/sign-in')
  await user.type(screen.getByLabelText('Email'), `${demoEmail}{Enter}`)
  await user.type(screen.getByLabelText('Enter your password'), 'anything-long{Enter}')
  await waitFor(() => expect(path()).toBe('/bookings'))
})

it('creates an account that only opens with its own password', async () => {
  const { user, path } = openApp('/sign-in')
  await user.type(screen.getByLabelText('Email'), 'sam@example.com{Enter}')
  expect(path()).toBe('/sign-in/create-password')

  await user.type(screen.getByLabelText('Create a password'), 'weak123{Enter}')
  expect(screen.getByRole('alert')).toHaveTextContent('Password must be 8+ characters')
  expect(button('Create Account')).toBeDisabled()

  await user.clear(screen.getByLabelText('Create a password'))
  await user.type(screen.getByLabelText('Create a password'), 'Str0ng!pass{Enter}')
  await waitFor(() => expect(path()).toBe('/welcome/profile'))

  const saved = accountsStore.get().accounts['sam@example.com'].password
  expect(saved?.hash).toHaveLength(64)
  expect(JSON.stringify(saved)).not.toContain('Str0ng!pass')

  const { logIn } = await import('../features/auth/accounts')
  expect(await logIn('sam@example.com', 'Wr0ng!pass')).toBe('Incorrect password. Try again or reset it.')
  expect(await logIn('sam@example.com', 'Str0ng!pass')).toBeUndefined()
})

it('signs in with a mobile number and a pasted code', async () => {
  const { user, path } = openApp('/sign-in')
  await user.click(button('Use Mobile Number'))
  await user.type(screen.getByLabelText('Mobile number'), '9876543210')
  expect(screen.getByLabelText('Mobile number')).toHaveValue('+91 98765 43210')
  await user.click(button('Send Code'))
  expect(screen.getByText('We sent a 6-digit code to +91 98765 43210.')).toBeInTheDocument()

  await user.click(screen.getByLabelText('Digit 1 of 6'))
  await user.paste('000000')
  await user.click(button('Verify'))
  expect(screen.getByRole('alert')).toHaveTextContent("That code didn't match. Try again.")

  await user.paste('482916')
  expect(screen.getByLabelText('Digit 6 of 6')).toHaveValue('6')
  await user.click(button('Verify'))
  expect(path()).toBe('/welcome/profile')
})

it('sends a reset link and returns to the password', async () => {
  const { user, path } = openApp('/sign-in')
  await user.type(screen.getByLabelText('Email'), `${demoEmail}{Enter}`)
  await user.click(button('Forgot password?'))
  await user.click(button('Send Reset Link'))
  expect(screen.getByText(`We've sent a password reset link to ${demoEmail}.`)).toBeInTheDocument()
  await user.click(button('Back to Log In'))
  expect(path()).toBe('/sign-in/password')
})

it('completes a profile: free username, photo, crop, website', async () => {
  accountsStore.set((state) => ({
    accounts: { ...state.accounts, sam: { id: 'sam', look: defaultLook } },
    signedIn: 'sam',
  }))
  const { user, path } = openApp('/welcome/profile')
  await user.type(screen.getByLabelText('First Name'), 'Sam')
  await user.type(screen.getByLabelText('Last Name'), 'Roy')
  await user.type(screen.getByLabelText('Username'), 'aanya')
  await user.tab()
  expect(screen.getByRole('alert')).toHaveTextContent('This username is already taken.')
  await user.click(button('aanya.roy'))
  expect(screen.getByLabelText('Username')).toHaveValue('aanya.roy')

  await user.click(button('Continue'))
  expect(screen.getByRole('alert')).toHaveTextContent('A profile photo is required')

  const picker = screen.getByLabelText('Profile photo')
  await user.upload(picker, new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' }))
  expect(screen.getByRole('alert')).toHaveTextContent('This file is too large.')

  await user.upload(picker, new File(['x'], 'me.png', { type: 'image/png' }))
  await user.click(await screen.findByRole('button', { name: 'Save Photo' }))
  expect(screen.getByRole('img', { name: 'Your profile' })).toHaveAttribute(
    'src',
    'data:image/jpeg;base64,cropped',
  )

  await user.click(button('Continue'))
  expect(path()).toBe('/welcome/website')
  await user.click(screen.getByRole('radio', { name: 'Orange' }))
  await user.click(button('Complete Building the Website'))
  expect(path()).toBe('/bookings')
  expect(accountsStore.get().accounts.sam.look.color).toBe('Orange')
})

it('says so when a photo cannot be uploaded, and tries the same one again', async () => {
  accountsStore.set((state) => ({ ...state, signedIn: demoEmail }))
  const { user } = openApp('/welcome/profile')
  const connection = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  await user.upload(screen.getByLabelText('Profile photo'), new File(['x'], 'me.png', { type: 'image/png' }))
  expect(screen.getByRole('dialog', { name: 'Upload failed' })).toBeInTheDocument()

  connection.mockRestore()
  await user.click(button('Try Again'))
  expect(await screen.findByRole('dialog', { name: 'Crop your photo' })).toBeInTheDocument()
})

it.each(['/bookings', '/bookings/availability', '/home', '/welcome/profile'])(
  'asks strangers to sign in before %s',
  async (address) => {
    const { path } = openApp(address)
    await waitFor(() => expect(path()).toBe('/sign-in'))
  },
)
