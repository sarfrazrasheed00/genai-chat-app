import ConversationList from './ConversationList'

type ChatSidebarProps = {
  onNewChat: () => void
  activeId: number | null
  onSelectConversation: (id: number) => void
  onRenameConversation: (id: number, title: string) => Promise<void>
  onDeleteConversation: (id: number) => Promise<void>
  conversations: {
    id: number
    title: string
  }[]
}


function ChatSidebar({
  onNewChat,
  activeId,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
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
        onRenameConversation={onRenameConversation}
        onDeleteConversation={onDeleteConversation}
      />

      <div className="sidebar-footer">
        <span>GenAI Chat App</span>
        <small>Powered by Gemini</small>
      </div>
    </aside>
  )
}

export default ChatSidebar