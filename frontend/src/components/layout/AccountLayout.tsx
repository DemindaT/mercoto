import type { ReactNode } from 'react'
import { AccountBottomNav } from './AccountBottomNav'
import { Header } from './Header'
import { AccountSidebar } from './AccountSidebar'

type Props = {
  children: ReactNode
  /** Full-width content without max-width constraint (e.g. Activity 3-column) */
  wide?: boolean
  /** Wider max-width for two-column pages (Profile) */
  contentWide?: boolean
  /** No inner padding — Activity page edge-to-edge columns */
  bare?: boolean
}

export function AccountLayout({
  children,
  wide = false,
  contentWide = false,
  bare = false,
}: Props) {
  return (
    <div className="account-shell flex min-h-screen flex-col">
      <Header showSearch />
      <div className="account-body">
        <AccountSidebar />
        <main
          className={`account-main min-w-0 flex-1 ${
            bare
              ? ''
              : wide
                ? 'account-main--wide'
                : contentWide
                  ? 'mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:max-w-7xl lg:py-8'
                  : 'mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:max-w-4xl lg:py-8'
          }`}
        >
          {children}
        </main>
      </div>
      <AccountBottomNav />
    </div>
  )
}
