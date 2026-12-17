import type { IconName } from '../../components/icons'

type NavItem = { label: string; icon: IconName; to: string; badge?: number; dark?: boolean }

export const navSections: { title: string; items: NavItem[] }[] = [
  {
    title: 'OVERVIEW',
    items: [
      { label: 'Home', icon: 'home', to: '/home' },
      { label: 'Bookings', icon: 'calendar', to: '/bookings' },
      { label: 'Messages', icon: 'chat', to: '/messages', dark: true },
      { label: 'Analytics', icon: 'chart', to: '/analytics' },
    ],
  },
  {
    title: 'MAIN',
    items: [
      { label: 'Brands & Work', icon: 'handshake', to: '/brands', badge: 3 },
      { label: 'DM Automation', icon: 'bolt', to: '/automation', dark: true },
      { label: 'Scheduling Posts', icon: 'images', to: '/scheduling', dark: true },
    ],
  },
  {
    title: 'MORE',
    items: [
      { label: 'Wallet & Earnings', icon: 'wallet', to: '/wallet' },
      { label: 'Learn & Earn', icon: 'book', to: '/learn', dark: true },
    ],
  },
]
