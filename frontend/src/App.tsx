import { useEffect, useState } from 'react'
import ChatHeader from './components/ChatHeader'
import ChatMessage from './components/ChatMessage'
import ChatInput from './components/ChatInput'
import ChatSidebar from './components/ChatSidebar'
import WelcomeScreen from './components/WelcomeScreen'

import './App.css'
import {
  getConversations,
  createConversation,
  getMessages,
  sendChatMessage,
} from './services/api'
type Message = {
  id: number
  role: 'user' | 'assistant'
  content: string
}

type Conversation = {
  id: number
  title: string
}

function App() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [activeId, setActiveId] = useState<number | null>(1)
  const [conversations, setConversations] = useState<Conversation[]>([])

  async function sendMessage() {
    const text = message.trim()

    if (!text || activeId === null) return

    setMessage('')

    try {
      const data = await sendChatMessage(activeId, text)

      setMessages((prev) => [...prev, ...data])
    } catch (error) {
      console.error('Failed to send message:', error)
      setMessage(text)
    }
  }

async function startNewChat() {
  try {
    const newConversation = await createConversation('New Chat')

    setConversations((prev) => [newConversation, ...prev])
    setActiveId(newConversation.id)
    setMessages([])
    setMessage('')
  } catch (error) {
    console.error('Failed to create conversation:', error)
  }
}

  async function selectConversation(id: number) {
    setActiveId(id)
    setMessages([])
    setMessage('')

    try {
      const data = await getMessages(id)
      setMessages(data)
    } catch (error) {
      console.error('Failed to load messages:', error)
    }
  }

  useEffect(() => {
    async function loadConversations() {
      try {
        const data = await getConversations()
        setConversations(data)
      } catch (error) {
        console.error('Failed to load conversations:', error)
      }
    }

    loadConversations()
  }, [])

  return (
    <div className="app-layout">

      <ChatSidebar
        onNewChat={startNewChat}
        activeId={activeId}
        onSelectConversation={selectConversation}
        conversations={conversations}
      />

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