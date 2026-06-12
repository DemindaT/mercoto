import { useRef, useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, LogOut, Search } from 'lucide-react'
import { MessageIcon } from '../icons'
import { api, type ApiNotification } from '../../api/client'
import { useApp } from '../../context/AppContext'
import { useBusiness } from '../../context/BusinessContext'
import { BUSINESS_DASHBOARD_PATH } from '../../data/business'
import { PROFILE_AVATAR } from '../../data/home'

function notificationTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export function BusinessDashboardHeader() {
  const { user, logout } = useApp()
  const navigate = useNavigate()
  const { profile, businessId } = useBusiness()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState<ApiNotification[]>([])
  const menuRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  const avatar = user?.avatarUrl ?? PROFILE_AVATAR
  const displayName = user?.name ?? profile?.name ?? 'Partner'
  const unreadCount = notifications.filter((n) => !n.isRead).length

  const loadNotifications = useCallback(async () => {
    if (!businessId) return
    try {
      const list = await api.business.notifications.list(businessId)
      setNotifications(list)
    } catch {
      /* bell stays empty when the API is unreachable */
    }
  }, [businessId])

  useEffect(() => {
    void loadNotifications()
    const timer = window.setInterval(() => void loadNotifications(), 60_000)
    return () => window.clearInterval(timer)
  }, [loadNotifications])

  useEffect(() => {
    if (!menuOpen && !notifOpen) return
    const onDoc = (e: MouseEvent) => {
      if (menuOpen && menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
      if (notifOpen && notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('click', onDoc)
    return () => document.removeEventListener('click', onDoc)
  }, [menuOpen, notifOpen])

  const openNotification = (notification: ApiNotification) => {
    setNotifOpen(false)
    if (businessId && !notification.isRead) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, isRead: true } : n)),
      )
      void api.business.notifications
        .markRead(businessId, notification.id)
        .catch(() => undefined)
    }
    if (notification.linkPath) navigate(notification.linkPath)
  }

  const markAllRead = () => {
    if (!businessId || unreadCount === 0) return
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    void api.business.notifications.markAllRead(businessId).catch(() => undefined)
  }

  return (
    <header className="biz-topbar">
      <div className="biz-topbar__search-wrap">
        <Search className="biz-topbar__search-icon" strokeWidth={2} aria-hidden />
        <input
          type="search"
          className="biz-topbar__search"
          placeholder="Search clients, bookings, services…"
          aria-label="Search workspace"
        />
      </div>

      <div className="biz-topbar__actions">
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            className="biz-topbar__icon-btn"
            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
            aria-expanded={notifOpen}
            aria-haspopup="menu"
            onClick={(e) => {
              e.stopPropagation()
              setNotifOpen((v) => !v)
            }}
          >
            <Bell className="h-5 w-5" strokeWidth={1.75} />
            {unreadCount > 0 && <span className="biz-topbar__badge" aria-hidden />}
          </button>

          {notifOpen && (
            <div className="biz-topbar__menu biz-topbar__notif-menu" role="menu">
              <div className="biz-topbar__notif-head">
                <p className="biz-topbar__menu-title">Notifications</p>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="biz-topbar__notif-clear"
                    onClick={markAllRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="biz-topbar__notif-empty">No notifications yet.</p>
              ) : (
                <ul className="biz-topbar__notif-list">
                  {notifications.slice(0, 8).map((n) => (
                    <li key={n.id}>
                      <button
                        type="button"
                        role="menuitem"
                        className={`biz-topbar__notif-item ${n.isRead ? '' : 'biz-topbar__notif-item--unread'}`}
                        onClick={() => openNotification(n)}
                      >
                        <span className="biz-topbar__notif-dot" aria-hidden />
                        <span className="biz-topbar__notif-body">
                          <span className="biz-topbar__notif-title">{n.title}</span>
                          {n.body && (
                            <span className="biz-topbar__notif-text">{n.body}</span>
                          )}
                          <span className="biz-topbar__notif-time">
                            {notificationTime(n.createdAtUtc)}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <Link
          to={`${BUSINESS_DASHBOARD_PATH}/messages`}
          className="biz-topbar__icon-btn"
          aria-label="Messages"
        >
          <MessageIcon className="h-5 w-5 !text-current" />
        </Link>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            className="biz-topbar__profile-btn"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={(e) => {
              e.stopPropagation()
              setMenuOpen((v) => !v)
            }}
          >
            <img src={avatar} alt="" className="biz-topbar__avatar" />
            <span className="biz-topbar__profile-name hidden sm:inline">{displayName}</span>
          </button>

          {menuOpen && (
            <div className="biz-topbar__menu" role="menu">
              <p className="biz-topbar__menu-title">{displayName}</p>
              {profile && (
                <p className="biz-topbar__menu-sub">{profile.name}</p>
              )}
              <Link
                to={`${BUSINESS_DASHBOARD_PATH}/account`}
                role="menuitem"
                className="biz-topbar__menu-link"
                onClick={() => setMenuOpen(false)}
              >
                Your profile
              </Link>
              <Link
                to={BUSINESS_DASHBOARD_PATH + '/settings'}
                role="menuitem"
                className="biz-topbar__menu-link"
                onClick={() => setMenuOpen(false)}
              >
                Business settings
              </Link>
              <hr className="biz-topbar__menu-divider" />
              <button
                type="button"
                role="menuitem"
                className="biz-topbar__menu-btn"
                onClick={() => {
                  logout()
                  setMenuOpen(false)
                  navigate('/login')
                }}
              >
                <LogOut className="biz-topbar__menu-btn-icon" strokeWidth={1.75} aria-hidden />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
