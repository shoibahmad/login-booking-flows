import { Link, useNavigate } from 'react-router'
import samplePhoto from '../assets/sample-photo.webp'
import { Button } from '../components/Button'
import { demoEmail, logInAsDemo } from '../features/auth/accounts'
import { screens } from '../screens/registry'
import type { Flow } from '../screens/types'

const flows: { flow: Flow; title: string }[] = [
  { flow: 'login', title: 'Login' },
  { flow: 'booking', title: 'Booking' },
]

const rules = [
  `${demoEmail} signs in with any password of 8 or more characters. A shorter one shows the error.`,
  'Any other email creates a new account. It stays in this browser, and nothing is sent anywhere.',
  'Any 6-digit code works, except 000000.',
  'The username “aanya” is taken for everyone but Aanya.',
  'The demo takes place on Monday, October 5, 2026. The menu on your name in the sidebar jumps to just before a call, or into one.',
]

/** Every screen of the design at its own address, so any state can be opened directly. */
export function Gallery() {
  const navigate = useNavigate()

  return (
    <main className="mx-auto max-w-[1100px] px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="max-w-[560px]">
          <h1 className="text-[28px] leading-9 font-semibold text-ink">Screens</h1>
          <p className="mt-1 text-14 leading-[21px] text-soft">
            All {screens.length} screens of the design, each at its own address. They are the live components,
            held in one state. Press ← and → on a screen to flip through them.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button size="md" onClick={() => navigate('/')}>
            Start at the landing page
          </Button>
          <Button
            tone="outline"
            size="md"
            onClick={() => {
              logInAsDemo(samplePhoto)
              navigate('/bookings')
            }}
          >
            Skip to bookings as Aanya
          </Button>
        </div>
      </div>

      <section aria-labelledby="rules-title" className="mt-8 rounded-[14px] bg-tint p-5 sm:p-6">
        <h2 id="rules-title" className="text-15 font-semibold text-ink">
          Trying the live flows
        </h2>
        <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-4 text-13 leading-5">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>

      {flows.map(({ flow, title }) => {
        const items = screens.filter((screen) => screen.flow === flow)
        return (
          <section key={flow} aria-labelledby={`${flow}-title`} className="mt-10">
            <h2 id={`${flow}-title`} className="text-18 font-semibold text-ink">
              {title} <span className="font-normal text-faint">{items.length}</span>
            </h2>
            <ol className="mt-3 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((screen, index) => (
                <li key={screen.id}>
                  <Link
                    to={`/screens/${screen.id}`}
                    className="flex gap-3 border-b border-line py-2.5 text-14 text-ink hover:bg-tint"
                  >
                    <span aria-hidden="true" className="w-5 text-right text-faint tabular-nums">
                      {index + 1}
                    </span>
                    {screen.title}
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )
      })}
    </main>
  )
}
