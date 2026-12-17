import { Outlet, ScrollRestoration, useMatches } from 'react-router'

/** Wraps every page: sets the tab title and starts new pages at the top. */
export function Root() {
  const title = useMatches().findLast((match) => match.handle)?.handle as string | undefined

  return (
    <>
      <title>{title ? `${title} · Creators.app` : 'Creators.app'}</title>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}
