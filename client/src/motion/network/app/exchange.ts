/*
  A conversation on the network map: every message is a packet that travels, and a table beside it keeps what was said.
  The other pictures of the chapter hand it their machines and messages.
*/
import type { MapLink, MapNode, NetLesson, Panel, Tone } from '../picture.ts'
import { net } from '../picture.ts'

export interface Message {
  from: string
  to: string
  /** Machines it passes on the way. */
  via?: string[]
  /** On the packet. */
  text: string
  /** Its row in the table; a message without one leaves the table as it is. */
  row?: string[]
  title: string
  why: string
  result?: string
  /** A line of the formula that this message completes. */
  tex?: string
  /** The packet and its row in red. */
  bad?: boolean
}
export interface Exchange {
  title: string
  nodes: MapNode[]
  links: MapLink[]
  turn?: false
  cols: string[]
  begin: [title: string, why: string]
  messages: Message[]
  end?: [title: string, why: string, result?: string]
}

export function exchange(x: Exchange): NetLesson {
  const n = net(x.title)
  const rows: { id: string; cells: string[]; tone?: Tone }[] = []
  const lines: { id: string; tex: string }[] = []
  const show = (m?: Message, k = 0): Panel[] => [
    {
      id: 'map', kind: 'map', links: x.links, ...(x.turn === false ? { turn: false as const } : {}),
      nodes: x.nodes.map((v) => (m && v.id === m.to ? { ...v, tone: m.bad ? ('bad' as const) : ('now' as const) } : v)),
      packets: m ? [{ id: `m${k}`, via: [m.from, ...(m.via ?? [])], at: m.to, name: m.text, tone: m.bad ? 'bad' : 'now' }] : [],
    },
    { id: 'said', kind: 'table', beside: true, cols: x.cols, rows: rows.map((r, i) => (m?.row && i === rows.length - 1 ? { ...r, tone: m.bad ? 'bad' : 'now' } : r)) },
    ...(x.messages.some((y) => y.tex) ? [{ id: 'f', kind: 'formula' as const, lines: [...lines] }] : []),
  ]
  n.step(x.begin[0], x.begin[1], show())
  x.messages.forEach((m, k) => {
    if (m.row) rows.push({ id: `r${rows.length}`, cells: m.row, ...(m.bad ? { tone: 'bad' as const } : {}) })
    if (m.tex) lines.push({ id: `l${k}`, tex: m.tex })
    n.step(m.title, m.why, show(m, k), m.result ? { result: m.result } : {})
  })
  if (x.end) n.step(x.end[0], x.end[1], show(), x.end[2] ? { result: x.end[2] } : {})
  return n.done()
}
