/* A row of bits as keys, and what the number figures share. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { NumberSpec } from './numbers.ts'

type Wide<T> = T extends number ? number : string
export const from = <T extends string | number>(spec: NumberSpec, name: string, other: T) => (spec.start?.[name] ?? other) as Wide<T>
export const flipAt = (bits: string, i: number) => bits.slice(0, i) + (bits[i] === '1' ? '0' : '1') + bits.slice(i + 1)
export function Bits({ bits, label, onTap, tone, name }: { bits: string; label: string; onTap: (i: number) => void; tone?: string; /** What to call bit i, for those who listen. */ name?: (i: number) => string }) {
  return (
    <div className="num-bits" role="group" aria-label={label} data-tone={tone}>
      {[...bits].map((b, i) => <button key={i} type="button" aria-pressed={b === '1'} onClick={() => onTap(i)}><span className="sr-only">{name ? name(i) : `bit ${bits.length - 1 - i}`} is </span>{b}</button>)}
    </div>
  )
}
/** A ruler drawn at its real width, so its numbers stay readable on a phone. */
export function Ruler({ children }: { children: (x: (share: number) => number) => ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(640)
  useEffect(() => {
    const el = box.current!
    const see = new ResizeObserver(() => setW(Math.max(200, el.clientWidth)))
    see.observe(el)
    return () => see.disconnect()
  }, [])
  return <div className="num-ruler" ref={box}><svg viewBox={`0 0 ${w} 92`} width={w} height="92" aria-hidden>{children((share) => 12 + share * (w - 24))}</svg></div>
}
