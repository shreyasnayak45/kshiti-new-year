/*
 * Every flower, leaf, butterfly and petal on the site is drawn here, in code,
 * and handed to the page as a small self-contained SVG image.
 */

const f = (n) => Number(n.toFixed(1))
const TAU = Math.PI * 2

function seeded(seed) {
  let a = seed * 2654435761
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const PETALS = {
  blush: ['#b06a70', '#d9a19f', '#efcfc7', '#fbece4', '#8d4650'],
  rose: ['#7c3040', '#b56d75', '#d9a19e', '#f0cfc8', '#642132'],
  cream: ['#cf9f88', '#e9cbb6', '#f7e6d7', '#fffaf3', '#a87d62'],
  wine: ['#3f0e1b', '#6d2334', '#94424f', '#bf7c80', '#330a15'],
}
const LAYERS = [
  [1, 6], [0.86, 6], [0.71, 5], [0.56, 5], [0.42, 4], [0.29, 3], [0.18, 3],
]
const LEAF = {
  sage: ['#a39d84', '#8b8770', '#6f6b57'],
  dusk: ['#b9a48f', '#a28c78', '#82705f'],
  gold: ['#cfae74', '#b8935a', '#94713d'],
}

const defs = Object.entries(PETALS)
  .map(([name, c]) =>
    LAYERS.map(
      ([r], i) =>
        `<radialGradient id="${name}${i}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${f(r * 100)}">` +
        `<stop offset=".18" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/>` +
        `<stop offset=".86" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></radialGradient>`,
    ).join(''),
  )
  .join('')

const polar = (r, a) => `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`

function petal(a, w, R, rnd) {
  const h = w / 2
  const tip = R * (0.93 + rnd() * 0.06)
  const l = R * (0.95 + rnd() * 0.05)
  const r = R * (0.95 + rnd() * 0.05)
  return (
    `M${polar(R * 0.12, a - h)}C${polar(R * 0.62, a - h * 1.12)} ${polar(l * 0.97, a - h * 0.98)} ${polar(l, a - h * 0.52)}` +
    `C${polar(l * 1.02, a - h * 0.3)} ${polar(tip * 1.01, a - h * 0.16)} ${polar(tip, a)}` +
    `C${polar(tip * 1.02, a + h * 0.2)} ${polar(r * 1.03, a + h * 0.34)} ${polar(r, a + h * 0.56)}` +
    `C${polar(r * 0.96, a + h)} ${polar(R * 0.6, a + h * 1.12)} ${polar(R * 0.12, a + h)}Z`
  )
}

/* `only` draws a single ring of petals, so a rose can open ring by ring. */
function rose(x, y, size, tone = 'blush', seed = 1, only = null) {
  const rnd = seeded(seed)
  const line = PETALS[tone][4]
  let out = ''
  LAYERS.forEach(([r, n], i) => {
    const R = r * 100
    const start = rnd() * TAU
    for (let k = 0; k < n; k++) {
      const a = start + (k / n) * TAU + (rnd() - 0.5) * 0.25
      const d = petal(a, (TAU / n) * (1.5 + rnd() * 0.25), R * (0.95 + rnd() * 0.08), rnd)
      if (only !== null && only !== i) continue
      const lit = Math.cos(a + 2.2) // light falls from the upper left
      out +=
        `<path d="${d}" transform="translate(1.6 3)" fill="${PETALS[tone][0]}" opacity=".28"/>` +
        `<path d="${d}" fill="url(#${tone}${i})" stroke="${line}" stroke-opacity=".34" stroke-width=".7"/>` +
        `<path d="${d}" fill="${lit > 0 ? '#fff8ee' : line}" opacity="${f(Math.abs(lit) * (lit > 0 ? 2.2 : 1.6)) / 10}"/>`
      if (i < 3) {
        for (let v = -1; v <= 1; v++) {
          const b = a + v * 0.17
          out += `<path d="M${polar(R * 0.55, b)}Q${polar(R * 0.75, b + v * 0.04)} ${polar(R * (0.86 - Math.abs(v) * 0.05), b + v * 0.09)}" stroke="${line}" stroke-width=".5" opacity=".2" fill="none"/>`
        }
      }
    }
  })
  if (only === null || only === LAYERS.length - 1) out += `<path d="M-6 2C-7 -6 4 -8 6 -1C7 5 -1 7 -2 2C-2 -1 2 -2 3 1" stroke="${line}" stroke-width="1.1" stroke-linecap="round" fill="none" opacity=".7"/>`
  return `<g transform="translate(${x} ${y}) rotate(${f(rnd() * 360)}) scale(${size / 100})">${out}</g>`
}

function leaf(x, y, angle, len, tone = 'sage', plump = 0.3) {
  const [a, b, c] = LEAF[tone]
  const w = len * plump
  let veins = ''
  for (let i = 1; i < 6; i++) {
    const p = (i / 6.4) * len
    const s = Math.sin((i / 6.4) * Math.PI) * w * 0.72
    veins += `M${f(p)} 0Q${f(p + len * 0.05)} ${f(-s * 0.6)} ${f(p + len * 0.13)} ${f(-s)}M${f(p)} 0Q${f(p + len * 0.05)} ${f(s * 0.6)} ${f(p + len * 0.13)} ${f(s)}`
  }
  return (
    `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})">` +
    `<path d="M0 0C${f(len * 0.2)} ${f(-w * 1.15)} ${f(len * 0.68)} ${f(-w)} ${f(len)} 0C${f(len * 0.68)} ${f(w)} ${f(len * 0.2)} ${f(w * 1.15)} 0 0Z" fill="${a}"/>` +
    `<path d="M0 0C${f(len * 0.2)} ${f(w * 1.15)} ${f(len * 0.68)} ${f(w)} ${f(len)} 0Q${f(len * 0.5)} ${f(-w * 0.08)} 0 0Z" fill="${b}"/>` +
    `<path d="${veins}" stroke="${c}" stroke-width=".5" opacity=".45" fill="none"/>` +
    `<path d="M0 0Q${f(len * 0.5)} ${f(-w * 0.08)} ${f(len)} 0" stroke="${c}" stroke-width=".9" opacity=".7" fill="none"/></g>`
  )
}

/* A stem from (x0,y0) to (x1,y1), bowed through (cx,cy), carrying paired leaves. */
function sprig([x0, y0, cx, cy, x1, y1], n, size, tone = 'sage', plump = 0.28) {
  const at = (t) => {
    const u = 1 - t
    return [
      u * u * x0 + 2 * u * t * cx + t * t * x1,
      u * u * y0 + 2 * u * t * cy + t * t * y1,
      (Math.atan2(u * (cy - y0) + t * (y1 - cy), u * (cx - x0) + t * (x1 - cx)) * 180) / Math.PI,
    ]
  }
  let out = `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" stroke="${LEAF[tone][2]}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".8"/>`
  for (let i = 0; i < n; i++) {
    const t = 0.16 + (i / n) * 0.8
    const [x, y, a] = at(t)
    const s = size * (1 - t * 0.5)
    out += leaf(x, y, a + (i % 2 ? 48 : -48), s, tone, plump)
  }
  const [x, y, a] = at(1)
  return out + leaf(x, y, a, size * 0.55, tone, plump)
}

/* Baby's breath: hair-fine stems ending in tiny blossoms. */
function mist(x, y, angle, len, seed, colour = '#fff9f0', stem = '#b8935a') {
  const rnd = seeded(seed)
  let lines = ''
  let dots = ''
  for (let i = 0; i < 9; i++) {
    const a = ((angle + (rnd() - 0.5) * 62) * Math.PI) / 180
    const L = len * (0.5 + rnd() * 0.5)
    const ex = x + Math.cos(a) * L
    const ey = y + Math.sin(a) * L
    const b = a + (rnd() - 0.5) * 0.7
    lines += `M${x} ${y}Q${f(x + Math.cos(b) * L * 0.5)} ${f(y + Math.sin(b) * L * 0.5)} ${f(ex)} ${f(ey)}`
    const r = 2.2 + rnd() * 2
    for (let k = 0; k < 5; k++) {
      const q = (k / 5) * TAU + rnd()
      dots += `<circle cx="${f(ex + Math.cos(q) * r)}" cy="${f(ey + Math.sin(q) * r)}" r="${f(r * 0.78)}" fill="${colour}" stroke="#d2aa9c" stroke-width=".4"/>`
    }
    dots += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(r * 0.45)}" fill="#c79a55"/>`
  }
  return `<path d="${lines}" stroke="${stem}" stroke-width=".7" fill="none" opacity=".75"/>${dots}`
}

function bud(x, y, angle, s, tone = 'rose') {
  const c = PETALS[tone]
  return (
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s / 40})">` +
    `<path d="M0 0C-17 -8 -17 -32 -2 -42C14 -34 17 -9 0 0Z" fill="${c[1]}"/>` +
    `<path d="M0 0C-18 -10 -15 -30 -7 -37C-2 -26 6 -14 0 0Z" fill="${c[2]}"/>` +
    `<path d="M0 0C15 -8 17 -27 7 -37C5 -24 -4 -14 0 0Z" fill="${c[1]}" stroke="${c[4]}" stroke-width=".6" stroke-opacity=".5"/>` +
    `<path d="M-7 -37C-3 -30 3 -30 7 -37" stroke="${c[4]}" stroke-width=".7" fill="none" opacity=".5"/>` +
    `<path d="M0 3C-8 0 -13 -8 -13 -17C-7 -13 -2 -8 0 -3C3 -9 7 -13 13 -16C13 -8 8 0 0 3Z" fill="${LEAF.sage[1]}"/></g>`
  )
}

/* A few broad leaves tucked behind a bloom. */
const tuck = (x, y, r, angles, tone = 'sage') =>
  angles.map((a) => leaf(x + Math.cos((a * Math.PI) / 180) * r * 0.6, y + Math.sin((a * Math.PI) / 180) * r * 0.6, a, r * 1.05, tone, 0.34)).join('')

const PAD = 26
const uri = (w, h, body) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w + PAD * 2}" height="${h + PAD * 2}" viewBox="${-PAD} ${-PAD} ${w + PAD * 2} ${h + PAD * 2}"><defs>${defs}</defs>${body}</svg>`,
  )

/* ---- Finished pieces -------------------------------------------------- */

/* Grows down and to the left from the top-right corner of the sheet. */
export const cornerSpray = uri(
  460, 460,
  sprig([330, 110, 210, 40, 40, 74], 9, 50, 'sage') +
    sprig([350, 120, 400, 260, 372, 430], 9, 48, 'dusk') +
    sprig([330, 130, 240, 170, 176, 262], 6, 42, 'gold', 0.2) +
    mist(300, 130, 158, 170, 4) + mist(340, 160, 112, 170, 9) +
    `<path d="M320 130Q220 130 128 158" stroke="#8b8770" stroke-width="1.4" fill="none"/>` + bud(130, 158, -106, 36) +
    `<path d="M350 160Q340 260 296 330" stroke="#8b8770" stroke-width="1.4" fill="none"/>` + bud(297, 328, 206, 32, 'blush') +
    tuck(338, 98, 74, [-70, -20, 170, 100]) + tuck(382, 196, 50, [20, 70, 150], 'dusk') + tuck(258, 92, 46, [-120, 150], 'sage') +
    rose(258, 92, 46, 'cream', 5) + rose(382, 196, 50, 'rose', 8) + rose(338, 98, 74, 'blush', 3),
)

/* Small cluster that rests on the lower-left corner of the portrait. */
export const portraitSpray = uri(
  340, 300,
  sprig([120, 170, 200, 220, 322, 214], 8, 40, 'sage') +
    sprig([110, 160, 40, 90, 44, 12], 7, 40, 'dusk') +
    sprig([120, 180, 90, 250, 150, 290], 5, 34, 'gold', 0.2) +
    mist(130, 160, -48, 120, 12) + mist(150, 190, 6, 130, 15) +
    `<path d="M130 160Q180 150 222 164" stroke="#8b8770" stroke-width="1.3" fill="none"/>` + bud(222, 165, 98, 30, 'blush') +
    tuck(112, 186, 58, [-75, 125, 170]) + tuck(168, 206, 36, [60, -40], 'dusk') + tuck(66, 152, 38, [200, 250], 'dusk') +
    rose(66, 152, 38, 'cream', 21) + rose(168, 206, 36, 'blush', 14) + rose(112, 186, 58, 'wine', 11),
)

/* The wide garland from which the year grows at the end. */
export const garland = uri(
  1000, 320,
  sprig([400, 190, 230, 250, 24, 150], 13, 58, 'sage') +
    sprig([600, 190, 770, 250, 976, 150], 13, 58, 'sage') +
    sprig([420, 200, 270, 310, 110, 274], 9, 48, 'dusk') +
    sprig([580, 200, 730, 310, 890, 274], 9, 48, 'dusk') +
    sprig([360, 170, 260, 110, 170, 90], 6, 40, 'gold', 0.2) +
    sprig([640, 170, 740, 110, 830, 90], 6, 40, 'gold', 0.2) +
    mist(330, 190, 196, 170, 31) + mist(670, 190, -16, 170, 32) + mist(440, 230, 112, 90, 33) + mist(560, 230, 68, 90, 34) +
    `<path d="M320 200Q250 180 206 196M680 200Q750 180 794 196" stroke="#8b8770" stroke-width="1.5" fill="none"/>` +
    bud(208, 195, -98, 38) + bud(792, 195, 98, 38) +
    tuck(502, 188, 78, [-128, -52, -90]) + tuck(382, 192, 62, [-140, -80, 130], 'dusk') + tuck(622, 190, 60, [-40, -100, 50], 'dusk') + tuck(300, 206, 46, [-110, 160, 110]) + tuck(702, 208, 48, [-70, 20, 70]) +
    rose(300, 206, 46, 'cream', 41) + rose(702, 208, 48, 'blush', 42) +
    rose(382, 192, 62, 'rose', 43) + rose(622, 190, 60, 'cream', 44) + rose(446, 236, 40, 'blush', 45) + rose(560, 240, 38, 'wine', 46) +
    rose(502, 188, 78, 'blush', 47),
)

/* Quiet corner drawing on the front of the envelope. */
export const envelopeSpray = uri(
  300, 260,
  sprig([70, 190, 150, 220, 280, 206], 8, 38, 'dusk') +
    sprig([60, 180, 30, 100, 62, 14], 7, 38, 'dusk') +
    mist(80, 180, -44, 130, 51) +
    `<path d="M80 180Q130 150 158 116" stroke="#8b8770" stroke-width="1.3" fill="none"/>` + bud(157, 118, 38, 30, 'rose') +
    tuck(66, 184, 48, [-60, 120, 180]) + tuck(116, 206, 32, [50, -30], 'dusk') +
    rose(116, 206, 32, 'cream', 52) + rose(66, 184, 48, 'rose', 53),
)

/* The rose that opens at the very beginning: seven rings and its leaves. */
export const bloom = LAYERS.map((_, i) => uri(240, 240, rose(120, 120, 100, 'wine', 72, i)))
export const bloomLeaves = uri(
  400, 400,
  sprig([200, 200, 120, 90, 24, 96], 8, 52, 'dusk') + sprig([200, 200, 300, 110, 380, 128], 8, 52, 'dusk') + sprig([200, 200, 170, 320, 96, 372], 7, 48, 'gold', 0.2) +
    mist(220, 230, 48, 170, 73) + mist(180, 180, -112, 170, 74) +
    tuck(200, 200, 104, [-152, -96, -30, 24, 84, 150]),
)

export const stampRose = uri(
  160, 190,
  `<path d="M80 92Q88 140 72 184" stroke="#6f6b57" stroke-width="2.4" fill="none"/>` +
    leaf(82, 130, -28, 52) + leaf(80, 148, 208, 50) + leaf(80, 100, 160, 52) + leaf(84, 104, 12, 50) +
    rose(80, 72, 52, 'wine', 61),
)

/* Repeating lining inside the envelope: gold foil line-work on burgundy. */
export const lining = (() => {
  const motif = (x, y, r) => {
    let d = ''
    for (let i = 0; i < 6; i++) {
      const k = (i % 2 ? 1 : -1) * (8 + i)
      d += `M0 ${18 - i * 9}q${k * 0.6} -10 ${k * 1.5} -11q${-k * 0.3} 9 ${-k * 1.5} 11`
    }
    return (
      `<g transform="translate(${x} ${y}) rotate(${r})" fill="none" stroke="#d9b679" stroke-width="1" stroke-linecap="round">` +
      `<path d="M0 34V-36${d}"/><circle cy="-42" r="6"/><circle cy="-42" r="2.6"/><path d="M-6 -42a6 6 0 0 1 9 -5M6 -42a6 6 0 0 1 -9 5"/></g>`
    )
  }
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="140" viewBox="0 0 120 140"><g opacity=".62">` +
        motif(30, 42, -18) + motif(90, 112, 18) +
        `<g fill="#e3c48d"><circle cx="86" cy="34" r="1.5"/><circle cx="66" cy="66" r="1.2"/><circle cx="26" cy="106" r="1.5"/><circle cx="104" cy="58" r="1.1"/></g></g></svg>`,
    )
  )
})()

/* Right half of a butterfly; the left is the same drawing mirrored. */
export const WING = { w: 72, h: 112, y: 62 }
export const wing = (() => {
  const fore = 'M0 -4C7 -34 33 -59 58 -56C69 -54 63 -34 53 -20C44 -8 22 0 0 3Z'
  const hind = 'M0 0C18 2 41 1 45 16C48 31 37 45 26 44C15 42 6 22 0 9Z'
  const dots = [[57, -48], [58, -40], [55, -31], [50, -23], [43, 18], [41, 28], [35, 36]]
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="224" viewBox="0 -62 72 112"><defs>` +
        `<radialGradient id="a" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="74"><stop offset=".05" stop-color="#8f4450"/><stop offset=".3" stop-color="#d79c98"/><stop offset=".68" stop-color="#f6ded2"/><stop offset=".84" stop-color="#d9a39c"/><stop offset="1" stop-color="#7c3040"/></radialGradient></defs>` +
        `<path d="${hind}" fill="url(#a)" stroke="#6b2435" stroke-width="1.1"/>` +
        `<path d="M0 3Q24 8 42 18M0 4Q22 16 37 34M0 5Q12 24 25 42" stroke="#6b2435" stroke-width=".5" opacity=".5" fill="none"/>` +
        `<path d="${fore}" fill="url(#a)" stroke="#6b2435" stroke-width="1.2"/>` +
        `<path d="M0 -2Q24 -32 56 -54M0 -1Q30 -24 60 -42M0 0Q30 -16 56 -28M0 1Q26 -8 48 -14M22 -26Q32 -24 38 -30" stroke="#6b2435" stroke-width=".5" opacity=".5" fill="none"/>` +
        dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fbeedd"/>`).join('') +
        `</svg>`,
    )
  )
})()

/* Loose rose petals for the drifting layer. */
export const petals = ['blush', 'rose', 'cream', 'blush', 'wine'].map((tone, i) => {
  const c = PETALS[tone]
  const shape = [
    'M32 60C10 52 2 30 12 14C20 3 28 8 33 10C40 5 52 6 56 18C60 36 50 54 32 60Z',
    'M30 61C14 48 8 26 20 10C30 0 46 6 52 20C56 36 46 54 30 61Z',
  ][i % 2]
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><defs><linearGradient id="p" x1=".5" y1="1" x2=".4" y2="0"><stop offset="0" stop-color="${c[0]}"/><stop offset=".4" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient></defs>` +
        `<path d="${shape}" fill="url(#p)"/><path d="M31 57Q28 34 24 16M32 57Q35 34 34 14M33 56Q44 38 47 20" stroke="${c[4]}" stroke-width=".7" opacity=".22" fill="none"/></svg>`,
    )
  )
})

/* Leaf shadows that fall across the table from an unseen window. */
export const shade = (() => {
  const s = (p, n, z) => sprig(p, n, z, 'sage', 0.32).replace(/(fill|stroke)="#[0-9a-f]+"/g, '$1="#5b2a2c"')
  return uri(900, 900, s([900, 0, 520, 160, 120, 90], 13, 150) + s([900, 120, 600, 420, 330, 640], 12, 140) + s([880, 300, 840, 620, 700, 880], 10, 130))
})()
