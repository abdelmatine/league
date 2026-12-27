import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import type { Group } from 'three'
import { mainsByUsage } from '../../../lib/content'
import { stageStore } from '../../../lib/stageStore'
import { LOGOS3D } from '../../../sections/stack/logos3d'
import { placeOnAnchor } from '../anchor'
import { warm } from '../compile'
import { frame } from '../quality'
import type { SceneProps } from '../scenes'
import { buildStage, WORLD_H, type StackStage } from './build'

const selectedTech = () => stageStore.get().selectedTech

/** The stack splash on the shared canvas. Built and compiled in idle time once the hero is live (or as soon
 *  as the splash scrolls into view), so neither the hero's first frames nor the scroll here pay for it. Placed on its DOM anchor every frame (one rect
 *  read, after lenis.raf, before the render), so it tracks scrolling. Follows stageStore's selected
 *  tech; `cs:charge` (optional) then `cs:lockin` events on the anchor play the lock-in. Marks the anchor `data-stage="ready"`. */
export function StackScene({ anchor }: SceneProps) {
  const { gl, scene, camera } = useThree()
  const selected = useSyncExternalStore(stageStore.subscribe, selectedTech, selectedTech)
  const mount = useRef<Group>(null)
  const stage = useRef<StackStage | null>(null)

  useEffect(() => {
    const host = mount.current
    let s: StackStage | null = null
    const onCharge = () => s?.charge()
    const onLock = () => s?.lockIn()
    const build = () => {
      if (s) return
      s = buildStage(gl, (obj) => warm(gl, obj, camera, scene))
      stage.current = s
      host?.add(s.root)
      const id = stageStore.get().selectedTech
      if (id) void s.show(id)
      s.prebuild([...Object.keys(LOGOS3D), ...mainsByUsage().map((m) => m.tech.id)])
    }
    const ric = 'requestIdleCallback' in window // not in Safari
    let idle = 0
    const wait = window.setInterval(() => {
      if (document.documentElement.dataset.stage !== 'live') return
      clearInterval(wait)
      if (ric) idle = requestIdleCallback(build, { timeout: 4000 })
      else build()
    }, 500)
    const seen = stageStore.subscribe(() => stageStore.get().scenes.some((x) => x.anchor === anchor && x.visible) && build())
    anchor.addEventListener('cs:charge', onCharge)
    anchor.addEventListener('cs:lockin', onLock)
    return () => {
      clearInterval(wait)
      if (ric) cancelIdleCallback(idle)
      seen()
      anchor.removeEventListener('cs:charge', onCharge)
      anchor.removeEventListener('cs:lockin', onLock)
      anchor.removeAttribute('data-stage')
      if (s) {
        host?.remove(s.root)
        s.dispose()
      }
      stage.current = null
    }
  }, [gl, scene, camera, anchor])

  useEffect(() => {
    if (selected) void stage.current?.show(selected)
  }, [selected])

  useFrame(({ camera, size, clock }) => {
    const s = stage.current
    if (!s) return
    placeOnAnchor(s.root, anchor, camera, size, WORLD_H)
    s.tick(frame.still ? 8 : clock.elapsedTime) // a still redrawn on scroll must not move on
    if (s.ready() && !anchor.hasAttribute('data-stage')) anchor.setAttribute('data-stage', 'ready')
  })

  return <group ref={mount} />
}
