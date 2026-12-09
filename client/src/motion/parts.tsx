/*
  Nexora Motion: the parts of a system, drawn (VISUALS.md §7.2).

  Every machine in an engineering picture is one of these illustrations, never
  a labelled rectangle: each shows its insides (a server's workers and the
  line waiting for them, a cache's slots, a database's rows and its log) and
  each has four drawn states. A state is never colour alone: the insides fill
  up as the part gets busier, an overloaded part spills past its edge and
  carries a warning triangle, and a failed part goes still, greys out and
  carries a cross (shape and label as well as colour, VISUALS.md §1).

  The drawings use only the stage's tokens (motion.css), so they follow light
  and dark and every accent. They sit in a 72 × 48 box and scale cleanly.
*/
import type { ReactElement } from 'react'

export const PART_KINDS = ['server', 'balancer', 'cache', 'database', 'queue', 'link', 'dns', 'cdn', 'storage', 'browser', 'phone'] as const
export type PartKind = (typeof PART_KINDS)[number]

export const PART_LOADS = ['idle', 'busy', 'overloaded', 'failed'] as const
export type PartLoad = (typeof PART_LOADS)[number]

/** The drawing's own box (viewBox units). */
export const ART_W = 72
export const ART_H = 48

/** How many of a part's units are working in each state (a failed part keeps its last picture, stilled). */
const FILL: Record<PartLoad, number> = { idle: 0, busy: 2, overloaded: 3, failed: 1 }

type Draw = (n: number, load: PartLoad) => ReactElement

const on = (i: number, n: number) => (i < n ? 'nm-pt-on' : 'nm-pt-off')

/** A server: three workers in a rack, each with its light and the request it is on, and the line of waiting requests in front. */
const server: Draw = (n, load) => (
  <>
    <rect className="nm-pt-body" x={20} y={4} width={48} height={40} rx={5} />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect className="nm-pt-slot" x={25} y={9 + i * 12} width={38} height={8} rx={2} />
        <circle className={on(i, n)} cx={29.5} cy={13 + i * 12} r={2} />
        <rect className={i < n ? 'nm-pt-on' : 'nm-pt-off'} x={35} y={11.5 + i * 12} width={i < n ? 24 - i * 4 : 10} height={3} rx={1.5} />
      </g>
    ))}
    {/* The waiting line: requests queued in front of the workers. */}
    {Array.from({ length: load === 'overloaded' ? 4 : load === 'busy' ? 1 : 0 }, (_, i) => (
      <rect key={i} className={load === 'overloaded' ? 'nm-pt-hot' : 'nm-pt-wait'} x={13 - i * 4.5} y={21} width={3.5} height={6} rx={1.5} />
    ))}
  </>
)

/** A load balancer: one way in, a choice of three ways out; the chosen ways lit. */
const balancer: Draw = (n) => (
  <>
    <path className="nm-pt-line" d="M4 24H24" />
    <rect className="nm-pt-body" x={24} y={14} width={20} height={20} rx={10} />
    <path className="nm-pt-mark" d="M29 24h10M35 20l4 4-4 4" />
    {[0, 1, 2].map((i) => {
      const y = 8 + i * 16
      return (
        <g key={i}>
          <path className={i < Math.max(1, n) && n ? 'nm-pt-lit' : 'nm-pt-line'} d={`M44 24C54 24 52 ${y} 62 ${y}`} />
          <rect className={on(i, n)} x={62} y={y - 3.5} width={7} height={7} rx={2} />
        </g>
      )
    })}
  </>
)

/** A cache: eight slots (the lit ones hold hot entries) and its time-to-live dial running down. */
const cache: Draw = (n, load) => {
  const lit = [0, 2, 5, 3, 7, 1, 4, 6].slice(0, n === 0 ? 1 : n * 2 + (load === 'overloaded' ? 2 : 0))
  return (
    <>
      <rect className="nm-pt-body" x={4} y={6} width={48} height={36} rx={5} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} className={lit.includes(i) ? 'nm-pt-on' : 'nm-pt-slot'} x={9 + (i % 4) * 10.5} y={11 + Math.floor(i / 4) * 14} width={8} height={11} rx={2} />
      ))}
      {/* An entry sliding out on eviction when it is full. */}
      {load === 'overloaded' && <rect className="nm-pt-hot" x={53} y={25} width={8} height={11} rx={2} />}
      <circle className="nm-pt-body" cx={62} cy={13} r={7} />
      <path className="nm-pt-lit" d={`M62 13V8.5${n ? 'A4.5 4.5 0 0 1 66.3 14.4' : ''}`} />
    </>
  )
}

/** A database: the store with its rows, the index above them, and the write log growing beside it. */
const database: Draw = (n) => (
  <>
    <path className="nm-pt-body" d="M6 10c0-3.3 9-6 20-6s20 2.7 20 6v28c0 3.3-9 6-20 6S6 41.3 6 38Z" />
    <ellipse className="nm-pt-slot" cx={26} cy={10} rx={20} ry={6} />
    {[0, 1, 2].map((i) => (
      <path key={i} className={i < n ? 'nm-pt-lit' : 'nm-pt-line'} d={`M10 ${21 + i * 7}H42`} />
    ))}
    {/* The write log: one entry per write, growing downward. */}
    <rect className="nm-pt-slot" x={52} y={6} width={16} height={36} rx={3} />
    {Array.from({ length: n + 1 }, (_, i) => (
      <rect key={i} className={i < n ? 'nm-pt-on' : 'nm-pt-off'} x={55} y={10 + i * 7.5} width={10} height={4} rx={1} />
    ))}
  </>
)

/** A queue: messages in order in a tube, the consumer taking the first. */
const queue: Draw = (n, load) => {
  const count = load === 'overloaded' ? 6 : n === 0 ? 0 : n + 1
  return (
    <>
      <rect className="nm-pt-body" x={4} y={14} width={50} height={20} rx={10} />
      {Array.from({ length: Math.min(count, 5) }, (_, i) => (
        <rect key={i} className={i === 0 && n ? 'nm-pt-on' : 'nm-pt-wait'} x={44 - i * 9} y={19} width={7} height={10} rx={2} />
      ))}
      {count > 5 && <rect className="nm-pt-hot" x={-2} y={19} width={7} height={10} rx={2} />}
      <path className="nm-pt-line" d="M54 24H60" />
      <circle className={n ? 'nm-pt-on' : 'nm-pt-off'} cx={64} cy={24} r={4.5} />
    </>
  )
}

/** A network link: a line whose length is its delay, packets on their way, a lost one left behind. */
const link: Draw = (n, load) => (
  <>
    <circle className="nm-pt-body" cx={8} cy={24} r={5} />
    <circle className="nm-pt-body" cx={64} cy={24} r={5} />
    {load === 'failed' ? (
      <path className="nm-pt-line" d="M13 24H32M40 24H59" />
    ) : (
      <path className="nm-pt-line" d="M13 24H59" />
    )}
    {Array.from({ length: load === 'overloaded' ? 4 : n }, (_, i) => (
      <rect key={i} className={load === 'overloaded' && i === 3 ? 'nm-pt-hot' : 'nm-pt-on'} x={20 + i * 10} y={load === 'overloaded' && i === 3 ? 30 : 20.5} width={7} height={7} rx={2} />
    ))}
  </>
)

/** DNS: a directory of names, each pointing at an address; the line being looked up lit. */
const dns: Draw = (n) => (
  <>
    <rect className="nm-pt-body" x={4} y={4} width={64} height={40} rx={5} />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect className={i < n ? 'nm-pt-on' : 'nm-pt-off'} x={10} y={11 + i * 10} width={20} height={4} rx={2} />
        <path className={i < n ? 'nm-pt-lit' : 'nm-pt-line'} d={`M34 ${13 + i * 10}h8m-3 -3 3 3-3 3`} />
        <rect className="nm-pt-slot" x={46} y={10 + i * 10} width={16} height={6} rx={1.5} />
      </g>
    ))}
  </>
)

/** A CDN: the origin in the middle, copies at the edges near the people asking. */
const cdn: Draw = (n) => {
  const edges: [number, number][] = [
    [10, 10],
    [62, 10],
    [10, 38],
    [62, 38],
  ]
  return (
    <>
      {edges.map(([x, y], i) => (
        <path key={`l${i}`} className={i < n + (n ? 1 : 0) ? 'nm-pt-lit' : 'nm-pt-line'} d={`M36 24L${x} ${y}`} />
      ))}
      <circle className="nm-pt-body" cx={36} cy={24} r={9} />
      <path className="nm-pt-mark" d="M27 24h18M36 15c-4 5-4 13 0 18M36 15c4 5 4 13 0 18" />
      {edges.map(([x, y], i) => (
        <rect key={i} className={i < n + (n ? 1 : 0) ? 'nm-pt-on' : 'nm-pt-slot'} x={x - 5} y={y - 5} width={10} height={10} rx={3} />
      ))}
    </>
  )
}

/** Storage: drawers of files; full drawers lit. */
const storage: Draw = (n, load) => (
  <>
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect className="nm-pt-body" x={12} y={4 + i * 14} width={48} height={12} rx={3} />
        <rect className="nm-pt-slot" x={30} y={8.5 + i * 14} width={12} height={3} rx={1.5} />
        {Array.from({ length: i < n ? 3 : 0 }, (_, k) => (
          <rect key={k} className="nm-pt-on" x={16 + k * 4} y={7 + i * 14} width={2.5} height={6} rx={0.8} />
        ))}
      </g>
    ))}
    {load === 'overloaded' && <rect className="nm-pt-hot" x={62} y={34} width={6} height={9} rx={1.5} />}
  </>
)

/** A browser: the window's bar with its address, and the page inside, drawn as it loads. */
const browser: Draw = (n) => (
  <>
    <rect className="nm-pt-body" x={4} y={4} width={64} height={40} rx={5} />
    <path className="nm-pt-line" d="M4 13H68" />
    {[0, 1, 2].map((i) => (
      <circle key={i} className="nm-pt-off" cx={9 + i * 4.5} cy={8.5} r={1.4} />
    ))}
    <rect className="nm-pt-slot" x={24} y={6} width={38} height={5} rx={2.5} />
    <rect className={n ? 'nm-pt-on' : 'nm-pt-off'} x={10} y={18} width={24} height={5} rx={1.5} />
    {[0, 1, 2].map((i) => (
      <rect key={i} className={i < n ? 'nm-pt-wait' : 'nm-pt-off'} x={10} y={27 + i * 5} width={i === 2 ? 30 : 50} height={2.5} rx={1.2} />
    ))}
  </>
)

/** A phone: the device with the same page, smaller. */
const phone: Draw = (n) => (
  <>
    <rect className="nm-pt-body" x={24} y={2} width={24} height={44} rx={5} />
    <rect className="nm-pt-slot" x={32} y={5} width={8} height={2} rx={1} />
    <rect className={n ? 'nm-pt-on' : 'nm-pt-off'} x={28} y={11} width={12} height={4} rx={1.2} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} className={i < n + (n ? 1 : 0) ? 'nm-pt-wait' : 'nm-pt-off'} x={28} y={19 + i * 5} width={i === 3 ? 10 : 16} height={2.5} rx={1.2} />
    ))}
    <rect className="nm-pt-slot" x={32} y={41} width={8} height={2} rx={1} />
  </>
)

const DRAW: Record<PartKind, Draw> = { server, balancer, cache, database, queue, link, dns, cdn, storage, browser, phone }

/** The state's mark in the corner: none when idle, a pulse when busy, a triangle when overloaded, a cross when failed. */
function Badge({ load }: { load: PartLoad }) {
  if (load === 'idle') return null
  if (load === 'busy')
    return (
      <g className="nm-pt-badge" data-load="busy" transform="translate(66 2)">
        <circle cx={0} cy={4} r={3} />
      </g>
    )
  if (load === 'overloaded')
    return (
      <g className="nm-pt-badge" data-load="overloaded" transform="translate(66 0)">
        <path d="M0 0L5.5 9.5H-5.5Z" />
        <path className="nm-pt-badge-mark" d="M0 3V6M0 7.6V8" />
      </g>
    )
  return (
    <g className="nm-pt-badge" data-load="failed" transform="translate(66 5)">
      <circle cx={0} cy={0} r={5} />
      <path className="nm-pt-badge-mark" d="M-2 -2L2 2M2 -2L-2 2" />
    </g>
  )
}

/** One part's drawing, `w` wide (its height keeps the 72:48 shape), with its state mark. */
export function PartArt({ kind, load = 'idle', w = ART_W }: { kind: PartKind; load?: PartLoad; w?: number }) {
  const k = w / ART_W
  return (
    <g className="nm-part" data-load={load} transform={k === 1 ? undefined : `scale(${k})`}>
      <g className="nm-part-insides">{DRAW[kind](FILL[load], load)}</g>
      <Badge load={load} />
    </g>
  )
}

/** A standalone picture of one part (galleries, lesson text). Decorative unless `title` is given. */
export function PartIcon({ kind, load = 'idle', size = 72, title }: { kind: PartKind; load?: PartLoad; size?: number; title?: string }) {
  return (
    <svg className="nm nm-part-icon" viewBox={`-4 -4 ${ART_W + 8} ${ART_H + 8}`} width={size} height={(size * (ART_H + 8)) / (ART_W + 8)} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <PartArt kind={kind} load={load} />
    </svg>
  )
}
