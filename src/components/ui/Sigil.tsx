const at = (r: number, deg: number) => `${(r * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(r * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`
const SIXTHS = [30, 90, 150, 210, 270, 330]
const hex = (r: number, turn = 0) => `M${SIXTHS.map((d) => at(r, d + turn)).join('L')}Z`
const SPOKES = SIXTHS.map((d) => `M${at(13, d)}L${at(39, d)}`).join('')

/** Our line sigil: two rings, three nested hexagons, six spokes and a gem. Takes the text colour; `className` sizes it. */
export function Sigil({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-50 -50 100 100" fill="none" stroke="currentColor" strokeWidth={0.9} aria-hidden="true">
      <circle r={44} opacity={0.42} />
      <circle r={39} opacity={0.36} strokeDasharray="1.2 2.6" />
      <path d={SPOKES} opacity={0.22} />
      <path d={hex(32)} opacity={0.34} />
      <path d={hex(23, 30)} opacity={0.4} />
      <path d={hex(13)} opacity={0.5} />
      <path d="M0-7 4.2 0 0 7-4.2 0Z" fill="currentColor" stroke="none" opacity={0.5} />
    </svg>
  )
}
