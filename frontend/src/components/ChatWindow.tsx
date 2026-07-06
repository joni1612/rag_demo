import { forwardRef, useImperativeHandle, useState, type FormEvent } from 'react'
import { streamChatMessage } from '../api'
import type { Citation } from '../types'
import SourceCitation from './SourceCitation'

interface Message {
  role: 'user' | 'assistant'
  content: string
  citations?: Citation[]
  noRelevantChunks?: boolean
}

export interface ChatWindowHandle {
  askQuestion: (question: string) => void
}

const ChatWindow = forwardRef<ChatWindowHandle>((_props, ref) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submitQuestion(question: string) {
    if (!question || isLoading) return

    setMessages((prev) => [...prev, { role: 'user', content: question }, { role: 'assistant', content: '' }])
    setError(null)
    setIsLoading(true)

    try {
      await streamChatMessage(question, {
        onToken: (accumulatedAnswer) => {
          setMessages((prev) => {
            const updated = [...prev]
            updated[updated.length - 1] = { ...updated[updated.length - 1], content: accumulatedAnswer }
            return updated
          })
        },
        onComplete: ({ citations, noRelevantChunks }) => {
          setMessages((prev) => {
            const updated = [...prev]
            updated[updated.length - 1] = { ...updated[updated.length - 1], citations, noRelevantChunks }
            return updated
          })
        },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setMessages((prev) => prev.slice(0, -1)) // drop the empty assistant placeholder
    } finally {
      setIsLoading(false)
    }
  }

  useImperativeHandle(ref, () => ({
    askQuestion: (question: string) => {
      void submitQuestion(question.trim())
    },
  }))

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const question = input.trim()
    if (!question || isLoading) return
    setInput('')
    await submitQuestion(question)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-4" data-testid="message-list">
        {messages.map((message, index) => {
          const isLastMessage = index === messages.length - 1
          const isWaitingForFirstToken =
            message.role === 'assistant' && message.content === '' && isLoading && isLastMessage

          const assistantBubbleClass = message.noRelevantChunks
            ? 'mr-auto max-w-[80%] rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2 italic text-slate-500'
            : 'mr-auto max-w-[80%] rounded-lg bg-white px-4 py-2 text-slate-800 shadow'

          return (
            <div
              key={index}
              data-testid={`message-${message.role}`}
              data-no-relevant-chunks={message.noRelevantChunks || undefined}
              className={message.role === 'user' ? 'ml-auto max-w-[80%] rounded-lg bg-blue-600 px-4 py-2 text-white' : assistantBubbleClass}
            >
              {isWaitingForFirstToken ? (
                <span className="text-slate-400">Thinking...</span>
              ) : (
                message.content
              )}
              {message.role === 'assistant' && message.citations && message.citations.length > 0 && (
                <SourceCitation citations={message.citations} />
              )}
            </div>
          )
        })}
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
})

export default ChatWindow
