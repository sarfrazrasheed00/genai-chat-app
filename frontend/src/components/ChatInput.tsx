import { useEffect, useRef, type KeyboardEvent } from 'react'

type ChatInputProps = {
  message: string
  onMessageChange: (value: string) => void
  onSend: () => void
}

function ChatInput({
  message,
  onMessageChange,
  onSend,
}: ChatInputProps) {

  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const textarea = textareaRef.current

    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`
    }
  }, [message])

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      onSend()
    }
  }

  return (
    <div>
      <textarea
        ref={textareaRef}
        value={message}
        onChange={(e) => onMessageChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask anything..."
        rows={1}
      />

      <button
        onClick={onSend}
        disabled={!message.trim()}
      >
        Send
      </button>
    </div>
  )
}

export default ChatInput