import { Icon } from '../../components/Icon'
import { useCopy } from '../../lib/useCopy'

export function BookingBar({ link, onOpen }: { link: string; onOpen: () => void }) {
  const [copied, copy] = useCopy(link)

  return (
    <div className="fixed right-8 bottom-6 z-20 flex items-center gap-2.5 rounded-full border border-line bg-white py-2 pr-2 pl-4 shadow-menu max-sm:right-4 max-sm:left-4">
      <Icon name="globe" />
      <p className="min-w-[110px] flex-1 text-11 font-medium text-soft">
        Your booking page
        <span className="block truncate text-13 font-semibold text-ink">{link}</span>
      </p>
      <button
        type="button"
        onClick={copy}
        className="min-w-[63px] rounded-full border border-line px-3.5 py-2 text-13 font-semibold text-ink hover:bg-tint"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
      <button
        type="button"
        onClick={onOpen}
        className="flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 text-13 font-semibold text-white"
      >
        <Icon name="arrowUpRight" size={14} />
        Open
      </button>
    </div>
  )
}
