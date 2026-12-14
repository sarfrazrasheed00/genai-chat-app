import { useEffect, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import { createPortal } from 'react-dom'

type Conversation = {
  id: number
  title: string
}

type ConversationListProps = {
  conversations: Conversation[]
  activeId: number | null
  onSelectConversation: (id: number) => void
  onRenameConversation: (id: number, title: string) => Promise<void>
  onDeleteConversation: (id: number) => Promise<void>
}

function ConversationList({
  conversations,
  activeId,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation
}: ConversationListProps) {
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [isRenaming, setIsRenaming] = useState(false)
  const [renameError, setRenameError] = useState('')
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 })
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (openMenuId === null) return

    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node
      if (
        menuRef.current?.contains(target) ||
        (target instanceof Element && target.closest('.conversation-menu-btn'))
      ) return
      setOpenMenuId(null)
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpenMenuId(null)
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

  function toggleMenu(event: ReactMouseEvent<HTMLButtonElement>, conversationId: number) {
    event.stopPropagation()
    if (openMenuId === conversationId) {
      setOpenMenuId(null)
      return
    }

    const rect = event.currentTarget.getBoundingClientRect()
    const menuWidth = 150
    const menuHeight = 96
    const top = rect.bottom + menuHeight + 8 > window.innerHeight
      ? rect.top - menuHeight - 5
      : rect.bottom + 5

    setMenuPosition({
      top: Math.max(8, top),
      left: Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)),
    })
    setOpenMenuId(conversationId)
  }

  function startRename(id: number, title: string) {
    setOpenMenuId(null)
    setEditingId(id)
    setEditingTitle(title)
    setRenameError('')
  }

  async function saveRename() {
    const title = editingTitle.trim()
    if (!title || editingId === null || isRenaming) return

    setIsRenaming(true)
    setRenameError('')
    try {
      await onRenameConversation(editingId, title)
      setEditingId(null)
      setEditingTitle('')
    } catch (error) {
      console.error('Failed to rename conversation:', error)
      setRenameError('Could not rename. Try again.')
    } finally {
      setIsRenaming(false)
    }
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
            className={`conversation-item ${activeId === conversation.id ? 'active' : ''}`}
            onClick={() => {
              if (editingId === conversation.id) return
              setOpenMenuId(null)
              onSelectConversation(conversation.id)
            }}
          >
            {editingId === conversation.id ? (
              <input
                className="conversation-rename-input"
                aria-label="Rename conversation"
                value={editingTitle}
                onChange={(event) => setEditingTitle(event.target.value)}
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => {
                  event.stopPropagation()
                  if (event.key === 'Enter') void saveRename()
                  if (event.key === 'Escape' && !isRenaming) {
                    setEditingId(null)
                    setRenameError('')
                  }
                }}
                disabled={isRenaming}
                autoFocus
              />
            ) : (
              <span className="conversation-title">{conversation.title}</span>
            )}

            {editingId === conversation.id ? (
              <button
                type="button"
                className="conversation-save-btn"
                onClick={(event) => {
                  event.stopPropagation()
                  void saveRename()
                }}
                disabled={!editingTitle.trim() || isRenaming}
              >
                {isRenaming ? 'Saving' : 'Save'}
              </button>
            ) : (
              <div className="conversation-actions" onClick={(event) => event.stopPropagation()}>
                <button
                  type="button"
                  className="conversation-menu-btn"
                  aria-label={`Options for ${conversation.title}`}
                  aria-expanded={openMenuId === conversation.id}
                  aria-haspopup="menu"
                  onClick={(event) => toggleMenu(event, conversation.id)}
                >
                  ⋯
                </button>
              </div>
            )}

            {editingId === conversation.id && renameError && (
              <span className="conversation-rename-error" role="alert">{renameError}</span>
            )}

            {openMenuId === conversation.id && createPortal(
              <div
                ref={menuRef}
                className="conversation-dropdown"
                role="menu"
                style={{ top: menuPosition.top, left: menuPosition.left }}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => startRename(conversation.id, conversation.title)}
                >
                  Rename
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="delete-option"
                  onClick={async () => {
                    setOpenMenuId(null)

                    const confirmed = window.confirm(
                      `Delete "${conversation.title}"?\n\nThis conversation and its messages will be permanently deleted.`
                    )

                    if (!confirmed) return

                    try {
                      await onDeleteConversation(conversation.id)
                    } catch (error) {
                      console.error('Failed to delete conversation:', error)
                      window.alert('Could not delete conversation. Please try again.')
                    }
                  }}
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
