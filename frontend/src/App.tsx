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
  streamChatMessage,
  updateConversation,
  deleteConversation,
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
  const [activeId, setActiveId] = useState<number | null>(null)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loadingConversationId, setLoadingConversationId] =
    useState<number | null>(null)

  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const isLoading = loadingConversationId !== null
  const messagesContainerRef = useRef<HTMLElement | null>(null)
  const activeConversationRef = useRef<number | null>(activeId)
  const selectionRequestRef = useRef(0)
  const sendingRef = useRef(false)

  async function sendMessage() {
    const text = message.trim()

    if (!text || sendingRef.current) return

    sendingRef.current = true

    const temporaryMessage: Message = {
      id: -Date.now(),
      role: 'user',
      content: text,
    }

    setMessages((prev) => [...prev, temporaryMessage])
    setMessage('')

    let conversationId = activeId

    try {
      // Create conversation only when no chat is selected
      if (conversationId === null) {
        const newConversation = await createConversation('New Chat')

        conversationId = newConversation.id

        setConversations((prev) => [newConversation, ...prev])
        activeConversationRef.current = conversationId
        setActiveId(conversationId)
      }

      if (conversationId === null) {
        throw new Error('Conversation ID is missing')
      }

      setLoadingConversationId(conversationId)

      // Send message to Gemini
      const assistantId = -(Date.now() + 1)

      const streamingMessage: Message = {
        id: assistantId,
        role: 'assistant',
        content: '',
      }

      // Gemini ka empty response bubble create karo
      if (activeConversationRef.current === conversationId) {
        setMessages((prev) => [...prev, streamingMessage])
      }

      // Har chunk par assistant ka content update hoga
      await streamChatMessage(conversationId, text, (chunk) => {
        if (activeConversationRef.current !== conversationId) return

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? { ...msg, content: msg.content + chunk }
              : msg
          )
        )
      })

      // Streaming complete hone ke baad database ke saved
      // message IDs aur final content reload karo
      if (activeConversationRef.current === conversationId) {
        const savedMessages: Message[] = await getMessages(conversationId)
        setMessages(savedMessages)
      }
      // Refresh AI-generated conversation title
      try {
        const updatedConversations = await getConversations()
        setConversations(updatedConversations)
      } catch (error) {
        console.error('Failed to refresh conversations:', error)
        setErrorMessage(
          'Unable to send your message. Please try again.'
        )
      }

    } catch (error) {
      console.error('Failed to send message:', error)

      if (activeConversationRef.current === conversationId) {
        setMessages((prev) =>
          prev.filter((msg) => msg.id !== temporaryMessage.id)
        )

        setMessage(text)
      }
    } finally {
      setLoadingConversationId(null)
      sendingRef.current = false
    }
  }

function startNewChat() {
  selectionRequestRef.current += 1
  activeConversationRef.current = null

  setActiveId(null)
  setMessages([])
  setMessage('')
}

  async function renameConversation(id: number, title: string): Promise<void> {
    const updatedConversation: Conversation = await updateConversation(id, title)

    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === id
          ? { ...conversation, title: updatedConversation.title }
          : conversation
      )
    )
  }

  async function selectConversation(id: number) {
    const requestId = ++selectionRequestRef.current

    activeConversationRef.current = id
    setActiveId(id)
    setMessages([])
    setMessage('')

    try {
      const data: Message[] = await getMessages(id)

      if (
        requestId === selectionRequestRef.current &&
        activeConversationRef.current === id
      ) {
        setMessages(data)
      }
    } catch (error) {
      console.error('Failed to load messages:', error)
      setErrorMessage(
        'Unable to load this conversation. Please try again.'
      )
    }
  }

  async function handleDeleteConversation(id: number) {
    await deleteConversation(id)

    setConversations((prev) =>
      prev.filter((conversation) => conversation.id !== id)
    )

    if (activeConversationRef.current === id) {
      selectionRequestRef.current += 1
      activeConversationRef.current = null

      setActiveId(null)
      setMessages([])
      setMessage('')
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
        onRenameConversation={renameConversation}
        onDeleteConversation={handleDeleteConversation}
      />

      <main className="chat-container">
        <ChatHeader
          title={
            conversations.find((conversation) => conversation.id === activeId)
              ?.title ?? 'New Chat'
          }
          model="Gemini"
        />

        {errorMessage && (
          <div className="api-error" role="alert">
            <span>{errorMessage}</span>

            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        <section className="chat-messages" ref={messagesContainerRef}>
          {messages.length === 0 &&
            !(loadingConversationId !== null && loadingConversationId === activeId) && (
              <WelcomeScreen />
          )}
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