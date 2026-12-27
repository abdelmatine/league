import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initLoader, skipLoader } from './lib/loader'

initLoader() // takes over the inline overlay from index.html: HTML parsed, fonts; the hero and stage report the rest
const el = document.getElementById('root')!

// Dev-only kit page: the whole branch is dropped from production builds.
if (import.meta.env.DEV && location.search.includes('kit')) {
  skipLoader()
  void import('./dev/KitPage.tsx').then(({ default: KitPage }) =>
    createRoot(el).render(
      <StrictMode>
        <KitPage />
      </StrictMode>,
    ),
  )
} else {
  const app = (
    <StrictMode>
      <App />
    </StrictMode>
  )
  if (el.firstElementChild) hydrateRoot(el, app) // the build prerenders the page (scripts/prerender.mjs)
  else createRoot(el).render(app) // dev server
}
