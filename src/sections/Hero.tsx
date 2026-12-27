import { useRef } from 'react'
import { heroRig } from '../components/stage/rig'
import { GoldButton, MagicButton } from '../components/ui/Button'
import { Divider } from '../components/ui/Divider'
import { Icon } from '../components/ui/Icon'
import { Tooltip } from '../components/ui/Tooltip'
import { profile } from '../content/profile'
import { onReveal, reach } from '../lib/loader'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion'
import { pause, usePaused } from '../lib/pause'
import { onAnchorClick } from '../lib/scroll'
import { stageSupported, useStageScene } from '../lib/stageStore'
import { stageLater } from '../lib/tiers'
import { heroIntro, heroScroll } from './hero/motion'
import { Poster } from './hero/Poster'
import { Wing } from './hero/Wing'
import './hero/hero.css'

/** Hero. The whole section is the 'home' stage anchor (the canvas renders while any of it is on screen);
 *  the core sits on the [data-core] box, with the CSS poster underneath until the canvas draws.
 *  Everything is readable without JS; the entrance and the scroll pull-back are layered on top. */
export function Hero() {
  const section = useRef<HTMLElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const paused = usePaused()
  useStageScene('home', section)
  useGSAP(
    (_, contextSafe) => {
      const root = section.current!
      heroScroll(root, copy.current!)
      if (!prefersReducedMotion()) gsap.set(heroRig, { intro: 0 }) // the core waits dark under the loader
      reach('app')
      // No 3D yet, or none on this device: nothing to wait for, the poster is the first frame. A deep link still gets
      // the loader's usual wait, so the section it opens has hydrated and takes the first tap.
      if (!location.hash && (stageLater() || !stageSupported())) {
        reach('stage')
        reach('frame')
      }
      // The entrance plays as the loader leaves; after a skip or the failsafe everything is simply in place.
      return onReveal(contextSafe!((intro: boolean) => void (intro ? heroIntro(root) : gsap.set(heroRig, { intro: 1 }))))
    },
    { scope: section },
  )
  return (
    <section ref={section} id="home" tabIndex={-1} aria-labelledby="home-title" className="hx-hero-section">
      <div className="hx-hero-section__core" data-core aria-hidden="true">
        <Poster />
      </div>
      <div ref={copy} className="hx-hero-copy">
        <h1 id="home-title" className="hx-hero hx-gold-text hx-hero-name">
          {profile.name}
        </h1>
        <Divider className="hx-hero-section__rule" />
        <p className="hx-hero-section__title">
          {profile.title.map((part, i, all) => (
            <span key={part}>
              {part}
              {i < all.length - 1 && (
                <>
                  <span className="sr-only">, </span>
                  <i aria-hidden="true" />
                </>
              )}
            </span>
          ))}
        </p>
        <div className="hx-hero-section__ctas">
          <Wing side="left" />
          <MagicButton size="lg" href="#projects" onClick={(e) => onAnchorClick(e, 'projects')}>
            View projects
          </MagicButton>
          <GoldButton size="lg" href="#contact" onClick={(e) => onAnchorClick(e, 'contact')}>
            Contact
          </GoldButton>
          <Wing side="right" />
        </div>
      </div>
      <a className="hx-cue" href="#about" aria-label="Scroll to About" onClick={(e) => onAnchorClick(e, 'about')}>
        Scroll
        <span className="hx-cue__track" aria-hidden="true" />
      </a>
      <div className="hx-hero-section__pause">
        <Tooltip content={paused ? 'Resume motion' : 'Pause motion'}>
          <button type="button" className="hx-iconbtn" aria-pressed={paused} aria-label="Pause motion" onClick={() => pause.set(!paused)}>
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
        </Tooltip>
      </div>
    </section>
  )
}
