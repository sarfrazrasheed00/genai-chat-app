type Conversation = {
  id: number
  title: string
}

type ConversationListProps = {
  conversations: Conversation[]
  activeId: number | null
  onSelectConversation: (id: number) => void
}

function ConversationList({
  conversations,
  activeId,
  onSelectConversation,
}: ConversationListProps) {

  return (
    <nav className="conversation-list">
      <p>Recent Chats</p>

      {conversations.length === 0 ? (
        <div className="empty-conversations">
          No conversations yet.
          <span>Start a new chat to get started.</span>
        </div>
      ) : (
        conversations.map((conversation) => (
          <div
            key={conversation.id}
            className={`conversation-item ${
              activeId === conversation.id ? 'active' : ''
            }`}
            onClick={() => onSelectConversation(conversation.id)}
          >
            {conversation.title}
          </div>
        ))
      )}
    </nav>
  )
}

export default ConversationList