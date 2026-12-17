import { bookingScreens } from './booking'
import { loginScreens } from './login'
import type { Screen } from './types'

/** All 45 screens of the design, in the order of the file. */
export const screens: Screen[] = [...loginScreens, ...bookingScreens]

export function findScreen(id: string | undefined): Screen | undefined {
  return screens.find((screen) => screen.id === id)
}
