import { useSyncExternalStore } from 'react'

const never = () => () => {}

/** A value only this browser knows (storage, WebGL, the clock): `prerendered` in the built HTML and while it hydrates,
 *  so the first render matches, then what `read` returns. `read` must be stable: same value, same reference. */
export const useClientValue = <T,>(read: () => T, prerendered: T) => useSyncExternalStore(never, read, () => prerendered)

/** False in the prerendered HTML and while it hydrates, true right after. */
export const useHydrated = () => useClientValue(() => true, false)
