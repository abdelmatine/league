import { useEffect, useRef, type MouseEvent } from 'react'
import { profile } from '../../content/profile'
import { scrollToId } from '../../lib/scroll'
import { Crest } from '../ui/Crest'
import { Dialog } from '../ui/Dialog'
import { Icon } from '../ui/Icon'
import { MusicRow } from './MusicToggle'
import { NAV } from './nav'
import { SoundRow } from './SoundToggle'

/** Below 768 px: profile, tabs, sound, music and socials, in a side sheet (native modal dialog). */
export function MobileDrawer({ open, onClose, active }: { open: boolean; onClose: () => void; active: string }) {
  const target = useRef<string | null>(null)
  // A tab scrolls once the sheet has closed, when scrolling is unlocked and focus is back on the page.
  const closed = () => {
    onClose()
    const id = target.current
    target.current = null
    if (id) scrollToId(id, { onComplete: () => document.getElementById(id)?.focus({ preventScroll: true }) })
  }
  // Turned or resized past the breakpoint: the tabs are back in the bar.
  useEffect(() => {
    if (!open) return
    const wide = matchMedia('(width >= 48rem)')
    wide.addEventListener('change', onClose)
    return () => wide.removeEventListener('change', onClose)
  }, [open, onClose])
  const goTo = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    target.current = id
    onClose()
  }
  return (
    <Dialog open={open} onClose={closed} title="Menu" className="hx-drawer">
      <a href="#about" className="hx-drawer__me" aria-label={`${profile.name}, ${profile.title[0]}: about`} onClick={goTo('about')}>
        <Crest src={profile.photo} focus={profile.photoFocus} zoom={profile.photoZoom} />
        <span>
          <span className="hx-me__name block">{profile.name}</span>
          <span className="hx-me__title block">{profile.title[0]}</span>
        </span>
        <Icon name="chevron-right" />
      </a>
      <nav aria-label="Sections">
        <ul>
          {NAV.map((t) => (
            <li key={t.id}>
              <a
                href={`#${t.id}`}
                className="hx-row"
                aria-current={active === t.id ? 'true' : undefined}
                onClick={goTo(t.id)}
              >
                <span className="hx-row__icon">
                  <Icon name={t.icon} />
                </span>
                {t.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div>
        <SoundRow />
        <MusicRow />
      </div>
      <ul className="hx-drawer__socials" aria-label="Social profiles">
        {profile.socials.map((s) => (
          <li key={s.id}>
            <a href={s.url} className="hx-iconbtn" aria-label={s.label} target="_blank" rel="noopener noreferrer">
              <Icon name={s.id} />
            </a>
          </li>
        ))}
      </ul>
    </Dialog>
  )
}
