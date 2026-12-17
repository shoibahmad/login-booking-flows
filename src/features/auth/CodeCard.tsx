import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/ErrorText'
import { AuthCard, BackButton, CardHeading } from './AuthCard'

const codeLength = 6

type CodeCardProps = {
  phone: string
  defaultCode?: string
  defaultError?: string
  /** Seconds until a new code can be requested. */
  resendIn: number
  onBack: () => void
  /** Signs in. Gives back what went wrong, if anything. */
  onVerify: (code: string) => string | undefined
  onResend: () => void
}

export function CodeCard({
  phone,
  defaultCode = '',
  defaultError,
  resendIn,
  onBack,
  onVerify,
  onResend,
}: CodeCardProps) {
  const errorId = useId()
  const boxes = useRef<(HTMLInputElement | null)[]>([])
  const [digits, setDigits] = useState(() =>
    Array.from({ length: codeLength }, (_, i) => defaultCode[i] ?? ''),
  )
  const [error, setError] = useState(defaultError)

  function focus(index: number) {
    boxes.current[Math.max(0, Math.min(index, codeLength - 1))]?.focus()
  }

  /** Fills boxes from `index` on, so typing, pasting and autofill all work the same way. */
  function fill(index: number, text: string) {
    const typed = text.replace(/\D/g, '').slice(0, codeLength - index)
    setError(undefined)
    setDigits(digits.map((digit, i) => (i === index && !typed ? '' : (typed[i - index] ?? digit))))
    if (typed) focus(index + typed.length)
  }

  function moveWithKeys(event: KeyboardEvent, index: number) {
    if (event.key === 'ArrowLeft') focus(index - 1)
    if (event.key === 'ArrowRight') focus(index + 1)
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      setDigits(digits.map((digit, i) => (i === index - 1 ? '' : digit)))
      focus(index - 1)
    }
  }

  function submit() {
    const problem = onVerify(digits.join(''))
    setError(problem)
    if (problem) focus(0)
  }

  return (
    <AuthCard onSubmit={submit}>
      <BackButton onClick={onBack} />
      <CardHeading title="Enter verification code">We sent a 6-digit code to {phone}.</CardHeading>
      <fieldset className="flex justify-between gap-1.5">
        <legend className="sr-only">Verification code</legend>
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(box) => {
              boxes.current[index] = box
            }}
            aria-label={`Digit ${index + 1} of ${codeLength}`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            value={digit}
            onChange={(event) => fill(index, event.target.value)}
            onFocus={(event) => event.target.select()}
            onKeyDown={(event) => moveWithKeys(event, index)}
            className={`size-14 min-w-0 shrink rounded-lg bg-white text-center font-inter text-xl font-medium inset-ring outline-none focus:inset-ring-[1.5px] ${
              error
                ? 'text-error inset-ring-[1.5px] inset-ring-error'
                : 'text-[#17171c] inset-ring-line focus:inset-ring-ink'
            }`}
          />
        ))}
      </fieldset>
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
      <p className="flex justify-center gap-1 text-12 text-soft">
        Didn't get a code?
        {resendIn > 0 ? (
          <span className="text-body">Resend in 00:{String(resendIn).padStart(2, '0')}</span>
        ) : (
          <button type="button" onClick={onResend} className="text-body underline">
            Resend code
          </button>
        )}
      </p>
      <Button type="submit" size="lg" disabled={digits.includes('')}>
        Verify
      </Button>
    </AuthCard>
  )
}
