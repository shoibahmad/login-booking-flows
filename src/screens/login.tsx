/* eslint-disable react/only-export-components */
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import maya from '../assets/maya.webp'
import samplePhoto from '../assets/sample-photo.webp'
import { AuthStage } from '../features/auth/AuthStage'
import { CodeCard } from '../features/auth/CodeCard'
import { loadPhoto } from '../features/auth/cropPhoto'
import { EmailCard, MobileCard } from '../features/auth/EmailCard'
import { Landing } from '../features/auth/Landing'
import {
  CreatePasswordCard,
  PasswordCard,
  ResetPasswordCard,
  ResetSentCard,
} from '../features/auth/PasswordCards'
import { ProfileCard } from '../features/auth/ProfileCard'
import { defaultLook } from '../features/website/look'
import { WebsitePage } from '../features/website/WebsitePage'
import { numbered } from './types'

const nothing = () => {}
const email = 'aanya@example.com'
const newEmail = 'new.creator@example.com'
const phone = '+91 98765 43210'
const person = { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya' }

/** Cards sit at the height the design gives them. The live steps centre them instead. */
const at = (top: number, card: ReactNode, veil?: 'light') => (
  <AuthStage top={top} veil={veil}>
    {card}
  </AuthStage>
)

const emailCard = (top: number, state: Partial<ComponentProps<typeof EmailCard>> = {}) =>
  at(top, <EmailCard {...state} onContinue={nothing} onUseMobile={nothing} onProvider={nothing} />, 'light')

const mobileCard = (state: Partial<ComponentProps<typeof MobileCard>> = {}) =>
  at(262, <MobileCard {...state} onSendCode={nothing} onUseEmail={nothing} />, 'light')

const passwordCard = (state: Partial<ComponentProps<typeof PasswordCard>> = {}) =>
  at(
    251,
    <PasswordCard
      {...state}
      email={email}
      onBack={nothing}
      onForgot={nothing}
      onLogIn={async () => undefined}
    />,
  )

const createCard = (state: Partial<ComponentProps<typeof CreatePasswordCard>> = {}) =>
  at(267, <CreatePasswordCard {...state} email={newEmail} onBack={nothing} onCreate={nothing} />)

const codeCard = (state: Partial<ComponentProps<typeof CodeCard>> = {}) =>
  at(
    287,
    <CodeCard
      {...state}
      phone={phone}
      resendIn={30}
      onBack={nothing}
      onResend={nothing}
      onVerify={nothing as never}
    />,
  )

const profileCard = (state: Partial<ComponentProps<typeof ProfileCard>> = {}) =>
  at(222, <ProfileCard {...state} dialogTop={160} isTaken={() => false} onContinue={nothing} />)

function CropScreen() {
  const [photo, setPhoto] = useState<HTMLImageElement>()
  useEffect(() => {
    loadPhoto(samplePhoto).then(setPhoto)
  }, [])
  return photo && profileCard({ defaults: person, defaultPhotoStep: { kind: 'crop', photo } })
}

export const loginScreens = numbered('login', [
  ['Landing page', () => <Landing />],
  ['Email, empty', () => emailCard(174)],
  ['Email, filled', () => emailCard(223, { defaultEmail: email })],
  ['Password, empty', () => passwordCard()],
  ['Password, filled', () => passwordCard({ defaultPassword: '12345678' })],
  ['Profile, empty', () => profileCard()],
  ['Profile, filled', () => profileCard({ defaults: person })],
  ['Crop photo', () => <CropScreen />],
  ['Profile with photo', () => profileCard({ defaults: { ...person, photo: samplePhoto } })],
  [
    "Here's your website",
    () => (
      <WebsitePage
        name="Maya Chen"
        username="aanya"
        photo={maya}
        defaultLook={defaultLook}
        onComplete={nothing}
        onSkip={nothing}
      />
    ),
  ],
  ['Create password, empty', () => createCard()],
  ['Create password, filled', () => createCard({ defaultPassword: 'Passw0rd!'.slice(0, 8) })],
  [
    'Reset link sent',
    () => at(251, <ResetSentCard email={email} onBack={nothing} onEdit={nothing} onLogIn={nothing} />),
  ],
  [
    'Reset password',
    () => at(251, <ResetPasswordCard email={email} onBack={nothing} onEdit={nothing} onSend={nothing} />),
  ],
  ['Mobile number, empty', () => mobileCard()],
  ['Mobile number, filled', () => mobileCard({ defaultPhone: phone })],
  ['Code, empty', () => codeCard()],
  ['Code, filled', () => codeCard({ defaultCode: '482916' })],
  [
    'Error: photo required',
    () => profileCard({ defaults: person, defaultPhotoError: 'A profile photo is required' }),
  ],
  [
    'Error: photo too large',
    () =>
      profileCard({
        defaults: person,
        defaultPhotoError: 'This file is too large. Please use a PNG or JPG under 5MB.',
      }),
  ],
  ['Error: upload failed', () => profileCard({ defaults: person, defaultPhotoStep: { kind: 'failed' } })],
  [
    'Error: weak password',
    () =>
      createCard({
        defaultPassword: 'weak123',
        defaultShown: true,
        defaultError: 'Password must be 8+ characters and include a letter, a number, and a symbol.',
      }),
  ],
  [
    'Error: wrong password',
    () =>
      passwordCard({
        defaultPassword: '12345678',
        defaultError: 'Incorrect password. Try again or reset it.',
      }),
  ],
  [
    'Error: wrong code',
    () => codeCard({ defaultCode: '482916', defaultError: "That code didn't match. Try again." }),
  ],
  ['Error: username taken', () => profileCard({ defaults: person, defaultTaken: true })],
  [
    'Error: invalid email',
    () =>
      emailCard(174, { defaultEmail: 'aanya.kapoor', defaultError: 'Please enter a valid email address.' }),
  ],
])
