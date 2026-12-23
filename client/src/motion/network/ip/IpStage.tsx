/*
  Draws the addressing pictures (pictures.ts): rows of 32 bits with the mask's edge, and bars on one line of addresses or
  bytes with a small table under them. Room for the fullest step is kept from the start, so nothing moves the page.
  Bars keep their identity from step to step and glide; the accent is what this step is about.
*/
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { usePrefersReduced } from '../../MotionStage.tsx'
import type { FigureStage } from '../../Figure.tsx'
import type { Bar, IpLesson, IpPicture, Sheet } from './pictures.ts'
import './ip.css'

type Pic<K extends IpPicture['kind']> = Extract<IpPicture, { kind: K }>
/** One change, in ms at 1×. */
const CHANGE = 600
const vars = (o: Record<string, string | number>) => o as CSSProperties

export function IpStage({ lesson, stage }: { lesson: IpLesson; stage: FigureStage }) {
  const reduced = usePrefersReduced()
  const { step, speed, label, onSettled } = stage
  const settled = useRef(onSettled)
  useLayoutEffect(() => {
    settled.current = onSettled
  })
  // Another lesson shows its picture at once; only a step of the same lesson moves.
  const [shown, setShown] = useState({ lesson, step, moving: false })
  if (shown.lesson !== lesson || shown.step !== step) setShown({ lesson, step, moving: shown.lesson === lesson && !reduced })
  useEffect(() => {
    const id = window.setTimeout(() => settled.current(), shown.moving ? CHANGE / speed : 0)
    return () => window.clearTimeout(id)
  }, [shown, speed])
  const pic = lesson.ip[step]
  return (
    <div className="ip-stage" data-moving={shown.moving || undefined} style={vars({ '--ms': `${CHANGE / speed}ms` })} role="img" aria-label={label}>
      {pic.kind === 'bits' ? <Bits p={pic} /> : <Bars p={pic} all={lesson.ip as Pic<'bars'>[]} />}
    </div>
  )
}

function Bits({ p }: { p: Pic<'bits'> }) {
  return (
    <div className="ip-bits">
      {p.rows.map((r) => (
        <div key={r.name} className="ip-bitrow" data-empty={r.empty || undefined}>
          <span className="ip-name">{r.name}</span>
          <span className="ip-dotted">{r.dotted || ' '}</span>
          <span className="ip-octets">
            {[0, 1, 2, 3].map((o) => (
              <span key={o} className="ip-octet">
                {[...r.bits.slice(o * 8, o * 8 + 8)].map((c, j) => {
                  const i = o * 8 + j
                  return (
                    <span
                      key={i}
                      className="ip-bit"
                      data-part={p.edge === null ? undefined : i < p.edge ? 'net' : 'host'}
                      data-edge={i === p.edge || undefined}
                      data-lit={(r.lit && i >= r.lit[0] && i < r.lit[1]) || undefined}
                      data-differ={i === p.differ || undefined}
                      style={vars({ '--wait': (i / 32).toFixed(2) })}
                    >
                      {c}
                    </span>
                  )
                })}
              </span>
            ))}
          </span>
        </div>
      ))}
      <p className="ip-parts" data-off={p.edge === null || undefined}>
        <span>
          <i data-part="net" /> network
        </span>
        <span>
          <i data-part="host" /> host
        </span>
      </p>
    </div>
  )
}

/** Room for a text of this length in a bar, at the width of a line on a phone and on a page (px a letter is 7.2). */
const NARROW = 210
const WIDE = 520
const room = (b: Bar, max: number, text: string, line: number) => ((b.to - b.from) / max) * line >= text.length * 7.2 + 6

function BarView({ b, max }: { b: Bar; max: number }) {
  const say = (line: number) => (room(b, max, b.label, line) ? b.label : b.tag && room(b, max, b.tag, line) ? b.tag : '')
  return (
    <span className="ip-bar" data-tone={b.tone} title={b.label || undefined} style={vars({ '--from': b.from / max, '--size': (b.to - b.from) / max })}>
      <span className="ip-wide">{say(WIDE)}</span>
      <span className="ip-narrow">{say(NARROW)}</span>
    </span>
  )
}

function Bars({ p, all }: { p: Pic<'bars'>; all: Pic<'bars'>[] }) {
  const sheets = all.flatMap((x) => (x.sheet ? [x.sheet] : []))
  const most = sheets.reduce<Sheet | undefined>((a, b) => (!a || b.rows.length >= a.rows.length ? b : a), undefined)
  return (
    <div className="ip-bars">
      <div className="ip-lines">
        {p.rows.map((r) => (
          <div key={r.name} className="ip-line">
            <span className="ip-name">{r.name}</span>
            <span className="ip-track">
              {r.bars.map((b) => (
                <BarView key={b.id} b={b} max={p.max} />
              ))}
            </span>
          </div>
        ))}
        {all.some((x) => x.ticks.length > 0) && (
          <div className="ip-line ip-ticks">
            <span />
            <span className="ip-track">
              {p.ticks.map((t) => (
                <span key={t.at} className="ip-tick" style={vars({ '--from': t.at / p.max })}>
                  {t.label}
                </span>
              ))}
            </span>
          </div>
        )}
        {all.some((x) => x.pointer) && (
          <div className="ip-line ip-over">
            <span />
            <span className="ip-track">{p.pointer && <span className="ip-pointer" style={vars({ '--from': p.pointer.at / p.max })} />}</span>
          </div>
        )}
      </div>
      {most && (
        <table className="ip-sheet">
          <thead>
            <tr>
              {most.head.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {most.rows.map((full, i) => {
              const r = p.sheet?.rows[i]
              return (
                <tr key={i} data-now={r?.now || undefined} data-off={!r || undefined}>
                  {full.cells.map((c, j) => (
                    // The fullest step's words hold the column's width, unseen.
                    <td key={j}>
                      <span className="ip-hold" aria-hidden="true">
                        {c}
                      </span>
                      <span className="ip-cell">{r?.cells[j]}</span>
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
