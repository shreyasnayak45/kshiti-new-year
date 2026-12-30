import { wing } from '../art.js'

/* A butterfly at rest, slowly breathing its wings. */
export default function Butterfly({ className = '', ref }) {
  return (
    <span className={`butterfly ${className}`} ref={ref} aria-hidden="true">
      <img src={wing} alt="" className="wing wing-l" />
      <img src={wing} alt="" className="wing wing-r" />
      <svg viewBox="-20 -80 40 120">
        <path d="M0 -26C-3 -44 -9 -56 -15 -60M0 -26C3 -44 9 -56 15 -60" />
        <ellipse cy="-20" rx="3.2" ry="7" /><ellipse cy="6" rx="2.4" ry="22" />
      </svg>
    </span>
  )
}
