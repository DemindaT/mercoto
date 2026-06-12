import { Link, useLocation } from 'react-router-dom'
import { MessageIcon } from '../icons'
import { useApp } from '../../context/AppContext'
import { usesAccountBottomNav } from '../../data/accountNav'

export function FloatingChatButton() {
  const { pathname } = useLocation()
  const { chatThreads, isAuthenticated } = useApp()
  const unread = chatThreads.reduce((n, t) => n + t.unread, 0)
  if (!isAuthenticated) return null
  if (pathname === '/') return null
  if (usesAccountBottomNav(pathname)) return null
  if (/^\/business\//.test(pathname)) return null

  return (
    <Link
      to="/messages"
      aria-label="Open messages"
      className="fixed bottom-6 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand-primary text-white shadow-[0_4px_20px_rgba(7,7,56,0.35)] transition-transform hover:scale-105 hover:bg-brand-accent sm:right-6 lg:bottom-8 lg:right-8"
    >
      <MessageIcon className="h-6 w-6" />
      {unread > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-white">
          {unread}
        </span>
      )}
    </Link>
  )
}
