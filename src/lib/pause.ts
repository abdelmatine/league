import { useSyncExternalStore } from 'react'

// The visitor's pause switch for motion that never ends by itself: the 3D stage and the scroll cue. Remembered.
const KEY = 'hx:paused'
const subs = new Set<() => void>()
let paused = false

const mark = () => document.documentElement.toggleAttribute('data-paused', paused)

if (typeof document !== 'undefined') {
  try {
    paused = localStorage.getItem(KEY) === 'yes'
  } catch {
    /* storage blocked: motion runs */
  }
  mark()
}

export const pause = {
  get: () => paused,
  subscribe(fn: () => void) {
    subs.add(fn)
    return () => void subs.delete(fn)
  },
  set(v: boolean) {
    paused = v
    mark()
    try {
      localStorage.setItem(KEY, v ? 'yes' : 'no')
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
    subs.forEach((fn) => fn())
  },
}

export const usePaused = () => useSyncExternalStore(pause.subscribe, pause.get, () => false)
