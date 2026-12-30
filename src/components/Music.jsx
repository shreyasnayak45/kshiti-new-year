import { useEffect, useRef, useState } from 'react'

const LEVEL = 0.6

export default function Music({ compact }) {
  const [on, setOn] = useState(false)
  const [begun, setBegun] = useState(false)
  const audio = useRef(null)
  const fade = useRef(0)

  function fadeTo(level, then) {
    cancelAnimationFrame(fade.current)
    const a = audio.current
    const from = a.volume
    const t0 = performance.now()
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1400))
      a.volume = from + (level - from) * k
      if (k < 1) fade.current = requestAnimationFrame(step)
      else then?.()
    }
    fade.current = requestAnimationFrame(step)
  }

  // Resolves to false when the browser is still waiting for a first touch.
  async function start() {
    try {
      await audio.current.play()
      setOn(true)
      setBegun(true)
      fadeTo(LEVEL)
      return true
    } catch {
      return false
    }
  }

  function toggle() {
    if (!on) return start()
    setOn(false)
    fadeTo(0, () => audio.current.pause())
  }

  // Fetched while the rosebud waits, so the first note is ready for her touch.
  useEffect(() => {
    const a = new Audio()
    a.preload = 'auto'
    a.loop = true
    a.volume = 0
    a.src = '/music.m4a'
    a.load()
    audio.current = a
    return () => { cancelAnimationFrame(fade.current); a.pause() }
  }, [])

  // Browsers refuse sound until the page has been touched, so the music begins
  // as the rose opens. Any later touch tries again if that one was refused.
  useEffect(() => {
    const signs = ['pointerup', 'touchend', 'click', 'keydown', 'music:begin']
    const stop = () => signs.forEach((n) => document.removeEventListener(n, begin, true))
    async function begin(e) {
      if (e.target.closest?.('.music')) return stop() // her own choice wins
      if (await start()) stop()
    }
    signs.forEach((n) => document.addEventListener(n, begin, true))
    return stop
  }, []) // eslint-disable-line

  // Fall silent when she locks her phone or switches away.
  useEffect(() => {
    const onHide = () => {
      if (!audio.current || !on) return
      if (document.hidden) audio.current.pause()
      else audio.current.play().then(() => fadeTo(LEVEL)).catch(() => setOn(false))
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [on])

  // Before the music has begun there is only the rose to touch. If sound
  // never started, the button appears with the letter so she can still ask.
  if (!begun && !compact) return null

  return (
    <button className={`music${on ? ' is-on' : ''}${compact ? ' is-compact' : ''}`} onClick={toggle} aria-label={on ? 'Music playing, tap to pause' : 'Play music'}>
      <span className="music-label">{on ? 'Music playing' : 'Play music'}</span>
      <span className="music-bars" aria-hidden="true"><i /><i /><i /><i /></span>
    </button>
  )
}
