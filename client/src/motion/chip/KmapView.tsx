/* The map beside its circuit: the reader taps cells, groups grow, and every group is one gate of the drawing next to it. */
import { useState } from 'react'
import { axisLabels, layout, loopRects, rcMinterm } from '../../gate/notes/labs/kmapLogic.ts'
import { cubeCells, gaps, kinds, missed, sideOf, tapped, termOf, valueNext, varsOf, type Way } from './kmap.ts'
import { TONES } from './paint.ts'

const S = 46, LEFT = 38, TOP = 40, AIR = 9
interface Props {
  cells: string; way: Way; loops: string[]; now: number; primes?: boolean
  /** Show where the lamp may flicker. */
  seams?: boolean
  onGo: (m: number) => void
  onLoops: (l: string[], note: string) => void
  onCells: (c: string) => void
  onBest: () => void
}
export function Kmap({ cells, way, loops, now, primes, seams, onGo, onLoops, onCells, onBest }: Props) {
  const [mode, setMode] = useState<'draw' | 'change'>('draw')
  const [active, setActive] = useState(-1)
  const side = sideOf(way)
  const vars = varsOf(cells)
  const n = Math.min(4, vars.length)
  const layers = vars.length > 4 ? [0, 1] : [0]
  const [rb, cb] = layout(n)
  const [rows, cols] = [1 << rb, 1 << cb]
  const [rl, cl] = axisLabels(n)
  const inner = vars.slice(-n)
  const W = LEFT + cols * S + AIR, H = TOP + rows * S + AIR
  const left = new Set(missed(cells, side, loops))
  const all = primes ? kinds(cells, side) : null
  const through = (m: number) => all!.primes.filter((p) => cubeCells(p).includes(m)).length
  const flicker = seams ? gaps(cells, side, loops) : []
  const tap = (m: number) => {
    if (mode === 'change') {
      onCells(cells.slice(0, m) + valueNext[cells[m] as '0'] + cells.slice(m + 1))
      setActive(-1)
      return
    }
    onGo(m)
    if (primes) {
      const mine = all!.primes.filter((p) => cubeCells(p).includes(m))
      const names = mine.map((p) => termOf(p, way)).join(', ')
      onLoops(loops, cells[m] !== side ? `m${m} is ${cells[m] === 'X' ? 'open: nobody has to cover it' : cells[m]}.` : mine.length === 1 ? `m${m} lies in one prime implicant only, ${names}. So that one is forced.` : `m${m} lies in ${mine.length} prime implicants: ${names}. So it forces nothing.`)
      return
    }
    const r = tapped(cells, side, loops, active, m)
    setActive(r.active)
    onLoops(r.loops, r.note)
  }
  const drop = (l: string) => { setActive(-1); onLoops(loops.filter((x) => x !== l), '') }
  const tone = (i: number) => TONES[i % TONES.length]

  const map = (layer: number) => (
    <svg key={layer} viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: W * 1.12 }} role="group" aria-label={`Karnaugh map${layers.length > 1 ? `, half with A = ${layer}` : ''}`}>
      <text x={LEFT - 8} y={TOP - 7} textAnchor="end" className="km-var">{inner.slice(0, rb).join('')}</text>
      <text x={LEFT + (cols * S) / 2} y={13} textAnchor="middle" className="km-var">{inner.slice(rb).join('')}{layers.length > 1 && `, with A = ${layer}`}</text>
      {cl.map((t, c) => <text key={t} x={LEFT + S * (c + 0.5)} y={TOP - 9} textAnchor="middle" className="km-bits">{t}</text>)}
      {rl.map((t, r) => <text key={t} x={LEFT - 9} y={TOP + S * (r + 0.5) + 4} textAnchor="end" className="km-bits">{t}</text>)}
      {rl.flatMap((_, r) => cl.map((_, c) => {
        const m = rcMinterm(r, c, n) + layer * 16
        const v = cells[m]
        const [x, y] = [LEFT + S * c, TOP + S * r]
        const said = `m${m}, ${vars.map((a, i) => `${a} = ${(m >> (vars.length - 1 - i)) & 1}`).join(', ')}: ${v === 'X' ? 'open' : v}${left.has(m) ? ', in no group' : ''}`
        return (
          <g key={m} className="km-cell" role="button" tabIndex={0} aria-label={said} data-want={v === side || undefined} data-left={left.has(m) || undefined} data-now={m === now || undefined}
            onClick={() => tap(m)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(m) } }}>
            <rect x={x + 1.5} y={y + 1.5} width={S - 3} height={S - 3} rx={5} />
            <text x={x + S / 2} y={y + S / 2 + 1} className="km-value">{v}</text>
          </g>
        )
      }))}
      <g className="km-loops">
        {loops.flatMap((l, i) => {
          if (vars.length > 4 && l[0] !== '-' && Number(l[0]) !== layer) return []
          const pieces = loopRects(l.slice(-n), n)
          const wide = pieces.some(([, c]) => c !== pieces[0][1]), tall = pieces.some(([r]) => r !== pieces[0][0])
          const d = 3.5 + (i % 4) * 2.6
          // A group that goes round the edge stays open there.
          return pieces.map(([r, c, h, w], k) => {
            const x0 = wide && c === 0 ? LEFT - AIR + 1 : LEFT + S * c + d
            const x1 = wide && c > 0 ? LEFT + S * cols + AIR - 1 : LEFT + S * (c + w) - d
            const y0 = tall && r === 0 ? TOP - AIR + 1 : TOP + S * r + d
            const y1 = tall && r > 0 ? TOP + S * rows + AIR - 1 : TOP + S * (r + h) - d
            const [openL, openR, openT, openB] = [wide && c === 0, wide && c > 0, tall && r === 0, tall && r > 0]
            return (
              <g key={`${l}${k}`}>
                <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={wide || tall ? 0 : 9} fill={tone(i)} fillOpacity={0.13} />
                <path d={outline(x0, y0, x1, y1, openL, openR, openT, openB)} fill="none" stroke={tone(i)} data-hand={i === active || undefined} />
              </g>
            )
          })
        })}
      </g>
      {/* Above the lines of the groups, to stay readable. */}
      {rl.flatMap((_, r) => cl.map((_, c) => {
        const m = rcMinterm(r, c, n) + layer * 16
        return (
          <g key={m} className="km-small" aria-hidden>
            <text x={LEFT + S * c + 8} y={TOP + S * r + 14}>{m}</text>
            {all && cells[m] === side && <text x={LEFT + S * (c + 1) - 8} y={TOP + S * (r + 1) - 8} textAnchor="end" className="km-count" data-one={through(m) === 1 || undefined}>{through(m)}</text>}
          </g>
        )
      }))}
      {flicker.filter(([a]) => a >> 4 === layer).map(([a, b]) => {
        const [pa, pb] = [spotOf(a % 16, n), spotOf(b % 16, n)]
        const next = Math.abs(pa[0] - pb[0]) + Math.abs(pa[1] - pb[1]) === 1
        const spots = next ? [[LEFT + S * ((pa[1] + pb[1]) / 2 + 0.5), TOP + S * ((pa[0] + pb[0]) / 2 + 0.5)]] : [pa, pb].map(([r, c], k) => { const o = k ? pa : pb; return [LEFT + S * (c + 0.5 + Math.sign(c - o[1]) / 2), TOP + S * (r + 0.5 + Math.sign(r - o[0]) / 2)] })
        return spots.map(([x, y], k) => <path key={`${a}-${b}-${k}`} className="km-seam" d={`M${x - 3} ${y - 7}l5 5l-5 3l5 6`} />)
      })}
    </svg>
  )
  const mark = (p: string) => (all!.essential.includes(p) ? 'forced' : all!.redundant.includes(p) ? 'never needed' : 'a choice')
  return (
    <div className="chip-side km">
      <div className="chip-tries km-tools" role="group" aria-label="What a tap does">
        <button type="button" aria-pressed={mode === 'draw'} onClick={() => setMode('draw')}>{primes ? 'Look at a cell' : `Group the ${side}s`}</button>
        <button type="button" aria-pressed={mode === 'change'} onClick={() => { setMode('change'); setActive(-1) }}>Change cells</button>
      </div>
      <div className="km-maps">{layers.map(map)}</div>
      <div className="km-terms" role="group" aria-label={primes ? 'Prime implicants' : 'Groups'}>
        {(all ? all.primes : loops).map((l) => {
          const i = loops.indexOf(l)
          return (
            <button key={l} type="button" aria-pressed={primes ? i >= 0 : undefined} aria-label={primes ? undefined : `Remove the group ${termOf(l, way)}`} style={i >= 0 ? { ['--tone' as string]: tone(i) } : undefined} onClick={() => { if (i >= 0) drop(l); else if (loops.length < 8) onLoops([...loops, l], '') }}>
              <b>{termOf(l, way)}</b>{all ? <span>{mark(l)}</span> : <span aria-hidden>×</span>}
            </button>
          )
        })}
      </div>
      <div className="chip-tries km-tools km-small-tools">
        {!primes && <button type="button" disabled={active < 0} onClick={() => { setActive(-1); onLoops(loops, 'The next cell begins a new group.') }}>New group</button>}
        <button type="button" disabled={!loops.length} onClick={() => { setActive(-1); onLoops([], '') }}>Clear</button>
        <button type="button" onClick={() => { setActive(-1); onBest() }}>Smallest</button>
      </div>
    </div>
  )
}
const spotOf = (m: number, n: number): [number, number] => { const [rb, cb] = layout(n); for (let r = 0; r < 1 << rb; r++) for (let c = 0; c < 1 << cb; c++) if (rcMinterm(r, c, n) === m) return [r, c]; return [0, 0] }
/** A rounded box; on an open side it has no line. */
function outline(x0: number, y0: number, x1: number, y1: number, l: boolean, r: boolean, t: boolean, b: boolean) {
  const R = 9
  const corner = (a: boolean, c: boolean) => (a || c ? 0 : R)
  const [tl, tr, br, bl] = [corner(t, l), corner(t, r), corner(b, r), corner(b, l)]
  const go = (on: boolean) => (on ? 'M' : 'L')
  return `M${x0 + tl} ${y0}${go(t)}${x1 - tr} ${y0}${tr ? `Q${x1} ${y0} ${x1} ${y0 + tr}` : ''}${go(r)}${x1} ${y1 - br}${br ? `Q${x1} ${y1} ${x1 - br} ${y1}` : ''}${go(b)}${x0 + bl} ${y1}${bl ? `Q${x0} ${y1} ${x0} ${y1 - bl}` : ''}${go(l)}${x0} ${y0 + tl}${tl ? `Q${x0} ${y0} ${x0 + tl} ${y0}` : ''}`
}
