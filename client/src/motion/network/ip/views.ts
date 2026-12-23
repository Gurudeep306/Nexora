/*
  The addressing figures as Views of the figure shell (../../compiler/view.ts): what the reader can change, and the
  lesson for it. The shell draws a lesson that isIpLesson() with IpStage.
*/
import { view, type Views } from '../../compiler/view.ts'
import { alignLesson, cutLesson, joinLesson, joinPiecesLesson, maskLesson, rangeLesson, readNeeds, readRoutes, routeLesson, sameLesson, shareLesson } from './pictures.ts'

const words = (s: string) => s.split(/[\s,]+/).filter(Boolean)
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)
function whole(s: string): number {
  if (!/^\d{1,5}$/.test(s)) throw new Error('Use whole numbers of bytes, such as 3820 1400.')
  return Number(s)
}

export const views: Views = {
  mask: view<{ tries: string[]; length?: number }>({
    controls: (d) => [
      { kind: 'text', key: 'address', label: 'Your own address', tries: d.tries, max: 15 },
      { kind: 'number', key: 'length', label: 'Mask edge after bit', min: 1, max: 30, value: d.length ?? 24 },
    ],
    make: (_, i) => maskLesson(i.address, Number(i.length)),
  }),
  same: view<{ tries: string[]; length?: number }>({
    controls: (d) => [
      { kind: 'text', key: 'pair', label: 'Two addresses', tries: d.tries, max: 34 },
      { kind: 'number', key: 'length', label: 'Mask edge after bit', min: 1, max: 30, value: d.length ?? 24 },
    ],
    make: (_, i) => {
      const [a, b, more] = words(i.pair)
      if (!b || more) throw new Error('Write two addresses with a space between them.')
      return sameLesson(a, b, Number(i.length))
    },
  }),
  align: view<{ provider: string; tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'block', label: 'Your own block', tries: d.tries, max: 18 }],
    make: (d, i) => alignLesson(d.provider, i.block),
  }),
  share: view<{ whole: string; tries: { name: string; lines: string[] }[] }>({
    controls: (d) => [
      { kind: 'lines', key: 'needs', label: 'A name and the number of hosts on each line', tries: d.tries, max: 120 },
      { kind: 'choice', key: 'order', label: 'Order', options: [['largest', 'Largest first'], ['smallest', 'Smallest first']] },
    ],
    make: (d, i) => shareLesson(d.whole, readNeeds(i.needs), i.order as 'largest' | 'smallest'),
  }),
  join: view<{ tries: { name: string; lines: string[] }[] }>({
    controls: (d) => [{ kind: 'lines', key: 'blocks', label: 'One block on each line', tries: d.tries, max: 160 }],
    make: (_, i) => joinLesson(lines(i.blocks)),
  }),
  range: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'range', label: 'First and last address', tries: d.tries, max: 34 }],
    make: (_, i) => {
      const [a, b, more] = words(i.range)
      if (!b || more) throw new Error('Write the first and the last address with a space between them.')
      return rangeLesson(a, b)
    },
  }),
  route: view<{ tables: { name: string; lines: string[] }[]; tries: string[] }>({
    controls: (d) => [
      { kind: 'text', key: 'address', label: 'Your own destination', tries: d.tries, max: 15 },
      { kind: 'lines', key: 'table', label: 'A block and a next hop on each line', tries: d.tables, max: 220 },
    ],
    make: (_, i) => routeLesson(readRoutes(i.table), i.address),
  }),
  cut: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'sizes', label: 'Datagram, then each MTU', tries: d.tries, max: 24 }],
    make: (_, i) => {
      const [total, ...mtus] = words(i.sizes).map(whole)
      if (!mtus.length || mtus.length > 3) throw new Error('Write the size of the datagram, then the MTU of 1 to 3 links.')
      return cutLesson(total, mtus)
    },
  }),
  gather: view<{ total: number; mtu: number }>({
    controls: () => [{ kind: 'choice', key: 'lost', label: 'What happens on the way', options: [['no', 'All arrive'], ['yes', 'One is lost']] }],
    make: (d, i) => joinPiecesLesson(d.total, d.mtu, i.lost === 'yes'),
  }),
}
