import { useEffect, useState } from 'react'

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/* Play an animation, hold its final frame, resolve when it lands. */
export const play = (el, frames, options) =>
  el.animate(frames, { fill: 'forwards', easing: 'cubic-bezier(.6,.02,.2,1)', ...options }).finished

/* True once the element has scrolled into view (and `ready` is true). */
export function useSeen(ref, ready = true, margin = '0px 0px -12% 0px', threshold = 0) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!ready || seen) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { rootMargin: margin, threshold },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [ref, ready, seen, margin, threshold])
  return seen
}
