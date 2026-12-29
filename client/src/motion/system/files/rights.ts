/* Who may do what: the same rights as one table, as lists at the objects, or as tickets; and how much has to be looked at. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type BlocksPanel, type NetLesson, type PicksPanel, type Tone } from '../picture.ts'
import { ask, clear, type Kept, type Look, type Matrix } from '../rules/rights.ts'

export interface Told { rights: Matrix; objects: string[]; ask: string }
export const controls = (d: Told): Control[] => [
  { kind: 'choice', key: 'op', label: 'The question', options: [['r', 'may it read?'], ['w', 'may it write?'], ['x', 'may it run it?'], ['clear', 'nobody may use it any more']] },
  { kind: 'tap', key: 'ask', label: 'Who and what', options: [d.ask, ...Object.keys(d.rights).flatMap((w) => d.objects.map((o) => `${w}:${o}`)).filter((x) => x !== d.ask)], value: d.ask },
  { kind: 'tap', key: 'kept', label: 'How the rights are kept', options: ['table', 'lists', 'tickets'], value: 'table' },
]
const KEPT: Record<Kept, [string, string]> = { table: ['One table', 'a field for everybody and everything'], lists: ['A list at each object', 'access-control lists'], tickets: ['Tickets for each user', 'capabilities'] }
const VERB: Record<string, string> = { r: 'read', w: 'write', x: 'run' }

export function tell(d: Told, input: Input): NetLesson {
  const m = d.rights
  const users = Object.keys(m)
  const [who, obj] = input.ask.split(':')
  const kept = input.kept as Kept
  const all = input.op === 'clear'
  const go = (k: Kept) => (all ? { ok: true, ...clear(m, k, obj) } : { ...ask(m, k, who, obj, input.op), gone: [] as Look[] })
  const me = go(kept)
  const c = system('Who may do what')
  const show = (n: number, end = false): [BlocksPanel, BlocksPanel, PicksPanel] => {
    const seen = me.looks.slice(0, n)
    const tone = (w: string, o: string): Tone | undefined => {
      const i = seen.findIndex((l) => l.who === w && l.obj === o)
      if (end && all && me.gone.some((g) => g.who === w && g.obj === o)) return 'gone'
      if (end && !all && w === who && o === obj) return me.ok ? 'now' : 'bad'
      return i < 0 ? undefined : i === n - 1 && !end ? 'now' : 'seen'
    }
    const has = (w: string, o: string) => (end && all && o === obj ? '' : m[w][o] ?? '')
    const table: BlocksPanel = {
      id: 'all', kind: 'blocks', title: 'All rights. Tap a field to ask about it', look: 'plain', heads: d.objects.map((o) => ({ id: o, name: o })), rows: users,
      cells: users.flatMap((w) => d.objects.map((o) => ({ id: `${w}.${o}`, name: has(w, o) || undefined, tone: kept === 'table' ? tone(w, o) ?? (w === who && o === obj && !all ? ('seen' as const) : undefined) : w === who && o === obj && !all ? ('seen' as const) : undefined, tap: { label: `${w} and ${o}`, set: { key: 'ask', value: `${w}:${o}` } } }))),
    }
    const [rows, most] = kept === 'tickets' ? [users, d.objects.length] : [d.objects, users.length]
    const entry = (r: string) => (kept === 'tickets' ? d.objects.filter((o) => m[r][o]).map((o) => [r, o, o]) : users.filter((w) => m[w][r]).map((w) => [w, r, w]))
    const cut: BlocksPanel = {
      id: kept, kind: 'blocks', title: kept === 'tickets' ? 'The same, cut into rows: the tickets of each user' : 'The same, cut into columns: a list at each object', per: [most, most], rows,
      cells: rows.flatMap((r) => Array.from({ length: most }, (_, i) => { const e = entry(r)[i]; const gone = end && all && e && e[1] === obj; return { id: `${r}.${i}`, name: e && !gone ? `${e[2]} ${m[e[0]][e[1]]}` : undefined, tone: e && tone(e[0], e[1]) } })),
    }
    const picks: PicksPanel = { id: 'how', kind: 'picks', rows: (['table', 'lists', 'tickets'] as const).map((k) => { const n2 = go(k).looks.length; return { id: k, name: KEPT[k][0], say: KEPT[k][1], v: `looks at ${n2}`, tone: k === kept ? ('now' as const) : undefined, set: { key: 'kept', value: k } } }) }
    return kept === 'table' ? ([table, picks] as unknown as [BlocksPanel, BlocksPanel, PicksPanel]) : [table, cut, picks]
  }
  const used = users.reduce((a, w) => a + Object.keys(m[w]).length, 0)
  c.step(all ? `Nobody may use ${obj} any more` : `May ${who} ${VERB[input.op]} ${obj}?`, kept === 'table' ? `The table has ${users.length * d.objects.length} fields, and only ${used} of them are filled. With 100 users and 10,000 files nearly all would be empty, so real systems do not store it like this.` : kept === 'lists' ? 'Only the filled fields are kept. Each object has its own list of who may do what.' : 'Only the filled fields are kept. Each user holds tickets, and the kernel guards them, so that nobody can write one.', show(0))
  me.looks.forEach((l, i) => {
    const mine = l.who === who && l.obj === obj
    const e = m[l.who][l.obj]
    c.step(kept === 'table' ? `Row ${l.who}, column ${l.obj}` : kept === 'lists' ? `The list of ${l.obj}: ${l.who}` : `The tickets of ${l.who}: ${l.obj}`, all ? (l.obj === obj ? (e ? `“${e}” is taken away.` : 'The field is empty. Nothing to do here.') : 'This ticket is for something else. It had to be looked at all the same.') : mine || kept === 'table' ? (e ? `Here stands “${e}”.` : 'The field is empty.') : kept === 'lists' ? `This entry is not for ${who}. On to the next one.` : `This ticket is not for ${obj}. On to the next one.`, show(i + 1))
  })
  const entry = m[who][obj]
  const n = me.looks.length
  const looks = `${n} look${n === 1 ? '' : 's'}`
  if (all) c.step(`Nobody can use ${obj} now`, kept === 'tickets' ? 'With tickets this is the hard question: they are spread over all users, and each user has to be searched.' : kept === 'lists' ? 'Everything about it stood in one place. With lists this is easy.' : 'One column of the table was gone through.', show(n, true), { result: `${me.gone.length} rights taken away with ${looks}` })
  else c.step(me.ok ? 'Yes' : 'No', me.ok ? `“${entry}” contains ${input.op}.` : entry ? `“${entry}” does not contain ${input.op}. What is not written down is not allowed.` : `There is no entry for ${who} and ${obj}. What is not written down is not allowed.`, show(n, true), { result: `${me.ok ? 'Allowed' : 'Refused'} after ${looks}` })
  return c.done()
}
