import { expect, test } from '@playwright/test'

test('without a hardware GPU the hero keeps its CSS poster and loads no 3D', async ({ page }) => {
  await page.goto('/') // Playwright's headless Chromium renders WebGL on SwiftShader: a software GPU
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/abdelmatine sfar/i)
  await expect(page.locator('.hx-poster')).toBeVisible()
  await expect(page.locator('.hx-stage canvas')).toHaveCount(0)
})

test.describe('with motion', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } }) // the suite runs with reduced motion, where frames start in place

  test('section frames build in once they scroll into view, and end fully visible', async ({ page }) => {
    await page.goto('/')
    const frame = page.locator('#about .hx-section__frame')
    await expect(frame).toHaveAttribute('data-reveal', 'armed')
    await frame.scrollIntoViewIfNeeded()
    await expect(frame).toHaveAttribute('data-reveal', 'done')
    await expect(frame).toHaveCSS('opacity', '1')
  })
})

test('a pinned tier compiles the core and draws a first frame without errors', async ({ page }) => {
  test.setTimeout(90_000) // SwiftShader compiles and draws slowly
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => void (m.type() === 'error' && errors.push(m.text())))
  await page.goto('/?tier=mid') // ?tier= forces the 3D on any GPU: composer path (bloom, vignette, NEUTRAL)
  await expect(page.locator('html')).toHaveAttribute('data-stage', 'live', { timeout: 75_000 })
  await expect(page.locator('.hx-stage')).toHaveAttribute('data-tier', 'mid')
  expect(errors).toEqual([])
})

test('the name keeps clear of the edges, and the wings frame the buttons from tablets up', async ({ page, isMobile }) => {
  await page.goto('/')
  await expect(page.locator('.hx-wing').first()).toBeVisible({ visible: !isMobile })
  for (const width of isMobile ? [320, 390] : [768, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const [text, overflow] = (await page.evaluate(`(() => {
      const range = document.createRange()
      range.selectNodeContents(document.querySelector('#home-title'))
      return [range.getBoundingClientRect().width / innerWidth, document.documentElement.scrollWidth - innerWidth]
    })()`)) as number[]
    expect(text, `share of the ${width}px screen`).toBeLessThanOrEqual(isMobile ? 0.95 : 0.8)
    expect(overflow, `sideways overflow at ${width}px`).toBeLessThanOrEqual(0)
  }
})

test('reduced motion: the hero is in place at once, with no glint', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#ld')).toHaveCount(0, { timeout: 20_000 })
  await expect(page.locator('.hx-hero-section__ctas')).toHaveCSS('opacity', '1')
  await expect(page.locator('#home-title')).not.toHaveAttribute('data-glint')
})
