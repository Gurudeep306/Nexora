/* Chapter 1, lesson 1: why machines share a network at all. */
import { view, type Views } from '../../compiler/view.ts'
import { net, type MapLink, type MapNode, type MapPacket, type Panel, type TablePanel } from '../picture.ts'
/** 499500 reads as 499,500. */
const num = (n: number) => n.toLocaleString('en-US')

/** Cables when every pair of n machines gets its own. */
export const pairs = (n: number) => (n * (n - 1)) / 2

const HOUSES: MapNode[] = [
  { id: 'asha', part: 'house', name: 'Asha', at: [0, 0] },
  { id: 'ravi', part: 'house', name: 'Ravi', at: [2, 0] },
  { id: 'meena', part: 'house', name: 'Meena', at: [0, 2] },
  { id: 'john', part: 'house', name: 'John', at: [2, 2] },
]
const BOX: MapNode = { id: 'box', part: 'switch', name: 'One box', at: [1, 1] }

export const opening: Views = {
  cables: view({
    make: () => {
      const n = net('A cable for every pair, or one box for all')
      const table = (counts: number[], box: boolean, now?: number): TablePanel => ({
        kind: 'table', id: 'count', cols: ['Houses', 'Own cable for each pair', 'With a box'],
        rows: counts.map((c) => ({ id: `n${c}`, cells: [num(c), num(pairs(c)), box ? num(c) : ''], tone: c === now ? 'now' : undefined })),
      })
      const map = (k: number, box = false, packets?: MapPacket[]): Panel => {
        const here = HOUSES.slice(0, k)
        const links: MapLink[] = box ? here.map((h) => ({ a: h.id, b: 'box' })) : here.flatMap((a, i) => here.slice(i + 1).map((b) => ({ a: a.id, b: b.id, tone: b === here[k - 1] ? ('now' as const) : undefined })))
        return { kind: 'map', id: 'map', turn: false, nodes: box ? [...here, { ...BOX, tone: packets ? undefined : 'now' }] : here, links, packets }
      }
      n.step('Two houses, one cable', 'Asha and Ravi want to share photos. They pull a cable between their houses, and it works.', [map(2), table([2], false, 2)])
      n.step('Meena joins', 'She wants to reach both of them. That takes two new cables.', [map(3), table([2, 3], false, 3)])
      n.step('John joins', 'Three more. Every newcomer needs a cable to everybody who is already there.', [map(4), table([2, 3, 4], false, 4)])
      n.step('A small town makes it hopeless', `Each of 1000 houses would need 999 cables. A cable joins two houses, so the town needs ${num(pairs(1000))} of them.`, [map(4), table([2, 3, 4, 1000], false, 1000)], { result: 'one cable for each pair does not work' })
      n.step('One box in the middle', 'Now each house needs a single cable, to the box. The box passes on what it gets.', [map(4, true), table([2, 3, 4, 1000], true)], { result: '1000 houses, 1000 cables' })
      n.step('But who gets this photo?', 'The box serves everybody, so it must be told whom the photo is for. Sharing needs addresses and rules. The rest of this course is about them.', [map(4, true, [{ id: 'p', at: ['asha', 'box', 0.6], name: 'for John', tone: 'now' }]), table([2, 3, 4, 1000], true)])
      return n.done()
    },
  }),
}
