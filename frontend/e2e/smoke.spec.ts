import { test, expect } from '@playwright/test'

test('starter page renders the heading', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'RAG Doc Chat' })).toBeVisible()
})
