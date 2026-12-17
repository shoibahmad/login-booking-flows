/** Connects the sign-in cards to their addresses and to the account store. */
import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { WebsitePage } from '../website/WebsitePage'
import { AuthStage } from './AuthStage'
import {
  accountExists,
  accountsStore,
  createAccount,
  logIn,
  logInWith,
  logInWithCode,
  updateAccount,
  useAccount,
  usernameTaken,
} from './accounts'
import { CodeCard } from './CodeCard'
import { EmailCard, MobileCard } from './EmailCard'
import { CreatePasswordCard, PasswordCard, ResetPasswordCard, ResetSentCard } from './PasswordCards'
import { ProfileCard } from './ProfileCard'

/** New people finish their profile first. Everyone else goes straight to their bookings. */
function useGoInside() {
  const navigate = useNavigate()
  return () => {
    const { accounts, signedIn } = accountsStore.get()
    const ready = signedIn && accounts[signedIn]?.profile
    navigate(ready ? '/bookings' : '/welcome/profile', { replace: true })
  }
}

/** What the first step found out: kept in the browser history, so refresh and back both work. */
type Carried = { email?: string; phone?: string }
const useCarried = () => (useLocation().state ?? {}) as Carried

export function EmailStep() {
  const navigate = useNavigate()
  const goInside = useGoInside()

  return (
    <AuthStage veil="light">
      <EmailCard
        defaultEmail={useCarried().email}
        onContinue={(email) =>
          navigate(accountExists(email) ? '/sign-in/password' : '/sign-in/create-password', {
            state: { email },
          })
        }
        onUseMobile={() => navigate('/sign-in/mobile')}
        onProvider={(provider) => {
          logInWith(provider)
          goInside()
        }}
      />
    </AuthStage>
  )
}

export function MobileStep() {
  const navigate = useNavigate()

  return (
    <AuthStage veil="light">
      <MobileCard
        defaultPhone={useCarried().phone}
        onSendCode={(phone) => navigate('/sign-in/code', { state: { phone } })}
        onUseEmail={() => navigate('/sign-in')}
      />
    </AuthStage>
  )
}

export function CodeStep() {
  const navigate = useNavigate()
  const goInside = useGoInside()
  const { phone } = useCarried()
  const [resendIn, setResendIn] = useState(30)

  useEffect(() => {
    if (resendIn === 0) return
    const timer = setTimeout(() => setResendIn(resendIn - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendIn])

  if (!phone) return <Navigate to="/sign-in/mobile" replace />

  return (
    <AuthStage>
      <CodeCard
        phone={phone}
        resendIn={resendIn}
        onBack={() => navigate('/sign-in/mobile', { state: { phone } })}
        onResend={() => setResendIn(30)}
        onVerify={(code) => {
          const problem = logInWithCode(phone, code)
          if (!problem) goInside()
          return problem
        }}
      />
    </AuthStage>
  )
}

export function PasswordStep() {
  const navigate = useNavigate()
  const goInside = useGoInside()
  const { email } = useCarried()
  if (!email) return <Navigate to="/sign-in" replace />

  return (
    <AuthStage>
      <PasswordCard
        email={email}
        onBack={() => navigate('/sign-in', { state: { email } })}
        onForgot={() => navigate('/sign-in/reset', { state: { email } })}
        onLogIn={async (password) => {
          const problem = await logIn(email, password)
          if (!problem) goInside()
          return problem
        }}
      />
    </AuthStage>
  )
}

export function CreatePasswordStep() {
  const navigate = useNavigate()
  const goInside = useGoInside()
  const { email } = useCarried()
  if (!email) return <Navigate to="/sign-in" replace />

  return (
    <AuthStage>
      <CreatePasswordCard
        email={email}
        onBack={() => navigate('/sign-in', { state: { email } })}
        onCreate={async (password) => {
          await createAccount(email, password)
          goInside()
        }}
      />
    </AuthStage>
  )
}

export function ResetStep({ sent = false }: { sent?: boolean }) {
  const navigate = useNavigate()
  const { email } = useCarried()
  if (!email) return <Navigate to="/sign-in" replace />

  const go = (path: string) => () => navigate(path, { state: { email } })

  return (
    <AuthStage>
      {sent ? (
        <ResetSentCard
          email={email}
          onBack={go('/sign-in/reset')}
          onEdit={go('/sign-in')}
          onLogIn={go('/sign-in/password')}
        />
      ) : (
        <ResetPasswordCard
          email={email}
          onBack={go('/sign-in/password')}
          onEdit={go('/sign-in')}
          onSend={go('/sign-in/reset/sent')}
        />
      )}
    </AuthStage>
  )
}

export function ProfileStep() {
  const navigate = useNavigate()
  const account = useAccount()
  if (!account) return <Navigate to="/sign-in" replace />

  return (
    <AuthStage>
      <ProfileCard
        defaults={account.profile}
        isTaken={usernameTaken}
        onContinue={(profile) => {
          updateAccount({ profile })
          navigate('/welcome/website')
        }}
      />
    </AuthStage>
  )
}

export function WebsiteStep() {
  const navigate = useNavigate()
  const account = useAccount()
  if (!account) return <Navigate to="/sign-in" replace />
  if (!account.profile?.photo) return <Navigate to="/welcome/profile" replace />

  const { firstName, lastName, username, photo } = account.profile

  return (
    <WebsitePage
      name={`${firstName} ${lastName}`}
      username={username}
      photo={photo}
      defaultLook={account.look}
      onSkip={() => navigate('/bookings')}
      onComplete={(look) => {
        updateAccount({ look })
        navigate('/bookings')
      }}
    />
  )
}
