import { lazy, Suspense, useEffect, type ComponentType, type ReactNode } from 'react'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Footer } from './components/footer/Footer'
import { Header } from './components/header/Header'
import { GoldButton } from './components/ui/Button'
import { Seam } from './components/ui/Seam'
import { ToastRegion } from './components/ui/Toast'
import { parseHash } from './lib/hash'
import { useHydrated } from './lib/hydrated'
import { onReveal, reach } from './lib/loader'
import { playStore } from './lib/playStore'
import { initScroll, jumpToId } from './lib/scroll'
import { layOutRest } from './lib/slices'
import { stageStore, stageSupported } from './lib/stageStore'
import { stageLater } from './lib/tiers'
import { About } from './sections/About'
import { Hero } from './sections/Hero'

// Below-the-fold sections are their own chunks: the page is already on screen as HTML, and each part hydrates as its chunk arrives.
const Projects = lazy(() => import('./sections/Projects').then((m) => ({ default: m.Projects })))
const Stack = lazy(() => import('./sections/Stack').then((m) => ({ default: m.Stack })))
const Career = lazy(() => import('./sections/Career').then((m) => ({ default: m.Career })))
const Achievements = lazy(() => import('./sections/Achievements').then((m) => ({ default: m.Achievements })))
const Contact = lazy(() => import('./sections/Contact').then((m) => ({ default: m.Contact })))
const Stage = lazy<ComponentType>(async () => {
  if (stageLater()) await settled()
  return stageSupported() ? import('./components/stage/Stage') : { default: () => null } // no 3D here: the CSS poster stays
})

/** Resolves when a touch device can afford the 3D: a moment after the visitor's first touch or scroll, or 6 s after the
 *  loader left, once a scene is on screen and the thread is idle. Until then the poster moves on its own (hero.css). */
const settled = () =>
  new Promise<void>((done) => {
    const start = () => {
      if (!stageStore.anyVisible()) return
      unsubscribe()
      if ('requestIdleCallback' in window) requestIdleCallback(() => done(), { timeout: 3000 })
      else done() // Safari has no idle callback
    }
    let unsubscribe = () => {}
    onReveal(() => {
      const first = new AbortController()
      const go = () => {
        first.abort()
        clearTimeout(rest)
        setTimeout(() => {
          unsubscribe = stageStore.subscribe(start)
          start()
        }, 800)
      }
      const rest = setTimeout(go, 6000)
      for (const type of ['touchend', 'scroll', 'keydown']) addEventListener(type, go, { passive: true, signal: first.signal })
    })
  })

/** One lazy section. Both stand-ins keep its id, so anchors and the scroll-spy work meanwhile. */
const Part = ({ id, children }: { id: string; children: ReactNode }) => (
  <ErrorBoundary
    fallback={
      <section id={id} tabIndex={-1} className="hx-hold hx-lost">
        <p>This part of the page did not load.</p>
        <GoldButton onClick={() => location.reload()}>Reload the page</GoldButton>
      </section>
    }
  >
    <Suspense fallback={<section id={id} className="hx-hold" aria-busy="true" />}>{children}</Suspense>
  </ErrorBoundary>
)

/** No 3D after all (its chunk or WebGL failed): the CSS poster stays and the loader stops waiting for it. */
const withoutStage = () => {
  reach('stage')
  reach('frame')
}

/** Mounts the 3D stage after hydration. Its own component, so App never re-renders:
 *  an update that reaches a lazy section before it has hydrated would throw its prerendered HTML away. */
function StageHost() {
  if (!useHydrated()) return null
  return (
    <ErrorBoundary fallback={null} onError={withoutStage}>
      <Suspense>
        <Stage />
      </Suspense>
    </ErrorBoundary>
  )
}

/** The build prerenders this tree (scripts/prerender.mjs) and main.tsx hydrates it: the first render must not read
 *  window, storage, the hash or the clock. */
export default function App() {
  useEffect(() => {
    initScroll()
    layOutRest()
    playStore.dispatch({ type: 'ready' }) // fallback only: while the loader is up it holds `ready` (lib/loader.ts)
    // A link to a section (#contact) lands on it once the page has settled under the loader. #projects/<slug> and
    // #stack/<id> belong to their sections.
    return onReveal(() => {
      const route = parseHash(location.hash)
      if (route && !route.item) jumpToId(route.section)
    })
  }, [])
  return (
    <>
      <a href="#main" className="hx-skip">
        Skip to content
      </a>
      <Header />
      <StageHost />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Seam />
        <Part id="projects">
          <Projects />
        </Part>
        <Seam />
        <Part id="stack">
          <Stack />
        </Part>
        {/* Content-gated: each renders nothing until career.ts has entries for it. */}
        <ErrorBoundary fallback={null}>
          <Suspense>
            <Career />
            <Achievements />
          </Suspense>
        </ErrorBoundary>
        <Seam />
        <Part id="contact">
          <Contact />
        </Part>
      </main>
      <Footer />
      <ToastRegion />
    </>
  )
}
