import { NavLink } from 'react-router'
import { Icon } from '../../components/Icon'
import { navSections } from './nav'
import { UserMenu } from './UserMenu'

export type Owner = { siteInitials: string; username: string; initials: string; name: string; email: string }

/** The design draws the sidebar in two tones, and leaves out two links on some screens. */
export type SidebarLook = { plain?: boolean; short?: boolean; selected?: string }

const leftOutWhenShort = ['DM Automation', 'Learn & Earn']

export function Sidebar({ owner, look = {} }: { owner: Owner; look?: SidebarLook }) {
  const { plain = false, short = false, selected } = look
  const card = plain ? 'border-[#e3e0db] bg-cream' : 'border-line bg-white'
  const chosen = plain ? 'bg-hairline' : 'h-11! border border-line bg-white'

  return (
    <div
      className={`flex h-full flex-col overflow-y-auto border border-[#c0bebc] px-5 pt-6 pb-6 ${plain ? 'bg-white' : 'bg-tint'}`}
    >
      <p className="flex items-center gap-2 text-16 font-semibold">
        <span className="size-6 rounded-md bg-ink" />
        Creators.app
      </p>

      <p className="mt-6 text-12 text-label">YOUR WEBSITE</p>
      <NavLink
        to="/welcome/website"
        className={`mt-3.5 flex h-14 shrink-0 items-center gap-2.5 rounded-xl border px-[11px] font-manrope text-13 font-medium ${card}`}
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2b2b2b] text-12 leading-[17px] font-semibold text-white">
          {owner.siteInitials}
        </span>
        <span className="min-w-0 flex-1 truncate">creators.app/{owner.username}</span>
        <Icon name="chevronRight" className="text-soft" />
      </NavLink>

      <nav aria-label="Dashboard">
        {navSections.map((section) => (
          <div key={section.title} className="mt-6">
            <p className="px-2.5 text-12 text-label">{section.title}</p>
            <ul className="mt-2 flex flex-col gap-0.5">
              {section.items
                .filter(({ label }) => !(short && leftOutWhenShort.includes(label)))
                .map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      className={({ isActive }) =>
                        `flex h-[42px] items-center gap-2.5 rounded-lg px-2.5 text-16 ${
                          (selected ? selected === item.label : isActive) ? chosen : 'hover:bg-black/3'
                        }`
                      }
                    >
                      <Icon name={item.icon} className={item.dark ? '' : 'text-soft'} />
                      {item.label}
                      {item.badge && (
                        <span className="ml-auto grid size-[18px] place-items-center rounded-full bg-alert text-12 text-white">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </nav>

      <UserMenu owner={owner} className={card} />
    </div>
  )
}
