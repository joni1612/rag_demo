import { test, expect } from '@playwright/test'

// Requires the backend + Qdrant to be running (docker compose up) with sample.pdf already ingested.
test('user can ask a question and see the answer in the message list', async ({ page }) => {
  await page.goto('/')

  await page.getByPlaceholder('Ask a question about your documents...').fill(
    "What are Orbital Coffee Roasters' sustainability initiatives?",
  )
  await page.getByRole('button', { name: 'Send' }).click()

  await expect(page.getByTestId('message-user')).toHaveText(
    "What are Orbital Coffee Roasters' sustainability initiatives?",
  )
  // Waits for the real streamed answer, not just the initial "Thinking..." placeholder.
  await expect(page.getByTestId('message-assistant')).toContainText(/carbon-neutral/i, { timeout: 30000 })

  await expect(page.getByTestId('source-citations')).toBeVisible()
  const citation = page.getByTestId('source-citation').first()
  await expect(citation).toContainText('sample.pdf')
  await expect(citation).toContainText('page')
})
