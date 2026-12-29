/* One file, and everything that leads to it: names, descriptors, entries of the table of open files. The reader acts for P and its child. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type ChainPanel, type NetLesson, type PicksPanel, type Tone } from '../picture.ts'
import { move, MOVES, not, SIZE, start, type Files, type Who } from '../rules/open.ts'

export interface Told { first: string }
const MOST = 24
export const controls = (d: Told): Control[] => [{ kind: 'tap', key: 'go', label: 'What happens next', options: [d.first, '', 'oouc', 'ofe', 'uo'], value: d.first }]
const n = (k: number, one: string) => `${k} ${one}${k === 1 ? '' : 's'}`

export function tell(d: Told, input: Input): NetLesson {
  const go = [...input.go].filter((m) => MOVES.includes(m)).slice(0, MOST).join('')
  const c = system('Descriptors, open files, inode')
  let s = start()
  const show = (k: number, lit: string[] = [], bad: string[] = []): [ChainPanel, PicksPanel] => {
    const tone = (id: string): Tone | undefined => (bad.includes(id) ? 'bad' : lit.includes(id) ? 'now' : undefined)
    const set = (m: string) => (k < MOST ? { key: 'go', value: go.slice(0, k) + m } : undefined)
    const cards = (who: Who, slot: number, code: number) => s.fds[who].flatMap((e, i) => (e === null ? [] : [{ id: `${who}${i}`, slot: slot + i, name: `${who} ${i + 3}`, tone: tone(`${who}${i}`), tap: set(String(code + i)) && { label: `${who} reads through descriptor ${i + 3}`, set: set(String(code + i))! } }]))
    const fds = [...cards('P', 0, 0), ...cards('C', 3, 3)]
    const can = (m: string, name: string, say: string): PicksPanel['rows'][number] => { const no = not(s, m); return { id: m, name, say: no ?? say, tone: no ? 'gone' : undefined, set: no ? undefined : set(m) } }
    return [
      {
        id: 'way', kind: 'chain',
        cols: [
          { id: 'fd', name: 'fd', slots: 6, cards: fds },
          { id: 'open', name: 'Open files', slots: 3, cards: s.entries.map((e) => ({ id: `e${e.id}`, slot: e.slot, name: `at ${e.at}`, lines: [n(e.refs, 'fd')], tone: tone(`e${e.id}`) })) },
          { id: 'ino', name: 'Inode', slots: 1, cards: [{ id: 'i', slot: 0, name: s.gone ? 'free' : 'file 7', lines: [n(s.names.length, 'name'), `open: ${s.entries.length}`], tone: s.gone ? 'gone' : tone('i') }] },
          { id: 'name', name: 'Names', slots: 2, cards: s.names.map((x) => ({ id: x, slot: x === 'a.txt' ? 0 : 1, name: x, tone: tone(x) })) },
        ],
        links: [
          ...(['P', 'C'] as const).flatMap((who) => s.fds[who].flatMap((e, i) => (e === null ? [] : [{ a: `${who}${i}`, b: `e${e}`, tone: tone(`${who}${i}`) }]))),
          ...s.entries.map((e) => ({ a: `e${e.id}`, b: 'i', tone: tone(`e${e.id}`) })),
          ...s.names.map((x) => ({ a: x, b: 'i', tone: tone(x) })),
        ],
      },
      {
        id: 'do', kind: 'picks', title: 'Tap a card “P 3” to read 10 bytes, or:',
        rows: [
          can('o', 'P: open', s.names.length ? `the file “${s.names[0]}”` : 'there is no name any more'), can('f', 'P: fork()', 'P gets a child C'), can('c', 'P: close', 'its lowest descriptor'),
          can('e', 'C: exit', 'the child ends'), can('l', 'ln', 'one more name for the file'), can('u', 'rm', `removes the name “${s.names[0] ?? ''}”`),
        ],
      },
    ]
  }
  c.step('A file with one name', `The file has ${SIZE} bytes. Its inode is number 7, and one name leads to it. Nobody has it open.`, show(0))
  ;[...go].forEach((m, i) => {
    const was: Files = s
    const no = not(s, m)
    if (no) return
    const r = move(s, m)
    s = r.s
    const k = i + 1
    if (r.failed) c.step('open() returns −1', 'There is no name that leads to the file, so nobody can open it any more. Those who opened it before can still read.', show(k))
    else if (m === 'o') {
      const e = s.entries.find((x) => x.id === s.made)!
      const fd = s.fds.P.indexOf(e.id)
      c.step(`P opens the file and gets ${fd + 3}`, `open() has made a new entry with its own place in the file: 0.${was.entries.length ? ' The other entry stays where it is, although both lead to the same inode.' : ' The number is only a ticket: it leads to the entry, and the entry to the inode.'}`, show(k, [`P${fd}`, `e${e.id}`]))
    } else if (/\d/.test(m)) {
      const [who, at]: [Who, number] = Number(m) < 3 ? ['P', Number(m)] : ['C', Number(m) - 3]
      const id = s.fds[who][at]!
      const e = s.entries.find((x) => x.id === id)!
      const friend = e.refs > 1
      c.step(r.got ? `${who} reads ${r.got} bytes through ${at + 3}` : `${who} reads and gets 0 bytes`, r.got ? `They are bytes ${e.at - r.got} to ${e.at - 1}. The place moves to ${e.at}.${friend ? ' It moves for everybody who shares this entry.' : was.entries.length > 1 ? ' The other entry does not move.' : ''}` : 'The place is at the end of the file. read() returns 0, and that means: end of file.', show(k, [`${who}${at}`, `e${id}`]))
    } else if (m === 'f') c.step('P calls fork()', s.entries.length ? `The child gets a copy of the descriptors, not of the entries. Each entry now counts twice as many descriptors, and parent and child share one place in the file.` : 'The child gets a copy of the descriptors. P has nothing open, so there is nothing to copy.', show(k, s.fds.C.flatMap((e, j) => (e === null ? [] : [`C${j}`, `e${e}`]))))
    else if (m === 'l') { const x = s.names.at(-1)!; c.step(`One more name: ${x}`, 'Not one byte was copied. The new name leads to the same inode, and the inode counts its names: 2. Neither of the two is the “real” one.', show(k, [x, 'i'])) }
    else if (m === 'u') c.step(`rm ${was.names[0]}`, s.gone ? 'No name is left, and nobody has the file open. Only now are the inode and its blocks free.' : s.names.length ? `Only the name goes. The inode still has ${n(s.names.length, 'name')}, so the file stays.` : 'No name is left. But somebody still has the file open, so nothing is freed. It can still be read, and it goes with the last close.', show(k, ['i'], s.gone ? ['i'] : []))
    else {
      const left = was.entries.length - s.entries.length
      const title = m === 'c' ? `P closes ${was.fds.P.findIndex((x) => x !== null) + 3}` : 'The child ends'
      c.step(title, `${m === 'e' ? 'The kernel closes all that it had open. ' : ''}${s.gone ? 'That was the last one, and the file has no name any more. So its inode and blocks are free now.' : left ? 'Nobody leads to the entry any more, so it goes, with its place in the file.' : was.entries.length ? 'The entry stays, because another descriptor still leads to it.' : 'It had nothing open.'}`, show(k, ['i']))
    }
  })
  const out = c.done()
  const f = out.frames.at(-1)!
  f.note.result = s.gone ? 'The file is gone' : `${n(s.entries.length, 'open file')}, ${n(s.names.length, 'name')}`
  if (input.go !== d.first) out.at = out.frames.length - 1
  return out
}
