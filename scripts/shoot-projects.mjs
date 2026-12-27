// One-off: captures the live project sites for the detail panel. Re-run it when a site changes:
//   npm install --no-save sharp@0.35.5 && node scripts/shoot-projects.mjs [slug,slug]
// then `git checkout -- package.json package-lock.json` if npm touched them. sharp is not a dependency.
//
// Writes public/assets/projects/shots/<slug>-<n>-<width>.<ext>: AVIF at two widths and one WebP fallback, <n> in the
// order of the list below. src/content/projects.ts holds the matching alt texts (`shots`); a unit test checks the files.
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const OUT = 'public/assets/projects/shots'
const DESKTOP = { viewport: { width: 1440, height: 900 }, widths: [640, 1280] }
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, widths: [320, 640] }

// [address, device, how far to scroll down first]
const SITES = {
  'sam-medicale': [
    ['https://sammedicale.com.tn/', DESKTOP],
    ['https://sammedicale.com.tn/shop/all', DESKTOP],
    ['https://sammedicale.com.tn/', PHONE],
  ],
  'mondas-ol': [
    ['https://mondas-ol.vercel.app/', DESKTOP],
    ['https://mondas-ol.vercel.app/', DESKTOP, 1500],
    ['https://mondas-ol.vercel.app/', PHONE],
  ],
  vehicool: [
    ['https://vehicool.vercel.app/', DESKTOP],
    ['https://vehicool.vercel.app/', PHONE],
  ],
  electrocute: [
    ['https://electrocuute.vercel.app/', DESKTOP],
    ['https://electrocuute.vercel.app/', PHONE],
  ],
  'zinine-gym': [
    ['https://zininegym.netlify.app/', DESKTOP],
    ['https://zininegym.netlify.app/trainers', DESKTOP],
    ['https://zininegym.netlify.app/', PHONE],
  ],
}

const only = process.argv[2]?.split(',')
mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ channel: 'chromium', args: process.env.HOST_RULES ? [`--host-resolver-rules=${process.env.HOST_RULES}`] : [] })
for (const [slug, shots] of Object.entries(SITES)) {
  if (only && !only.includes(slug)) continue
  await Promise.all(
    shots.map(async ([url, { widths, ...device }, scroll = 0], i) => {
      const context = await browser.newContext({ locale: 'en-US', ...device })
      const page = await context.newPage()
      await page.goto(url, { waitUntil: 'load', timeout: 45_000 })
      await page.addStyleTag({ content: '.slick-track { transition: none !important }' }) // never catch a slider half way
      for (let y = 0; y < scroll; y += 300) await page.mouse.wheel(0, 300).then(() => page.waitForTimeout(250))
      await page.waitForTimeout(9_000) // entrances
      await page.waitForFunction(`[...document.images].every((i) => {
        const r = i.getBoundingClientRect()
        return r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth || (i.complete && i.naturalWidth)
      })`)
      // Consent banners, chat buttons and promo toasts: everything fixed that isn't the site's own top bar. Nothing is clicked.
      await page.evaluate(`for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect()
        if (getComputedStyle(el).position === 'fixed' && r.top > 120 && r.height > 0) el.style.setProperty('display', 'none', 'important')
      }`)
      await page.waitForTimeout(300)
      const png = await page.screenshot()
      const file = (w, ext) => `${OUT}/${slug}-${i + 1}-${w}.${ext}`
      for (const w of widths) await sharp(png).resize({ width: w }).avif({ quality: 50, effort: 6 }).toFile(file(w, 'avif'))
      await sharp(png).resize({ width: widths[1] }).webp({ quality: 74, effort: 6 }).toFile(file(widths[1], 'webp'))
      await context.close()
      console.log(slug, i + 1)
    }),
  )
}
await browser.close()
