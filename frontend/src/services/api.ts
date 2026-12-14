const API_BASE_URL = 'http://127.0.0.1:8000/api/v1'

export async function getConversations() {
  const response = await fetch(`${API_BASE_URL}/conversations`)

  if (!response.ok) {
    throw new Error('Failed to fetch conversations')
  }

  return response.json()
}

export async function createConversation(title: string) {
  const response = await fetch(`${API_BASE_URL}/conversations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  })

  if (!response.ok) {
    throw new Error('Failed to create conversation')
  }

  return response.json()
}

export async function getMessages(conversationId: number) {
  const response = await fetch(
    `${API_BASE_URL}/conversations/${conversationId}/messages`
  )

  if (!response.ok) {
    throw new Error('Failed to fetch messages')
  }

  return response.json()
}

export async function sendChatMessage(
  conversationId: number,
  message: string
) {
  const response = await fetch(
    `${API_BASE_URL}/conversations/${conversationId}/messages`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content: message }),
    }
  )

  if (!response.ok) {
    throw new Error('Failed to send message')
  }

  return response.json()
}

export async function updateConversation(
  conversationId: number,
  title: string
) {
  const response = await fetch(
    `${API_BASE_URL}/conversations/${conversationId}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title }),
    }
  )

  if (!response.ok) {
    throw new Error('Failed to update conversation')
  }

  return response.json()
}

export async function deleteConversation(conversationId: number) {
  const response = await fetch(
    `${API_BASE_URL}/conversations/${conversationId}`,
    {
      method: 'DELETE',
    }
  )

  if (!response.ok) {
    throw new Error('Failed to delete conversation')
  }
}

export async function streamChatMessage(
  conversationId: number,
  message: string,
  onChunk: (text: string) => void
) {
  const response = await fetch(
    `${API_BASE_URL}/conversations/${conversationId}/messages/stream`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ content: message }),
    }
  )

  if (!response.ok) {
    throw new Error('Failed to stream message')
  }

  if (!response.body) {
    throw new Error('Streaming is not supported')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()

    if (done) break

    const text = decoder.decode(value, { stream: true })

    if (text) {
      onChunk(text)
    }
  }

  const remaining = decoder.decode()
  if (remaining) onChunk(remaining)
}