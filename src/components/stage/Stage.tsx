import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { Color, LinearSRGBColorSpace, NeutralToneMapping } from 'three'
import { reach } from '../../lib/loader'
import { gsap } from '../../lib/motion'
import { pause } from '../../lib/pause'
import { stageStore } from '../../lib/stageStore'
import { createMonitor, dprFor, ORDER, stagePlan, TIERS, type StagePlan, type Tier } from '../../lib/tiers'
import { compile } from './compile'
import { Post } from './Post'
import { frame, QualityContext } from './quality'
import { SCENES } from './scenes'
import './stage.css'

const html = document.documentElement
/** Stable objects: r3f re-applies `gl` props whenever their identity changes. */
const GL = { antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance', toneMapping: NeutralToneMapping } as const
/** Phones that start without the composer (it has its own FXAA) take the context's MSAA: nearly free on tile GPUs. */
const GL_DIRECT = { ...GL, antialias: true } as const
const CAMERA = { position: [0, 0, 10], fov: 35, near: 0.1, far: 60 } as const
/** Page colour (ink-950). The composer tone maps the clear colour, so it gets the linear value NEUTRAL maps back to #01080f. */
const BG = new Color('#01080f')
const BG_POST = new Color().setRGB(0.006974, 0.009098, 0.011448, LinearSRGBColorSpace)
/** A lost graphics context gets a new canvas this often per page view; after that the poster stays. */
const RENEWALS = 2
const NO_PLAN: StagePlan = { start: 'low', ceiling: 'low', floatRT: false } // App mounts the stage only with a plan

/** One clock: gsap.ticker (after lenis.raf) advances the canvas while a scene is on screen, and feeds the tier monitor
 *  with the continuous frames only (gap:3). advance() takes seconds in frameloop="never". */
function Clock({ step }: { step?: (dir: -1 | 1) => void }) {
  const advance = useThree((s) => s.advance)
  useEffect(() => {
    const sample = step && createMonitor(step)
    let was = false
    let shown = false
    let last = 0
    let held = 0 // seconds spent paused: the scenes' clock skips them, so nothing jumps on resume
    const tick = (time: number) => {
      if (pause.get()) held += time - last
      last = time
      if (!frame.ready) return
      const visible = stageStore.anyVisible()
      if (visible && !shown) frame.dirty = true // a scene came on screen: reduced motion draws its still now
      shown = visible
      const live = visible && !frame.calm
      if (live || frame.dirty) {
        frame.dirty = false
        advance(time - held)
      }
      sample?.(time * 1000, live && was)
      was = live
    }
    const onScroll = () => void (frame.calm && (frame.dirty = true)) // paused or still, the core follows the page
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => void (frame.dirty = true) // turned on while the page is open: the moving frame gives way to the still
    addEventListener('scroll', onScroll, { passive: true })
    motion.addEventListener('change', onMotion)
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      removeEventListener('scroll', onScroll)
      motion.removeEventListener('change', onMotion)
    }
  }, [advance, step])
  return null
}


/** Compiles every scene program before the first frame. Then one frame is drawn even off screen, and the page swaps
 *  the CSS poster for the canvas. */
function Warmup({ tier, post }: { tier: Tier; post: boolean }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let live = true
    frame.ready = false
    void compile(gl, scene, camera, scene).then(() => {
      if (!live || gl.getContext().isContextLost()) return
      frame.ready = true
      frame.dirty = true
    })
    return () => {
      live = false
    }
  }, [gl, scene, camera, tier, post])
  useFrame(() => {
    if (html.dataset.stage === 'live') return
    requestAnimationFrame(() => {
      if (!frame.ready) return // the context was lost in between: the poster stays
      html.dataset.stage = 'live' // after this frame is on screen
      reach('frame')
    })
  })
  return null
}

/** The one canvas: fixed behind the DOM, never interactive. Lazy chunk (App), mounted only when stagePlan() allows. */
export default function Stage() {
  const [plan] = useState(() => stagePlan() ?? NO_PLAN)
  const [tier, setTier] = useState<Tier>(plan.start)
  const [epoch, setEpoch] = useState(0)
  const { scenes } = useSyncExternalStore(stageStore.subscribe, stageStore.get, stageStore.get)
  const spec = TIERS[tier]
  const post = spec.bloom > 0 && plan.floatRT
  const quality = useMemo(() => ({ tier, spec: TIERS[tier], post }), [tier, post])
  const step = useCallback((d: -1 | 1) => setTier((x) => ORDER[Math.max(0, Math.min(ORDER.indexOf(x) + d, ORDER.indexOf(plan.ceiling)))]), [plan.ceiling])

  // Budget pixels, not DPR. r3f re-applies the dpr prop on every render, so the budget lives here, refit when the
  // width changes or the height by more than 15 % (mobile toolbars sliding in and out would reallocate otherwise).
  const [view, setView] = useState(() => [innerWidth, innerHeight])
  useEffect(() => {
    const resize = () => {
      frame.dirty = true // reduced motion: redraw the still at the new size
      setView(([w, h]) => (w === innerWidth && Math.abs(h - innerHeight) < h * 0.15 ? [w, h] : [innerWidth, innerHeight]))
    }
    addEventListener('resize', resize)
    return () => removeEventListener('resize', resize)
  }, [])

  // G07: the header's backdrop blur follows the tier while the canvas is up.
  useEffect(() => {
    html.style.setProperty('--hdr-blur', spec.hdrBlur)
    return () => void html.style.removeProperty('--hdr-blur')
  }, [spec.hdrBlur])
  useEffect(() => {
    reach('stage') // the chunk is in and mounted
    return () => void delete html.dataset.stage
  }, [])

  // A lost context: the posters cover, and a whole new canvas replaces the dead one once the page is in view.
  const lost = () => {
    frame.ready = false
    delete html.dataset.stage
    stageStore.get().scenes.forEach((s) => s.anchor.removeAttribute('data-stage'))
    const renew = () => (document.hidden ? document.addEventListener('visibilitychange', renew, { once: true }) : setEpoch((e) => e + 1))
    setTimeout(renew, 1000)
  }
  if (epoch > RENEWALS) return null

  // Idle: hidden, so the last drawn frame never lingers once its anchor has scrolled away.
  const idle = !scenes.some((s) => s.visible)
  return (
    <div className="hx-stage" aria-hidden="true" data-idle={idle ? '' : undefined} data-tier={tier} data-post={post ? '' : undefined}>
      <Canvas
        key={epoch}
        frameloop="never"
        dpr={dprFor(spec.maxPx, view[0], view[1], devicePixelRatio)}
        camera={CAMERA}
        gl={plan.start === 'low' || !plan.floatRT ? GL_DIRECT : GL}
        onCreated={({ gl, scene, camera, advance }) => {
          gl.domElement.addEventListener('webglcontextlost', lost, { once: true }) // once: r3f loses the old context again on unmount
          if (import.meta.env.DEV) Object.assign(window, { __stage: { gl, scene, camera, advance, setTier } }) // frame-time bench
        }}
      >
        <QualityContext value={quality}>
          <primitive object={post ? BG_POST : BG} attach="background" />
          {scenes.map(({ id, anchor }) => {
            const Scene = SCENES[id]
            return Scene ? <Scene key={id} anchor={anchor} /> : null
          })}
          {post && <Post levels={spec.bloom} />}
          <Warmup tier={tier} post={post} />
          <Clock step={plan.pinned ? undefined : step} />
        </QualityContext>
      </Canvas>
    </div>
  )
}
