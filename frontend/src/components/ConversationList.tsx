type Conversation = {
  id: number
  title: string
}

const conversations: Conversation[] = [
  { id: 1, title: 'Python Learning' },
  { id: 2, title: 'React Development' },
  { id: 3, title: 'AI Project Ideas' },
]

function ConversationList() {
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
              conversation.id === 1 ? 'active' : ''
            }`}
          >
            {conversation.title}
          </div>
        ))
      )}
    </nav>
  )
}

export default ConversationList