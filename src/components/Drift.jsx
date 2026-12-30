import { useEffect, useRef } from 'react'
import { petals as petalArt, wing as wingArt, WING } from '../art.js'
import { prefersStill } from '../motion.js'

const load = (src) => { const i = new Image(); i.src = src; return i }
const rand = (a, b) => a + Math.random() * (b - a)

/* Falling petals and wandering butterflies, painted on one light canvas. */
export default function Drift({ reading, shower, burst }) {
  const canvas = useRef(null)
  const mood = useRef({})
  mood.current.reading = reading

  useEffect(() => {
    if (prefersStill()) return
    const c = canvas.current
    const ctx = c.getContext('2d')
    const art = petalArt.map(load)
    const wing = load(wingArt)
    let W, H, small
    const size = () => {
      const d = Math.min(2, window.devicePixelRatio || 1)
      W = window.innerWidth
      H = window.innerHeight
      small = W < 700
      c.width = W * d
      c.height = H * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
    }
    size()
    window.addEventListener('resize', size)

    // While she reads, petals keep mostly to the margins.
    const column = () => {
      if (!mood.current.reading || Math.random() < 0.2) return rand(-0.05, 1.05) * W
      const edge = small ? 0.12 : 0.17
      return (Math.random() < 0.5 ? rand(-0.03, edge) : rand(1 - edge, 1.03)) * W
    }
    const petal = (first, extra) => ({
      extra,
      img: art[(Math.random() * art.length) | 0],
      x: extra ? rand(0, 1) * W : column(),
      y: first ? rand(-0.1, 1) * H : extra ? rand(-0.9, -0.05) * H : -30,
      s: rand(11, small ? 19 : 26),
      vy: rand(15, 32) * (extra ? 1.7 : 1),
      sway: rand(12, 34), f: rand(0.25, 0.6), p: rand(0, 7),
      a: rand(0, 7), va: rand(-0.5, 0.5), tumble: rand(0.5, 1.3),
      o: rand(0.55, 0.92),
    })
    let fall = Array.from({ length: small ? 11 : 20 }, () => petal(true))
    mood.current.shower = () => { fall = fall.concat(Array.from({ length: small ? 26 : 48 }, () => petal(false, true))) }

    // Petals thrown gently outward as the rose opens.
    mood.current.burst = () => {
      fall = fall.concat(Array.from({ length: small ? 20 : 30 }, () => {
        const a = rand(0, Math.PI * 2)
        const v = rand(90, small ? 300 : 460)
        return { ...petal(false, true), x: W / 2 + Math.cos(a) * 50, y: H * 0.46 + Math.sin(a) * 50, kx: Math.cos(a) * v, ky: Math.sin(a) * v - 50 }
      }))
    }

    const flies = Array.from({ length: small ? 1 : 2 }, (_, i) => ({
      x: i ? W * 1.1 : -60, y: H * rand(0.2, 0.6), vx: 0, vy: 0, tx: W * rand(0.2, 0.8), ty: H * rand(0.15, 0.5),
      s: rand(0.3, 0.4) * (small ? 0.85 : 1), p: rand(0, 9), a: 0, wait: i * 6,
    }))

    // As the letter opens, clear the air in front of the words.
    const margin = (x) => x < W * (small ? 0.1 : 0.16) || x > W * (small ? 0.9 : 0.84)
    mood.current.part = () => {
      for (const p of fall) if (!margin(p.x)) p.leaving = true
      for (const b of flies) { b.tx = W * (b.x < W / 2 ? 0.05 : 0.95); b.ty = H * rand(0.2, 0.6); b.hurry = 2.6 }
    }

    let last = performance.now()
    let t = 0
    let raf
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt
      ctx.clearRect(0, 0, W, H)

      const breeze = Math.sin(t * 0.21) * 9
      fall = fall.filter((p) => !(p.extra && p.y > H + 40))
      for (const p of fall) {
        p.y += p.vy * dt
        p.x += (breeze + Math.cos(t * p.f * 2 + p.p) * p.sway) * dt
        if (p.kx) {
          p.x += p.kx * dt
          p.y += p.ky * dt
          const drag = Math.exp(-1.5 * dt)
          p.kx *= drag
          p.ky *= drag
        }
        p.a += p.va * dt
        if (p.y > H + 40 && !p.extra) Object.assign(p, petal(false))
        if (p.leaving && (p.o -= dt * 0.7) <= 0) Object.assign(p, petal(true), { leaving: false, x: column() })
        if (!p.img.complete) continue
        ctx.save()
        ctx.globalAlpha = p.o
        ctx.translate(p.x, p.y)
        ctx.rotate(p.a)
        ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(t * p.tumble + p.p)))
        ctx.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s)
        ctx.restore()
      }

      for (const b of flies) {
        if ((b.wait -= dt) > 0) continue
        const dx = b.tx - b.x
        const dy = b.ty - b.y
        const d = Math.hypot(dx, dy)
        if (d < 50) {
          const side = b.x < W / 2 // while she reads, each keeps to its own margin
          b.tx = mood.current.reading ? W * (side ? rand(-0.08, 0.14) : rand(0.86, 1.08)) : W * rand(0.04, 0.96)
          b.ty = H * rand(0.08, 0.86)
        }
        b.hurry = Math.max(1, (b.hurry || 1) - dt * 0.4)
        b.vx += ((dx / (d || 1)) * 62 * b.hurry - b.vx) * dt * 0.9
        b.vy += ((dy / (d || 1)) * 62 * b.hurry - b.vy) * dt * 0.9
        b.x += (b.vx + Math.sin(t * 1.9 + b.p) * 24) * dt
        b.y += (b.vy + Math.cos(t * 2.7 + b.p) * 30) * dt
        const want = Math.max(-0.95, Math.min(0.95, b.vx / 58)) + Math.sin(t * 1.9 + b.p) * 0.14
        b.a += (want - b.a) * dt * 2
        const glide = Math.max(0, Math.sin(t * 0.8 + b.p)) ** 3
        const flap = 0.22 + 0.78 * Math.abs(Math.cos((t * (1 - glide * 0.0) + b.p) * 9))
        const open = flap * (1 - glide * 0.6) + glide * 0.6 * 0.9
        if (!wing.complete) continue
        ctx.save()
        ctx.globalAlpha = 0.95
        ctx.translate(b.x, b.y)
        ctx.rotate(b.a)
        ctx.scale(b.s, b.s)
        for (const side of [1, -1]) {
          ctx.save()
          ctx.scale(side * open, 1)
          ctx.drawImage(wing, 0, -WING.y, WING.w, WING.h)
          ctx.restore()
        }
        ctx.fillStyle = '#4b1c28'
        ctx.beginPath()
        ctx.ellipse(0, 0, 2.6, 24, 0, 0, 7)
        ctx.fill()
        ctx.strokeStyle = '#4b1c28'
        ctx.lineWidth = 1.3
        ctx.beginPath()
        ctx.moveTo(0, -20); ctx.quadraticCurveTo(-4, -42, -14, -50)
        ctx.moveTo(0, -20); ctx.quadraticCurveTo(4, -42, 14, -50)
        ctx.stroke()
        ctx.restore()
      }
    }
    const visible = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame) }
    }
    visible()
    document.addEventListener('visibilitychange', visible)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
      document.removeEventListener('visibilitychange', visible)
    }
  }, [])

  useEffect(() => { if (reading) mood.current.part?.() }, [reading])
  useEffect(() => { if (burst) mood.current.burst?.() }, [burst])
  useEffect(() => { if (shower) mood.current.shower?.() }, [shower])

  return <canvas ref={canvas} className="drift" aria-hidden="true" />
}
