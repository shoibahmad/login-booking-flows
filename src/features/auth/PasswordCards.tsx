import { useId, useState } from 'react'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/ErrorText'
import { AuthCard, BackButton, CardHeading, EmailPill, PasswordInput } from './AuthCard'
import { passwordProblem } from './rules'

type StepProps = {
  email: string
  /** Goes back to the first step, where the email can be changed. */
  onBack: () => void
}

type PasswordCardProps = StepProps & {
  defaultPassword?: string
  defaultError?: string
  /** Signs in. Gives back what went wrong, if anything. */
  onLogIn: (password: string) => Promise<string | undefined>
  onForgot: () => void
}

export function PasswordCard({
  email,
  defaultPassword = '',
  defaultError,
  onBack,
  onLogIn,
  onForgot,
}: PasswordCardProps) {
  const errorId = useId()
  const [password, setPassword] = useState(defaultPassword)
  const [error, setError] = useState(defaultError)
  const [busy, setBusy] = useState(false)

  async function submit() {
    setBusy(true)
    setError(await onLogIn(password))
    setBusy(false)
  }

  return (
    <AuthCard onSubmit={submit}>
      <BackButton onClick={onBack} />
      <EmailPill email={email} onEdit={onBack} />
      <CardHeading title="Enter your password">Welcome back! Enter your password to continue.</CardHeading>
      <div className="flex flex-col gap-2">
        <PasswordInput
          label="Enter your password"
          autoComplete="current-password"
          value={password}
          invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            setPassword(event.target.value)
            setError(undefined)
          }}
        />
        {error && <ErrorText id={errorId}>{error}</ErrorText>}
        <button type="button" onClick={onForgot} className="self-end font-semibold text-ink">
          Forgot password?
        </button>
      </div>
      <Button type="submit" size="lg" disabled={!password || busy}>
        Log In
      </Button>
    </AuthCard>
  )
}

type CreatePasswordCardProps = StepProps & {
  defaultPassword?: string
  defaultShown?: boolean
  defaultError?: string
  onCreate: (password: string) => void
}

export function CreatePasswordCard({
  email,
  defaultPassword = '',
  defaultShown,
  defaultError,
  onBack,
  onCreate,
}: CreatePasswordCardProps) {
  const noteId = useId()
  const [password, setPassword] = useState(defaultPassword)
  const [error, setError] = useState(defaultError)
  const problem = passwordProblem(password)

  return (
    <AuthCard onSubmit={() => (problem ? setError(problem) : onCreate(password))}>
      <BackButton onClick={onBack} />
      <EmailPill email={email} onEdit={onBack} />
      <CardHeading title="Create a password">You're creating a new Creators.app account.</CardHeading>
      <div className="flex flex-col gap-3">
        <PasswordInput
          label="Create a password"
          autoComplete="new-password"
          defaultShown={defaultShown}
          value={password}
          invalid={Boolean(error)}
          aria-describedby={noteId}
          onChange={(event) => {
            setPassword(event.target.value)
            setError(undefined)
          }}
          // Judge the password once the person moves on, not on every key.
          onBlur={() => password && setError(problem)}
        />
        {error ? (
          <ErrorText id={noteId}>{error}</ErrorText>
        ) : (
          <p id={noteId} className="font-inter text-12 leading-[15px] text-label">
            Use 8+ characters with a mix of letters, numbers & symbols.
          </p>
        )}
      </div>
      <Button type="submit" size="lg" disabled={!password || Boolean(error)}>
        Create Account
      </Button>
    </AuthCard>
  )
}

export function ResetPasswordCard({
  email,
  onBack,
  onEdit,
  onSend,
}: StepProps & { onEdit: () => void; onSend: () => void }) {
  return (
    <AuthCard onSubmit={onSend}>
      <BackButton onClick={onBack} />
      <EmailPill email={email} onEdit={onEdit} />
      <CardHeading title="Reset your password">We'll send a reset link to the email above.</CardHeading>
      <Button type="submit" size="lg">
        Send Reset Link
      </Button>
    </AuthCard>
  )
}

type ResetSentCardProps = StepProps & { onEdit: () => void; onLogIn: () => void }

export function ResetSentCard({ email, onBack, onEdit, onLogIn }: ResetSentCardProps) {
  const [resent, setResent] = useState(false)

  return (
    <AuthCard onSubmit={onLogIn}>
      <BackButton onClick={onBack} />
      <EmailPill email={email} onEdit={onEdit} />
      <CardHeading title="Check your inbox">We've sent a password reset link to {email}.</CardHeading>
      <Button type="submit" size="lg">
        Back to Log In
      </Button>
      <p className="font-inter text-13 leading-4 text-label" aria-live="polite">
        {resent ? (
          'A new link is on its way.'
        ) : (
          <>
            Didn't get it?{' '}
            <button type="button" onClick={() => setResent(true)} className="hover:underline">
              Resend link
            </button>
          </>
        )}
      </p>
    </AuthCard>
  )
}
