import type { KeyboardEvent } from 'react'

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

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      onSend()
    }
  }

  return (
    <div>
      <textarea
        value={message}
        onChange={(e) => onMessageChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask anything..."
        rows={2}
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