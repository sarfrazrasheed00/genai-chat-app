type ChatMessageProps = {
  role: 'user' | 'assistant'
  content: string
}

function ChatMessage({ role, content }: ChatMessageProps) {
  return (
    <div className={`chat-message ${role}`}>
      <strong>{role === 'user' ? 'You' : 'Gemini'}:</strong>
      <p>{content}</p>
    </div>
  )
}

export default ChatMessage