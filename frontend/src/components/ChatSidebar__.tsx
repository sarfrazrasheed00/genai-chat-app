import ConversationList from './ConversationList'

type ChatSidebarProps = {
  onNewChat: () => void
  activeId: number | null
  onSelectConversation: (id: number) => void
  conversations: {
    id: number
    title: string
  }[]
}


function ChatSidebar({
  onNewChat,
  activeId,
  onSelectConversation,
  conversations,
}: ChatSidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>GenAI Chat</h2>

        <button
          className="new-chat-btn"
          onClick={onNewChat}
        >
          + New Chat
        </button>
      </div>

      <ConversationList
        conversations={conversations}
        activeId={activeId}
        onSelectConversation={onSelectConversation}
      />

      <div className="sidebar-footer">
        <span>GenAI Chat App</span>
        <small>Powered by Gemini</small>
      </div>
    </aside>
  )
}

export default ChatSidebar