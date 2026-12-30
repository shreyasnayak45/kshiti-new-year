import { useEffect, useMemo, useRef, useState } from 'react'
import { prefersStill, useSeen } from '../motion.js'

const PACE = 62 // milliseconds per word
let penFree = 0 // when the pen finishes its current line

/*
 * Text that is written rather than shown: each word is drawn left to right,
 * and paragraphs wait for one another as though a single pen were moving.
 */
export default function Ink({ text, as: Tag = 'p', className = '', ready, pace = PACE, children }) {
  const ref = useRef(null)
  const seen = useSeen(ref, ready)
  const [state, setState] = useState(() => (prefersStill() ? 'dry' : 'blank'))

  const words = useMemo(() => {
    let marked = false
    let run = 0
    return text.split(' ').map((raw, i) => {
      if (raw.startsWith('*')) { marked = true; run = 0 }
      const word = { text: raw.replaceAll('*', ''), marked, run: run++ }
      if (raw.endsWith('*')) marked = false
      // The small unevenness of a real hand.
      const n = Math.sin(i * 12.9898 + text.length * 7.233) * 43758.5453
      word.wobble = n - Math.floor(n) - 0.5
      return word
    })
  }, [text])

  useEffect(() => {
    if (!seen || state !== 'blank') return
    const now = performance.now()
    const start = Math.min(Math.max(now, penFree), now + 2400)
    const length = words.length * pace + 500
    penFree = start + length * 0.9
    const a = setTimeout(() => setState('writing'), start - now)
    return () => clearTimeout(a)
  }, [seen]) // eslint-disable-line

  useEffect(() => {
    if (state !== 'writing') return
    const b = setTimeout(() => setState('dry'), words.length * pace + 1500)
    return () => clearTimeout(b)
  }, [state, words, pace])

  // Words that share an underline are grouped so the stroke runs beneath them all.
  const out = []
  words.forEach((w, i) => {
    const node = (
      <span key={i} className="w" style={{ '--d': `${i * pace}ms`, '--y': `${(w.wobble * 2.2).toFixed(2)}px`, '--r': `${(w.wobble * 0.9).toFixed(2)}deg` }}>{w.text}</span>
    )
    if (w.marked && w.run > 0) out[out.length - 1].nodes.push(' ', node)
    else out.push({ marked: w.marked, nodes: [node], i })
  })

  return (
    <Tag ref={ref} className={`ink ${state} ${className}`}>
      {out.map((g, k) => (
        <span key={k} className={g.marked ? 'mark' : undefined} style={g.marked ? { '--d': `${(g.i + g.nodes.length) * pace + 350}ms` } : undefined}>
          {g.nodes}
          {g.marked && (
            <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M3 7C40 2 88 4 118 5S176 4 197 3C170 6 150 8 128 10" /></svg>
          )}
          {k < out.length - 1 ? ' ' : ''}
        </span>
      ))}
      {children}
    </Tag>
  )
}
