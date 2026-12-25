/*
  The pictures of the lesson "What happens after you press Enter?": the packets that leave the laptop, in order, and the
  time until the page is there, piece by piece. The rules are in rules/click.ts.
*/
import type { Lesson } from '../../model.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
import { net, type FormulaPanel, type MapNode, type MapPacket, type Panel } from '../picture.ts'
import { budget, FACT, leaves, type Budget, type Known } from '../rules/click.ts'

const STATES: Record<string, [name: string, known: Known[], says: string]> = {
  restart: ['Just restarted', [], 'The host has only its MAC address.'],
  empty: ['Caches are empty', ['address', 'gateway'], 'The host has an address and knows its gateway. It does not know the server.'],
  name: ['Name is cached', ['address', 'gateway', 'name'], 'It has asked for this name before.'],
  open: ['Connection is open', ['connection'], 'The user clicks a second page of the same site.'],
}

function orderSteps(state: string, image: 'same' | 'other' | 'none'): Lesson {
  const [, known, says] = STATES[state]
  const n = net('What leaves first?')
  const sent = leaves(known, image)
  const nodes: MapNode[] = [
    { id: 'laptop', part: 'laptop', name: 'Laptop', at: [0, image === 'other' ? 1 : 0.5] },
    { id: 'home', part: 'router', name: 'Home router', at: [1, image === 'other' ? 1 : 0.5] },
    { id: 'resolver', part: 'dns', name: 'Resolver', at: [2, 0] },
    { id: 'server', part: 'server', name: 'Server', at: [2, 1] },
    ...(image === 'other' ? [{ id: 'other', part: 'server' as const, name: 'Images', at: [2, 2] as [number, number] }] : []),
  ]
  const show = (k: number): Panel[] => {
    const now = sent[k]
    const packet: MapPacket[] = now ? [{ id: now.id, at: now.to, via: now.to === 'home' ? ['laptop'] : ['laptop', 'home'], name: now.says, tone: 'now' }] : []
    return [
      { id: 'map', kind: 'map', turn: false, nodes: nodes.map((x) => ({ ...x, tone: now && x.id === now.to ? 'now' : undefined })), links: nodes.filter((x) => x.id !== 'home').map((x) => ({ a: x.id === 'laptop' ? 'laptop' : 'home', b: x.id === 'laptop' ? 'home' : x.id })), packets: packet },
      { id: 't', kind: 'table', beside: true, cols: ['', 'Leaves', 'Brings'], rows: sent.slice(0, k + 1).map((s, i) => ({ id: s.id, cells: [String(i + 1), s.says, s.gets], tone: i === k ? 'now' : undefined })) },
    ]
  }
  n.step('Enter', `${says} Ask before each packet: what must be known to send it?`, show(-1))
  sent.forEach((s, i) => n.step(`${s.says}${s.to === 'other' ? ' to the image server' : ''}`, `${s.needs.length ? `It needs: ${s.needs.map((x) => FACT[x]).join(', ')}. ` : 'It needs nothing: it is a broadcast from 0.0.0.0. '}It brings ${/^(own|MAC|IP)/.test(s.gets) ? 'the ' : ''}${s.gets}.`, show(i)))
  n.step('The order is forced', 'Swap any two and one of them lacks something. A thing that is known already is left out; nothing changes places.', show(sent.length), { result: sent.map((s) => s.says).join(', ') })
  return n.done()
}

const WHY: Record<string, string> = {
  dns: 'One round trip for each server that is asked. They may be at different distances, so add their own times.',
  tcp: 'SYN there, SYN+ACK back. The third segment costs nothing: the request travels with it.',
  tls: 'The keys are agreed on before anything is asked.',
  get: 'The request goes there, the first byte comes back.',
  send: 'The rest of the page follows. It takes the size divided by the rate; this is not a round trip.',
}
function budgetSteps(b: Budget): Lesson {
  const { parts, total } = budget(b)
  const n = net('Where do the milliseconds go?')
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((s, p) => s + p.ms, 0))
  const show = (k: number, lines: FormulaPanel['lines']): Panel[] => [
    { id: 'l', kind: 'line', max: total, ticks: [{ at: 0, label: '0' }, ...starts.slice(1, k + 1).map((at) => ({ at, label: String(at) })), ...(k >= parts.length - 1 ? [{ at: total, label: `${total} ms` }] : [])], rows: parts.map((p, i) => ({ id: p.id, name: p.name, bars: i <= k ? [{ id: p.id, from: starts[i], to: starts[i] + p.ms, label: `${p.ms}`, tag: '', tone: i === k ? 'now' : 'done' }] : [] })) },
    { id: 'f', kind: 'formula', lines },
  ]
  const term = (id: string, ms: number) => (id === 'dns' ? b.dns.join(' + ') : id === 'send' ? String.raw`\tfrac{${b.kbytes * 8}\,\text{kbit}}{${b.mbps}\,\text{Mbps}}` : String(ms))
  parts.forEach((p, k) => n.step(`${p.name}: ${p.ms} ms`, WHY[p.id], show(k, [{ id: 'T', tex: String.raw`T = ${parts.slice(0, k).map((x) => x.ms).concat([]).join(' + ')}${k ? ' + ' : ''}\now{${term(p.id, p.ms)}}` }])))
  n.step('Add them up', 'The pieces cannot overlap: each one needs what the one before has brought.', show(parts.length, [{ id: 'T', tex: String.raw`T = T_{DNS} + ${b.tls ? '3' : '2'}\,RTT + \tfrac{L}{R}` }, { id: 'v', tex: String.raw`= \now{${total}\ \text{ms}}` }]), { result: `${total} ms` })
  return n.done()
}

const pick = (key: string, label: string, options: [string, string][]): Control => ({ kind: 'choice', key, label, options })
export const views: Views = {
  order: view<{ states?: string[]; image?: 'same' | 'other' | 'none' }>({
    controls: (d) => ((d.states?.length ?? 4) > 1 ? [pick('state', 'Before the click', (d.states ?? Object.keys(STATES)).map((s) => [s, STATES[s][0]]))] : []),
    make: (d, i) => orderSteps(i.state ?? d.states?.[0] ?? 'empty', d.image ?? 'same'),
  }),
  budget: view<Budget>({
    controls: () => [pick('tls', 'Page over', [['0', 'HTTP'], ['1', 'HTTPS']])],
    make: (d, i) => budgetSteps({ ...d, tls: Number(i.tls ?? d.tls) }),
  }),
}
