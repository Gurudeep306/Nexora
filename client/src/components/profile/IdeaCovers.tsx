/*
 * The "Ideas" covers (geometry in coverIdeas.ts, colours in covers.css): each
 * one a small, true picture of a computer-science idea that runs: the
 * search spreads level by level, the bars really insertion-sort, the walk
 * goes down the tree, the path fills cell by cell, the columns count in
 * binary. `tick` comes from covers.tsx and only moves while the cover is on
 * screen, the tab is visible and motion is allowed; with -1 (still) each
 * shows one telling frame. The waves scroll and the planets go round in CSS.
 */
import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { H, W, bits, branches, network, night, orbits, paths, signal, sortFrames, sorting, type IdeaId } from './coverIdeas'

type P = { seed: string; tick: number }

const Svg = ({ children }: { children: ReactNode }) => (
  <svg className="cv-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
    <rect width={W} height={H} className="cv-ground" />
    {children}
  </svg>
)
const delay = (s: number) => ({ animationDelay: `${s}s` }) as CSSProperties

function Network({ seed, tick }: P) {
  const p = useMemo(() => network(seed), [seed])
  // The search spreads one level a tick, holds, then starts again.
  const lvl = tick < 0 ? p.depth : tick % (p.depth + 3)
  const lit = (d: number) => d >= 0 && d <= lvl
  return (
    <Svg>
      {p.edges.map((e, k) => (
        <line key={k} x1={p.nodes[e.a]!.x} y1={p.nodes[e.a]!.y} x2={p.nodes[e.b]!.x} y2={p.nodes[e.b]!.y} className={e.lit && lit(p.nodes[e.a]!.d) && lit(p.nodes[e.b]!.d) ? 'cv-i-edge cv-i-on' : 'cv-i-edge'} />
      ))}
      {p.nodes.map((n, k) => (
        <circle key={k} cx={n.x} cy={n.y} r={n.r} className={lit(n.d) ? (n.d === lvl && tick >= 0 ? 'cv-i-node cv-i-lit cv-pop' : 'cv-i-node cv-i-lit') : 'cv-i-node'} />
      ))}
    </Svg>
  )
}

function Branches({ seed, tick }: P) {
  const p = useMemo(() => branches(seed), [seed])
  const n = p.nodes.filter((v) => v.on).length
  // The walk goes one level down a tick, holds at the leaf, then starts again.
  const at = tick < 0 ? n - 1 : Math.min(n - 1, tick % (n + 3))
  return (
    <Svg>
      {p.edges.map((e, k) => (
        <line key={k} x1={p.nodes[e.a]!.x} y1={p.nodes[e.a]!.y} x2={p.nodes[e.b]!.x} y2={p.nodes[e.b]!.y} className={e.on && p.nodes[e.b]!.level <= at ? 'cv-i-edge cv-i-on' : 'cv-i-edge'} />
      ))}
      {p.nodes.map((n) => (
        <rect
          key={n.id}
          x={n.x - (n.level < 3 ? 15 : 11)}
          y={n.y - 11}
          width={n.level < 3 ? 30 : 22}
          height={22}
          rx={7}
          className={n.on && n.level <= at ? (n.level === at && tick >= 0 ? 'cv-i-node cv-i-lit cv-pop' : 'cv-i-node cv-i-lit') : 'cv-i-node'}
        />
      ))}
    </Svg>
  )
}

function Sorting({ seed, tick }: P) {
  const base = useMemo(() => sorting(seed), [seed])
  const run = useMemo(() => sortFrames(seed), [seed])
  // One comparison a tick; the sorted row holds for a moment, then the bars shuffle back.
  const k = tick < 0 ? Math.floor(run.frames.length / 2) : tick % (run.frames.length + 6)
  const f = run.frames[Math.min(k, run.frames.length - 1)]!
  const step = W / f.order.length
  const w = base.bars[0]!.w
  return (
    <Svg>
      {f.order.map((id, i) => {
        const h = run.heights[id]!
        const kind = i === f.a || i === f.b ? 'compare' : i < f.done ? 'sorted' : 'rest'
        return <rect key={id} x={0} y={H - h} width={w} height={h + 8} rx={6} className={`cv-i-bar cv-i-${kind} cv-slide`} style={{ transform: `translateX(${i * step + 4}px)` }} />
      })}
    </Svg>
  )
}

function Signal({ seed }: P) {
  const p = useMemo(() => signal(seed), [seed])
  return (
    <Svg>
      {p.waves.map((w, k) => (
        <path key={k} d={w.d} className={`cv-i-wave cv-i-w${k} cv-scroll`} style={{ animationDuration: `${18 + k * 6}s` }} />
      ))}
      {p.waves[0]!.samples.map((s, k) => (
        <g key={k}>
          <line x1={s.x} y1={H} x2={s.x} y2={s.y} className="cv-i-stem" />
          <circle cx={s.x} cy={s.y} r={4.5} className="cv-i-lit" />
        </g>
      ))}
    </Svg>
  )
}

function Paths({ seed, tick }: P) {
  const p = useMemo(() => paths(seed), [seed])
  const upto = tick < 0 ? p.length : tick % (p.length + 6)
  return (
    <Svg>
      {p.cells.map((c, k) => (
        <rect
          key={k}
          x={c.x}
          y={c.y}
          width={c.size}
          height={c.size}
          rx={8}
          className={c.k >= 0 && c.k < upto ? (c.k === upto - 1 && tick >= 0 ? 'cv-i-cell cv-i-lit cv-pop' : 'cv-i-cell cv-i-lit') : c.k >= 0 ? 'cv-i-cell cv-i-s2' : `cv-i-cell cv-i-s${c.shade === 2 ? 1 : c.shade}`}
        />
      ))}
    </Svg>
  )
}

function Orbits({ seed }: P) {
  const p = useMemo(() => orbits(seed), [seed])
  return (
    <Svg>
      {p.rings.map((o, k) => (
        <circle key={k} cx={p.cx} cy={p.cy} r={o.r} className="cv-i-ring" />
      ))}
      <circle cx={p.cx} cy={p.cy} r={30} className="cv-i-lit" />
      {p.rings.map((o, k) => (
        <g key={k} className="cv-spin" style={{ transformOrigin: `${p.cx}px ${p.cy}px`, animationDuration: `${o.dur}s` }}>
          <circle cx={p.cx + o.r * Math.cos((o.planet.a * Math.PI) / 180)} cy={p.cy + o.r * Math.sin((o.planet.a * Math.PI) / 180)} r={o.planet.s} className={k % 2 ? 'cv-i-planet' : 'cv-i-planet2'} />
        </g>
      ))}
    </Svg>
  )
}

function Bits({ seed, tick }: P) {
  const p = useMemo(() => bits(seed), [seed])
  // Every column counts up by one a tick: tiles flip as the binary digits carry.
  const t = Math.max(0, tick)
  const on = (c: number, row: number) => (((p.start + c + t) % 16) >> (3 - row)) & 1
  return (
    <Svg>
      {p.tiles.map((x, k) => {
        const b = on(x.c, k % 4) === 1
        return (
          <g key={k}>
            <rect x={x.x} y={x.y} width={x.size} height={x.size} rx={9} className={b ? 'cv-i-cell cv-i-lit cv-fade' : 'cv-i-cell cv-i-s1 cv-fade'} />
            <text x={x.x + x.size / 2} y={x.y + x.size / 2 + 6} textAnchor="middle" className={b ? 'cv-i-bit cv-i-bit-on' : 'cv-i-bit'}>
              {b ? 1 : 0}
            </text>
          </g>
        )
      })}
    </Svg>
  )
}

function Night({ seed }: P) {
  const p = useMemo(() => night(seed), [seed])
  return (
    <Svg>
      {p.stars.map((s, k) => (
        <circle key={k} cx={s.x} cy={s.y} r={s.r} className="cv-star cv-twinkle" style={delay(s.d)} />
      ))}
      <circle cx={p.moon.x} cy={p.moon.y} r={14} className="cv-sun" />
      <polyline points={p.points.map((q) => `${q.x},${q.y}`).join(' ')} className="cv-i-edge cv-i-on cv-draw" fill="none" pathLength={1} />
      {p.points.map((q, k) => (
        <circle key={k} cx={q.x} cy={q.y} r={5} className="cv-i-lit cv-pulse" style={delay(k * 0.5)} />
      ))}
    </Svg>
  )
}

const IDEAS: Record<IdeaId, (p: P) => ReactNode> = {
  network: Network,
  branches: Branches,
  sorting: Sorting,
  signal: Signal,
  paths: Paths,
  orbits: Orbits,
  bits: Bits,
  night: Night,
}

/** One Ideas cover at a tick (-1: the still frame). */
export function IdeaCover({ id, seed, tick }: P & { id: IdeaId }) {
  const Draw = IDEAS[id] as (p: P) => ReactNode
  return <>{Draw({ seed, tick })}</>
}
