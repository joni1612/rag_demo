import type { Citation, IngestResponse } from './types'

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

// Uses XMLHttpRequest instead of fetch because fetch has no way to report upload progress.
export function ingestFile(file: File, onProgress?: (percent: number) => void): Promise<IngestResponse> {
  const formData = new FormData()
  formData.append('file', file)

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API_BASE_URL}/ingest`)

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      let body: { detail?: string } | IngestResponse | null = null
      try {
        body = JSON.parse(xhr.responseText)
      } catch {
        body = null
      }

      if (xhr.status >= 200 && xhr.status < 300 && body) {
        resolve(body as IngestResponse)
      } else {
        const detail = (body as { detail?: string } | null)?.detail
        reject(new Error(detail ?? `Ingest request failed (${xhr.status})`))
      }
    }

    xhr.onerror = () => reject(new Error('Network error during upload'))

    xhr.send(formData)
  })
}
