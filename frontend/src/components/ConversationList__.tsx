
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

type Conversation = {
  id: number
  title: string
}

type ConversationListProps = {
  conversations: Conversation[]
  activeId: number | null
  onSelectConversation: (id: number) => void
}

function ConversationList({
  conversations,
  activeId,
  onSelectConversation,
}: ConversationListProps) {
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)

  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
  })

  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (openMenuId === null) return

    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node

      if (
        menuRef.current?.contains(target) ||
        (target instanceof Element &&
          target.closest('.conversation-menu-btn'))
      ) {
        return
      }

      setOpenMenuId(null)
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenMenuId(null)
      }
    }

    function handleScroll() {
      setOpenMenuId(null)
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    window.addEventListener('scroll', handleScroll, true)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
      window.removeEventListener('scroll', handleScroll, true)
    }
  }, [openMenuId])

  function toggleMenu(
    event: React.MouseEvent<HTMLButtonElement>,
    conversationId: number
  ) {
    event.stopPropagation()

    if (openMenuId === conversationId) {
      setOpenMenuId(null)
      return
    }

    const rect = event.currentTarget.getBoundingClientRect()

    const menuWidth = 150
    const menuHeight = 96

    const top =
      rect.bottom + menuHeight + 8 > window.innerHeight
        ? rect.top - menuHeight - 5
        : rect.bottom + 5

    setMenuPosition({
      top: Math.max(8, top),
      left: Math.max(
        8,
        Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)
      ),
    })

    setOpenMenuId(conversationId)
  }

  return (
    <nav className="conversation-list">
      <p>Recent Chats</p>

      {conversations.length === 0 ? (
        <div className="empty-conversations">
          No conversations yet.
          <span>Start a new chat to get started.</span>
        </div>
      ) : (
        conversations.map((conversation) => (
          <div
            key={conversation.id}
            className={`conversation-item ${
              activeId === conversation.id ? 'active' : ''
            }`}
            onClick={() => {
              setOpenMenuId(null)
              onSelectConversation(conversation.id)
            }}
          >
            <span className="conversation-title">
              {conversation.title}
            </span>

            <div
              className="conversation-actions"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="conversation-menu-btn"
                aria-label={`Options for ${conversation.title}`}
                aria-expanded={openMenuId === conversation.id}
                aria-haspopup="menu"
                onClick={(e) => toggleMenu(e, conversation.id)}
              >
                ⋯
              </button>
            </div>

            {openMenuId === conversation.id &&
              createPortal(
                <div
                  ref={menuRef}
                  className="conversation-dropdown"
                  role="menu"
                  style={{
                    top: menuPosition.top,
                    left: menuPosition.left,
                  }}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setOpenMenuId(null)}
                  >
                    Rename
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    className="delete-option"
                    onClick={() => setOpenMenuId(null)}
                  >
                    Delete
                  </button>
                </div>,
                document.body
              )}
          </div>
        ))
      )}
    </nav>
  )
}

export default ConversationList
