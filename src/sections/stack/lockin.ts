import { DUR, gsap, prefersReducedMotion } from '../../lib/motion'
import { sfx } from '../../lib/sfx'

const STRIKE = 0.28 // lands on the lockIn cue's hit
const SHARDS = 8

interface Hooks {
  /** The strike has landed: the technology's name takes the prompt line. */
  onName: () => void
  /** The grid gives way to the build sheet. */
  open: () => void
}

/** LOCK IN, about 1 s across the whole screen: the room dims while the splash charges, then two blades
 *  run from the splash to the screen edges, the centre jolts, shards fly, the name lands on the prompt
 *  line and the sheet opens as the light returns. The 3D stage hears `cs:charge` and `cs:lockin` on its
 *  anchor. Reduced motion: no effect, the sheet opens at once.
 *  Returns a cancel: it drops what has not happened yet and leaves every layer at rest. */
export function playLockIn(root: HTMLElement, id: string, { onName, open }: Hooks) {
  const q = (s: string) => root.querySelector<HTMLElement>(s)!
  const stage = q('.cs-stage')
  const strike = () => void stage.dispatchEvent(new Event('cs:lockin'))
  sfx.play('lockIn')
  if (prefersReducedMotion()) {
    strike()
    onName()
    open()
    return () => {}
  }
  stage.dispatchEvent(new Event('cs:charge'))

  // Every layer starts from the middle of the splash (.cs-burst marks it).
  const box = root.getBoundingClientRect()
  const hit = q('.cs-burst').getBoundingClientRect()
  root.style.setProperty('--fx-x', `${hit.left + hit.width / 2 - box.left}px`)
  root.style.setProperty('--fx-y', `${hit.top + hit.height / 2 - box.top}px`)

  const blades = root.querySelectorAll('.cs-blade')
  const centre = root.querySelectorAll('.cs-timer, .cs-view, .cs-box, .cs-lock')
  const t = gsap
    .timeline({ defaults: { immediateRender: false } })
    .fromTo(q('.cs-flash'), { opacity: 0 }, { opacity: 0.55, duration: STRIKE, ease: 'snap' }, 0)
    .fromTo(q('.cs-dim'), { opacity: 0 }, { opacity: 1, duration: STRIKE, ease: 'snap' }, 0)
    .call(strike, undefined, STRIKE)
    .to(q('.cs-flash'), { opacity: 0, duration: DUR.slower, ease: 'glow' }, STRIKE)
    .fromTo(q('.cs-burst'), { opacity: 1, scale: 0.3 }, { opacity: 0, scale: 1.5, duration: DUR.glow, ease: 'settle' }, STRIKE)
    .fromTo(blades, { opacity: 1, scaleX: 0 }, { scaleX: 1, duration: DUR.slow, ease: 'settle' }, STRIKE)
    .to(blades, { opacity: 0, duration: DUR.slower, ease: 'glow' }, STRIKE + DUR.slow)
    .to(centre, { keyframes: { y: [0, 5, -2, 0] }, duration: 0.24, ease: 'none', clearProps: 'transform' }, STRIKE)
    .fromTo(q(`#cs-t-${id} .cs-tile__pic`), { scale: 1.2 }, { scale: 1, duration: DUR.slow, ease: 'settle', clearProps: 'transform' }, STRIKE)
    .call(onName, undefined, 0.34)
    .fromTo(q('.cs-msg'), { scale: 1.25 }, { scale: 1, duration: DUR.base, ease: 'settle', clearProps: 'transform' }, 0.34)
    .call(open, undefined, 0.45)
    .to(q('.cs-dim'), { opacity: 0, duration: DUR.slower, ease: 'glow' }, 0.45)
  root.querySelectorAll('.cs-shard').forEach((shard, i) => {
    const turn = ((i + 0.5) / SHARDS) * 360 + (i % 2 ? 9 : -7) // off the blades, not quite regular
    const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)]
    const far = 120 + ((i * 37) % 101)
    t.fromTo(shard, { x: cos * 40, y: sin * 40, rotation: turn, scaleX: 1 }, { x: cos * far, y: sin * far, scaleX: 0.5, duration: DUR.glow, ease: 'settle' }, 0.3)
    t.fromTo(shard, { opacity: 1 }, { opacity: 0, duration: DUR.glow, ease: 'in' }, 0.3)
  })
  // The end state is the rest state, so jumping there (without the callbacks) is a clean cancel.
  return () => void t.progress(1, true).kill()
}
