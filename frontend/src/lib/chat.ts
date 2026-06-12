import { DEMO_CHAT_THREADS, type ChatMessage, type ChatThread } from '../data/flows'

export function threadPreview(thread: ChatThread): string {
  return thread.lastMessage || thread.messages[thread.messages.length - 1]?.text || ''
}

export function syncThreadMeta(
  thread: ChatThread,
  messages: ChatMessage[],
  unread = thread.unread,
): ChatThread {
  const last = messages[messages.length - 1]
  return {
    ...thread,
    messages,
    unread,
    lastMessage: last?.text ?? thread.lastMessage,
    updatedAt: last?.at ?? thread.updatedAt,
  }
}

/** Migrate stored threads from older shape (no messages array). */
export function normalizeChatThreads(stored: ChatThread[]): ChatThread[] {
  const demoById = new Map(DEMO_CHAT_THREADS.map((t) => [t.id, t]))
  const source = stored.length > 0 ? stored : DEMO_CHAT_THREADS

  return source.map((raw) => {
    const demo = demoById.get(raw.id)
    const businessImageUrl = raw.businessImageUrl ?? demo?.businessImageUrl ?? ''
    const messages =
      raw.messages?.length > 0
        ? raw.messages
        : demo?.messages?.length
          ? demo.messages
          : raw.lastMessage
            ? [
                {
                  id: `${raw.id}-legacy`,
                  sender: 'garage' as const,
                  text: raw.lastMessage,
                  at: raw.updatedAt,
                },
              ]
            : []

    return syncThreadMeta(
      {
        ...demo,
        ...raw,
        businessImageUrl,
        messages,
      },
      messages,
      raw.unread ?? 0,
    )
  })
}

export function formatChatTime(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()

  if (sameDay) {
    return d.toLocaleTimeString('en-LK', { hour: 'numeric', minute: '2-digit' })
  }

  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  const isYesterday =
    d.getDate() === yesterday.getDate() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getFullYear() === yesterday.getFullYear()

  if (isYesterday) return 'Yesterday'

  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000)
  if (diffDays < 7) {
    return d.toLocaleDateString('en-LK', { weekday: 'short' })
  }

  return d.toLocaleDateString('en-LK', { day: 'numeric', month: 'short' })
}

export function formatMessageTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-LK', { hour: 'numeric', minute: '2-digit' })
}

export function dayLabel(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  if (sameDay) return 'Today'

  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (
    d.getDate() === yesterday.getDate() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getFullYear() === yesterday.getFullYear()
  ) {
    return 'Yesterday'
  }

  return d.toLocaleDateString('en-LK', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function groupMessagesByDay(messages: ChatMessage[]): { day: string; items: ChatMessage[] }[] {
  const groups: { day: string; items: ChatMessage[] }[] = []
  for (const msg of messages) {
    const label = dayLabel(msg.at)
    const last = groups[groups.length - 1]
    if (last?.day === label) last.items.push(msg)
    else groups.push({ day: label, items: [msg] })
  }
  return groups
}

const GARAGE_REPLIES = [
  'Thanks — a service advisor will confirm shortly.',
  'Noted on your file. We’ll update you once the bay is ready.',
  'Got it! Feel free to send photos if that helps us quote faster.',
  'We’re checking availability and will reply with times today.',
]

export function pickGarageReply(userText: string): string {
  const lower = userText.toLowerCase()
  if (lower.includes('price') || lower.includes('cost') || lower.includes('quote')) {
    return 'We’ll send a formal quote in the app once our technician reviews your message.'
  }
  if (lower.includes('tomorrow') || lower.includes('today') || lower.includes('slot')) {
    return 'Let me check the diary — I’ll message back with open slots within the hour.'
  }
  return GARAGE_REPLIES[Math.floor(Math.random() * GARAGE_REPLIES.length)]!
}
