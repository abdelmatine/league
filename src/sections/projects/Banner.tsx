import type { CSSProperties, KeyboardEvent } from 'react'
import { Sigil } from '../../components/ui/Sigil'
import type { Project } from '../../content/projects'
import { Emblem } from './Emblem'
import { TechChip } from './TechChip'

/** One project's banner, hanging from its rod. The name is the link; its hit area covers the banner, and VIEW is its
 *  visible face. Order 0 is the lead: larger crest, brighter trim, a crown gem on the rod. Without `onKeyDown` it is only
 *  a picture of the banner (the panel of a project that has no screens): no link, no VIEW. */
export function Banner({ p, order, onKeyDown }: { p: Project; order: number; onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void }) {
  const chips = p.stack.slice(0, 3)
  const more = p.stack.length - chips.length
  const Tag = onKeyDown ? 'li' : 'div'
  return (
    <Tag className="pb" data-order={order} style={{ '--accent': p.accent } as CSSProperties}>
      <span className="pb__rod" aria-hidden="true" />
      <span className="pb__cloth" aria-hidden="true" />
      <div className="pb__body">
        <span className="pj-crest pb__crest">
          <Emblem slug={p.slug} sizes="(min-width: 80rem) 11vw, 12rem" />
        </span>
        <h3 className="pb__name">
          {onKeyDown ? (
            <a className="pb__link" href={`#projects/${p.slug}`} data-slug={p.slug} onKeyDown={onKeyDown}>
              {p.name}
            </a>
          ) : (
            p.name
          )}
        </h3>
        <p className="pb__tag">{p.tag}</p>
        <ul className="pb__stack" aria-label="Stack">
          {chips.map((id) => (
            <li key={id}>
              <TechChip id={id} />
            </li>
          ))}
          {more > 0 && (
            <li className="pb__more">
              <span aria-hidden="true">+{more}</span>
              <span className="sr-only">{more} more</span>
            </li>
          )}
        </ul>
        <span className="pb__foot" aria-hidden="true">
          <Sigil className="pb__sigil" />
          {onKeyDown && (
            <span className="hx-btn hx-btn--gold pb__view">
              <span className="hx-btn__fx" />
              View
            </span>
          )}
        </span>
      </div>
      <Trim lead={order === 0} />
    </Tag>
  )
}

/** The gold trim, drawn on the banner's own 196 x 470 grid: hairline, hem, studs, chevrons, tip gem and top gem. */
const Trim = ({ lead }: { lead: boolean }) => (
  <svg className="pb__trim" viewBox="0 0 196 470" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M7 9V441L98 462.8 189 441V9M7 21H189" opacity={0.5} />
    <path d="M28 12l3 3-3 3-3-3ZM62 12l3 3-3 3-3-3ZM134 12l3 3-3 3-3-3ZM168 12l3 3-3 3-3-3Z" fill="currentColor" stroke="none" opacity={0.7} />
    <path d="M15 412 98 432 181 412" opacity={0.6} />
    <path d="M31 405 98 421 165 405" opacity={0.35} />
    <path className="pb__gem" d="M98 438l6 10-6 10-6-10Z" />
    <path className="pb__core" d="M98 442.5l3.2 5.5-3.2 5.5-3.2-5.5Z" />
    {lead ? (
      <>
        <path className="pb__crown" d="M98-20C101-6 108 14 119 26H77C88 14 95-6 98-20Z" />
        <path className="pb__core" d="M98-9 107 8 98 28 89 8Z" />
        <path className="pb__glint" d="M98-9 107 8H98Z" />
      </>
    ) : (
      <>
        <path className="pb__gem" d="M98 15l6 10-6 10-6-10Z" />
        <path className="pb__core" d="M98 19.5l3.2 5.5-3.2 5.5-3.2-5.5Z" />
      </>
    )}
  </svg>
)
