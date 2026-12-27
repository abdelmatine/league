import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react'
import { Icon } from '../../components/ui/Icon'
import type { Project } from '../../content/projects'
import { DUR, gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../lib/motion'
import { Banner } from './Banner'
import { centreOut, lobbies } from './helpers'

// Banners per lobby: 5 from 1280 px, 3 from 768 px; phones have them all in one row that scrolls.
const QUERIES = [
  ['(min-width: 80rem)', 5],
  ['(min-width: 48rem)', 3],
] as const
const visibleNow = () => QUERIES.find(([q]) => matchMedia(q).matches)?.[1] ?? Infinity
function onVisibleChange(cb: () => void) {
  const lists = QUERIES.map(([q]) => matchMedia(q))
  lists.forEach((l) => l.addEventListener('change', cb))
  return () => lists.forEach((l) => l.removeEventListener('change', cb))
}

/** The new banners unroll from their rods one at a time, left to right (DOM order is the visual order: centreOut).
 *  `overwrite` kills a reveal still running on the same banners (a lobby change before the scroll reveal fired), so none
 *  is left half shown. The tween waits, paused, for the next tick, so the first frame paints the banners hidden: started
 *  at once, its clock would count from the last tick, and the click, the commit and a slow frame would eat banner 1's
 *  unroll and the gap to banner 2. Banners further along a phone's row are just there. */
function unroll(row: HTMLElement) {
  const t = gsap.fromTo(
    [...row.children].filter((b) => b.getBoundingClientRect().left < innerWidth),
    { opacity: 0, scaleY: 0.2 },
    { opacity: 1, scaleY: 1, duration: DUR.slower, ease: 'settle', stagger: 0.25, overwrite: true, clearProps: 'opacity,transform', paused: true },
  )
  gsap.ticker.add(() => void (t.parent && t.play()), true) // killed meanwhile (overwrite, unmount): no parent, nothing to play
}

const step = (key: string) => (key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0)

/** Banner `i` of a phone's row, by its share of the scroll: the banners are equally wide and each snaps to the centre. */
const scrollToBanner = (row: HTMLElement, i: number, behavior: ScrollBehavior = 'instant') =>
  row.scrollTo({ left: ((row.scrollWidth - row.clientWidth) * i) / Math.max(1, row.children.length - 1), behavior })

/** The projects as lobbies of banners, filled centre-out. Pager: arrows, dots, arrow keys, swipe on tablets. Phones (and
 *  the prerendered HTML) get one row of them all, in order, with native scroll snap.
 *  `current` (the open project) brings its banner up, so it stands behind the panel. */
export function Lobby({ projects, current }: { projects: readonly Project[]; current: string | null }) {
  const visible = Math.min(useSyncExternalStore(onVisibleChange, visibleNow, () => Infinity), projects.length)
  const single = visible === projects.length
  const [first, setFirst] = useState(0) // index of a project in the shown lobby, or of the one in view on phones; survives a change of `visible`
  const [synced, setSynced] = useState<string | null>(null)
  const [said, setSaid] = useState('')
  const row = useRef<HTMLUListElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const changed = useRef<'' | 'pager' | 'banner'>('') // why the lobby changed: animate it, refocus after a banner key press

  if (current !== synced) {
    setSynced(current)
    const i = projects.findIndex((p) => p.slug === current)
    if (i >= 0) setFirst(i)
  }

  const pages = lobbies(projects, visible)
  const page = Math.min(Math.floor(first / visible), pages.length - 1)
  const lobby = pages[page] ?? []

  const go = (to: number, from: 'pager' | 'banner' = 'pager') => {
    const next = (to + pages.length) % pages.length
    if (next === page) return
    changed.current = from
    setFirst(next * visible)
    setSaid(`Lobby ${next + 1} of ${pages.length}`)
  }
  const onKeys = (e: KeyboardEvent<HTMLElement>) => {
    const d = step(e.key)
    if (!d) return
    e.preventDefault()
    if (single) {
      const el = row.current!
      const links = [...el.querySelectorAll<HTMLElement>('.pb__link')]
      const next = links.indexOf(e.currentTarget) + d
      if (!links[next]) return
      links[next].focus({ preventScroll: true })
      return scrollToBanner(el, next, prefersReducedMotion() ? 'instant' : 'smooth')
    }
    go(page + d, e.currentTarget.classList.contains('pb__link') ? 'banner' : 'pager')
  }
  const swipe = useEffectEvent((d: number) => go(page + d))

  // Phones: bring up the open project's banner, or the lobby's when the window narrows. Not on every scroll.
  const bringUp = useEffectEvent(() => row.current && scrollToBanner(row.current, first))
  useEffect(() => {
    if (single) bringUp()
  }, [single, current])
  const onScroll = () => {
    const el = row.current
    if (el && single) setFirst(Math.round((el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)) * (projects.length - 1)))
  }

  // Reveal once at 20% in view. The row is hidden only while JS has armed it (base.css reveal gate).
  useGSAP((_, contextSafe) => {
    const el = row.current
    if (!el || !contextSafe) return
    if (prefersReducedMotion()) {
      el.dataset.reveal = 'done'
      return
    }
    el.dataset.reveal = 'armed'
    const reveal = contextSafe(() => {
      el.dataset.reveal = 'done'
      unroll(el)
    })
    ScrollTrigger.create({ trigger: el, start: 'top 80%', once: true, onEnter: reveal })
  })

  useGSAP(
    () => {
      const from = changed.current
      if (!from || !row.current) return
      changed.current = ''
      if (!prefersReducedMotion()) unroll(row.current)
      // The focused banner left with its lobby: carry focus to the new lobby's leftmost banner. It unrolls first, so its
      // ring shows at once, and Tab goes on through the rest in order.
      if (from === 'banner') row.current.querySelector<HTMLElement>('.pb__link')?.focus()
    },
    { dependencies: [first, visible] },
  )

  // Swipe between lobbies (touch and pen; mouse users have the arrows). The row follows the finger a little.
  useEffect(() => {
    const el = stage.current
    if (!el || single) return
    let id = -1
    let x0 = 0
    let y0 = 0
    let swiped = false
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return
      id = e.pointerId
      x0 = e.clientX
      y0 = e.clientY
      swiped = false
    }
    const move = (e: PointerEvent) => {
      const dx = e.clientX - x0
      if (e.pointerId !== id || Math.abs(dx) < Math.abs(e.clientY - y0)) return
      el.dataset.drag = ''
      el.style.setProperty('--drag', `${dx / 3}px`)
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      delete el.dataset.drag
      el.style.removeProperty('--drag')
      const dx = e.clientX - x0
      if (e.type !== 'pointerup' || Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(e.clientY - y0)) return
      swiped = true
      swipe(dx < 0 ? 1 : -1)
    }
    // A swipe that ends on a banner must not open it.
    const click = (e: MouseEvent) => {
      if (!swiped) return
      swiped = false
      e.preventDefault()
      e.stopPropagation()
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('click', click, true)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('click', click, true)
    }
  }, [single])

  return (
    <>
      <div ref={stage} className="pj__stage">
        {!single && (
          <button type="button" className="pj__arrow" aria-label="Previous lobby" onClick={() => go(page - 1)} onKeyDown={onKeys}>
            <Icon name="chevron-left" />
          </button>
        )}
        <ul ref={row} className="pj__row" data-reveal="" aria-label={single ? 'Projects' : `Lobby ${page + 1} of ${pages.length}`} onScroll={onScroll}>
          {(single ? lobby : centreOut(lobby)).map((p) => (
            <Banner key={p.slug} p={p} order={lobby.indexOf(p)} onKeyDown={onKeys} />
          ))}
        </ul>
        {!single && (
          <button type="button" className="pj__arrow" aria-label="Next lobby" onClick={() => go(page + 1)} onKeyDown={onKeys}>
            <Icon name="chevron-right" />
          </button>
        )}
      </div>
      <div className="pj__pager">
        <span className="pj__count" aria-hidden="true">
          {single ? 'Project' : 'Lobby'} <b>{(single ? first : page) + 1}</b> / {single ? projects.length : pages.length}
        </span>
        {!single && (
          <div className="pj__dots">
            {pages.map((_, i) => (
              <button
                key={i}
                type="button"
                className="pj__dot"
                aria-label={`Lobby ${i + 1} of ${pages.length}`}
                aria-current={i === page ? 'true' : undefined}
                onClick={() => go(i)}
                onKeyDown={onKeys}
              />
            ))}
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {said}
        </p>
      </div>
    </>
  )
}
