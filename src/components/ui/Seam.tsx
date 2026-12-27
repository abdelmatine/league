import { useRef } from 'react'
import { DUR, gsap, prefersReducedMotion, useGSAP } from '../../lib/motion'

/** The border between two sections: a hairline with a gold notch that points up into the section above, and a gem.
 *  Once, as it comes into view, the gem grows and the lines run outward. */
export function Seam() {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap
        .timeline({ defaults: { duration: DUR.slower, ease: 'settle' }, scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true } })
        .from('.seam__gem', { scale: 0 }, 0)
        .from('.seam__notch, .seam__line', { scaleX: 0 }, 0)
    },
    { scope: ref },
  )
  return (
    <div ref={ref} className="seam" aria-hidden="true">
      <span className="seam__line" />
      <span className="seam__line" />
      <svg className="seam__notch" viewBox="0 0 480 40" fill="none">
        <path className="seam__ink" d="M176 39 196 19H284L304 39Z" />
        <path className="seam__gold" d="M0 39H176L196 19H284L304 39H480" />
        <path className="seam__teal" d="M222 2.5H258" />
      </svg>
      <span className="seam__gem" />
    </div>
  )
}
