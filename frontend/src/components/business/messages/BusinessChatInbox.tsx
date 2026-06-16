import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, MessageSquarePlus, Search } from 'lucide-react'
import {
  api,
  type ApiChatMessage,
  type ApiChatThread,
} from '../../../api/client'
import { BUSINESS_DASHBOARD_PATH } from '../../../data/business'
import { formatChatTime, formatMessageTime, dayLabel } from '../../../lib/chat'
import { useBusiness } from '../../../context/BusinessContext'
import { LoadingScreen } from '../../ui/LoadingScreen'

function clientInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function groupMessagesByDay(
  messages: ApiChatMessage[],
): { day: string; items: ApiChatMessage[] }[] {
  const groups: { day: string; items: ApiChatMessage[] }[] = []
  for (const msg of messages) {
    const label = dayLabel(msg.sentAtUtc)
    const last = groups[groups.length - 1]
    if (last?.day === label) last.items.push(msg)
    else groups.push({ day: label, items: [msg] })
  }
  return groups
}

type Props = {
  businessName?: string
}

export function BusinessChatInbox({ businessName }: Props) {
  const { businessId, clients } = useBusiness()
  const [threads, setThreads] = useState<ApiChatThread[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeId, setActiveId] = useState('')
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [mobileChatOpen, setMobileChatOpen] = useState(false)
  const [newChatOpen, setNewChatOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const newChatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!businessId) return
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const list = await api.business.chat.threads(businessId)
        if (!cancelled) {
          setThreads(list)
          setActiveId((prev) => prev || (list[0]?.id ?? ''))
        }
      } catch (err) {
        console.error('[BusinessChatInbox] Failed to load threads:', err)
        if (!cancelled) setError('Could not load conversations.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [businessId])

  useEffect(() => {
    if (!newChatOpen) return
    const onDoc = (e: MouseEvent) => {
      if (!newChatRef.current?.contains(e.target as Node)) setNewChatOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [newChatOpen])

  const sorted = useMemo(
    () => [...threads].sort((a, b) => b.updatedAtUtc.localeCompare(a.updatedAtUtc)),
    [threads],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return sorted
    return sorted.filter(
      (t) =>
        t.clientName.toLowerCase().includes(q) ||
        t.vehicleLabel.toLowerCase().includes(q) ||
        t.lastMessage.toLowerCase().includes(q),
    )
  }, [sorted, query])

  const active = threads.find((t) => t.id === activeId)

  // Mark active thread read on the server and locally
  useEffect(() => {
    if (!businessId || !activeId) return
    const thread = threads.find((t) => t.id === activeId)
    if (!thread || thread.unread === 0) return

    setThreads((prev) =>
      prev.map((t) => (t.id === activeId ? { ...t, unread: 0 } : t)),
    )
    void api.business.chat.markRead(businessId, activeId).catch(() => undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId, activeId, threads.find((t) => t.id === activeId)?.unread])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [active?.messages.length, activeId])

  const clientsWithoutThread = useMemo(() => {
    const threadClientIds = new Set(threads.map((t) => t.clientId).filter(Boolean))
    return clients.filter((c) => !threadClientIds.has(c.id) && !c.id.startsWith('tmp-'))
  }, [threads, clients])

  const openThread = (id: string) => {
    setActiveId(id)
    setMobileChatOpen(true)
  }

  const startConversation = async (clientId: string) => {
    if (!businessId) return
    setNewChatOpen(false)
    try {
      const thread = await api.business.chat.createThread(businessId, clientId)
      setThreads((prev) => {
        if (prev.some((t) => t.id === thread.id)) return prev
        return [thread, ...prev]
      })
      openThread(thread.id)
    } catch (err) {
      console.error('[BusinessChatInbox] Failed to start conversation:', err)
    }
  }

  const send = async () => {
    if (!businessId || !activeId || !draft.trim() || sending) return
    const text = draft.trim()
    setSending(true)
    try {
      const message = await api.business.chat.sendMessage(businessId, activeId, text)
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeId
            ? {
                ...t,
                messages: [...t.messages, message],
                lastMessage: message.text,
                updatedAtUtc: message.sentAtUtc,
              }
            : t,
        ),
      )
      setDraft('')
      if (textareaRef.current) textareaRef.current.style.height = 'auto'
    } catch (err) {
      console.error('[BusinessChatInbox] Failed to send message:', err)
    } finally {
      setSending(false)
    }
  }

  const onDraftKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void send()
    }
  }

  const resizeTextarea = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }

  const totalUnread = threads.reduce((sum, t) => sum + t.unread, 0)

  return (
    <div className="biz-chat">
      <aside
        className={`biz-chat__sidebar ${mobileChatOpen ? 'biz-chat__sidebar--hidden-mobile' : ''}`}
      >
        <div className="biz-chat__sidebar-head">
          <div className="biz-chat__sidebar-top">
            <p className="biz-chat__sidebar-title">Client messages</p>
            <div className="flex items-center gap-2">
              {totalUnread > 0 && (
                <span className="biz-chat__sidebar-count">{totalUnread} new</span>
              )}
              <div className="relative" ref={newChatRef}>
                <button
                  type="button"
                  className="biz-chat__new-btn"
                  aria-label="Start a conversation"
                  aria-expanded={newChatOpen}
                  onClick={() => setNewChatOpen((v) => !v)}
                >
                  <MessageSquarePlus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                </button>
                {newChatOpen && (
                  <div className="biz-chat__new-menu" role="menu">
                    <p className="biz-chat__new-menu-title">Message a client</p>
                    {clientsWithoutThread.length === 0 ? (
                      <p className="biz-chat__new-menu-empty">
                        All clients already have conversations.
                      </p>
                    ) : (
                      clientsWithoutThread.slice(0, 8).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          role="menuitem"
                          className="biz-chat__new-menu-item"
                          onClick={() => void startConversation(c.id)}
                        >
                          <span className="biz-chat__new-menu-avatar" aria-hidden>
                            {clientInitials(c.name)}
                          </span>
                          {c.name}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          <label className="sr-only" htmlFor="biz-chat-search">
            Search client conversations
          </label>
          <div className="biz-chat__search">
            <Search className="biz-chat__search-icon" strokeWidth={2} aria-hidden />
            <input
              id="biz-chat-search"
              type="search"
              placeholder="Search clients…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="biz-chat__search-input"
            />
          </div>
        </div>
        <ul className="biz-chat__threads">
          {loading ? (
            <li className="biz-chat__threads-loading">
              <LoadingScreen variant="business" inline compact fullScreen={false} />
            </li>
          ) : error ? (
            <li className="biz-chat__threads-empty">{error}</li>
          ) : filtered.length === 0 ? (
            <li className="biz-chat__threads-empty">No conversations yet</li>
          ) : (
            filtered.map((t) => (
              <ThreadRow
                key={t.id}
                thread={t}
                active={t.id === activeId}
                onSelect={() => openThread(t.id)}
              />
            ))
          )}
        </ul>
      </aside>

      <section
        className={`biz-chat__pane ${mobileChatOpen ? 'biz-chat__pane--open-mobile' : ''}`}
      >
        {active ? (
          <div key={active.id} className="biz-chat__conversation biz-chat__conversation--enter">
            <header className="biz-chat__header">
              <button
                type="button"
                className="biz-chat__back"
                aria-label="Back to conversations"
                onClick={() => setMobileChatOpen(false)}
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={2} />
              </button>
              <div className="biz-chat__header-avatar" aria-hidden>
                {clientInitials(active.clientName)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[var(--biz-text)]">
                  {active.clientName}
                </p>
                <p className="biz-chat__header-status">
                  {active.vehicleLabel || active.clientEmail || 'Direct message'}
                </p>
              </div>
              <Link
                to={`${BUSINESS_DASHBOARD_PATH}/clients`}
                className="biz-chat__header-link"
              >
                View client
              </Link>
            </header>

            <div ref={scrollRef} className="biz-chat__messages">
              {active.messages.length === 0 ? (
                <p className="biz-chat__threads-empty">
                  No messages yet — say hello to {active.clientName}.
                </p>
              ) : (
                groupMessagesByDay(active.messages).map((group) => (
                  <div key={group.day} className="biz-chat__day-group">
                    <p className="biz-chat__day-label">{group.day}</p>
                    <ul className="biz-chat__message-list">
                      {group.items.map((msg) => {
                        const isBusiness = msg.sender === 'business'
                        return (
                          <li
                            key={msg.id}
                            className={`biz-chat__message-row ${isBusiness ? 'biz-chat__message-row--out' : 'biz-chat__message-row--in'}`}
                          >
                            <div className="biz-chat__message-cluster">
                              {!isBusiness && (
                                <div className="biz-chat__bubble-avatar" aria-hidden>
                                  {clientInitials(active.clientName)}
                                </div>
                              )}
                              {isBusiness && (
                                <div
                                  className="biz-chat__bubble-avatar biz-chat__bubble-avatar--business"
                                  aria-hidden
                                >
                                  {(businessName ?? 'You').charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div className="biz-chat__bubble-wrap">
                                <div
                                  className={`biz-chat__bubble ${isBusiness ? 'biz-chat__bubble--out' : 'biz-chat__bubble--in'}`}
                                >
                                  {msg.text}
                                </div>
                                <p
                                  className={`biz-chat__bubble-time ${isBusiness ? 'biz-chat__bubble-time--out' : ''}`}
                                >
                                  {formatMessageTime(msg.sentAtUtc)}
                                </p>
                              </div>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))
              )}
            </div>

            <footer className="biz-chat__composer">
              <div className="biz-chat__composer-inner">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  className="biz-chat__composer-input"
                  placeholder="Reply to client…"
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value)
                    resizeTextarea()
                  }}
                  onKeyDown={onDraftKeyDown}
                />
                <button
                  type="button"
                  className="biz-chat__send"
                  disabled={!draft.trim() || sending}
                  onClick={() => void send()}
                  aria-label="Send message"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
                    <path d="M3.4 20.4 21 12 3.4 3.6l1.2 7.2L17 12l-12.4.8 1.2 7.2z" />
                  </svg>
                </button>
              </div>
              <p className="biz-chat__composer-hint">Enter to send · Shift+Enter for new line</p>
            </footer>
          </div>
        ) : (
          <div className="biz-chat__empty">
            <div className="biz-chat__empty-icon" aria-hidden>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <p className="biz-chat__empty-title">Client inbox</p>
            <p className="biz-chat__empty-text">
              Select a conversation or start one with a client to reply to booking enquiries.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

function ThreadRow({
  thread,
  active,
  onSelect,
}: {
  thread: ApiChatThread
  active: boolean
  onSelect: () => void
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className={`biz-chat-thread ${active ? 'biz-chat-thread--active' : ''}`}
      >
        <div className="biz-chat-thread__avatar" aria-hidden>
          {clientInitials(thread.clientName)}
        </div>
        <div className="biz-chat-thread__body">
          <div className="biz-chat-thread__top">
            <p className="biz-chat-thread__name">{thread.clientName}</p>
            <span className="biz-chat-thread__time">
              {formatChatTime(thread.updatedAtUtc)}
            </span>
          </div>
          {thread.vehicleLabel && (
            <p className="biz-chat-thread__meta">{thread.vehicleLabel}</p>
          )}
          <p className="biz-chat-thread__preview">
            {thread.lastMessage || 'No messages yet'}
          </p>
        </div>
        {thread.unread > 0 && (
          <span className="biz-chat-thread__badge">{thread.unread}</span>
        )}
      </button>
    </li>
  )
}
