/*
 * Animated frames around a profile picture (owner's ask, 2026-12-18: "make a
 * dynamic pfp"), after Discord's avatar decorations: the member picks one in
 * Edit profile and it is drawn in their accent colour around the level ring.
 * All motion is CSS on transform and opacity, plays only while the picture is
 * on screen, and stops under reduced motion (frames.css). The server keeps
 * the same list (FRAMES in src/routes/social.js).
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { frameId } from './frameIds'
import './frames.css'

const CODE = 'while (alive) { learn(); build(); share(); } · '

/**
 * The picture (`children`, `size` px across) with its frame drawn around it,
 * `pad` px outside on every side. `color` is any CSS colour (the accent).
 */
export function ProfileFrame({ frame, size, color, children, className, still }: { frame: string | null | undefined; size: number; color: string; children: ReactNode; className?: string; still?: boolean }) {
  const id = frameId(frame)
  const ref = useRef<HTMLSpanElement>(null)
  const [play, setPlay] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (still || !el || typeof IntersectionObserver === 'undefined') return
    let seen = false
    const sync = () => setPlay(seen && document.visibilityState === 'visible')
    const io = new IntersectionObserver(([e]) => {
      seen = !!e?.isIntersecting
      sync()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [still])
  const pad = Math.round(size * 0.12)
  const box = size + pad * 2
  const c = box / 2
  const r = size / 2
  return (
    <span
      ref={ref}
      className={cn('pff', className)}
      data-frame={id}
      data-play={play ? '' : undefined}
      style={{ '--fr': color, inlineSize: size, blockSize: size } as CSSProperties}
    >
      {children}
      {id !== 'ring' && (
        <svg className="pff-svg" viewBox={`0 0 ${box} ${box}`} width={box} height={box} style={{ inset: -pad }} aria-hidden="true">
          {id === 'comet' && (
            <g className="pff-spin">
              {[0, 1, 2, 3].map((k) => (
                <circle
                  key={k}
                  cx={c}
                  cy={c}
                  r={r + pad * 0.45}
                  className="pff-arc"
                  pathLength={100}
                  strokeDasharray={`${14 - k * 3} ${86 + k * 3}`}
                  strokeDashoffset={k * 7}
                  style={{ opacity: 1 - k * 0.24, strokeWidth: Math.max(2, pad * 0.34 - k) }}
                />
              ))}
              <circle cx={c + r + pad * 0.45} cy={c} r={pad * 0.26} className="pff-head" transform={`rotate(${-4} ${c} ${c})`} />
            </g>
          )}
          {id === 'orbit' &&
            [0, 1, 2].map((k) => (
              <g key={k} className="pff-spin" style={{ animationDuration: `${5 + k * 2.5}s`, animationDirection: k === 1 ? 'reverse' : 'normal' }}>
                <circle cx={c} cy={c} r={r + pad * (0.3 + k * 0.28)} className="pff-track" />
                <circle cx={c} cy={c - r - pad * (0.3 + k * 0.28)} r={Math.max(2.5, pad * (0.3 - k * 0.05))} className="pff-dot" transform={`rotate(${k * 120} ${c} ${c})`} />
              </g>
            ))}
          {id === 'pulse' &&
            [0, 1, 2].map((k) => <circle key={k} cx={c} cy={c} r={r + 2} className="pff-wave" style={{ animationDelay: `${k * 0.9}s` }} />)}
          {id === 'code' && (
            <g className="pff-spin" style={{ animationDuration: '28s' }}>
              <defs>
                <path id={`pff-code-${size}`} d={`M ${c} ${c} m ${-(r + pad * 0.5)} 0 a ${r + pad * 0.5} ${r + pad * 0.5} 0 1 1 ${2 * (r + pad * 0.5)} 0 a ${r + pad * 0.5} ${r + pad * 0.5} 0 1 1 ${-2 * (r + pad * 0.5)} 0`} />
              </defs>
              <text className="pff-code" style={{ fontSize: Math.max(8, pad * 0.62) }}>
                <textPath href={`#pff-code-${size}`} textLength={Math.PI * 2 * (r + pad * 0.5) - 4} lengthAdjust="spacing">
                  {CODE.repeat(Math.max(1, Math.round((Math.PI * 2 * (r + pad * 0.5)) / (CODE.length * pad * 0.36))))}
                </textPath>
              </text>
            </g>
          )}
          {id === 'halo' &&
            Array.from({ length: 16 }, (_, k) => (
              <circle
                key={k}
                cx={c}
                cy={c - r - pad * 0.5}
                r={pad * 0.17}
                className="pff-bead"
                transform={`rotate(${k * 22.5} ${c} ${c})`}
                style={{ animationDelay: `${(k * 2.4) / 16}s` }}
              />
            ))}
        </svg>
      )}
    </span>
  )
}
