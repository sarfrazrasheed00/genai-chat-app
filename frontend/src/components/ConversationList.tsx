type Conversation = {
  id: number
  title: string
}

const conversations: Conversation[] = [
  { id: 1, title: 'Python Learning' },
  { id: 2, title: 'React Development' },
  { id: 3, title: 'AI Project Ideas' },
]

type ConversationListProps = {
  activeId: number | null
  onSelectConversation: (id: number) => void
}

function ConversationList({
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