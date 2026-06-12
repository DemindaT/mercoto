import { AccountLayout } from '../components/layout/AccountLayout'
import { ChatInbox } from '../components/messages/ChatInbox'
import { useApp } from '../context/AppContext'
import { useRequireAuth } from '../hooks/useRequireAuth'

export function MessagesPage() {
  const { ready } = useRequireAuth('/messages')
  const { user } = useApp()

  if (!ready || !user) return null

  return (
    <AccountLayout wide bare>
      <div className="messages-page">
        <header className="messages-page__head">
          <h1 className="messages-page__title">Messages</h1>
        </header>
        <ChatInbox userName={user.name} userAvatarUrl={user.avatarUrl} />
      </div>
    </AccountLayout>
  )
}
