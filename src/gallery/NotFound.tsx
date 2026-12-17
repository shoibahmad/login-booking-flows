import { Link } from 'react-router'

export function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center gap-3 px-6 text-center">
      <h1 className="text-24 font-semibold text-ink">Page not found</h1>
      <p className="text-14 text-soft">The address may be mistyped, or the page has moved.</p>
      <Link
        to="/"
        className="mt-2 justify-self-center rounded-[10px] bg-ink px-[18px] py-[11px] text-14 font-semibold text-white"
      >
        Go to the start
      </Link>
    </main>
  )
}
