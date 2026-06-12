import type { ComponentType } from 'react'
import {
  ActivityIcon,
  CalendarMenuIcon,
  CarIcon,
  HeartIcon,
  HomeIcon,
  MessageIcon,
  SettingsIcon,
  ShopIcon,
  StorefrontIcon,
  UserIcon,
} from '../components/icons'

export type AccountNavItem = {
  label: string
  path: string
  Icon: ComponentType<{ className?: string }>
  /** Shorter label for mobile bottom navigation */
  shortLabel?: string
  /** Match pathname prefix or exact */
  match?: 'exact' | 'prefix'
  hash?: string
}

export const ACCOUNT_SIDEBAR_ITEMS: AccountNavItem[] = [
  { label: 'Profile', path: '/profile', Icon: UserIcon, match: 'exact' },
  { label: 'Activity', path: '/appointments', Icon: ActivityIcon, match: 'prefix' },
  { label: 'Messages', path: '/messages', Icon: MessageIcon, match: 'exact' },
  { label: 'Favorites', path: '/favorites', Icon: HeartIcon, match: 'exact' },
  { label: 'My listings', path: '/dashboard/my-listings', Icon: ShopIcon, match: 'prefix' },
  { label: 'Settings', path: '/settings', Icon: SettingsIcon, match: 'exact' },
]

export const ACCOUNT_SIDEBAR_SERVICES: AccountNavItem[] = [
  { label: 'Comparison', path: '/compare', Icon: CalendarMenuIcon, match: 'exact' },
  { label: 'Custom quotation', path: '/quote/new', Icon: CarIcon, match: 'exact' },
]

/** Mobile bottom bar — left side of floating pill */
export const ACCOUNT_BOTTOM_NAV_LEFT: AccountNavItem[] = [
  { label: 'Activity', path: '/appointments', Icon: ActivityIcon, match: 'prefix' },
]

/** Routes that render {@link AccountBottomNav} on mobile */
export function usesAccountBottomNav(pathname: string): boolean {
  return (
    pathname.startsWith('/appointments') ||
    pathname.startsWith('/messages') ||
    pathname.startsWith('/profile') ||
    pathname.startsWith('/favorites') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/compare') ||
    pathname.startsWith('/quote') ||
    pathname.startsWith('/quotes') ||
    pathname.startsWith('/dashboard/my-listings') ||
    pathname.match(/^\/dashboard\/my-listings\/[^/]+$/) !== null ||
    pathname.startsWith('/sell-parts')
  )
}

/** Mobile bottom bar — elevated center button */
export const ACCOUNT_BOTTOM_NAV_HOME: AccountNavItem = {
  label: 'Home',
  path: '/',
  Icon: HomeIcon,
  match: 'exact',
}

/** Mobile bottom bar — right side of floating pill */
export const ACCOUNT_BOTTOM_NAV_RIGHT: AccountNavItem[] = [
  {
    label: 'Comparison',
    path: '/compare',
    Icon: CalendarMenuIcon,
    match: 'exact',
    shortLabel: 'Compare',
  },
]

/** Mobile bottom bar — More sheet */
export const ACCOUNT_BOTTOM_NAV_MORE: AccountNavItem[] = [
  { label: 'Profile', path: '/profile', Icon: UserIcon, match: 'exact' },
  { label: 'Settings', path: '/settings', Icon: SettingsIcon, match: 'exact' },
  { label: 'Favorites', path: '/favorites', Icon: HeartIcon, match: 'exact' },
  { label: 'My listings', path: '/dashboard/my-listings', Icon: ShopIcon, match: 'prefix' },
  {
    label: 'Custom quotation',
    path: '/quote/new',
    Icon: CarIcon,
    match: 'exact',
    shortLabel: 'Quote',
  },
]

/** Profile avatar dropdown — Services section */
export const PROFILE_MENU_SERVICES: AccountNavItem[] = [
  { label: 'Comparison', path: '/compare', Icon: CalendarMenuIcon },
  { label: 'Custom quotation', path: '/quote/new', Icon: CarIcon },
]

/** Profile / menu dropdown — garages & partners */
export const PROFILE_MENU_FOR_BUSINESS: AccountNavItem = {
  label: 'For business',
  path: '/for-business',
  Icon: StorefrontIcon,
  match: 'prefix',
}

export const PROFILE_MENU_SELL_PARTS: AccountNavItem = {
  label: 'Sell Parts',
  path: '/sell-parts/welcome',
  Icon: ShopIcon,
  match: 'prefix',
}

/** Partner links shown in header menu (signed in & signed out) */
export const PROFILE_MENU_PARTNER_LINKS: AccountNavItem[] = [
  PROFILE_MENU_FOR_BUSINESS,
  PROFILE_MENU_SELL_PARTS,
]

/** Profile avatar dropdown — Account section */
export const PROFILE_MENU_ACCOUNT: AccountNavItem[] = [
  { label: 'Profile', path: '/profile', Icon: UserIcon },
  { label: 'Activity', path: '/appointments', Icon: ActivityIcon, match: 'prefix' },
  { label: 'Messages', path: '/messages', Icon: MessageIcon },
  { label: 'My listings', path: '/dashboard/my-listings', Icon: ShopIcon, match: 'prefix' },
  { label: 'Settings', path: '/settings', Icon: SettingsIcon },
]
