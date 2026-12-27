import type { HTMLAttributes, ReactNode } from 'react'
import { Crest } from '../../components/ui/Crest'
import { Icon } from '../../components/ui/Icon'
import { Sigil } from '../../components/ui/Sigil'
import { profile } from '../../content/profile'
import { lanes, lanesCovered } from '../../lib/content'
import '../projects/projects.css' // the lobby banner's rod, cloth and trim

export type VisitorStatus = 'idle' | 'ready' | 'queue' | 'found' | 'sent'
const STATUS: Record<VisitorStatus, string> = { idle: 'Not ready', ready: 'Ready', queue: 'In queue', found: 'Match found', sent: 'Message sent' }

/** Same XP ring as the header crest: share of lanes the shown projects cover. */
const XP = lanesCovered() / lanes().length

// Our own glyphs on a 24 px grid. The owner's lanes come from the profile title ("Web & Mobile").
const GLYPHS: Record<string, ReactNode> = {
  Web: <path d="M3.75 5.5h16.5v13H3.75ZM3.75 9h16.5M9.75 12 7.75 14l2 2m4.5-4 2 2-2 2" />,
  Mobile: <path d="M7.75 2.75h8.5v18.5h-8.5ZM10.5 5.5h3M12 17.25v.5" />,
  mail: <path d="M3.75 6.5h16.5v11H3.75ZM3.75 6.5 12 13l8.25-6.5" />,
  message: <path d="M4 5h16v11h-9.5L6 19.5V16H4ZM7.5 9h9M7.5 12h6" />,
}
const LANES = (profile.title[2] ?? '').split(' & ').filter(Boolean)

const Glyph = ({ name }: { name: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" aria-hidden="true" focusable="false">
    {GLYPHS[name] ?? <path d="M12 7.5 16.5 12 12 16.5 7.5 12Z" />}
  </svg>
)

/** A lobby banner that grows with the form beside it: the same rod and cloth, its trim split into a head and a tail. */
function Banner({ children, className, ...rest }: HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return (
    <article className={`bn ${className}`} data-reveal="" {...rest}>
      <span className="pb__rod" aria-hidden="true" />
      <span className="pb__cloth" aria-hidden="true" />
      <div className="bn__body">
        {children}
        <span className="bn__flash" aria-hidden="true" />
      </div>
      <span className="bn__trim" aria-hidden="true">
        <svg className="bn__tail" viewBox="0 0 196 70" fill="none" stroke="currentColor">
          <path d="M7-2000V41L98 62.8 189 41V-2000" opacity={0.5} />
          <path d="M15 12 98 32 181 12" opacity={0.6} />
          <path d="M31 5 98 21 165 5" opacity={0.35} />
          <path className="pb__gem" d="M98 38l6 10-6 10-6-10Z" />
          <path className="pb__core" d="M98 42.5l3.2 5.5-3.2 5.5-3.2-5.5Z" />
        </svg>
      </span>
      <svg className="bn__head" viewBox="0 0 196 36" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M7 21H189" opacity={0.5} />
        <path d="M28 12l3 3-3 3-3-3ZM62 12l3 3-3 3-3-3ZM134 12l3 3-3 3-3-3ZM168 12l3 3-3 3-3-3Z" fill="currentColor" stroke="none" opacity={0.7} />
        <path className="pb__gem" d="M98 15l6 10-6 10-6-10Z" />
        <path className="pb__core" d="M98 19.5l3.2 5.5-3.2 5.5-3.2-5.5Z" />
      </svg>
    </article>
  )
}

/** The owner, ready, and the visitor's slot, which fills as the form fields pass. */
export function Banners({ name, checks, status }: { name: string; checks: Record<string, boolean>; status: VisitorStatus }) {
  const visitor = name.trim()
  const needed = Object.values(checks)
  const passed = needed.filter(Boolean).length
  return (
    <div className="cx-banners">
      <Banner className="bn--owner" aria-labelledby="contact-owner">
        <Crest className="bn__crest" src={profile.photo} focus={profile.photoFocus} zoom={profile.photoZoom} xp={XP} />
        <div className="bn__id">
          <h3 id="contact-owner" className="bn__name">
            {profile.name}
          </h3>
          <p className="bn__role">{profile.title[0]}</p>
          <p className="bn__status">
            <i className="bn__dot" data-tone="ready" aria-hidden="true" />
            Ready
          </p>
        </div>
        <ul className="bn__pos" aria-label="Builds for">
          {LANES.map((lane) => (
            <li key={lane}>
              <Glyph name={lane} />
              <span className="sr-only">{lane}</span>
            </li>
          ))}
        </ul>
        <span className="bn__foot" aria-hidden="true">
          <Sigil />
        </span>
      </Banner>

      {/* A mirror of the form for sighted visitors; the fields carry the real state. */}
      <Banner className="bn--you" aria-hidden="true" data-status={status}>
        <Crest className={`bn__crest bn__slot${visitor ? '' : ' is-empty'}`} initials={visitor ? visitor[0].toUpperCase() : '+'} xp={passed / needed.length} />
        <div className="bn__id">
          <p className="bn__name">{visitor || 'You'}</p>
          <p className="bn__role">Visitor</p>
          <p className="bn__status">
            <i className="bn__dot" data-tone={status === 'idle' ? undefined : status === 'ready' || status === 'sent' ? 'ready' : 'queue'} />
            {STATUS[status]}
          </p>
        </div>
        <ul className="bn__pos">
          {['mail', 'message'].map(
            (k) =>
              k in checks && (
                <li key={k} className={checks[k] ? 'is-lit' : undefined}>
                  <Glyph name={k} />
                </li>
              ),
          )}
        </ul>
        <span className="bn__foot" data-on={passed === needed.length || status === 'sent' ? '' : undefined}>
          <Sigil />
          <span className="bn__tok">
            <Icon name="check" />
          </span>
        </span>
      </Banner>
    </div>
  )
}
