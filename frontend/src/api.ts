import type { Citation } from './types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'

// Must match backend/app/routers/chat.py's CITATIONS_DELIMITER exactly.
const CITATIONS_DELIMITER = '\x1eCITATIONS\x1e'

async function extractErrorMessage(response: Response, fallback: string): Promise<string> {
  const body = await response.json().catch(() => null)
  return body?.detail ?? fallback
}

interface ChatStreamTrailer {
  citations: Citation[]
  noRelevantChunks: boolean
}

interface StreamChatHandlers {
  onToken: (accumulatedAnswer: string) => void
  onComplete: (trailer: ChatStreamTrailer) => void
}

export async function streamChatMessage(question: string, handlers: StreamChatHandlers): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  })

  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, `Chat request failed (${response.status})`))
  }

  const reader = response.body?.getReader()
  if (!reader) {
    throw new Error('Streaming is not supported in this browser')
  }

  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })

    const delimiterIndex = buffer.indexOf(CITATIONS_DELIMITER)
    if (delimiterIndex !== -1) {
      handlers.onToken(buffer.slice(0, delimiterIndex))
      const trailerJson = buffer.slice(delimiterIndex + CITATIONS_DELIMITER.length)
      const trailer = JSON.parse(trailerJson) as { citations: Citation[]; no_relevant_chunks: boolean }
      handlers.onComplete({ citations: trailer.citations, noRelevantChunks: trailer.no_relevant_chunks })
      return
    }

    handlers.onToken(buffer)
  }
}

export function getDocumentUrl(source: string, page: number): string {
  return `${API_BASE_URL}/documents/${encodeURIComponent(source)}#page=${page}`
}
