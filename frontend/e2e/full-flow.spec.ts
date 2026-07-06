import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, expect } from '@playwright/test'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SAMPLE_PDF = path.resolve(__dirname, '../../backend/data/sample.pdf')

// Phase 3 checkpoint: upload a PDF and chat with it entirely through the browser,
// no curl/Postman involved anywhere in the flow. Requires docker compose up.
test('upload a PDF then chat with it, entirely through the browser', async ({ page }) => {
  await page.goto('/')

  // 1. Upload
  await page.getByTestId('upload-input').setInputFiles(SAMPLE_PDF)
  await expect(page.getByTestId('upload-success')).toBeVisible({ timeout: 30000 })
  await expect(page.getByTestId('upload-success')).toContainText('sample.pdf')

  // 2. Chat about what was just uploaded
  await page
    .getByPlaceholder('Ask a question about your documents...')
    .fill("What are Orbital Coffee Roasters' sustainability initiatives?")
  await page.getByRole('button', { name: 'Send' }).click()

  await expect(page.getByTestId('message-assistant')).toBeVisible({ timeout: 30000 })
  // Waits for the real streamed answer, not just the initial "Thinking..." placeholder.
  await expect(page.getByTestId('message-assistant')).toContainText(/carbon-neutral/i, { timeout: 30000 })
  await expect(page.getByTestId('source-citation').first()).toContainText('sample.pdf')
})
