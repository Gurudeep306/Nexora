/*
  The figure on the subject's own page (pages/subject/CourseFigure.tsx): the whole machine of chapter 12, and for each
  chapter of the GATE part the place where it lives. A tap on a part opens its chapter. The page gives the chapters, so
  numbers and titles are always those of the course.
*/
import { view, type Views } from '../../compiler/view.ts'
import { NARROW, WIDE } from '../boards/whole.ts'
import { computer, type BoardPanel, type Token, type Tone } from '../picture.ts'

interface Place {
  /** The question that the chapter answers. */
  asks: string
  at: string[]
  token?: Omit<Token, 'id'>
}

const PLACES: Record<string, Place> = {
  'from-a-switch': { asks: 'How do a few switches add two numbers, and how does a circuit remember a bit?', at: ['r1', 'r2'] },
  'the-whole-computer': { asks: 'What does a computer do, over and over again, from the first instruction to the last?', at: ['cpu', 'memory', 'disk', 'screen'], token: { name: 'next', via: ['pctlb'] } },
  performance: { asks: 'Two processors, one program. Which one is faster, and by how much?', at: ['cpu'] },
  instructions: { asks: 'How are an order, its operands and an address packed into a few bits?', at: ['pc', 'f2'] },
  'alu-design': { asks: 'One circuit that adds, subtracts, compares and multiplies. How is it built?', at: ['alu'], token: { name: '30 + 5', via: ['xalu'] } },
  'datapath-and-control': { asks: 'Who opens which gate in which clock cycle, so that an instruction really happens?', at: ['D', 'X', 'r1', 'r2', 'alu'] },
  pipelining: { asks: 'Five instructions at once. What happens when one of them needs what another has not finished?', at: ['F', 'D', 'X', 'M', 'W'], token: { name: 'R1', via: ['forward'] } },
  'main-memory': { asks: 'How do many small chips become one large memory, and which of them answers?', at: ['memory'] },
  cache: { asks: 'Memory is a hundred times too slow. How can a small copy hide that?', at: ['cache'], token: { name: 'block', via: ['-line'] } },
  'storage-and-virtual-memory': { asks: 'A program is larger than memory. Who brings the missing page, and how long does it take?', at: ['tlb', 'table', 'disk'], token: { name: 'page 3', via: ['pagein'] } },
  'input-output': { asks: 'A key, a disk, a screen: how does the processor notice them without waiting?', at: ['dma', 'screen'], token: { name: 'ready', via: ['interrupt'] } },
  revision: { asks: 'One small program runs through everything, and you see who waits for whom.', at: ['F', 'D', 'X', 'M', 'W', 'alu', 'tlb', 'cache', 'table', 'dma', 'disk', 'screen'] },
}
/** What the parts hold while the machine runs; the same on every step, so only the light moves. */
const AT_WORK = { F: 'SUB', D: 'ADD', X: 'LOAD', M: 'OUT', W: 'STORE', pc: '0406', r1: '30', r2: '35', tlb: '0→2 3→5', cache: '240x, 500x', table: '0→2 3→5', f2: 'program', f5: 'prices', f7: 'another', disk: 'page 3', screen: '35' }
const slug = (id: string) => id.replace(/^\d\d-/, '')
export const placed = (id: string) => slug(id) in PLACES

export const views: Views = {
  map: view<{ chapters: { id: string; n: number; title: string }[] }>({
    problems: (d) => [
      ...(d.chapters.some((c) => placed(c.id)) ? [] : ['no chapter has a place on the map']),
      ...Object.values(PLACES).flatMap((p) => p.at).filter((id) => !WIDE.parts.some((q) => q.id === id)).map((id) => `there is no part “${id}”`),
    ],
    make: (d) => {
      const c = computer('Where each chapter lives')
      const chapters = d.chapters.filter((x) => placed(x.id))
      // A part belongs to the chapter that is about the fewest parts beside it.
      const taps: BoardPanel['taps'] = {}
      const size: Record<string, number> = {}
      chapters.forEach((x, step) => {
        const { at } = PLACES[slug(x.id)]
        for (const id of at) if (!WIDE.parts.some((p) => p.id === id && p.shape === 'group') && at.length < (size[id] ?? Infinity)) {
          size[id] = at.length
          taps[id] = { step, label: `Chapter ${x.n}: ${x.title}` }
        }
      })
      for (const x of chapters) {
        const p = PLACES[slug(x.id)]
        c.step(x.title, p.asks, [{
          id: 'whole', kind: 'board', wide: WIDE, narrow: NARROW, taps, values: AT_WORK,
          tones: Object.fromEntries(p.at.map((id) => [id, (p.at.length > 2 ? 'seen' : 'now') as Tone])),
          tokens: p.token ? [{ id: 't', ...p.token }] : undefined,
        }], { result: `Chapter ${x.n}` })
      }
      return c.done()
    },
  }),
}
