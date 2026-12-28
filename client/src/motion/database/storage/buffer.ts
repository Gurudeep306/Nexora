/* The buffer in memory: who may stay, and what each policy costs. A part of ../views/storage.ts. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel } from '../picture.ts'
import { asks, buffer, type Policy } from '../rules/storage.ts'
import { more } from './say.ts'

export const views: Views = {
  /** Pages walk into a few frames; the policy says who must leave. */
  buffer: view<{ asks: string | string[]; frames: number; policy: Policy; policies?: Policy[] }>({
    controls: (d) => [
      ...(Array.isArray(d.asks) ? [{ kind: 'text' as const, key: 'asks', label: 'Pages asked for', tries: d.asks, max: 34 }] : []),
      ...(d.policies ? [{ kind: 'choice' as const, key: 'policy', label: 'Who leaves', options: d.policies.map((p): [string, string] => [p, p === 'CLOCK' ? 'clock' : p]), value: d.policy }] : []),
    ],
    make: (d, input) => {
      const list = asks(input.asks ?? [d.asks].flat()[0])
      const policy = (input.policy ?? d.policy) as Policy
      if (!list.length || list.length > 13) throw new Error('Name 1 to 13 pages, for example A B C A.')
      if (list.some((a) => !/^[A-Z]\d?$/.test(a.page))) throw new Error('A page is one capital letter: A, B, C. Add * when it is changed, ! to pin it, ~A to give it back.')
      const run = buffer(list, d.frames, policy)
      const n = db(`${d.frames} frames, ${policy === 'CLOCK' ? 'clock' : policy}`)
      const clock = policy === 'CLOCK'
      const word = (a: (typeof list)[number]) => `${a.free ? '~' : ''}${a.page}${a.write ? '*' : ''}${a.hold ? '!' : ''}`
      const marks = run.moves.map((m) => (m.ask.free ? '·' : m.stuck ? '×' : m.hit ? 'hit' : 'miss'))
      const at = (k: number): AnyPanel[] => {
        const m = run.moves[k - 1]
        const note = (f: NonNullable<(typeof run.moves)[number]['frames'][number]>, i: number) => [f.pins ? 'pinned' : '', f.dirty ? 'dirty' : '', clock ? `bit ${f.bit ? 1 : 0}${m?.hand === i ? ', hand' : ''}` : ''].filter(Boolean).join(', ')
        return [
          { id: 'q', kind: 'bits', rows: [
            { id: 'ask', name: 'asked', cells: list.map((a, i) => ({ id: `a${i}`, v: word(a), tone: i === k - 1 ? 'now' : i < k ? 'seen' : undefined })) },
            { id: 'got', name: 'hit?', cells: list.map((_, i) => ({ id: `g${i}`, v: i < k ? marks[i][0] : '', tone: i < k && marks[i] !== 'hit' && marks[i] !== '·' ? ('bad' as const) : undefined })) },
          ], wrap: list.length > 9 ? 7 : undefined },
          { id: 'p', kind: 'pages', size: 1, places: [{ id: 'mem', name: 'Buffer', frames: d.frames, pages: (m?.frames ?? []).flatMap((f, i) => (f ? [{ id: f.page, cells: [{ id: 'v', v: f.page, tone: i === m!.frame ? ('now' as const) : undefined }], note: note(f, i), tone: i === m!.frame ? ('now' as const) : undefined }] : [])) }] },
        ]
      }
      const why: Record<Policy, string> = { LRU: 'it has not been used for the longest time', FIFO: 'it came first', MRU: 'it was used last', CLOCK: 'the hand found it with its bit at 0' }
      n.step('Empty frames', `${more(d.frames, 'frame')} of memory, each for one page. A page that is asked for must stand in one of them.`, at(0))
      run.moves.forEach((m, i) => {
        const p = m.ask.page
        const count = run.moves.slice(0, i + 1).filter((x) => !x.hit && !x.stuck).length
        const o = { result: `${more(count, 'read')} from disk` }
        const extra = `${m.ask.write ? ' It is changed in memory, so it is dirty now.' : ''}${m.ask.hold ? ' The reader still needs it, so it is pinned.' : ''}`
        if (m.ask.free) n.step(`${p} is given back`, 'Its reader is finished. The pin goes, and the page may leave again.', at(i + 1), o)
        else if (m.stuck) n.step(`No frame for ${p}`, 'Every page is pinned, so none may leave. The request must wait.', at(i + 1), o)
        else if (m.hit) n.step(`${p}: a hit`, `It is in memory already. The disk is not touched.${extra}`, at(i + 1), o)
        else n.step(m.out ? `${p}: a miss, ${m.out} leaves` : `${p}: a miss`, `${m.out ? `${m.out} goes, because ${why[policy]}.${m.wrote ? ' It is dirty, so it is written to disk first.' : ''}` : 'There is a free frame, so the page is simply read.'}${extra}`, at(i + 1), o)
      })
      return n.done()
    },
  }),
  /** How often each policy reads, for one list of pages and every size of the buffer. */
  policies: view<{ asks: string | string[]; from: number; to: number; policies: Policy[] }>({
    controls: (d) => (Array.isArray(d.asks) ? [{ kind: 'text', key: 'asks', label: 'Pages asked for', tries: d.asks, max: 40 }] : []),
    make: (d, input) => {
      const text = input.asks ?? [d.asks].flat()[0]
      const list = asks(text)
      if (!list.length || list.length > 20) throw new Error('Name 1 to 20 pages, for example A B C A.')
      const n = db('Pages read from disk')
      const rows = Array.from({ length: d.to - d.from + 1 }, (_, i) => ({ f: d.from + i, reads: d.policies.map((p) => buffer(list, d.from + i, p).reads) }))
      rows.forEach((r, i) => {
        const best = Math.min(...r.reads)
        const say = r.reads.every((x) => x === best) ? `All read ${more(best, 'time')}.` : `The fewest reads: ${d.policies.filter((_, k) => r.reads[k] === best).join(' and ')}, with ${best}.`
        n.step(`${r.f} frames`, `${list.length} requests for ${new Set(list.map((a) => a.page)).size} different pages. ${say}`, [{ id: 't', kind: 'table', cols: ['Frames', ...d.policies], rows: rows.slice(0, i + 1).map((x) => ({ id: `f${x.f}`, cells: [`${x.f}`, ...x.reads.map(String)], tone: x === r ? 'now' : undefined })) }])
      })
      return n.done()
    },
  }),
}
