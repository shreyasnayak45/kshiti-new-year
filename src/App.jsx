import { useCallback, useEffect, useState } from 'react'
import Backdrop from './components/Backdrop.jsx'
import Drift from './components/Drift.jsx'
import Envelope from './components/Envelope.jsx'
import Letter from './components/Letter.jsx'
import Music from './components/Music.jsx'

export default function App() {
  const [phase, setPhase] = useState('loading') // loading > sealed > unfolding > letter
  const [origin, setOrigin] = useState(null)
  const [shower, setShower] = useState(false)

  // Hold the curtain until her name can be written in the right hand.
  useEffect(() => {
    const faces = ['Monsieur La Doulaise', 'La Belle Aurore', 'Mrs Saint Delafield', 'IM Fell French Canon']
    const fonts = Promise.all(faces.map((n) => document.fonts.load(`20px "${n}"`))).catch(() => {})
    const limit = new Promise((r) => setTimeout(r, 3000))
    let live = true
    Promise.race([fonts, limit]).then(() => live && setPhase((p) => (p === 'loading' ? 'sealed' : p)))
    return () => { live = false }
  }, [])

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
      {(phase === 'sealed' || phase === 'unfolding') && <Envelope leaving={phase === 'unfolding'} onOpened={handOver} />}
      {reading && <Letter origin={origin} settled={phase === 'letter'} onSettled={settled} onEnding={celebrate} onAgain={again} />}
      {phase !== 'loading' && <Drift reading={reading} shower={shower} />}
      {phase !== 'loading' && <Music compact={reading} />}
    </div>
  )
}
