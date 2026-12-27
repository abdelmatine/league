/** Laying out the whole prerendered page in one go blocks a phone for a second or more. index.html marks a plain visit
 *  with html.cut: only the hero is laid out for the first paint (base.css skips the rest while it is off screen). */
const root = () => document.documentElement

/** Everything at once, now: called before anything measures a section further down. */
export const layOutAll = () => root().classList.remove('cut')

/** The sections below the hero, one per idle moment, so no single task is long. */
export function layOutRest() {
  if (!root().classList.contains('cut')) return
  const rest = [...document.querySelectorAll<HTMLElement>('main > section:not(#home), footer')]
  const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1000 }) : setTimeout(fn, 60)) // Safari has no idle callback
  const next = () => {
    const el = rest.shift()
    if (!el) return layOutAll()
    el.dataset.laid = ''
    idle(next)
  }
  idle(next)
}
