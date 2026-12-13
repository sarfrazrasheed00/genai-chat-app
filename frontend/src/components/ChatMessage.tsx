import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type ChatMessageProps = {
  role: 'user' | 'assistant'
  content: string
}

function ChatMessage({ role, content }: ChatMessageProps) {
  return (
    <div className={`chat-message ${role}`}>
      <strong>{role === 'user' ? 'You' : 'Gemini'}:</strong>

      {role === 'assistant' ? (
        <div className="markdown-content">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content}
          </ReactMarkdown>
        </div>
      ) : (
        <p>{content}</p>
      )}
    </div>
  )
}

export default ChatMessage