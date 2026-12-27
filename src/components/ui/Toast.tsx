import { useEffect, useEffectEvent, useRef, useSyncExternalStore } from 'react'
import { dismiss, hold, release, toastStore, type Toast as ToastData } from '../../lib/toast'
import { Icon } from './Icon'

function Toast({ toast, onClose }: { toast: ToastData; onClose: () => void }) {
  const timed = !toast.persistent
  return (
    <div
      className="hx-toast"
      data-id={toast.id}
      data-tone={toast.tone === 'error' ? 'error' : undefined}
      data-leaving={toast.leaving ? '' : undefined}
      onPointerEnter={timed ? () => hold(toast.id) : undefined}
      onPointerLeave={timed ? () => release(toast.id) : undefined}
      onFocus={timed ? () => hold(toast.id) : undefined}
      onBlur={timed ? () => release(toast.id) : undefined}
    >
      <span className="hx-toast__medal" aria-hidden="true">
        <Icon name={toast.icon ?? (toast.tone === 'error' ? 'close' : 'check')} />
      </span>
      <div className="grid gap-0.5">
        <p className="hx-toast__title">{toast.title}</p>
        {toast.text && <p className="hx-toast__text">{toast.text}</p>}
      </div>
      <button type="button" className="hx-toast__close" aria-label="Dismiss" onClick={onClose}>
        <Icon name="close" className="size-4" />
      </button>
    </div>
  )
}

/** The one live region for toasts: bottom right, bottom centre on phones. Mount it once.
 *  Escape closes the newest one; closing from the keyboard sends focus to the next toast or back where it came from. */
export function ToastRegion() {
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.get, toastStore.get)
  const region = useRef<HTMLOutputElement>(null)
  const origin = useRef<HTMLElement | null>(null)

  const close = (id: number) => {
    const closeButton = (t?: ToastData) => region.current?.querySelector<HTMLElement>(`[data-id="${t?.id}"] button`)
    const focused = region.current?.querySelector(`[data-id="${id}"] :focus-visible`)
    dismiss(id)
    if (focused) (closeButton(toasts.findLast((t) => !t.leaving && t.id !== id)) ?? origin.current)?.focus()
  }
  const onEscape = useEffectEvent((e: KeyboardEvent) => {
    const newest = toasts.findLast((t) => !t.leaving)
    if (e.key === 'Escape' && newest && !e.defaultPrevented && !document.querySelector('dialog[open]')) close(newest.id)
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onEscape(e)
    const remember = (e: FocusEvent) => {
      if (!region.current?.contains(e.relatedTarget as Node | null)) origin.current = e.relatedTarget as HTMLElement | null
    }
    const root = region.current
    document.addEventListener('keydown', listen)
    root?.addEventListener('focusin', remember)
    return () => {
      document.removeEventListener('keydown', listen)
      root?.removeEventListener('focusin', remember)
    }
  }, [])

  return (
    <output ref={region} className="hx-toasts" aria-live="polite">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onClose={() => close(t.id)} />
      ))}
    </output>
  )
}
