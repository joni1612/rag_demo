import { test, expect } from '@playwright/test'

// Must match backend/app/routers/chat.py's CITATIONS_DELIMITER exactly.
const CITATIONS_DELIMITER = '\x1eCITATIONS\x1e'

// The real /chat endpoint can only return this fallback when Qdrant has zero points,
// which isn't practical to arrange against the shared dev collection - so this test
// intercepts the network call instead of relying on live retrieval state.
test('shows a distinct fallback message when no relevant chunks are found', async ({ page }) => {
  await page.route('**/chat', async (route) => {
    const message = "I couldn't find any relevant information in the uploaded documents to answer that question."
    const trailer = JSON.stringify({ citations: [], no_relevant_chunks: true })
    await route.fulfill({
      status: 200,
      contentType: 'text/plain',
      body: message + CITATIONS_DELIMITER + trailer,
    })
  })

  await page.goto('/')
  await page.getByPlaceholder('Ask a question about your documents...').fill('Something unrelated to any document')
  await page.getByRole('button', { name: 'Send' }).click()

  const assistantMessage = page.getByTestId('message-assistant')
  await expect(assistantMessage).toContainText("couldn't find")
  await expect(assistantMessage).toHaveAttribute('data-no-relevant-chunks', 'true')
  await expect(page.getByTestId('source-citations')).toHaveCount(0)
})
