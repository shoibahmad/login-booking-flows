import type { RouteObject } from 'react-router'
import { Landing } from '../features/auth/Landing'
import {
  CodeStep,
  CreatePasswordStep,
  EmailStep,
  MobileStep,
  PasswordStep,
  ProfileStep,
  ResetStep,
  WebsiteStep,
} from '../features/auth/steps'
import { PricingPage } from '../features/bookings/PricingPage'
import { AvailabilityRoute, BookingsRoute, Dashboard, HomeRoute } from '../features/shell/Dashboard'
import { navSections } from '../features/shell/nav'
import { SkeletonPage } from '../features/shell/SkeletonPage'
import { Gallery } from '../gallery/Gallery'
import { NotFound } from '../gallery/NotFound'
import { ScreenPage } from '../gallery/ScreenPage'
import { Root } from './Root'

/** Sidebar links that lead outside the two flows. */
const otherPages: RouteObject[] = navSections
  .flatMap(({ items }) => items)
  .filter(({ to }) => to !== '/home' && to !== '/bookings')
  .map(({ label, to }) => ({
    path: to,
    handle: label,
    element: <SkeletonPage title={label} subtitle="This page isn’t part of the login or booking flow." />,
  }))

/** `handle` is the page's title in the browser tab. */
export const routes: RouteObject[] = [
  {
    element: <Root />,
    children: [
      { path: '/', element: <Landing /> },
      { path: '/sign-in', handle: 'Sign in', element: <EmailStep /> },
      { path: '/sign-in/mobile', handle: 'Sign in', element: <MobileStep /> },
      { path: '/sign-in/code', handle: 'Verification code', element: <CodeStep /> },
      { path: '/sign-in/password', handle: 'Password', element: <PasswordStep /> },
      { path: '/sign-in/create-password', handle: 'Create account', element: <CreatePasswordStep /> },
      { path: '/sign-in/reset', handle: 'Reset password', element: <ResetStep /> },
      { path: '/sign-in/reset/sent', handle: 'Check your inbox', element: <ResetStep sent /> },
      { path: '/welcome/profile', handle: 'Your profile', element: <ProfileStep /> },
      { path: '/welcome/website', handle: 'Your website', element: <WebsiteStep /> },
      {
        element: <Dashboard />,
        children: [
          { path: '/home', handle: 'Home', element: <HomeRoute /> },
          { path: '/bookings', handle: 'Bookings', element: <BookingsRoute /> },
          { path: '/bookings/availability', handle: 'Availability', element: <AvailabilityRoute /> },
          { path: '/bookings/pricing', handle: 'Pricing', element: <PricingPage /> },
          ...otherPages,
        ],
      },
      { path: '/screens', handle: 'Screens', element: <Gallery /> },
      { path: '/screens/:id', handle: 'Screens', element: <ScreenPage /> },
      { path: '*', handle: 'Page not found', element: <NotFound /> },
    ],
  },
]
