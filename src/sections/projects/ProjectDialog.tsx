import { useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { GoldButton, MagicButton } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Icon } from '../../components/ui/Icon'
import type { Project } from '../../content/projects'
import { techById } from '../../lib/content'
import { Banner } from './Banner'
import { Emblem } from './Emblem'
import { hostOf } from './helpers'
import { Shot } from './Shot'
import { TechChip } from './TechChip'

interface Props {
  projects: readonly Project[]
  project: Project | null
  open: boolean
  onClose: () => void
  /** Previous / next: shows that project in the open panel. */
  onShow: (slug: string) => void
}

/** Project detail: one native dialog under the header, with the live site's screens beside the facts. Phones (and phones
 *  held sideways) get a full-screen page that scrolls as a whole. */
export function ProjectDialog({ projects, project, open, onClose, onShow }: Props) {
  // The last project stays on screen while the panel closes.
  const [shown, setShown] = useState(project)
  if (project && project !== shown) setShown(project)
  const i = shown ? projects.indexOf(shown) : 0
  const show = (p: Project) => (e: MouseEvent) => {
    onShow(p.slug)
    e.currentTarget.closest('dialog')?.scrollTo(0, 0) // phones: the panel itself scrolls
  }
  const previous = projects[(i || projects.length) - 1]
  const next = projects[(i + 1) % projects.length]
  return (
    <Dialog open={open} onClose={onClose} title={shown?.name ?? ''} className="pd">
      {shown && (
        <>
          <Detail key={shown.slug} p={shown} />
          <nav className="pd__nav" aria-label="Other projects">
            <button type="button" className="pd__near" onClick={show(previous)}>
              <Icon name="chevron-left" />
              <Near p={previous} label="Previous" />
            </button>
            <p className="pj__count" aria-live="polite">
              <span className="sr-only">{shown.name}, project </span>
              <b>{i + 1}</b> / {projects.length}
            </p>
            <button type="button" className="pd__near" onClick={show(next)}>
              <Near p={next} label="Next" />
              <Icon name="chevron-right" />
            </button>
          </nav>
        </>
      )}
    </Dialog>
  )
}

const Near = ({ p, label }: { p: Project; label: string }) => (
  <>
    <span className="pj-crest">
      <Emblem slug={p.slug} sizes="2.5rem" loading="eager" />
    </span>
    <span className="pd__near-txt">
      <small>{label}</small>
      <b>{p.name}</b>
    </span>
  </>
)

const newTab = { target: '_blank', rel: 'noopener noreferrer' }

function Detail({ p }: { p: Project }) {
  const [n, setN] = useState(0)
  const screen = useRef<HTMLDivElement>(null)
  const shots = p.shots ?? []
  const Source = p.link ? GoldButton : MagicButton // the main action when there is no live site
  return (
    <>
      <span className="pj-crest pd__crest">
        <Emblem slug={p.slug} sizes="5rem" loading="eager" />
      </span>
      <p className="pd__tag">
        {p.tag}
        {p.years && <span className="pd__years">{p.years}</span>}
      </p>
      {/* data-lenis-prevent: Lenis is stopped while a modal is open and would swallow wheel and touch scrolling here. */}
      <div className="pd__main" style={{ '--accent': p.accent } as CSSProperties} data-bare={shots.length ? undefined : ''} data-lenis-prevent="">
        {shots.length ? (
          <div ref={screen} className="pd__screen">
            <Shot key={n} slug={p.slug} n={n + 1} {...shots[n]} sizes={shots[n].phone ? '20rem' : '(min-width: 64rem) 58vw, 100vw'} eager={n === 0} />
            {/* The picture's alt text, for the eyes. */}
            <p className="pd__caption" aria-hidden="true">
              {shots[n].alt}
            </p>
          </div>
        ) : (
          <div className="pd__hang" aria-hidden="true">
            <Banner p={p} order={0} />
          </div>
        )}
        <div className="pd__info">
          <p className="pd__desc">{p.description}</p>
          <div className="pd__actions">
            {p.link && (
              <MagicButton href={p.link} {...newTab}>
                Visit live site <Icon name="external" className="size-4" />
                <span className="sr-only"> (opens in a new tab)</span>
              </MagicButton>
            )}
            {p.repo && (
              <Source href={p.repo} {...newTab}>
                Source code <Icon name="external" className="size-4" />
                <span className="sr-only"> (opens in a new tab)</span>
              </Source>
            )}
            {p.link && <span className="pd__host">{hostOf(p.link)}</span>}
          </div>
          <section className="pd__built">
            <h3 className="hx-eyebrow pd__label">What I built</h3>
            <ul>
              {p.built.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </section>
          <section>
            <h3 className="hx-eyebrow pd__label">Stack</h3>
            <ul className="pd__chips">
              {p.stack.map((id) => (
                <li key={id}>
                  <TechChip id={id} named={false} />
                  {techById(id)?.name}
                </li>
              ))}
            </ul>
          </section>
        </div>
        {shots.length > 1 && (
          <ul className="pd__thumbs" aria-label="Screens">
            {shots.map((s, i) => (
              <li key={s.alt}>
                <button
                  type="button"
                  className="pd__thumb"
                  aria-current={i === n ? 'true' : undefined}
                  onClick={() => {
                    setN(i)
                    screen.current?.scrollIntoView({ block: 'nearest' }) // phones: the large screen is further up
                  }}
                >
                  <Shot slug={p.slug} n={i + 1} {...s} sizes="(min-width: 48rem) 9rem, 70vw" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
