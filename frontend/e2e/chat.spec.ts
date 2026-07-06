import { test, expect } from '@playwright/test'

// Requires the backend + Qdrant to be running with the demo docs already ingested
// (scripts/ingest_demo_docs.py - attention.pdf + apple-10k-2025.pdf).
test('user can ask a question and see the answer in the message list', async ({ page }) => {
  await page.goto('/')

  // A specific, paper-unique phrase rather than a generic one - the shared demo
  // collection can have other unrelated documents in it, which can otherwise outrank
  // a generic question in retrieval.
  const question = 'What is scaled dot-product attention and how is it computed?'
  await page.getByPlaceholder('Ask a question about your documents...').fill(question)
  await page.getByRole('button', { name: 'Send' }).click()

  await expect(page.getByTestId('message-user')).toHaveText(question)
  // Waits for the real streamed answer, not just the initial "Thinking..." placeholder.
  await expect(page.getByTestId('message-assistant')).toContainText(/dot-product/i, { timeout: 30000 })

  await expect(page.getByTestId('source-citations')).toBeVisible()
  const citation = page.getByTestId('source-citation').first()
  await expect(citation).toContainText('attention.pdf')
  await expect(citation).toContainText('page')
})
