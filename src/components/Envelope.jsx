import { useRef, useState } from 'react'
import { content } from '../content.js'
import { envelopeSpray, lining, stampRose } from '../art.js'
import { play, prefersStill, wait } from '../motion.js'
import Butterfly from './Butterfly.jsx'

const liningStyle = { backgroundImage: `url("${lining}")` }

function Stamp() {
  const holes = []
  for (let x = 0; x <= 100; x += 10) holes.push([x, 0], [x, 120])
  for (let y = 10; y < 120; y += 10) holes.push([0, y], [100, y])
  return (
    <svg className="stamp" viewBox="-2 -2 104 124">
      <mask id="perf">
        <rect width="100" height="120" fill="#fff" />
        {holes.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.1" />)}
      </mask>
      <g mask="url(#perf)">
        <rect width="100" height="120" fill="#fdf7ec" />
        <rect x="9" y="9" width="82" height="102" fill="#f0d9cf" />
        <rect x="11.5" y="11.5" width="77" height="97" fill="none" stroke="#b08a4c" strokeWidth=".7" />
        <image href={stampRose} x="15" y="8" width="70" height="80" />
        <text x="50" y="102" textAnchor="middle">{content.year}</text>
      </g>
    </svg>
  )
}

function Postmark() {
  return (
    <svg className="postmark" viewBox="0 0 220 100">
      <g fill="none" stroke="currentColor" strokeWidth="1.3">
        <circle cx="50" cy="50" r="44" /><circle cx="50" cy="50" r="27" />
        {[26, 38, 50, 62, 74].map((y) => (
          <path key={y} d={`M98 ${y}q10 -7 20 0t20 0t20 0t20 0t20 0t20 0`} />
        ))}
      </g>
      <path id="pm-arc" d="M17 50a33 33 0 0 1 66 0" fill="none" />
      <text><textPath href="#pm-arc" startOffset="50%" textAnchor="middle">{content.postmark}</textPath></text>
      <path d="M50 62C40 55 39 48 43.500 45c3-2 5.500 0 6.500 2.500c1-2.500 3.500-4.500 6.500-2.500c4.500 3 3.500 10-6.500 17Z" fill="currentColor" />
    </svg>
  )
}

function Seal() {
  return (
    <svg className="seal" viewBox="0 0 200 200">
      <defs>
        <radialGradient id="wax" cx=".36" cy=".3" r=".85">
          <stop offset="0" stopColor="#a63f52" /><stop offset=".5" stopColor="#7d2639" /><stop offset="1" stopColor="#4f1220" />
        </radialGradient>
        <filter id="melt" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="h" />
          <feSpecularLighting in="h" surfaceScale="5" specularConstant=".62" specularExponent="22" lightingColor="#ffd9cf" result="s">
            <fePointLight x="40" y="10" z="150" />
          </feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="s" />
          <feComposite in="SourceGraphic" in2="s" operator="arithmetic" k2="1" k3="1" />
        </filter>
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <path d="M100 14C124 10 138 24 154 34C174 46 186 64 184 90C183 112 188 128 172 150C158 170 138 178 116 184C94 190 70 186 50 172C30 160 18 142 15 118C12 96 12 74 28 54C42 36 56 28 72 20C82 14 90 15 100 14Z" transform="translate(4 10)" fill="#3a0e18" opacity=".45" filter="url(#soft)" />
      <path d="M100 14C124 10 138 24 154 34C174 46 186 64 184 90C183 112 188 128 172 150C158 170 138 178 116 184C94 190 70 186 50 172C30 160 18 142 15 118C12 96 12 74 28 54C42 36 56 28 72 20C82 14 90 15 100 14Z" fill="url(#wax)" filter="url(#melt)" />
      <circle cx="100" cy="100" r="62" fill="#6c1c2e" />
      <circle cx="100" cy="100" r="62" fill="none" stroke="#3f0d19" strokeWidth="3" opacity=".7" />
      <path d="M46 131A62 62 0 0 0 158 122" fill="none" stroke="#d98b92" strokeWidth="2.2" opacity=".65" />
      <g filter="url(#melt)">
        <text x="98" y="130" textAnchor="middle" fill="#8f3144">{content.name[0]}</text>
      </g>
    </svg>
  )
}

export default function Envelope({ leaving, onOpened }) {
  const [opening, setOpening] = useState(false)
  const [turned, setTurned] = useState(false)
  const el = useRef({})
  const at = (name) => (node) => { el.current[name] = node }

  async function open() {
    if (opening) return
    setOpening(true)
    document.dispatchEvent(new Event('letter:open')) // opening the letter starts the music
    if (prefersStill()) return onOpened(null)
    const { float, shadow, words, press, lift, env, flap, dim, cast, glow, letter, seal, guest } = el.current

    // The words step back, the butterfly takes off, the envelope turns over.
    play(words, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-16px)' }], { duration: 700 })
    play(press, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(12px)' }], { duration: 500 })
    play(guest, [
      { transform: 'translate(0,0) rotate(-24deg) scale(1)', opacity: 1 },
      { transform: 'translate(-14vw,-16vh) rotate(-62deg) scale(1.1)', opacity: 1, offset: 0.5 },
      { transform: 'translate(-26vw,-62vh) rotate(8deg) scale(.9)', opacity: 0 },
    ], { duration: 2300, easing: 'cubic-bezier(.4,0,.6,1)' })
    play(float, [{ transform: getComputedStyle(float).transform }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' })
    await wait(260)
    play(lift, [
      { transform: 'translateZ(0) rotateX(0deg)', easing: 'ease-in-out' },
      { transform: 'translateZ(110px) rotateX(7deg)', easing: 'ease-in-out', offset: 0.5 },
      { transform: 'translateZ(0) rotateX(0deg)' },
    ], { duration: 1700, easing: 'linear' })
    play(shadow, [
      { transform: 'scale(1)', opacity: 1, easing: 'ease-in' },
      { transform: 'scale(.2,.72)', opacity: 0.45, offset: 0.42, easing: 'ease-out' },
      { transform: 'scale(1)', opacity: 1 },
    ], { duration: 1650, easing: 'linear' })
    await play(env, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }], { duration: 1650, easing: 'cubic-bezier(.55,.05,.25,1)' })
    setTurned(true)
    await wait(320)

    // The seal gives way.
    await play(seal, [
      { transform: 'translateZ(2px) scale(1)' },
      { transform: 'translateZ(2px) scale(.93)', offset: 0.4 },
      { transform: 'translateZ(2px) scale(1.03)' },
    ], { duration: 520, easing: 'ease-in-out' })

    // The flap lifts, light spills out, the letter follows it.
    play(lift, [{ transform: 'translateY(0)' }, { transform: 'translateY(24%)' }], { duration: 1500, easing: 'cubic-bezier(.45,0,.3,1)' })
    play(shadow, [{ transform: 'translateY(0)' }, { transform: 'translateY(24%)' }], { duration: 1500, easing: 'cubic-bezier(.45,0,.3,1)' })
    play(cast, [{ opacity: 1 }, { opacity: 0 }], { duration: 700 })
    play(dim, [{ opacity: 0.7 }, { opacity: 0 }], { duration: 1500 })
    play(glow, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 2200, delay: 350 })
    play(flap, [{ transform: 'translateZ(6px) rotateX(0deg)' }, { transform: 'translateZ(1px) rotateX(180deg)' }], { duration: 1500, easing: 'cubic-bezier(.5,0,.25,1)' })
    await wait(1250)
    // The envelope is drawn away beneath it until the letter is free.
    const away = { duration: 1900, easing: 'cubic-bezier(.5,0,.2,1)' }
    play(lift, [{ transform: 'translateY(24%)' }, { transform: 'translateY(66%)' }], { ...away, delay: 350 })
    play(shadow, [{ transform: 'translateY(24%)' }, { transform: 'translateY(66%)' }], { ...away, delay: 350 })
    await play(letter, [
      { transform: 'translateZ(3px) translateY(0)' },
      { transform: 'translateZ(3px) translateY(-107%)' },
    ], { duration: 2250, easing: 'cubic-bezier(.45,0,.2,1)' })

    onOpened(letter.getBoundingClientRect())
  }

  return (
    <section className={`scene${opening ? ' is-opening' : ''}${turned ? ' is-turned' : ''}${leaving ? ' is-leaving' : ''}`} aria-label={`An envelope addressed to ${content.name}`}>
      <p className="ask" ref={at('words')}>
        {content.greeting.split(' ').map((w, i) => <span key={i} style={{ '--i': i }}>{w} </span>)}
      </p>

      <div className="stage" onClick={open}>
        <div className="env-shadow" ref={at('shadow')} />
        <div className="glow" ref={at('glow')} />
        <div className="lift" ref={at('lift')}>
          <div className="float" ref={at('float')}>
            <div className="env" ref={at('env')}>
              <div className="env-front">
                <img className="env-spray" src={envelopeSpray} alt="" />
                <h1 className="env-name"><span>{content.name}</span></h1>
                <Stamp />
                <Postmark />
              </div>

              <div className="env-back" aria-hidden="true">
                <div className="env-inside" style={liningStyle} />
                <div className="env-letter" ref={at('letter')} />
                <div className="env-pocket">
                  <svg viewBox="0 0 700 480" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="sideL" x1="0" x2="1"><stop offset="0" stopColor="#e9cbc3" /><stop offset="1" stopColor="#dab4ab" /></linearGradient>
                      <linearGradient id="sideR" x1="1" x2="0"><stop offset="0" stopColor="#dcb8ae" /><stop offset="1" stopColor="#cfa59b" /></linearGradient>
                      <linearGradient id="low" x1=".3" y1="0" x2=".6" y2="1"><stop offset="0" stopColor="#f1d9d1" /><stop offset="1" stopColor="#deb9b0" /></linearGradient>
                      <filter id="fold" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7" /></filter>
                      <clipPath id="body"><path d="M0 0L350 262L700 0V472Q700 480 692 480H8Q0 480 0 472Z" /></clipPath>
                    </defs>
                    <g clipPath="url(#body)">
                      <path d="M0 0L364 272L0 480Z" fill="url(#sideL)" />
                      <path d="M700 0L336 272L700 480Z" fill="url(#sideR)" />
                      <path d="M-20 486L318 226Q350 204 382 226L720 486Z" fill="#6b2f30" opacity=".38" filter="url(#fold)" />
                      <path d="M-4 484L320 238Q350 216 380 238L704 484Z" fill="url(#low)" />
                      <path d="M-4 484L320 238Q350 216 380 238L704 484" fill="none" stroke="#fff6ee" strokeWidth="1.6" opacity=".75" />
                      <path className="cast" ref={at('cast')} d="M-10 0L710 0L382 312Q350 338 318 312Z" fill="#6b2f30" opacity=".42" filter="url(#fold)" />
                    </g>
                    <path d="M0 0L350 262L700 0" fill="none" stroke="#fff6ee" strokeWidth="1.4" opacity=".6" />
                  </svg>
                  <i className="grain grain-pocket" />
                </div>
                <div className="flap" ref={at('flap')}>
                  <div className="flap-out">
                    <svg viewBox="0 0 700 320" preserveAspectRatio="none">
                      <defs><linearGradient id="fl" x1=".3" y1="0" x2=".5" y2="1"><stop offset="0" stopColor="#ecd1c9" /><stop offset="1" stopColor="#f3ddd5" /></linearGradient></defs>
                      <path d="M8 0H692Q704 2 694 12L380 298Q350 322 320 298L6 12Q-4 2 8 0Z" fill="url(#fl)" />
                      <path d="M694 12L380 298Q350 322 320 298L6 12" fill="none" stroke="#fff8f1" strokeWidth="1.8" opacity=".85" />
                    </svg>
                    <i className="grain grain-flap" />
                  </div>
                  <div className="flap-in">
                    <svg viewBox="0 0 700 320" preserveAspectRatio="none"><path d="M8 0H692Q704 2 694 12L380 298Q350 322 320 298L6 12Q-4 2 8 0Z" fill="#efd6cd" /></svg>
                    <div className="flap-lining" style={liningStyle} />
                    <i className="flap-dim" ref={at('dim')} />
                  </div>
                  <div className="seal-seat" ref={at('seal')}><Seal /></div>
                </div>
              </div>
            </div>
          </div>
          <Butterfly className="guest" ref={at('guest')} />
        </div>
      </div>

      <button className="open" onClick={open} ref={at('press')} disabled={opening}>
        <span>{content.openLabel}</span>
      </button>
    </section>
  )
}
