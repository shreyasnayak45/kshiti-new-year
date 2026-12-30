import { useState } from 'react'
import { bloom, bloomLeaves } from '../art.js'
import { content } from '../content.js'
import { prefersStill, wait } from '../motion.js'

const CLOSED = 0.44 // how tightly the bud is held, as a share of the open rose
const RADII = [1, 0.86, 0.71, 0.56, 0.42, 0.29, 0.18]

/*
 * Before anything else, a rosebud. Her touch opens it, and because browsers
 * only allow sound after a touch, that is also the moment the music begins.
 */
export default function Prelude({ onBloom, onArrive, onGone }) {
  const [open, setOpen] = useState(false)

  async function touch() {
    if (open) return
    setOpen(true)
    document.dispatchEvent(new Event('music:begin'))
    const still = prefersStill()
    await wait(still ? 0 : 650)
    onBloom()
    await wait(still ? 0 : 2050)
    onArrive()
    await wait(still ? 0 : 1500)
    onGone()
  }

  return (
    <section className={`prelude${open ? ' is-open' : ''}`}>
      <button className="rosebud" onClick={touch} disabled={open} aria-label={`${content.prelude}, ${content.preludeNote}`}>
        <span className="rosebud-glow" />
        <span className="rosebud-breath">
          <img className="rosebud-leaves" src={bloomLeaves} alt="" />
          {bloom.map((src, i) => (
            <img key={i} className="ring" src={src} alt="" style={{ '--closed': ((CLOSED - i * 0.045) / RADII[i]).toFixed(3), '--turn': `${-74 + i * 9}deg`, '--d': `${(bloom.length - 1 - i) * 95}ms` }} />
          ))}
        </span>
      </button>
      <p className="prelude-words" aria-hidden="true">{content.prelude}<small>{content.preludeNote}</small></p>
    </section>
  )
}
