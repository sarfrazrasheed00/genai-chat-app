import { useState } from 'react'
import ChatHeader from './components/ChatHeader'

type ChatMessage = {
  id: number
  role: 'user' | 'assistant'
  content: string
}

function App() {
  const [chatTitle] = useState<string>('New Chat')
  const [message, setMessage] = useState<string>('')
  const [messages, setMessages] = useState<ChatMessage[]>([])

  function sendMessage() {
    if (!message.trim()) return

    const newMessage: ChatMessage = {
      id: Date.now(),
      role: 'user',
      content: message.trim(),
    }

    setMessages((previousMessages) => [
      ...previousMessages,
      newMessage,
    ])

    setMessage('')
  }

  return (
    <main>
      <ChatHeader title={chatTitle} model="Gemini" />

      <div>
        {messages.map((chat) => (
          <div key={chat.id}>
            <strong>{chat.role}:</strong> {chat.content}
          </div>
        ))}
      </div>

      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Ask anything..."
      />

      <button onClick={sendMessage}>Send</button>
    </main>
  )
}

export default App