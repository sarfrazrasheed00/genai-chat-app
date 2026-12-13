import { useEffect, useRef, useState } from 'react'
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
  const [isLoading, setIsLoading] = useState(false)
  const messagesContainerRef = useRef<HTMLElement | null>(null)

  async function sendMessage() {
    const text = message.trim()

    if (!text || activeId === null || isLoading) return

    const conversationId = activeId

    const temporaryMessage: Message = {
      id: -Date.now(),
      role: 'user',
      content: text,
    }

    setMessages((prev) => [...prev, temporaryMessage])
    setMessage('')
    setIsLoading(true)

    try {
      const data: Message[] = await sendChatMessage(conversationId, text)

      setMessages((prev) => [
        ...prev.filter((msg) => msg.id !== temporaryMessage.id),
        ...data,
      ])

      // Backend se AI-generated title ke saath conversations reload
      try {
        const updatedConversations = await getConversations()
        setConversations(updatedConversations)
      } catch (error) {
        console.error('Failed to refresh conversations:', error)
      }

    } catch (error) {
      console.error('Failed to send message:', error)

      setMessages((prev) =>
        prev.filter((msg) => msg.id !== temporaryMessage.id)
      )

      setMessage(text)
    } finally {
      setIsLoading(false)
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

  useEffect(() => {
    const container = messagesContainerRef.current

    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, [messages, isLoading])

  return (
    <div className="app-layout">

      <ChatSidebar
        onNewChat={startNewChat}
        activeId={activeId}
        onSelectConversation={selectConversation}
        conversations={conversations}
      />

      <main className="chat-container">
        <ChatHeader
          title={
            conversations.find((conversation) => conversation.id === activeId)
              ?.title ?? 'New Chat'
          }
          model="Gemini"
        />

        <section className="chat-messages" ref={messagesContainerRef}>
          {messages.length === 0 && <WelcomeScreen />}
          {messages.map((chat) => (
            <ChatMessage
              key={chat.id}
              role={chat.role}
              content={chat.content}
            />
          ))}
          {isLoading && (
            <div className="chat-message assistant">
              <strong>Gemini:</strong>
              <p className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </p>
            </div>
          )}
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