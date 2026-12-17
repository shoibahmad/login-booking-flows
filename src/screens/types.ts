import type { ReactNode } from 'react'

export type Flow = 'login' | 'booking'

export type Screen = {
  /** Stable id, also the file name of the screen's design export: design/reference/<id>.png */
  id: string
  flow: Flow
  title: string
  /** Draws the live components in exactly the state the design shows. */
  render: () => ReactNode
}

/** Numbers the screens in the order of the design file. */
export function numbered(flow: Flow, screens: [title: string, render: Screen['render']][]): Screen[] {
  return screens.map(([title, render], index) => ({
    id: `${flow}-${String(index + 1).padStart(2, '0')}`,
    flow,
    title,
    render,
  }))
}
