import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeftIcon, SearchIcon } from '../icons'
import { useApp } from '../../context/AppContext'
import {
  formatChatTime,
  formatMessageTime,
  groupMessagesByDay,
  threadPreview,
} from '../../lib/chat'
import type { ChatThread } from '../../data/flows'

type Props = {
  userName: string
  userAvatarUrl?: string
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function ChatInbox({ userName, userAvatarUrl }: Props) {
  const { chatThreads, sendChatMessage, markChatThreadRead } = useApp()
  const [activeId, setActiveId] = useState(chatThreads[0]?.id ?? '')
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [mobileChatOpen, setMobileChatOpen] = useState(false)
  const [garageTyping, setGarageTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const typingTimerRef = useRef<number | null>(null)

  const sorted = [...chatThreads].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const filtered = sorted.filter(
    (t) =>
      !query.trim() ||
      t.businessName.toLowerCase().includes(query.toLowerCase()) ||
      threadPreview(t).toLowerCase().includes(query.toLowerCase()),
  )

  const active = chatThreads.find((t) => t.id === activeId)

  useEffect(() => {
    if (activeId) markChatThreadRead(activeId)
  }, [activeId, markChatThreadRead])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [active?.messages.length, garageTyping, activeId])

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current)
    }
  }, [])

  const openThread = (id: string) => {
    setActiveId(id)
    setMobileChatOpen(true)
  }

  const send = () => {
    if (!activeId || !draft.trim()) return
    sendChatMessage(activeId, draft)
    setDraft('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    setGarageTyping(true)
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current)
    typingTimerRef.current = window.setTimeout(() => setGarageTyping(false), 2200)
  }

  const onDraftKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const resizeTextarea = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }

  return (
    <div className="chat-inbox">
      <aside
        className={`chat-inbox__sidebar ${mobileChatOpen ? 'chat-inbox__sidebar--hidden-mobile' : ''}`}
      >
        <div className="chat-inbox__sidebar-head">
          <p className="chat-inbox__sidebar-title">Conversations</p>
          <label className="sr-only" htmlFor="chat-search">
            Search conversations
          </label>
          <div className="chat-inbox__search">
            <SearchIcon className="chat-inbox__search-icon" />
            <input
              id="chat-search"
              type="search"
              placeholder="Search garages…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="chat-inbox__search-input"
            />
          </div>
        </div>
        <ul className="chat-inbox__threads">
          {filtered.length === 0 ? (
            <li className="chat-inbox__threads-empty">No conversations found</li>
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
        className={`chat-inbox__pane ${mobileChatOpen ? 'chat-inbox__pane--open-mobile' : ''}`}
      >
        {active ? (
          <div key={active.id} className="chat-inbox__conversation chat-inbox__conversation--enter">
            <header className="chat-inbox__header">
              <button
                type="button"
                className="chat-inbox__back"
                aria-label="Back to conversations"
                onClick={() => setMobileChatOpen(false)}
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </button>
              <img alt="" src={active.businessImageUrl} className="chat-inbox__header-avatar" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-brand-black">{active.businessName}</p>
                <p
                  className={`chat-inbox__header-status ${garageTyping ? 'chat-inbox__header-status--typing' : ''}`}
                >
                  {garageTyping ? 'Typing…' : 'Typically replies within an hour'}
                </p>
              </div>
              <Link to={`/business/${active.businessId}`} className="chat-inbox__header-link">
                View garage
              </Link>
            </header>

            <div ref={scrollRef} className="chat-inbox__messages">
              {groupMessagesByDay(active.messages).map((group) => (
                <div key={group.day} className="chat-inbox__day-group">
                  <p className="chat-inbox__day-label">{group.day}</p>
                  <ul className="chat-inbox__message-list">
                    {group.items.map((msg) => {
                      const isUser = msg.sender === 'user'
                      return (
                        <li
                          key={msg.id}
                          className={`chat-inbox__message-row ${isUser ? 'chat-inbox__message-row--out' : 'chat-inbox__message-row--in'}`}
                        >
                          <div className="chat-inbox__message-cluster">
                            {!isUser && (
                              <img
                                alt=""
                                src={active.businessImageUrl}
                                className="chat-inbox__bubble-avatar"
                              />
                            )}
                            {isUser && (
                              <div className="chat-inbox__bubble-avatar chat-inbox__bubble-avatar--user">
                                {userAvatarUrl ? (
                                  <img alt="" src={userAvatarUrl} className="h-full w-full object-cover" />
                                ) : (
                                  initials(userName)
                                )}
                              </div>
                            )}
                            <div className="chat-inbox__bubble-wrap">
                              <div
                                className={`chat-inbox__bubble ${isUser ? 'chat-inbox__bubble--out' : 'chat-inbox__bubble--in'}`}
                              >
                                {msg.text}
                              </div>
                              <p
                                className={`chat-inbox__bubble-time ${isUser ? 'chat-inbox__bubble-time--out' : ''}`}
                              >
                                {formatMessageTime(msg.at)}
                              </p>
                            </div>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
              {garageTyping && (
                <div className="chat-inbox__message-row chat-inbox__message-row--in">
                  <div className="chat-inbox__message-cluster">
                    <img
                      alt=""
                      src={active.businessImageUrl}
                      className="chat-inbox__bubble-avatar"
                    />
                    <div className="chat-inbox__bubble chat-inbox__bubble--in chat-inbox__bubble--typing">
                      <span className="chat-typing-dots" aria-label="Garage is typing">
                        <span />
                        <span />
                        <span />
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <footer className="chat-inbox__composer">
              <div className="chat-inbox__composer-inner">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  className="chat-inbox__composer-input"
                  placeholder="Message the garage…"
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value)
                    resizeTextarea()
                  }}
                  onKeyDown={onDraftKeyDown}
                />
                <button
                  type="button"
                  className="chat-inbox__send"
                  disabled={!draft.trim()}
                  onClick={send}
                  aria-label="Send message"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
                    <path d="M3.4 20.4 21 12 3.4 3.6l1.2 7.2L17 12l-12.4.8 1.2 7.2z" />
                  </svg>
                </button>
              </div>
              <p className="chat-inbox__composer-hint">Enter to send · Shift+Enter for new line</p>
            </footer>
          </div>
        ) : (
          <div className="chat-inbox__empty">
            <div className="chat-inbox__empty-icon" aria-hidden>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <p className="chat-inbox__empty-title">Your conversations</p>
            <p className="chat-inbox__empty-text">
              Pick a garage on the left to view messages, quotes, and booking updates.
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
  thread: ChatThread
  active: boolean
  onSelect: () => void
}) {
  const preview = threadPreview(thread)
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className={`chat-thread-row ${active ? 'chat-thread-row--active' : ''}`}
      >
        <img alt="" src={thread.businessImageUrl} className="chat-thread-row__avatar" />
        <div className="chat-thread-row__body">
          <div className="chat-thread-row__top">
            <p className="chat-thread-row__name">{thread.businessName}</p>
            <span className="chat-thread-row__time">{formatChatTime(thread.updatedAt)}</span>
          </div>
          <p className="chat-thread-row__preview">{preview}</p>
        </div>
        {thread.unread > 0 && (
          <span className="chat-thread-row__badge">{thread.unread}</span>
        )}
      </button>
    </li>
  )
}
