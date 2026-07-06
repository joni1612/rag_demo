import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, expect } from '@playwright/test'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SAMPLE_PDF = path.resolve(__dirname, '../../backend/data/sample.pdf')

// Requires the backend + Qdrant to be running (docker compose up).
test('user can upload a PDF and see a success confirmation', async ({ page }) => {
  await page.goto('/')

  const fileInput = page.getByTestId('upload-input')
  await fileInput.setInputFiles(SAMPLE_PDF)

  await expect(page.getByTestId('upload-success')).toBeVisible({ timeout: 30000 })
  await expect(page.getByTestId('upload-success')).toContainText('sample.pdf')
})

test('uploading a non-PDF file shows an error message', async ({ page }) => {
  await page.goto('/')

  const textFilePath = path.resolve(__dirname, 'fixtures/not-a-pdf.txt')
  const fileInput = page.getByTestId('upload-input')
  await fileInput.setInputFiles(textFilePath)

  await expect(page.getByTestId('upload-error')).toBeVisible({ timeout: 10000 })
  await expect(page.getByTestId('upload-error')).toContainText('PDF')
})
