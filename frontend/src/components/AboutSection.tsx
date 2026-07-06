function AboutSection() {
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
    </div>
  )
}

export default AboutSection
