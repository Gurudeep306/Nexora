import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'

const EASE = [0.22, 1, 0.36, 1] as const

export function CountUp({ to, format = (n) => n.toLocaleString('en-IN'), suffix = '' }: { to: number; format?: (n: number) => string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const still = useReducedMotion()
  const [n, setN] = useState(still ? to : 0)
  useEffect(() => {
    if (!seen || still) return
    const c = animate(0, to, { duration: 1.4, ease: EASE, onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [seen, still, to])
  return (
    <span ref={ref}>
      <span aria-hidden="true">
        {format(still ? to : n)}
        {suffix}
      </span>
      <span className="sr-only">
        {format(to)}
        {suffix}
      </span>
    </span>
  )
}

/** The eleven Rift levels, from Bit to ∞ Overflow. */
export const LEVELS = ['Bit', 'Byte', 'Kilobyte', 'Megabyte', 'Gigabyte', 'Terabyte', 'Petabyte', 'Exabyte', 'Zettabyte', 'Yottabyte', '∞ Overflow']
