import { useId, useState } from 'react'
import { AppleIcon, GoogleIcon } from '../../components/BrandIcons'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/ErrorText'
import { Icon } from '../../components/Icon'
import { TextInput } from '../../components/TextInput'
import checker from '../../assets/checker.svg'
import { AuthCard } from './AuthCard'
import { emailProblem, formatPhone, phoneProblem } from './rules'

function Welcome() {
  return (
    <>
      <img src={checker} alt="" className="size-18 self-center rounded-full" />
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-semibold">Welcome to Creators.app</h1>
        <p className="text-soft">Please sign in or sign up below.</p>
      </div>
    </>
  )
}

type Provider = 'Google' | 'Apple'

type EmailCardProps = {
  defaultEmail?: string
  defaultError?: string
  onContinue: (email: string) => void
  onUseMobile: () => void
  onProvider: (provider: Provider) => void
}

export function EmailCard({
  defaultEmail = '',
  defaultError,
  onContinue,
  onUseMobile,
  onProvider,
}: EmailCardProps) {
  const id = useId()
  const [email, setEmail] = useState(defaultEmail)
  const [error, setError] = useState(defaultError)

  function submit() {
    const problem = emailProblem(email)
    setError(problem)
    if (!problem) onContinue(email.trim())
  }

  return (
    <AuthCard onSubmit={submit}>
      <Welcome />
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="font-semibold">
          Email
        </label>
        <button
          type="button"
          onClick={onUseMobile}
          className="flex items-center gap-1.5 font-semibold text-soft"
        >
          <Icon name="phone" className="text-body" />
          Use Mobile Number
        </button>
      </div>
      <TextInput
        id={id}
        type="email"
        autoComplete="email"
        placeholder="you@email.com"
        value={email}
        invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => {
          setEmail(event.target.value)
          setError(undefined)
        }}
      />
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
      <Button type="submit" size="lg" disabled={!email.trim()}>
        Continue with Email
      </Button>
      <hr className="mt-2 -mx-5 border-hairline sm:-mx-12" />
      <div className="mt-2 flex flex-col gap-3">
        {(['Google', 'Apple'] as const).map((provider) => (
          <button
            key={provider}
            type="button"
            onClick={() => onProvider(provider)}
            className="flex h-[42px] items-center justify-center gap-2.5 rounded-xl border border-line bg-cream font-semibold hover:bg-sand"
          >
            {provider === 'Google' ? <GoogleIcon /> : <AppleIcon />}
            Sign in with {provider}
          </button>
        ))}
      </div>
    </AuthCard>
  )
}

type MobileCardProps = {
  defaultPhone?: string
  onSendCode: (phone: string) => void
  onUseEmail: () => void
}

export function MobileCard({ defaultPhone = '', onSendCode, onUseEmail }: MobileCardProps) {
  const id = useId()
  const [phone, setPhone] = useState(defaultPhone)
  const [error, setError] = useState<string>()

  function submit() {
    const problem = phoneProblem(phone)
    setError(problem)
    if (!problem) onSendCode(phone)
  }

  return (
    <AuthCard onSubmit={submit} className="pb-0">
      <Welcome />
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="font-semibold">
          Mobile number
        </label>
        <button
          type="button"
          onClick={onUseEmail}
          className="flex items-center gap-1.5 font-semibold text-soft"
        >
          <Icon name="mail" className="text-body" />
          Use Email
        </button>
      </div>
      <TextInput
        id={id}
        type="tel"
        autoComplete="tel"
        placeholder="+91 00000 00000"
        value={phone}
        invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => {
          setPhone(formatPhone(event.target.value))
          setError(undefined)
        }}
      />
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
      <Button type="submit" size="lg" disabled={!phone}>
        Send Code
      </Button>
      <hr className="mt-2 -mx-5 border-hairline sm:-mx-12" />
    </AuthCard>
  )
}
