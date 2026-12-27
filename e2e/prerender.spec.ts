import { expect, test } from '@playwright/test'
import { hydrated } from './util.js'

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the page is readable: name, every section, every project', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#ld')).toBeHidden()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    for (const id of ['about', 'projects', 'stack', 'contact']) await expect(page.locator(`#${id} h2`).first()).toBeVisible()
    const projects = page.locator('#projects .pj__list > li')
    expect(await projects.count()).toBeGreaterThanOrEqual(8)
    for (const p of await projects.all()) {
      await expect(p.getByRole('heading')).toBeVisible()
      const link = p.getByRole('link').first() // the live site or the source code, with its address to read
      await expect(link).toHaveText((await link.getAttribute('href'))!)
    }
    await expect(page.locator('#projects .pj__row')).toBeHidden()
  })
})

test('the page hydrates its prerendered HTML instead of rendering it again', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (e) => problems.push(e.message)) // React reports a hydration mismatch as an error
  page.on('console', (m) => void (m.type() === 'error' && problems.push(m.text())))
  // Mark the nodes that came with the HTML, before any module script runs.
  await page.addInitScript(`document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('#root section[id]').forEach((el) => el.setAttribute('data-from-html', '')), { once: true })`)
  await page.goto('/')
  await hydrated(page, 'home', 'about', 'projects', 'stack', 'contact')
  for (const id of ['home', 'about', 'projects', 'stack', 'contact']) await expect(page.locator(`#${id}`)).toHaveAttribute('data-from-html', '')
  expect(problems).toEqual([])
})

test('search engines get the person, the projects and a sitemap', async ({ page, request }) => {
  await page.goto('/')
  const graph = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)['@graph'] as { '@type': string }[]
  expect(graph.map((n) => n['@type'])).toEqual(['WebSite', 'Person', 'ItemList'])
  expect(await (await request.get('/sitemap.xml')).text()).toContain('<loc>https://abdelmatine.vercel.app/</loc>')
})
