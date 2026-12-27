/** Ornament beside the hero buttons, our own drawing: a dark chevron with a gold rim, a teal filament along its spine,
 *  two gold flourishes and a gem at the tip. Drawn for the left side; the right one is its mirror (hero.css). */
export function Wing({ side }: { side: 'left' | 'right' }) {
  const id = `hx-wing-${side}`
  return (
    <svg className="hx-wing" data-side={side} viewBox="0 0 108 56" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-gold`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#87672f" />
          <stop offset=".45" stopColor="#d1b47c" />
          <stop offset="1" stopColor="#f3ead6" />
        </linearGradient>
        <linearGradient id={`${id}-fade`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#c9a45a" stopOpacity="0" />
          <stop offset=".4" stopColor="#c9a45a" />
          <stop offset="1" stopColor="#f3ead6" />
        </linearGradient>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1b27" />
          <stop offset="1" stopColor="#01080f" />
        </linearGradient>
        <linearGradient id={`${id}-teal`} gradientUnits="userSpaceOnUse" x1="100" x2="38">
          <stop offset="0" stopColor="#d3faf6" />
          <stop offset=".35" stopColor="#2fd0c4" />
          <stop offset="1" stopColor="#2fd0c4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M108 13H42L24 28l18 15h66Z" fill={`url(#${id}-body)`} />
      <path d="M108 13H42L24 28l18 15h66" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="1.4" />
      <path d="M108 18H45.5L33.5 28l12 10H108" fill="none" stroke="#4a3918" />
      <path className="hx-wing__filament" d="M108 28H38" fill="none" stroke={`url(#${id}-teal)`} strokeWidth="1.6" />
      <g fill="none" stroke={`url(#${id}-fade)`} strokeWidth="1.4" strokeLinecap="round">
        <path d="M80 13C66 13 62 3.5 46 3.5c-9 0-16 2-24 5.5" />
        <path d="M80 43c-14 0-18 9.5-34 9.5-9 0-16-2-24-5.5" />
      </g>
      <path d="M9 21l7 7-7 7-7-7Z" fill="#01080f" stroke={`url(#${id}-gold)`} strokeWidth="1.4" />
      <path d="M9 24.5l3.5 3.5L9 31.5 5.5 28Z" fill="#2fd0c4" />
      <path d="M9 24.5V28H5.5Z" fill="#d3faf6" />
    </svg>
  )
}
