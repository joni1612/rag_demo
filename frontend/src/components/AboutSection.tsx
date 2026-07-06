const EXAMPLE_QUESTIONS = [
  'What is scaled dot-product attention and how is it computed?',
  'Why does the Transformer use multi-head attention instead of a single attention function?',
  'How does positional encoding work in the Transformer architecture?',
  "What are the main risk factors Apple discloses in its 10-K filing?",
  "What is Apple's total net sales for the fiscal year?",
]

interface AboutSectionProps {
  onExampleClick: (question: string) => void
}

function AboutSection({ onExampleClick }: AboutSectionProps) {
  return (
    <div className="border-b border-slate-200 bg-blue-50/60 px-4 py-3 text-sm text-slate-600" data-testid="about-section">
      <p>
        This is a portfolio project demonstrating <span className="font-medium">Retrieval-Augmented Generation (RAG)</span>:
        ask a question below and get an answer grounded in the documents that are pre-loaded, with citations back to the
        exact source page.
      </p>
      <p className="mt-2">
        Available to ask about:{' '}
        <span className="font-medium">"Attention Is All You Need"</span> (the original Transformer paper) and{' '}
        <span className="font-medium">Apple's 2025 10-K filing</span>. This demo is read-only — there's no upload here,
        just ask away.
      </p>

      <p className="mt-3 text-xs font-medium text-slate-500">Try asking:</p>
      <div className="mt-1 flex flex-wrap gap-2">
        {EXAMPLE_QUESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => onExampleClick(question)}
            className="rounded-full border border-blue-200 bg-white px-3 py-1 text-xs text-blue-700 hover:bg-blue-100"
            data-testid="example-question"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  )
}

export default AboutSection
