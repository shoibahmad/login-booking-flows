import { useState, type ReactNode } from 'react'
import { Dialog } from '../../components/Dialog'
import { Icon } from '../../components/Icon'
import { Sidebar, type Owner, type SidebarLook } from './Sidebar'

type ShellProps = { owner: Owner; sidebar?: SidebarLook; children: ReactNode }

/** Sidebar and page. On small screens the sidebar moves behind a menu button. */
export function Shell({ owner, sidebar, children }: ShellProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-dvh text-body">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-[266px] lg:block">
        <Sidebar owner={owner} look={sidebar} />
      </aside>

      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
        <p className="flex items-center gap-2 text-16 font-semibold">
          <span className="size-6 rounded-md bg-ink" />
          Creators.app
        </p>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="flex items-center gap-1.5 text-14 font-medium"
        >
          Menu
          <Icon name="chevronDown" size={12} />
        </button>
      </header>
      {menuOpen && (
        <Dialog
          labelledBy="menu-title"
          placement="side"
          onClose={() => setMenuOpen(false)}
          className="w-[266px] backdrop:bg-ink/45"
        >
          <h2 id="menu-title" className="sr-only">
            Menu
          </h2>
          <div
            className="h-full"
            onClick={(event) => (event.target as Element).closest('a') && setMenuOpen(false)}
          >
            <Sidebar owner={owner} look={sidebar} />
          </div>
        </Dialog>
      )}

      <main className="lg:pl-[266px]">
        <div className="mx-auto max-w-[1174px] px-4 pb-32 sm:px-6 lg:pr-10 lg:pl-[34px]">{children}</div>
      </main>
    </div>
  )
}
