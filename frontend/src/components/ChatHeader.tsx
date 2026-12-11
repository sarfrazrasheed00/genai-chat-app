type ChatHeaderProps = {
  title: string
  model: string
}

function ChatHeader({ title, model }: ChatHeaderProps) {
  return (
    <header>
      <h2>{title}</h2>
      <p>AI Model: {model}</p>
    </header>
  )
}

export default ChatHeader