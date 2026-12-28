/* One short figure for every kind of panel of this course: the code to copy (docs/ui/computer-figures.md). */
import { view, type Views } from '../../compiler/view.ts'
import { computer } from '../picture.ts'

export const views: Views = {
  memory: view({
    make: () => {
      const c = computer('A pointer walks down')
      const cells = (at: number) => ['12', '7', '30', '5'].map((v, i) => ({ addr: String(100 + i), v, tone: i === at ? ('now' as const) : i < at ? ('seen' as const) : undefined }))
      for (const i of [0, 1, 2]) c.step(`Address ${100 + i}`, 'A pointer holds an address, and it glides to its new place.', [{ id: 'm', kind: 'memory', cells: cells(i), pointers: [{ id: 'pc', name: 'PC', at: String(100 + i), tone: 'now' }] }])
      return c.done()
    },
  }),
  wave: view({
    make: () => {
      const c = computer('Three signals')
      for (const now of [2, 4, 8]) c.step(`Time ${now}`, 'What lies after the present moment is not drawn yet.', [{
        id: 'w', kind: 'wave', span: 8, now,
        signals: [{ id: 'clk', name: 'Clock', kind: 'clock', period: 2 }, { id: 'rd', name: 'Read', kind: 'bit', points: [[0, '0'], [2, '1'], [6, '0']] }, { id: 'd', name: 'Data', kind: 'bus', points: [[0, ''], [4, '42'], [7, '']], tone: now > 4 ? 'now' : undefined }],
      }])
      return c.done()
    },
  }),
  pipe: view({
    make: () => {
      const c = computer('Five instructions overlap')
      const hue = { IF: 'io', ID: 'control', EX: 'alu', ME: 'memory', WB: 'register' } as const
      const names = ['ADD', 'SUB', 'AND']
      for (const now of [1, 3, 5, 7]) c.step(`Clock cycle ${now}`, 'Each column is one clock cycle: read down to see what every stage is doing.', [{
        id: 'p', kind: 'pipe', cycles: 7, now,
        rows: names.map((name, r) => ({ id: `i${r}`, name, cells: (['IF', 'ID', 'EX', 'ME', 'WB'] as const).map((v, i) => ({ at: r + i + 1, v, hue: hue[v], tone: r + i + 1 === now ? ('now' as const) : undefined })).filter((x) => x.at <= now) })),
        arrows: now >= 5 ? [{ id: 'f', from: ['i0', 3], to: ['i1', 4] }] : [],
      }])
      return c.done()
    },
  }),
}
