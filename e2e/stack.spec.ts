/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test'
import { hydrated } from './util.js'

test('stack: the grid is keyboard navigable and Enter selects', async ({ page }) => {
  await page.goto('/')
  await hydrated(page, 'stack')
  await page.locator('#cs-t-nextjs').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#cs-t-react')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#cs-t-react')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#cs-t-nextjs')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.cs-plate__name')).toHaveText('React')
  await expect(page).toHaveURL(/#stack\/react$/)
})

test('stack: #stack/<id> selects the technology at load', async ({ page }) => {
  await page.goto('/#stack/spring-boot')
  await expect(page.locator('#cs-t-spring-boot')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#stack')).toBeInViewport()
  // No shown project uses it: one line in the details, no empty panels.
  await expect(page.locator('.cs-details')).toContainText('Not in a listed project yet')
  await expect(page.locator('.cs-pairs, .cs-skins')).toHaveCount(0)
})

test('stack: LOCK IN swaps the grid for the build sheet, Pick another brings it back', async ({ page }) => {
  await page.goto('/#stack/nextjs')
  await hydrated(page, 'stack')
  await page.getByRole('button', { name: 'Lock in', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Built with Next.js' })).toBeVisible()
  await expect(page.locator('#cs-t-nextjs')).toHaveAttribute('data-locked', '')
  await expect(page.locator('.cs-msg')).toHaveText('Next.js')
  await page.getByRole('button', { name: 'Pick another' }).click()
  await expect(page.locator('#cs-t-nextjs')).toBeFocused()
})

const lockIn = (page: Page) => page.getByRole('button', { name: 'Lock in', exact: true })
const sheetTitle = (page: Page, name: string) => page.getByRole('heading', { name: `Built with ${name}` })

test('stack: LOCK IN from the keyboard moves the focus to the sheet title', async ({ page }) => {
  await page.goto('/#stack/nextjs')
  await expect(page.locator('#cs-t-nextjs')).toHaveAttribute('aria-pressed', 'true')
  await hydrated(page, 'stack')
  await lockIn(page).focus()
  await page.keyboard.press('Enter')
  await expect(sheetTitle(page, 'Next.js')).toBeFocused()
})

test('stack: a chip in the build sheet gives the focus to the grid; the current one adds no history entry', async ({ page }) => {
  await page.goto('/#stack/nextjs')
  await hydrated(page, 'stack')
  const entries = await page.evaluate(() => history.length)
  for (const id of ['nextjs', 'nestjs']) {
    await lockIn(page).click()
    await page.locator(`.cs-sheet a[href="#stack/${id}"]`).first().focus()
    await page.keyboard.press('Enter')
    await expect(page.locator(`#cs-t-${id}`)).toBeFocused()
    expect(await page.evaluate(() => history.length)).toBe(entries + (id === 'nextjs' ? 0 : 1))
  }
})

test('stack: the build sheet survives a visit to one of its projects', async ({ page }) => {
  await page.goto('/#stack/nextjs')
  await hydrated(page, 'stack')
  await lockIn(page).click()
  const link = page.locator('.cs-sheet a[href="#projects/planify"]')
  await link.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page).toHaveURL(/#stack\/nextjs$/)
  await expect(sheetTitle(page, 'Next.js')).toBeVisible()
  await expect(link).toBeFocused()
})

test('stack: closing a project from the lobby keeps the place after a tile pick', async ({ page }) => {
  await page.goto('/')
  await hydrated(page, 'stack', 'projects')
  await page.locator('#cs-t-react').click()
  await expect(page).toHaveURL(/#stack\/react$/)
  await page.locator('#projects').scrollIntoViewIfNeeded()
  await page.evaluate(() => {
    document.getElementById('projects')!.scrollIntoView()
    location.hash = '#projects/planify'
  })
  await expect(page.getByRole('dialog')).toBeVisible()
  const y = await page.evaluate(() => scrollY)
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/#stack\/react$/)
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.waitForTimeout(300)
  expect(Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThan(4)
})

test('stack: on a phone the focus order runs down the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto('/')
  await hydrated(page, 'stack')
  const tops = await page.evaluate(() => {
    scrollTo(0, document.body.scrollHeight) // LOCK IN docks in its own place
    return [...document.querySelectorAll<HTMLElement>('#stack :is(a[href], button, input)')]
      .filter((el) => !el.closest('[inert]') && el.checkVisibility())
      .map((el) => ({ what: el.id || el.className || el.textContent, y: Math.round((el.closest('label') ?? el).getBoundingClientRect().top + scrollY) }))
  })
  expect(tops.length).toBeGreaterThan(30)
  expect(tops.filter((t, i) => i > 0 && t.y < tops[i - 1].y)).toEqual([])
})

test('stack: at 320 px no tile is cut', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  await hydrated(page, 'stack')
  const cut = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.cs-tile__name, .cs-tile__pic')]
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.left < 0 || r.right > innerWidth || (el.matches('.cs-tile__name') && el.scrollWidth > el.clientWidth)
      })
      .map((el) => el.textContent),
  )
  expect(cut).toEqual([])
})

test.describe('with motion', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('stack: the LOCK IN timeline runs, locks the tile and lights the projects', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => void (m.type() === 'error' && errors.push(m.text())))
    await page.goto('/#stack/react')
    await hydrated(page, 'stack')
    await page.getByRole('button', { name: 'Lock in', exact: true }).click()
    await expect(page.locator('#cs-t-react')).toHaveAttribute('data-locked', '')
    await expect(page.getByRole('heading', { name: 'Built with React' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Locked in', exact: true })).toHaveAttribute('aria-disabled', 'true')
    await expect(page.locator('.cs-sheet .cs-build')).toHaveCount(3)
    expect(errors).toEqual([])
  })

  test('stack: a pick during LOCK IN cancels it and leaves no layer behind', async ({ page }) => {
    await page.goto('/#stack/react')
    await expect(page.locator('#cs-t-react')).toHaveAttribute('aria-pressed', 'true')
    await hydrated(page, 'stack')
    await page.evaluate(async () => {
      document.querySelector<HTMLElement>('.cs-lockbtn')!.click()
      await new Promise((r) => setTimeout(r, 200))
      document.getElementById('cs-t-angular')!.click()
    })
    await page.waitForTimeout(700)
    await expect(page.locator('.cs-sheet')).toHaveAttribute('inert', '')
    await expect(page.locator('.cs-plate__name')).toHaveText('Angular')
    expect(await page.evaluate(() => [...document.querySelectorAll('.cs-strike > *, .cs-flash, .cs-burst')].map((el) => getComputedStyle(el).opacity).filter((o) => o !== '0'))).toEqual([])
  })

  test('stack: arriving through the STACK tab plays the draft', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the tab sits in the menu on phones')
    await page.goto('/')
    await hydrated(page, 'stack')
    await page.getByRole('navigation').getByRole('link', { name: 'Stack' }).first().click()
    await expect(page.locator('.cs-msg')).toHaveText('Declaring my mains', { timeout: 10_000 })
  })
})
