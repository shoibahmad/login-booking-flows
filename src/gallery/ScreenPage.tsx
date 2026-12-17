import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import { findScreen, screens } from '../screens/registry'
import { NotFound } from './NotFound'

/** Shows one screen with nothing around it, at the size of the browser window. */
export function ScreenPage() {
  const screen = findScreen(useParams().id)
  const navigate = useNavigate()

  useEffect(() => {
    if (!screen) return
    const flip = (event: KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
      // In a field with text in it, the arrows belong to the field.
      const inField =
        event.target instanceof HTMLElement && 'value' in event.target && Boolean(event.target.value)
      const next = step && screens[screens.indexOf(screen) + step]
      if (next && !inField) navigate(`/screens/${next.id}`, { replace: true })
    }
    window.addEventListener('keydown', flip)
    return () => window.removeEventListener('keydown', flip)
  }, [screen, navigate])

  if (!screen) return <NotFound />
  // The key starts each screen afresh: two states of one card must not share what was typed.
  return (
    <div key={screen.id} data-screen={screen.id}>
      {screen.render()}
    </div>
  )
}
