/* The figures of chapter 8, Routing (docs/ui/network-figures.md). The work is in ../routing/, the rules in ../rules/routing.ts. */
import { view, type Views } from '../../compiler/view.ts'
import { copiesSteps, dijkstraSteps, floodSteps, forwardSteps, idleSteps, mapSteps, pathSteps, raceSteps, traceSteps } from '../routing/paths.ts'
import { netControls, netOf, type NetData } from '../routing/stage.ts'
import { bestSteps, changeSteps, equationSteps, firstSteps, INSIDE, insideSteps, lanSteps, levelSteps, lossSteps, roundSteps, updateSteps, type UpdateData } from '../routing/vectors.ts'
import type { Horizon } from '../rules/routing.ts'

type Broken = NetData & { lost: [string, string]; /** Fix the rule in place of the three buttons. */ rule?: Horizon }

const MEMORY: [string, string] = ['once', 'Remembered']
const LIMITS: [string, string][] = [2, 3, 4].map((n) => [String(n), `${n} hops`])

export const views: Views = {
  forward: view<NetData>({ controls: netControls, make: (d, i) => { const { net, from, to } = netOf(d, i.net); return forwardSteps(net, from, to, d) } }),
  trace: view<NetData & { next: Record<string, string>; ttl: number }>({ make: (d) => { const { net, from, to } = netOf(d, undefined); return traceSteps(net, d.next, from, to, d.ttl, d) } }),
  dijkstra: view<NetData>({ controls: netControls, make: (d, i) => { const { net, from } = netOf(d, i.net); return dijkstraSteps(net, from, d) } }),
  idle: view<NetData>({ controls: netControls, make: (d, i) => { const { net } = netOf(d, i.net); if (net.links.length > 12) throw new Error('Use at most 12 links.'); return idleSteps(net, d) } }),
  flood: view<NetData & { /** Open with the hop limit in place of the memory. */ limit?: true }>({
    controls: (d) => [...netControls(d), { kind: 'choice', key: 'memory', label: 'Old packets', options: d.limit ? [LIMITS[1], LIMITS[0], LIMITS[2], MEMORY] : [MEMORY, ...LIMITS] }],
    make: (d, i) => { const { net, from } = netOf(d, i.net); return floodSteps(net, from, i.memory === 'once', Number(i.memory), d) },
  }),
  copies: view<NetData>({ controls: netControls, make: (d, i) => { const { net, from } = netOf(d, i.net); return copiesSteps(net, from, d) } }),
  map: view<NetData>({ controls: netControls, make: (d, i) => mapSteps(netOf(d, i.net, 5).net, d) }),
  race: view<Broken>({ make: (d) => raceSteps(netOf(d, undefined).net, d.lost, d) }),
  paths: view<NetData>({ controls: netControls, make: (d, i) => { const { net, from } = netOf(d, i.net); return pathSteps(net, from, d) } }),
  update: view<UpdateData>({ make: (d) => updateSteps(d) }),
  equation: view<NetData>({
    controls: () => [{ kind: 'number', key: 'v', label: 'Link X–V', min: 1, max: 9, value: 2 }, { kind: 'number', key: 'w', label: 'Link X–W', min: 1, max: 9, value: 1 }],
    make: (d, i) => equationSteps(Number(i.v), Number(i.w), d),
  }),
  lan: view<NetData & { routers: number }>({ controls: (d) => [{ kind: 'number', key: 'n', label: 'Routers', min: 3, max: 6, value: d.routers }], make: (d, i) => lanSteps(Number(i.n), d) }),
  best: view<NetData & { sizes: number[] }>({ controls: (d) => [{ kind: 'choice', key: 'n', label: 'Networks', options: d.sizes.map((n) => [String(n), `${n} networks`]) }], make: (d, i) => bestSteps(Number(i.n), d) }),
  rounds: view<NetData>({ controls: netControls, make: (d, i) => roundSteps(netOf(d, i.net, 5).net, d) }),
  loss: view<Broken>({
    controls: (d) => [...netControls(d), ...(d.rule ? [] : [{ kind: 'choice' as const, key: 'rule', label: 'What a router tells its next hop', options: [['none', 'Everything'], ['split', 'Split horizon'], ['poison', 'Poison reverse']] as [string, string][] }])],
    make: (d, i) => {
      const { net, to } = netOf(d, i.net)
      const link = net.links.find((l) => d.lost.every((x) => l.includes(x))) ?? net.links.find((l) => l.includes(to))!
      return lossSteps(net, [link[0], link[1]], to, d.rule ?? (i.rule as Horizon), 16, d)
    },
  }),
  change: view<NetData & { link: [string, string]; costs: number[] }>({
    controls: (d) => [{ kind: 'choice', key: 'cost', label: 'New cost', options: d.costs.map((c) => [String(c), `New cost ${c}`]) }],
    make: (d, i) => { const { net, to } = netOf(d, undefined); return changeSteps(net, d.link, Number(i.cost), to, d) },
  }),
  first: view<NetData & { /** One case only. */ who?: 'P' | 'Q' }>({ controls: (d) => d.who ? [] : [{ kind: 'choice', key: 'who', label: 'Who sends first', options: [['P', 'P first'], ['Q', 'Q first']] }], make: (d, i) => firstSteps(d.who ?? (i.who as 'P' | 'Q'), d, !d.who) }),
  levels: view<NetData & { sizes: [areas: number, each: number][] }>({
    controls: (d) => [{ kind: 'choice', key: 'size', label: 'Size', options: d.sizes.map(([a, m]) => [`${a} ${m}`, `${a} areas of ${m}`]) }],
    make: (d, i) => { const [a, m] = i.size.split(' ').map(Number); return levelSteps(a, m, d) },
  }),
  inside: view<NetData & { protocols?: string[] }>({
    controls: (d) => [{ kind: 'choice', key: 'which', label: 'Protocol', options: (d.protocols ?? Object.keys(INSIDE)).map((k) => [k, INSIDE[k].name]) }],
    make: (d, i) => insideSteps(i.which, d),
  }),
}
