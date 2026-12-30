import { useEffect, useLayoutEffect, useRef } from 'react'
import { content } from '../content.js'
import { cornerSpray, garland, portraitSpray } from '../art.js'
import { play, useSeen } from '../motion.js'
import Butterfly from './Butterfly.jsx'
import Ink from './Ink.jsx'

/* His hearts and sparkle, drawn with the same pen instead of as emoji. */
const Heart = ({ className = '' }) => (
  <svg className={`pen-heart ${className}`} viewBox="0 0 40 36" role="img" aria-label="love">
    <path pathLength="1" d="M20 32C10 25 3 18 4 10.500C5 4 13 2.500 17 7C18.500 8.600 19.400 10.500 20 12.500C20.800 8 24.500 3 30 4C37 5.500 37.500 13 33 19C29.500 24 24.500 28 18.500 33" />
  </svg>
)
const Sparkle = () => (
  <svg className="sparkle" viewBox="0 0 60 60" aria-hidden="true">
    <path d="M26 6C27 22 30 27 46 30C30 33 27 38 26 54C25 38 22 33 6 30C22 27 25 22 26 6Z" />
    <path d="M49 6C49.500 12 50.500 13.500 56 15C50.500 16.500 49.500 18 49 24C48.500 18 47.500 16.500 42 15C47.500 13.500 48.500 12 49 6Z" />
  </svg>
)

function Portrait({ ready }) {
  const { src, alt, tint } = content.photo
  return (
    <figure className={`portrait${ready ? ' is-in' : ''}`}>
      <div className="portrait-under" />
      <div className="portrait-frame">
        <div className="portrait-photo">
          <img src={src} alt={alt} />
          {tint && <i className="portrait-tint" style={{ left: `${tint.x}%`, top: `${tint.y}%`, width: `${tint.w}%`, height: `${tint.h}%` }} />}
          <i className="portrait-warmth" />
        </div>
      </div>
      <img className="portrait-spray" src={portraitSpray} alt="" />
      <Butterfly className="portrait-guest" />
    </figure>
  )
}

function Ending({ ready, onEnding, onAgain }) {
  const ref = useRef(null)
  const seen = useSeen(ref, ready, '0px', 0.3)
  useEffect(() => { if (seen) onEnding() }, [seen, onEnding])
  return (
    <section className={`ending${seen ? ' is-in' : ''}`} ref={ref}>
      <h2 className="wish">
        <span className="wish-words">
          {content.wish.split(' ').map((w, i) => <span key={i} style={{ '--i': i }}>{w} </span>)}
        </span>
        <span className="wish-year"><span className="foil">{content.year}</span><Sparkle /></span>
      </h2>
      <img className="garland" src={garland} alt="" />
      <p className="closing">{content.closing}</p>
      <p className="signature"><span>{content.from}</span><Heart /></p>
      <button className="again" onClick={onAgain}>{content.again}</button>
    </section>
  )
}

export default function Letter({ origin, settled, onSettled, onEnding, onAgain }) {
  const sheet = useRef(null)
  const heading = useRef(null)

  // The card drawn from the envelope becomes this page: start exactly where
  // the card was, then unfold to full size.
  useLayoutEffect(() => {
    const el = sheet.current
    if (!origin) {
      play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease' }).then(onSettled)
      return
    }
    const to = el.getBoundingClientRect()
    const s = origin.width / to.width
    const fold = Math.max(0, to.height - origin.height / s)
    const full = Math.max(0, to.height - window.innerHeight * 1.1)
    const a = el.animate(
      [
        { transform: `translate(${origin.left - to.left}px, ${origin.top - to.top}px) scale(${s})`, clipPath: `inset(-80px -80px ${fold}px -80px)` },
        { transform: 'translate(0,0) scale(1)', clipPath: `inset(-80px -80px ${full}px -80px)` },
      ],
      { duration: 1700, easing: 'cubic-bezier(.62,0,.16,1)', fill: 'both' },
    )
    a.finished.then(() => { a.cancel(); onSettled() }).catch(() => {})
    return () => a.cancel()
  }, []) // eslint-disable-line

  useEffect(() => { if (settled) heading.current?.focus({ preventScroll: true }) }, [settled])

  return (
    <main className={`letter${settled ? ' is-settled' : ''}`}>
      <article className="sheet" ref={sheet}>
        <div className="sheet-paper" />
        <img className="corner" src={cornerSpray} alt="" />
        <div className="spread">
          <Portrait ready={settled} />
          <div className="writing">
            <div ref={heading} tabIndex={-1} className="salutation">
              <Ink as="h2" text={content.salutation} ready={settled} pace={420}><Heart /></Ink>
            </div>
            {content.letter.map((p, i) => (
              <Ink key={i} text={p.large ?? p} className={p.large ? 'large' : ''} ready={settled} />
            ))}
          </div>
        </div>
        <Ending ready={settled} onEnding={onEnding} onAgain={onAgain} />
      </article>
    </main>
  )
}
