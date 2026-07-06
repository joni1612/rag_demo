import type { Citation } from '../types'

interface SourceCitationProps {
  citations: Citation[]
}

function dedupeCitations(citations: Citation[]): Citation[] {
  const seen = new Set<string>()
  const unique: Citation[] = []

  for (const citation of citations) {
    const key = `${citation.source}:${citation.page}`
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(citation)
    }
  }

  return unique
}

function SourceCitation({ citations }: SourceCitationProps) {
  const uniqueCitations = dedupeCitations(citations)

  if (uniqueCitations.length === 0) return null

  return (
    <div className="mt-2 space-y-1" data-testid="source-citations">
      <p className="text-xs font-medium text-slate-500">Sources</p>
      {uniqueCitations.map((citation) => (
        <div
          key={`${citation.source}:${citation.page}`}
          className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600"
          data-testid="source-citation"
        >
          <span className="font-medium">
            {citation.source} — page {citation.page}
          </span>
          <p className="mt-0.5 text-slate-500">{citation.snippet.trim()}...</p>
        </div>
      ))}
    </div>
  )
}

export default SourceCitation
