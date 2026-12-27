import { expect, test } from '@playwright/test'

test('a lost graphics context: the poster covers, and a new canvas takes over', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('/?tier=low') // forces the 3D, on the software GPU too
  await expect(page.locator('html')).toHaveAttribute('data-stage', 'live', { timeout: 60_000 })
  await page.evaluate(`document.querySelector('.hx-stage canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()`)
  await expect(page.locator('html')).not.toHaveAttribute('data-stage')
  await expect(page.locator('.hx-poster')).toHaveCSS('opacity', '1')
  await expect(page.locator('html')).toHaveAttribute('data-stage', 'live', { timeout: 60_000 })
  expect(await page.evaluate(`document.querySelector('.hx-stage canvas').getContext('webgl2').isContextLost()`)).toBe(false)
})
