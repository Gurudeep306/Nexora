/*
  The figure on the subject's own page (pages/subject/CourseFigure.tsx): the one
  network of the course, and for each chapter the place where it lives. The
  page gives the chapters, so numbers and titles are always those of the course.
*/
import { view, type Views } from '../../compiler/view.ts'
import { net, type Layer, type Seg } from '../picture.ts'
import { TO_SERVER, world, type Name, type WorldOptions } from '../world.ts'

interface Place {
  /** The question that the chapter answers. */
  asks: string
  at: Name[]
  /** The part of the packet that it reads; all of them, or none (bits on a wire). */
  layer?: Layer | 'all'
  packet?: [Name, Name] | Name
  links?: WorldOptions['links']
}

const PLACES: Record<string, Place> = {
  'layers-and-switching': { asks: 'Five jobs, one on top of the other. Who does what, and how long does a packet take?', at: ['laptop', 'server'], layer: 'all', packet: ['laptop', 'switch'] },
  'physical-layer': { asks: 'How does a wire carry a 0 and a 1, and how many of them in a second?', at: ['home', 'r1'], links: { 'home>r1': { tone: 'now' } } },
  'framing-and-errors': { asks: 'Where does a frame begin, and how does the next machine see that a bit was damaged?', at: ['home', 'r1'], layer: 'link', packet: ['home', 'r1'] },
  'flow-control': { asks: 'A frame is lost on one link. Who notices, and how does the link stay busy meanwhile?', at: ['r1', 'r2'], layer: 'link', packet: ['r1', 'r2'] },
  'medium-access': { asks: 'Many stations share one channel. Who may speak?', at: ['laptop', 'phone', 'printer'], layer: 'link', packet: ['phone', 'switch'] },
  'ethernet-and-switches': { asks: 'How does a switch know the right port, although nobody told it?', at: ['switch'], layer: 'link', packet: ['laptop', 'switch'] },
  'ip-addressing': { asks: 'How is an address made, who hands it out, and which part of it names the network?', at: ['laptop', 'home', 'r1', 'r2', 'server'], layer: 'network' },
  'ip-packets': { asks: 'What stands in each field, and who changes it on the way?', at: ['home'], layer: 'network', packet: ['home', 'r1'] },
  routing: { asks: 'Two ways lead to the server. How do the routers find the better one?', at: ['r1', 'r2', 'r3'], layer: 'network', packet: 'r1', links: { 'r1>r2': { tone: 'seen' }, 'r1>r3': { tone: 'now' }, 'r3>r2': { tone: 'now' } } },
  'tcp-and-udp': { asks: 'The network may lose packets. How do the two ends still get every byte, once and in order?', at: ['laptop', 'server'], layer: 'transport', packet: ['r2', 'server'] },
  'congestion-control': { asks: 'A slow link in the middle fills up. How does a sender that cannot see it slow down?', at: ['laptop', 'r1'], layer: 'transport', packet: ['r1', 'r2'], links: { 'r1>r2': { tone: 'bad' } } },
  'application-layer': { asks: 'A name becomes an address, and an address becomes a page. What do the programs say to each other?', at: ['laptop', 'resolver', 'server'], layer: 'app', packet: ['r1', 'resolver'] },
  'network-security': { asks: 'Everybody on the way can read along. How do you keep a secret, and prove who you are?', at: ['r1', 'r2', 'r3'], layer: 'app', packet: 'r2' },
  'whole-journey': { asks: 'One click, from the first lookup to the last byte, with every chapter in its place.', at: TO_SERVER, layer: 'all', packet: 'server' },
}
const slug = (id: string) => id.replace(/^\d\d-/, '')
export const placed = (id: string) => slug(id) in PLACES

const UNIT: { layer: Layer; name: string; short: string }[] = [
  { layer: 'link', name: 'Frame', short: 'E' },
  { layer: 'network', name: 'IP', short: 'IP' },
  { layer: 'transport', name: 'TCP', short: 'TCP' },
  { layer: 'app', name: 'GET /', short: 'GET' },
]

export const views: Views = {
  map: view<{ chapters: { id: string; n: number; title: string }[] }>({
    problems: (d) => (d.chapters.some((c) => placed(c.id)) ? [] : ['no chapter has a place on the map']),
    make: (d) => {
      const n = net('Where each chapter lives')
      for (const c of d.chapters.filter((x) => placed(x.id))) {
        const p = PLACES[slug(c.id)]
        const lit = (l: Layer) => p.layer === 'all' || p.layer === l
        const segs: Seg[] = UNIT.map((u) => ({ id: u.layer, layer: u.layer, name: u.name, tone: !p.layer ? 'gone' : lit(u.layer) ? (p.layer === 'all' ? undefined : 'now') : 'gone' }))
        n.step(`${c.n}. ${c.title}`, p.asks, [
          world({
            tones: Object.fromEntries(p.at.map((m) => [m, 'now' as const])),
            links: p.links,
            packets: p.packet ? [{ id: 'p', at: typeof p.packet === 'string' ? p.packet : [...p.packet, 0.5], ...(p.layer === 'all' ? { name: 'packet' } : { segs: UNIT.filter((u) => u.layer === p.layer).map((u) => ({ layer: u.layer, name: u.short })) }) }] : undefined,
          }),
          { id: 'unit', kind: 'unit', rows: [{ id: 'u', name: 'Packet', segs }] },
        ])
      }
      return n.done()
    },
  }),
}
