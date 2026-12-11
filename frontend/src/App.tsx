import { useState } from 'react'
import ChatHeader from './components/ChatHeader'
import ChatMessage from './components/ChatMessage'
import ChatInput from './components/ChatInput'
import ChatSidebar from './components/ChatSidebar'
import WelcomeScreen from './components/WelcomeScreen'

import './App.css'

type Message = {
  id: number
  role: 'user' | 'assistant'
  content: string
}

function App() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<Message[]>([])

  function sendMessage() {
    if (!message.trim()) return

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        role: 'user',
        content: message.trim(),
      },
    ])

    setMessage('')
  }

  return (
    <div className="app-layout">

      <ChatSidebar />

      <main className="chat-container">
        <ChatHeader title="New Chat" model="Gemini" />

        <section className="chat-messages">
          {messages.length === 0 && <WelcomeScreen />}
          {messages.map((chat) => (
            <ChatMessage
              key={chat.id}
              role={chat.role}
              content={chat.content}
            />
          ))}
        </section>

        <div className="chat-input-area">
          <ChatInput
            message={message}
            onMessageChange={setMessage}
            onSend={sendMessage}
          />
        </div>
      </main>

    </div>
  )
}

export default App