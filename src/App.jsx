import { useCallback, useEffect, useState } from 'react'
import Backdrop from './components/Backdrop.jsx'
import Drift from './components/Drift.jsx'
import Envelope from './components/Envelope.jsx'
import Letter from './components/Letter.jsx'
import Music from './components/Music.jsx'
import Prelude from './components/Prelude.jsx'

export default function App() {
  const [phase, setPhase] = useState('loading') // loading > prelude > sealed > unfolding > letter
  const [origin, setOrigin] = useState(null)
  const [shower, setShower] = useState(false)
  const [rose, setRose] = useState(true)
  const [burst, setBurst] = useState(false)

  // Hold the curtain until her name can be written in the right hand.
  useEffect(() => {
    const faces = ['Monsieur La Doulaise', 'La Belle Aurore', 'Mrs Saint Delafield', 'IM Fell French Canon']
    const fonts = Promise.all(faces.map((n) => document.fonts.load(`20px "${n}"`))).catch(() => {})
    const limit = new Promise((r) => setTimeout(r, 3000))
    let live = true
    Promise.race([fonts, limit]).then(() => live && setPhase((p) => (p === 'loading' ? 'prelude' : p)))
    return () => { live = false }
  }, [])

  const scatter = useCallback(() => setBurst(true), [])
  const arrive = useCallback(() => setPhase('sealed'), [])
  const wilt = useCallback(() => setRose(false), [])
  const handOver = useCallback((rect) => {
    window.scrollTo(0, 0)
    setOrigin(rect)
    setPhase('unfolding')
  }, [])
  const settled = useCallback(() => setPhase('letter'), [])
  const celebrate = useCallback(() => setShower(true), [])
  const again = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setShower(false)
    setPhase('sealed')
  }, [])

  const reading = phase === 'unfolding' || phase === 'letter'

  return (
    <div className={`app is-${phase}`}>
      <Backdrop />
      {rose && phase !== 'loading' && <Prelude onBloom={scatter} onArrive={arrive} onGone={wilt} />}
      {(phase === 'sealed' || phase === 'unfolding') && <Envelope leaving={phase === 'unfolding'} onOpened={handOver} />}
      {reading && <Letter origin={origin} settled={phase === 'letter'} onSettled={settled} onEnding={celebrate} onAgain={again} />}
      {phase !== 'loading' && <Drift reading={reading} shower={shower} burst={burst} />}
      {phase !== 'loading' && <Music compact={reading} />}
    </div>
  )
}
