import { useState, type FormEvent } from 'react'
import { sendChatMessage } from '../api'
import type { Citation } from '../types'
import SourceCitation from './SourceCitation'

interface Message {
  role: 'user' | 'assistant'
  content: string
  citations?: Citation[]
}

function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const question = input.trim()
    if (!question || isLoading) return

    setMessages((prev) => [...prev, { role: 'user', content: question }])
    setInput('')
    setError(null)
    setIsLoading(true)

    try {
      const response = await sendChatMessage(question)
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: response.answer, citations: response.citations },
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-4" data-testid="message-list">
        {messages.map((message, index) => (
          <div
            key={index}
            data-testid={`message-${message.role}`}
            className={
              message.role === 'user'
                ? 'ml-auto max-w-[80%] rounded-lg bg-blue-600 px-4 py-2 text-white'
                : 'mr-auto max-w-[80%] rounded-lg bg-white px-4 py-2 text-slate-800 shadow'
            }
          >
            {message.content}
            {message.role === 'assistant' && message.citations && message.citations.length > 0 && (
              <SourceCitation citations={message.citations} />
            )}
          </div>
        ))}
        {isLoading && (
          <div className="mr-auto text-sm text-slate-500" data-testid="chat-loading">
            Thinking...
          </div>
        )}
      </div>

      {error && (
        <div className="px-4 py-2 text-sm text-red-600" data-testid="chat-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-slate-200 p-4">
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask a question about your documents..."
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  )
}

export default ChatWindow
