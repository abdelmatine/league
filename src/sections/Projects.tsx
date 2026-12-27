import { useEffect, useRef, useState } from 'react'
import { Sigil } from '../components/ui/Sigil'
import { shownProjects } from '../lib/content'
import { parseHash } from '../lib/hash'
import { usePlayState } from '../lib/playStore'
import { Lobby } from './projects/Lobby'
import { ProjectDialog } from './projects/ProjectDialog'
import './projects/projects.css'

const shown = shownProjects()

/** Projects lobby + detail panel. Deep link #projects/<slug> opens the panel at load and on any hash change
 *  (banner links, other sections, Back/Forward); closing it restores the hash. Previous / next replace the panel's
 *  history entry, so one Back always closes it. Lenis can't resolve these
 *  hashes, so this hashchange listener owns them. */
export function Projects() {
  const [slug, setSlug] = useState<string | null>(null)
  const pushed = useRef(false) // opened by a hash change, so the panel has its own history entry
  const last = useRef('') // the project last shown: its banner takes the focus back
  const ready = usePlayState().name !== 'patching' // a cold deep link waits for the loader to finish

  useEffect(() => {
    const route = (cold: boolean) => {
      const r = parseHash(location.hash)
      const asked = r?.section === 'projects' ? r.item : undefined
      const p = asked ? shown.find((x) => x.slug === asked) : undefined
      if (asked && cold) document.getElementById('projects')?.scrollIntoView() // the lobby, behind the panel if the slug is known
      if (asked && !p) history.replaceState(null, '', '#projects') // unknown or draft slug
      if (p) {
        pushed.current = !cold
        last.current = p.slug
      }
      setSlug(p?.slug ?? null)
    }
    const onHash = () => route(false)
    route(true)
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  const show = (to: string) => {
    history.replaceState(null, '', `#projects/${to}`)
    last.current = to
    setSlug(to)
  }

  const close = () => {
    if (location.hash.startsWith('#projects/')) {
      if (pushed.current) history.back()
      else history.replaceState(null, '', '#projects')
    }
    // The banner of the project last shown, unless another section opened the panel: Dialog gave the focus back there.
    // (No opener after a cold load, and #main when its lobby has been turned.)
    if (document.activeElement?.matches('body, #main, #projects *')) document.querySelector<HTMLElement>(`#projects [data-slug="${last.current}"]`)?.focus({ preventScroll: true })
    setSlug(null)
  }

  const project = shown.find((p) => p.slug === slug) ?? null
  return (
    <section id="projects" tabIndex={-1} aria-labelledby="projects-title" className="hx-section pj">
      <Sigil className="pj__ring" />
      <div className="pj__in">
        <header className="pj__head">
          <p className="hx-eyebrow">{shown.length} shipped</p>
          <h2 id="projects-title" className="hx-h2">
            Projects
          </h2>
        </header>
        <Lobby projects={shown} current={slug} />
        {/* On paper and without JavaScript, in place of the lobby (projects.css). */}
        <ul className="pj__list">
          {shown.map((p) => (
            <li key={p.slug}>
              <h3 className="hx-h3">{p.name}</h3>
              <p className="pj__list-tag">
                {p.tag}
                {p.years && `, ${p.years}`}
              </p>
              <p>{p.description}</p>
              {[p.link, p.repo].map((url) => url && (
                <a key={url} href={url}>
                  {url}
                </a>
              ))}
            </li>
          ))}
        </ul>
      </div>
      <ProjectDialog projects={shown} project={project} open={!!project && ready} onClose={close} onShow={show} />
    </section>
  )
}
