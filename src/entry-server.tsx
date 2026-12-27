import { StrictMode } from 'react'
import { prerender } from 'react-dom/static'
import App from './App'
import { profile } from './content/profile'
import { shownProjects } from './lib/content'
import { tech } from './content/tech'

/** The whole page as HTML, for scripts/prerender.mjs. Waits for every lazy section. */
export async function render() {
  // Infinity keeps each section in place; by default React moves large boundaries into a hidden block that needs JS.
  const { prelude } = await prerender(
    <StrictMode>
      <App />
    </StrictMode>,
    { progressiveChunkSize: Infinity },
  )
  return new Response(prelude).text()
}

/** Who and what this page is about, for search engines and link previews (schema.org). Facts from src/content only. */
export function structuredData(site: string) {
  const me = `${site}/#me`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${site}/#site`, url: `${site}/`, name: `${profile.name} · Portfolio`, inLanguage: 'en', author: { '@id': me } },
      {
        '@type': 'Person',
        '@id': me,
        name: profile.name,
        jobTitle: profile.title[0],
        url: `${site}/`,
        image: site + profile.photo,
        sameAs: profile.socials.map((s) => s.url),
        knowsAbout: tech.map((t) => t.name),
      },
      {
        '@type': 'ItemList',
        name: 'Projects',
        itemListElement: shownProjects().map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: { '@type': 'CreativeWork', name: p.name, description: p.description, url: p.link ?? p.repo, creator: { '@id': me } },
        })),
      },
    ],
  }
}
