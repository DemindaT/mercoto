import { BusinessChatInbox } from '../../components/business/messages/BusinessChatInbox'
import { useBusiness } from '../../context/BusinessContext'
import '../../business/business-chat.css'

export function BusinessMessagingPage() {
  const { profile } = useBusiness()

  return (
    <div className="biz-chat-page">
      <header className="biz-chat-page__head">
        <p className="biz-chat-page__eyebrow">Inbox</p>
        <h1 className="business-page-title">Messages</h1>
      </header>
      <BusinessChatInbox businessName={profile?.name} />
    </div>
  )
}
