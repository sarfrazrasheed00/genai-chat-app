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
  return (
    <div>
      <input
        type="text"
        value={message}
        onChange={(e) => onMessageChange(e.target.value)}
        placeholder="Ask anything..."
      />

      <button onClick={onSend}>Send</button>
    </div>
  )
}

export default ChatInput