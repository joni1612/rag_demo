import { test, expect } from '@playwright/test'

test('starter page renders the heading', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'RAG Doc Chat' })).toBeVisible()
})

test('about section explains the app scope and available documents', async ({ page }) => {
  await page.goto('/')
  const about = page.getByTestId('about-section')
  await expect(about).toBeVisible()
  await expect(about).toContainText(/retrieval-augmented generation/i)
  await expect(about).toContainText('Attention Is All You Need')
  await expect(about).toContainText("Apple's 2025 10-K filing")

  // Doesn't crowd out the chat input below it.
  await expect(page.getByPlaceholder('Ask a question about your documents...')).toBeVisible()

  const examples = page.getByTestId('example-question')
  const count = await examples.count()
  expect(count).toBeGreaterThanOrEqual(3)
  expect(count).toBeLessThanOrEqual(5)
})
