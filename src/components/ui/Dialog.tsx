import { useEffect, useId, useRef, type ReactNode } from 'react'
import { lenis } from '../../lib/scroll'
import { Icon } from './Icon'

export interface DialogProps {
  open: boolean
  /** Called after every close (Esc, close button, backdrop, `open` going false), once scrolling works again. */
  onClose: () => void
  title: ReactNode
  children: ReactNode
  /** Buttons along the bottom edge. */
  actions?: ReactNode
  /** 'alertdialog' for decisions such as MATCH FOUND: no close button, backdrop clicks ignored. */
  role?: 'dialog' | 'alertdialog'
  /** Id of the element that describes the dialog (required for alertdialog). */
  describedBy?: string
  className?: string
}

/** Native modal <dialog>: focus trap, Esc and top layer from the platform. Focus returns to the opener.
 *  Below 768 px it becomes a full-screen sheet. */
export function Dialog({ open, onClose, title, children, actions, role = 'dialog', describedBy, className = '' }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const opener = useRef<Element | null>(null)
  const titleId = useId()
  const alert = role === 'alertdialog'

  useEffect(() => {
    const d = ref.current
    if (!d || open === d.open) return
    if (open) {
      opener.current = document.activeElement
      d.showModal()
      lenis?.stop() // the page behind a modal stays put (base.css locks native scroll)
    } else d.close()
  }, [open])

  useEffect(() => {
    const d = ref.current
    if (!d || alert) return
    // The ::backdrop reports the dialog as its target, but so do the gaps inside its box and a text selection let go
    // outside it: close only when the press began and ended on the backdrop.
    const outside = (e: MouseEvent) => {
      const r = d.getBoundingClientRect()
      return e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    }
    let pressed = false
    const onDown = (e: PointerEvent) => void (pressed = outside(e))
    const onClick = (e: MouseEvent) => {
      if (pressed && outside(e)) d.close()
      pressed = false
    }
    d.addEventListener('pointerdown', onDown)
    d.addEventListener('click', onClick)
    return () => {
      d.removeEventListener('pointerdown', onDown)
      d.removeEventListener('click', onClick)
    }
  }, [alert])

  return (
    <dialog
      ref={ref}
      role={alert ? 'alertdialog' : undefined}
      aria-labelledby={titleId}
      aria-describedby={describedBy}
      className={`hx-frame hx-dialog ${className}`}
      data-corners=""
      data-lenis-prevent=""
      onClose={() => {
        if (!document.querySelector('dialog:modal')) lenis?.start()
        const back = opener.current
        if (back instanceof HTMLElement && back !== document.body) {
          back.focus({ preventScroll: true })
          // the opener is gone or hidden (the window was resized meanwhile): stay on the page, not on <body>
          if (document.activeElement !== back) document.getElementById('main')?.focus({ preventScroll: true })
        }
        onClose()
      }}
    >
      {!alert && (
        <button type="button" className="hx-dialog__close" aria-label="Close" onClick={() => ref.current?.close()}>
          <Icon name="close" />
        </button>
      )}
      <h2 id={titleId} className="hx-h3 hx-dialog__title">
        {title}
      </h2>
      <div className="hx-dialog__body">{children}</div>
      {actions && <div className="hx-dialog__actions">{actions}</div>}
    </dialog>
  )
}
