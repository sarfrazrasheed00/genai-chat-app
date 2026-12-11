import ConversationList from './ConversationList'

function ChatSidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>GenAI Chat</h2>
        <button className="new-chat-btn">+ New Chat</button>
      </div>

      <ConversationList />

      <div className="sidebar-footer">
        <span>GenAI Chat App</span>
        <small>Powered by Gemini</small>
      </div>
    </aside>
  )
}

export default ChatSidebar