import { useId, useRef, useState, type ChangeEvent } from 'react'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/ErrorText'
import { Icon } from '../../components/Icon'
import { TextInput } from '../../components/TextInput'
import type { Profile } from './accounts'
import { loadPhoto } from './cropPhoto'
import { CropPhotoDialog, UploadFailedDialog } from './PhotoDialogs'
import { cleanUsername, photoProblem, usernameIdeas, usernameProblem } from './rules'

const takenMessage = 'This username is already taken.'

type PhotoStep = { kind: 'crop'; photo: HTMLImageElement } | { kind: 'failed'; file?: File }

type ProfileCardProps = {
  defaults?: Partial<Profile>
  defaultPhotoError?: string
  defaultPhotoStep?: PhotoStep
  defaultTaken?: boolean
  dialogTop?: number
  isTaken: (username: string) => boolean
  onContinue: (profile: Profile) => void
}

export function ProfileCard({
  defaults = {},
  defaultPhotoError,
  defaultPhotoStep,
  defaultTaken = false,
  dialogTop,
  isTaken,
  onContinue,
}: ProfileCardProps) {
  const id = useId()
  const picker = useRef<HTMLInputElement>(null)
  const [firstName, setFirstName] = useState(defaults.firstName ?? '')
  const [lastName, setLastName] = useState(defaults.lastName ?? '')
  const [username, setUsername] = useState(defaults.username ?? '')
  const [usernameError, setUsernameError] = useState(defaultTaken ? takenMessage : undefined)
  const [photo, setPhoto] = useState(defaults.photo)
  const [photoError, setPhotoError] = useState(defaultPhotoError)
  const [photoStep, setPhotoStep] = useState(defaultPhotoStep)

  const complete = Boolean(firstName.trim() && lastName.trim() && username)

  function checkUsername(value = username): boolean {
    const problem = usernameProblem(value) ?? (isTaken(value) ? takenMessage : undefined)
    setUsernameError(problem)
    return !problem
  }

  async function openPhoto(file: File) {
    const problem = photoProblem(file)
    setPhotoError(problem)
    if (problem) return setPhotoStep(undefined)
    try {
      if (!navigator.onLine) throw new Error('Offline')
      setPhotoStep({ kind: 'crop', photo: await loadPhoto(URL.createObjectURL(file)) })
    } catch {
      setPhotoStep({ kind: 'failed', file })
    }
  }

  function pickFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // So that picking the same file again still counts as a change.
    if (file) openPhoto(file)
  }

  function submit() {
    if (!checkUsername()) return
    if (!photo) return setPhotoError('A profile photo is required')
    onContinue({ firstName: firstName.trim(), lastName: lastName.trim(), username, photo })
  }

  return (
    <>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        className="flex w-full max-w-[440px] flex-col gap-6 rounded-2xl border border-line bg-white px-5 py-10 font-inter shadow-sheet sm:px-10 sm:py-12"
      >
        <h1 className="text-center text-[28px] leading-[34px] font-bold">Complete your profile</h1>
        <p className="text-center text-14 leading-[17px] text-soft">This is how fans will see you.</p>

        <input
          ref={picker}
          type="file"
          accept="image/png,image/jpeg"
          aria-label="Profile photo"
          onChange={pickFile}
          className="hidden"
        />
        {photo ? (
          <div className="flex w-[90px] flex-col items-start gap-[11px] self-center">
            <img
              src={photo}
              alt="Your profile"
              className="size-[85px] rounded-full object-cover object-top"
            />
            <button
              type="button"
              onClick={() => picker.current?.click()}
              className="text-13 leading-4 font-medium whitespace-nowrap text-soft underline underline-offset-2"
            >
              Replace Photo
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => picker.current?.click()}
            aria-label="Add a profile photo"
            aria-describedby={photoError ? `${id}-photo` : undefined}
            // The design draws a smaller picture behind the crop pop-up.
            className={`relative flex items-start self-center rounded-full ${photoStep ? 'size-[68px]' : 'size-[90px]'}`}
          >
            <span
              className={`grid place-items-center rounded-full bg-[#d9d9d9] ${photoStep ? 'size-16' : 'size-full'} ${
                photoError ? 'inset-ring-2 inset-ring-alert' : ''
              }`}
            >
              <Icon name="user" size={photoStep ? 35.5 : 50} className="text-[#7f7f7f]" />
            </span>
            <span
              className={`absolute grid size-[22px] place-items-center rounded-full bg-body text-14 leading-none font-bold text-white ${
                photoStep ? 'right-0.5 bottom-0.5' : 'right-0 bottom-0'
              }`}
            >
              +
            </span>
          </button>
        )}
        {photoError && (
          <p
            id={`${id}-photo`}
            role="alert"
            className="flex items-start justify-center gap-1.5 text-12 leading-4 text-alert-ink"
          >
            <Icon name="warning" className="text-alert" />
            {photoError}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-13 leading-4 font-medium text-soft">
            First Name
            <TextInput
              autoComplete="given-name"
              placeholder="First name"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              className="font-normal"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-13 leading-4 font-medium text-soft">
            Last Name
            <TextInput
              autoComplete="family-name"
              placeholder="Last name"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              className="font-normal"
            />
          </label>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-username`} className="text-13 leading-4 font-medium text-soft">
            Username
          </label>
          <TextInput
            id={`${id}-username`}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Choose a username"
            value={username}
            invalid={Boolean(usernameError)}
            aria-describedby={usernameError ? `${id}-error` : undefined}
            onChange={(event) => {
              setUsername(cleanUsername(event.target.value))
              setUsernameError(undefined)
            }}
            onBlur={() => username && checkUsername()}
          />
          {usernameError && <ErrorText id={`${id}-error`}>{usernameError}</ErrorText>}
          {usernameError === takenMessage && (
            <div className="flex flex-wrap gap-2 text-12 leading-[15px]">
              <span className="text-[#73737a]">Try:</span>
              {usernameIdeas(username, lastName).map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => {
                    setUsername(idea)
                    checkUsername(idea)
                  }}
                  className="rounded-full bg-chip px-2.5 py-1 text-[#17171c] hover:bg-line"
                >
                  {idea}
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="truncate text-center text-12 leading-[15px] text-label">
          creators.app/{username || 'username'}
        </p>
        <Button
          type="submit"
          size="lg"
          tone={photo ? 'brand' : 'dark'}
          disabled={!complete || Boolean(photoError)}
          className={`font-medium! ${complete && photoError ? 'bg-muted! text-white!' : ''}`}
        >
          Continue
        </Button>
      </form>

      {photoStep?.kind === 'crop' && (
        <CropPhotoDialog
          photo={photoStep.photo}
          top={dialogTop}
          onCancel={() => setPhotoStep(undefined)}
          onSave={(result) => {
            setPhoto(result)
            setPhotoStep(undefined)
          }}
        />
      )}
      {photoStep?.kind === 'failed' && (
        <UploadFailedDialog
          top={dialogTop}
          onCancel={() => setPhotoStep(undefined)}
          onRetry={() => (photoStep.file ? openPhoto(photoStep.file) : picker.current?.click())}
        />
      )}
    </>
  )
}
