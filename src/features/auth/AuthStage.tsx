import type { ReactNode } from 'react'
import { Landing } from './Landing'

type AuthStageProps = {
  /** How much of the landing page shows through: more on the first step, less on the rest. */
  veil?: keyof typeof veils
  /** Distance of the card from the top. Centred when absent. */
  top?: number
  children: ReactNode
}

const veils = {
  light: 'bg-white/80 backdrop-blur-[2px]',
  heavy: 'bg-white/50 backdrop-blur-[8px]',
}

/** Every sign-in card floats over the blurred landing page. */
export function AuthStage({ veil = 'heavy', top, children }: AuthStageProps) {
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div inert aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <div className="-mt-[26px]">
          <Landing backdrop />
        </div>
      </div>
      <div className={`absolute inset-0 ${veils[veil]}`} />
      <main
        className={`relative flex min-h-dvh flex-col items-center px-4 ${top === undefined ? 'justify-center py-8' : ''}`}
        style={top === undefined ? undefined : { paddingTop: top }}
      >
        {children}
      </main>
    </div>
  )
}
