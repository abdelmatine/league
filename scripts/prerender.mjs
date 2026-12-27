// Runs after `vite build`: renders the page to HTML and puts it in dist/index.html, so the text paints (and crawlers
// and visitors without JS can read it) before any script runs. src/main.tsx hydrates the same markup.
import { readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

const SITE = 'https://abdelmatine.vercel.app'
const PAGE = 'dist/index.html'
const OUT = 'node_modules/.prerender'

await build({
  logLevel: 'warn',
  ssr: { noExternal: true },
  build: { ssr: 'src/entry-server.tsx', outDir: OUT, emptyOutDir: true, copyPublicDir: false },
})
const { render, structuredData } = await import(pathToFileURL(resolve(OUT, 'entry-server.js')))

let page = await readFile(PAGE, 'utf8')
const swap = (from, to) => {
  if (page.split(from).length !== 2) throw new Error(`prerender: expected one ${from} in ${PAGE}`)
  page = page.replace(from, () => to)
}

const html = await render()
if (!html.includes('id="contact"')) throw new Error('prerender: the last section is missing from the HTML')
// The page's CSS moves out of <head> to just before the page itself: the loader above it paints without waiting.
const css = page.match(/\s*<link rel="stylesheet"[^>]*>/g) ?? []
for (const link of css) swap(link, '')
swap('<div id="root"></div>', `${css.map((l) => l.trim()).join('')}<div id="root">${html}</div>`)
const ld = JSON.stringify(structuredData(SITE)).replace(/</g, '\\u003c')
swap('</head>', `<script type="application/ld+json">${ld}</script></head>`)

await writeFile(PAGE, page)
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url></urlset>\n`,
)
await rm(OUT, { recursive: true, force: true })
console.log(`prerendered ${PAGE}: ${(Buffer.byteLength(page) / 1024).toFixed(0)} kB`)
