/* Data on many machines: which machine keeps a row, how all of them commit together, and what a reader sees when copies differ. */
import type { MapPanel, TimePanel } from '../../network/picture.ts'
import { view, type Views } from '../../compiler/view.ts'
import { table, type TableName } from '../college.ts'
import { db, type AnyPanel, type Page, type RingPanel } from '../picture.ts'
import { byMod, byRange, byRing, commit2, messages2, moved, overlap, quorum, type Crash, type Spot } from '../rules/beyond.ts'

const count = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`
const list = (xs: (string | number)[]) => xs.join(', ').replace(/, ([^,]+)$/, ' and $1')

export const views: Views = {
  /** One table: on one machine, cut into parts, or kept as copies. */
  split: view<{ table: TableName; cols: string[] }>({
    make: (d) => {
      const T = table(d.table, { cols: d.cols })
      const half = Math.ceil(T.rows.length / 2)
      const n = db(`${d.table} on more than one machine`)
      const part = (id: string, name: string, from: number, to: number, out?: string) => ({ ...T, id, name, rows: T.rows.slice(from, to).map((r) => ({ ...r, from: out && `${out}.${r.id}` })) })
      const show = (...tables: ReturnType<typeof part>[]): AnyPanel[] => [{ id: 't', kind: 'relations', tables }]
      const all = T.rows.length
      n.step('One machine', `All ${all} rows stand here. When the machine is full, or slow, or broken, everybody waits.`, show(part('m1', 'Machine 1', 0, all)), { result: `${all} rows in one place` })
      n.step('Cut into parts', `Each machine keeps some of the rows, and together they have all of them. Two machines hold twice as much and answer twice as many questions. But if one breaks, its rows are gone.`, show(part('m1', 'Machine 1', 0, half), part('m2', 'Machine 2', half, all, 'm1')), { result: 'partitioning: more room' })
      n.step('Or copy it', 'Each machine keeps every row. If one breaks, the other one answers. But no room is won, and each change must be made twice.', show(part('m1', 'Machine 1', 0, all), part('m2', 'Machine 2', 0, all, 'm1')), { result: 'replication: more safety' })
      return n.done()
    },
  }),
  /** Keys on machines by range or by the rest of a division; a question for a range; a machine more. */
  place: view<{ keys: number[]; ends: number[]; more: number[]; range: [number, number]; rule?: 'range' | 'hash'; fixed?: boolean }>({
    problems: (d) => (d.more.length === d.ends.length + 1 ? [] : ['`more` has one end more than `ends`: a machine is added']),
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'rule', label: 'Rule', options: [['range', 'ranges'], ['hash', 'hash']], value: d.rule ?? 'range' }]),
    make: (d, input) => {
      const rule = input.rule ?? d.rule ?? 'range'
      const m = d.ends.length + 1
      const of = (k: number, machines: number) => (rule === 'hash' ? byMod(k, machines) : byRange(k, machines === m ? d.ends : d.more))
      const [now, then] = [d.keys.map((k) => of(k, m)), d.keys.map((k) => of(k, m + 1))]
      const size = Math.max(...[now, then].flatMap((w) => Array.from({ length: m + 1 }, (_, i) => w.filter((x) => x === i).length)))
      const ends = (machines: number) => (machines === m ? d.ends : d.more)
      const says = (i: number, machines: number) => (rule === 'hash' ? `rest ${i}` : i === 0 ? `up to ${ends(machines)[0]}` : i === machines - 1 ? `from ${ends(machines)[i - 1] + 1}` : `${ends(machines)[i - 1] + 1} to ${ends(machines)[i]}`)
      const n = db(rule === 'hash' ? 'Keys spread by a hash' : 'Keys spread by ranges')
      const pages = (where: number[], machines: number, o: { lit?: number[]; old?: number[] } = {}): Page[] => Array.from({ length: machines }, (_, i) => ({
        id: `m${i}`, name: `M${i + 1}: ${says(i, machines)}`, tone: o.lit?.includes(i) ? 'now' : undefined,
        cells: d.keys.flatMap((k, q) => (where[q] === i ? [{ id: `k${k}`, v: k, from: o.old && o.old[q] !== i ? `p.m${o.old[q]}.k${k}` : undefined, tone: (o.old ? o.old[q] !== i : o.lit && k >= d.range[0] && k <= d.range[1]) ? 'now' as const : undefined }] : [])).toSorted((a, b) => a.v - b.v),
      }))
      const show = (ps: Page[]): AnyPanel[] => [{ id: 'p', kind: 'pages', size, places: [{ id: 'p', name: 'Machines', pages: ps }] }]
      const most = Math.max(...Array.from({ length: m }, (_, i) => now.filter((x) => x === i).length))
      n.step(rule === 'hash' ? `Divide by ${m}` : 'Neighbours stay together', rule === 'hash'
        ? `The rest of the division names the machine: ${d.keys[0]} leaves ${d.keys[0] % m}, so it goes to M${d.keys[0] % m + 1}. Real systems mix up the bits of the key first, so that any keys spread out.`
        : `Every machine has its own stretch of the keys, like the volumes of a dictionary. The fullest machine has ${most} of ${d.keys.length} keys.`, show(pages(now, m)), { result: `at most ${count(most, 'key')} on one machine` })
      const one = d.keys[Math.floor(d.keys.length / 2)]
      n.step(`Where is key ${one}?`, 'The rule answers without asking anybody, so exactly one machine is asked.', show(pages(now, m).map((p) => ({ ...p, tone: p.cells.some((c) => c.v === one) ? 'now' : undefined, cells: p.cells.map((c) => ({ ...c, tone: c.v === one ? 'now' as const : undefined })) }))), { result: '1 machine asked' })
      const inside = d.keys.filter((k) => k >= d.range[0] && k <= d.range[1])
      const asked = rule === 'hash' ? Array.from({ length: m }, (_, i) => i) : Array.from({ length: m }, (_, i) => i).filter((i) => i >= byRange(d.range[0], d.ends) && i <= byRange(d.range[1], d.ends))
      n.step(`All keys from ${d.range[0]} to ${d.range[1]}`, rule === 'hash' ? `Neighbours were scattered on purpose. ${list(inside)} could be anywhere, so every machine must be asked.` : `The range lies on ${count(asked.length, 'machine')}. The others are left in peace.`, show(pages(now, m, { lit: asked })), { result: `${count(asked.length, 'machine')} asked` })
      const gone = moved(now, then)
      n.step('A machine is added', rule === 'hash' ? `Now the keys are divided by ${m + 1}, and nearly every rest is a new one. ${gone} of ${d.keys.length} keys have to move.` : `One stretch is cut in two, and only its upper half moves: ${gone} of ${d.keys.length} keys.`, show(pages(then, m + 1, { old: now })), { result: `${gone} of ${d.keys.length} keys move` })
      return n.done()
    },
  }),
  /** Consistent hashing: machines and keys on one circle, and a machine that comes or goes. */
  circle: view<{ machines: Spot[]; keys: number[]; extra: Spot; dies: string }>({
    controls: () => [{ kind: 'choice', key: 'what', label: 'Then', options: [['add', 'one is added'], ['die', 'one breaks']] }],
    make: (d, input) => {
      const n = db('Machines on a circle')
      const add = input.what !== 'die'
      const after = add ? [...d.machines, d.extra] : d.machines.filter((m) => m.id !== d.dies)
      const [now, then] = [d.keys.map((k) => byRing(k, d.machines)), d.keys.map((k) => byRing(k, after))]
      const before = (id: string, ring: Spot[]) => { const s = ring.toSorted((a, b) => a.at - b.at); const i = s.findIndex((m) => m.id === id); return s[(i + s.length - 1) % s.length].at }
      const ring = (ms: Spot[], lit: string | undefined, keys: (i: number) => boolean, arc?: [number, number]): AnyPanel[] => {
        const p: RingPanel = { id: 'r', kind: 'ring', max: 100, machines: ms.map((m) => ({ id: m.id, name: m.id, at: m.at, tone: m.id === lit ? 'now' : undefined })), keys: d.keys.map((k, i) => ({ id: `k${k}`, name: String(k), at: k, tone: keys(i) ? 'now' : undefined })), arcs: arc && [{ id: 'a', from: arc[0], to: arc[1], tone: 'now' }] }
        return [p]
      }
      n.step('Everybody has a place', `A hash function gives each machine and each key a position from 0 to 99. The two have nothing else in common.`, ring(d.machines, undefined, () => false))
      const first = d.machines[0].id
      n.step('Walk on to the next machine', `A key belongs to the first machine that comes after it, clockwise. So ${first} keeps all keys on the stretch before it: ${list(d.keys.filter((_, i) => now[i] === first))}.`, ring(d.machines, first, (i) => now[i] === first, [before(first, d.machines), d.machines[0].at]), { result: `${first} has ${count(now.filter((x) => x === first).length, 'key')}` })
      const gone = moved(now, then)
      const which = d.keys.filter((_, i) => now[i] !== then[i])
      if (add) n.step(`${d.extra.id} joins`, `It takes over the stretch before itself, and nothing else changes. ${list(which)} ${which.length === 1 ? 'moves' : 'move'}, all from one machine.`, ring(after, d.extra.id, (i) => now[i] !== then[i], [before(d.extra.id, after), d.extra.at]), { result: `${gone} of ${d.keys.length} keys move` })
      else {
        const at = d.machines.find((m) => m.id === d.dies)!.at
        n.step(`${d.dies} breaks`, `Its keys fall to the next machine on the way, ${byRing(at, after)}. The keys of the others stay. That machine now has much to do, so real systems give each machine many places on the circle.`, ring(after, byRing(at, after), (i) => now[i] !== then[i], [before(d.dies, d.machines), after.find((m) => m.id === byRing(at, after))!.at]), { result: `${gone} of ${d.keys.length} keys move` })
      }
      return n.done()
    },
  }),
  /** Two-phase commit between a coordinator and two machines, with a crash at a chosen moment. */
  commit: view<{ crash?: Crash; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'crash', label: 'What goes wrong', options: [['none', 'nothing'], ['no', 'B votes no'], ['before', 'B dies before its vote'], ['coordinator', 'C dies after the votes'], ['after', 'B dies after its vote']], value: d.crash ?? 'none' }]),
    make: (d, input) => {
      const crash = (input.crash ?? d.crash ?? 'none') as Crash
      const n = db('Two-phase commit')
      const { end } = commit2([true, crash !== 'no'], crash)
      type Sends = TimePanel['sends']; type Marks = NonNullable<TimePanel['moments']>
      const both = (id: string, at: number, name: string, out: boolean, only?: 'a' | 'b'): Sends => (['a', 'b'] as const).filter((x) => !only || x === only).map((x) => ({ id: `${id}-${x}`, from: out ? 'c' : x, to: out ? x : 'c', at, tt: 0.35, tp: 1.8, name }))
      const all: Sends = [...both('ask', 0.6, 'ready?', true)]
      const marks: Marks = []
      const waits: NonNullable<TimePanel['braces']> = []
      const mark = (id: string, lane: string, at: number, label: string, tone?: 'bad' | 'done' | 'now') => marks.push({ id, lane, at, label, side: lane === 'a' ? 'left' : 'right', tone })
      const show = (now: number): AnyPanel[] => [{ id: 't', kind: 'time', span: 17.5, now, clock: false, lanes: [{ id: 'a', name: 'A', x: 0 }, { id: 'c', name: 'C', x: 1 }, { id: 'b', name: 'B', x: 2 }], sends: all, moments: marks, braces: waits }]
      const step = (now: number, title: string, why: string, result?: string) => steps.push({ now, title, why, result })
      const steps: { now: number; title: string; why: string; result?: string }[] = []
      step(2.9, 'The question', 'C is the coordinator. A shall take 500 from one account, and B shall add it to another. C asks both: could you commit, whatever happens now?')
      if (crash === 'before') {
        all.push(...both('yes', 3.4, 'yes', false, 'a'))
        mark('la', 'a', 3.1, 'ready')
        mark('xb', 'b', 2.8, 'dies', 'bad')
        waits.push({ id: 'w', lane: 'c', from: 5.7, to: 9.2, label: 'waits', side: 'right' })
        mark('dc', 'c', 9.5, 'abort', 'bad')
        all.push(...both('end', 10.6, 'abort', true, 'a'))
        mark('ea', 'a', 12.9, 'undo', 'done')
        step(5.6, 'Only one answer', 'A writes “ready” into its log and says yes. B is dead and says nothing.')
        step(10.4, 'The time is up', 'C cannot know why B is silent. Nobody has committed yet, so stopping is safe.')
        step(13.4, 'Abort', 'A takes its change back. When B wakes up, it finds no “ready” in its log. So it knows alone that nothing may stay.', end)
      } else {
        const no = crash === 'no'
        all.push(...both('yes', 3.4, 'yes', false, 'a'), ...both('yes', 3.4, no ? 'no' : 'yes', false, 'b'))
        mark('la', 'a', 3.1, 'ready')
        mark('lb', 'b', 3.1, no ? 'abort' : 'ready', no ? 'bad' : undefined)
        step(5.6, 'The votes', no ? 'A can. B cannot: a rule of its database would be broken. One no is enough, and B undoes its part at once.' : 'Each writes “ready” into its log before it says yes. From now on it may not change its mind, and it keeps its locks.')
        if (crash === 'coordinator') {
          mark('xc', 'c', 5.8, 'dies', 'bad')
          waits.push({ id: 'wa', lane: 'a', from: 5.8, to: 12.6, label: 'blocked', side: 'left', tone: 'bad' }, { id: 'wb', lane: 'b', from: 5.8, to: 12.6, label: 'blocked', side: 'right', tone: 'bad' })
          mark('rc', 'c', 9.8, 'back', 'now')
          all.push(...both('end', 10.5, 'abort', true))
          step(9.4, 'Nobody may decide', 'Both said yes. A cannot commit: perhaps B said no. It cannot undo: perhaps C has told B to commit. So both wait, and everybody who needs their locks waits too.', 'blocked')
          step(13, 'C comes back', 'Its log holds no decision, so it decides now: abort. If “commit” had been in the log, it would have sent that. Until then nobody could move.', 'blocked until C is back')
        } else {
          mark('dc', 'c', 5.9, no ? 'abort' : 'commit', no ? 'bad' : 'done')
          all.push(...both('end', 7.2, no ? 'abort' : 'commit', true, no ? 'a' : undefined))
          mark('ea', 'a', 9.6, no ? 'undo' : 'commit', 'done')
          step(7, 'The decision', no ? 'Not all said yes. C writes “abort” into its log, and that is the end of the transaction.' : 'All said yes. C writes “commit” into its log. This one line is the moment at which the transaction is committed, everywhere.')
          if (crash === 'after') {
            mark('xb', 'b', 5.2, 'dies', 'bad')
            mark('rb', 'b', 11.4, 'back', 'now')
            all.push({ id: 'q', from: 'b', to: 'c', at: 11.8, tt: 0.35, tp: 1.8, name: 'and?' }, { id: 'r', from: 'c', to: 'b', at: 14.2, tt: 0.35, tp: 1.8, name: 'commit' })
            step(10.2, 'B hears nothing', 'A commits. The message for B arrives at a dead machine. That does not change the decision: C repeats it until B has answered.')
            step(16.9, 'B comes back', 'Its log says “ready” and nothing after it. So B may not decide alone: it asks C, hears “commit”, and does its part from the log.', end)
          } else {
            if (!no) mark('eb', 'b', 9.6, 'commit', 'done')
            all.push(...both('ack', 10.1, 'done', false, no ? 'a' : undefined))
            step(12.8, no ? 'A undoes its part' : 'Both follow', no ? 'Nothing has changed on either side. The 500 are still where they were.' : `Both write “commit” and let go of their locks. C hears that both are done and may forget the transaction. That was ${messages2(2)} messages.`, end)
          }
        }
      }
      for (const s of steps) n.step(s.title, s.why, show(s.now), s.result ? { result: s.result } : {})
      return n.done()
    },
  }),
  /** n copies: a write waits for w of them, a read asks r of them. The worst case is drawn. */
  quorum: view<{ n: number; r: number; w: number; fixed?: boolean }>({
    problems: (d) => (d.r > d.n || d.w > d.n ? ['r and w are at most n'] : []),
    controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'w', label: 'Copies written', min: 1, max: d.n, value: d.w }, { kind: 'number', key: 'r', label: 'Copies read', min: 1, max: d.n, value: d.r }]),
    make: (d, input) => {
      const [w, r] = [Number(input.w ?? d.w), Number(input.r ?? d.r)]
      const N = d.n
      const q = quorum(N, r, w)
      const both = overlap(N, r, w)
      const n = db(`${N} copies, ${w} written, ${r} read`)
      const show = (written: boolean, read: boolean, tex: string): AnyPanel[] => [
        { id: 'p', kind: 'pages', size: 1, places: [{ id: 'c', name: 'The same row', pages: Array.from({ length: N }, (_, i) => ({
          id: `c${i}`, name: `Copy ${i + 1}`, tone: read && i >= N - r ? 'now' as const : undefined, note: read && i >= N - r ? 'asked' : undefined,
          cells: [{ id: written && i < w ? 'new' : 'old', v: written && i < w ? 'new' : 'old', tone: written && i < w && (!read || i >= N - r) ? 'now' as const : undefined }],
        })) }] },
        { id: 'f', kind: 'formula', lines: [{ id: 'l', tex }] },
      ]
      n.step('All alike', `One row stands on ${N} machines, and everywhere it says the same.`, show(false, false, `n = ${N}`))
      n.step(`A write waits for ${w}`, w === N ? 'Only when every copy has the new value, the writer is told: done.' : `As soon as ${count(w, 'copy').replace('copys', 'copies')} ${w === 1 ? 'has' : 'have'} the new value, the writer is told: done. The others will get it a little later.`, show(true, false, `w = ${w}`))
      n.step(`A read asks ${r}`, q.fresh ? `Even at worst, when the reader asks the machines that were told last, ${count(both.length, 'copy').replace('copys', 'copies')} ${both.length === 1 ? 'is' : 'are'} in both groups. The newest value wins, by its version number.` : `At worst the reader asks only machines that have not heard of it yet. It gets the old value, and it cannot notice.`, show(true, true, `${r} + ${w} ${q.fresh ? '>' : r + w === N ? '=' : '<'} ${N}`), { result: q.fresh ? 'always the new value' : 'perhaps an old value' })
      n.step('How many may be down?', `A read needs ${r} of ${N} machines, a write ${w}. More safety for reading costs safety for writing.${q.oneWriter ? '' : ' Beware: two writers could also finish on different machines, and neither would notice.'}`, show(true, true, String.raw`${N} - ${r} = ${q.readsSurvive} \qquad ${N} - ${w} = ${q.writesSurvive}`), { result: `reads bear ${q.readsSurvive}, writes ${q.writesSurvive}` })
      return n.done()
    },
  }),
  /** CAP: the cable between two copies is cut while one seat is left. */
  cut: view<{ way?: 'answer' | 'refuse' }>({
    controls: (d) => [{ kind: 'choice', key: 'way', label: 'When the cable is cut', options: [['answer', 'answer all the same'], ['refuse', 'refuse']], value: d.way ?? 'answer' }],
    make: (_, input) => {
      const answer = input.way !== 'refuse'
      const n = db('One seat, two copies')
      type Note = { d: string; m: string; a?: string; r?: string }
      const show = (x: Note, cut: boolean, lit: string[], packets: MapPanel['packets'] = [], bad: string[] = []): AnyPanel[] => {
        const tone = (id: string) => (bad.includes(id) ? 'bad' as const : lit[0] === id ? 'now' as const : lit.includes(id) ? 'seen' as const : undefined)
        return [{ id: 'm', kind: 'map', nodes: [
          { id: 'asha', part: 'person', name: 'Asha', note: x.a, at: [0, 0], tone: tone('asha') }, { id: 'delhi', part: 'database', name: 'Delhi', note: x.d, at: [1, 0], tone: tone('delhi') },
          { id: 'mumbai', part: 'database', name: 'Mumbai', note: x.m, at: [2, 0], tone: tone('mumbai') }, { id: 'ravi', part: 'person', name: 'Ravi', note: x.r, at: [3, 0], tone: tone('ravi') },
        ], links: [{ a: 'asha', b: 'delhi' }, { a: 'delhi', b: 'mumbai', state: cut ? 'cut' : undefined }, { a: 'mumbai', b: 'ravi' }], packets }]
      }
      n.step('Two copies', 'One seat is left on a train. Both cities know it, and each change is told to the other side at once.', show({ d: '1 seat', m: '1 seat' }, false, []))
      n.step('The cable is cut', 'Both machines are alive, and each has its own customers. But neither can ask the other one. Nobody can prevent this for ever: cables break.', show({ d: '1 seat', m: '1 seat' }, true, []))
      if (answer) {
        n.step('Asha books in Delhi', 'Delhi answers with what it has. The seat is sold, and Mumbai does not hear of it.', show({ d: '0 seats', m: '1 seat', a: 'booked' }, true, ['asha', 'delhi']), { result: 'Asha has the seat' })
        n.step('Ravi books in Mumbai', 'Mumbai still shows one seat. It is an old value, but Mumbai cannot know that. Ravi gets an answer too, and at once.', show({ d: '0 seats', m: '0 seats', a: 'booked', r: 'booked' }, true, ['ravi', 'mumbai']), { result: 'both got an answer' })
        n.step('The cable is whole again', 'Now the two copies compare notes: two bookings for one seat. Somebody has to write a kind letter. For a counter of likes this would not matter at all.', show({ d: '−1 seats', m: '−1 seats', a: 'booked', r: 'booked' }, false, [], [], ['delhi', 'mumbai']), { result: 'available, but not consistent' })
      } else {
        n.step('Asha wants to book', 'Delhi cannot tell Mumbai. So it refuses to sell: better no answer than a wrong one.', show({ d: '1 seat', m: '1 seat', a: 'try later' }, true, ['asha', 'delhi']), { result: 'no booking' })
        n.step('Ravi hears the same', 'Mumbai refuses as well. The seat stands empty, although both machines work.', show({ d: '1 seat', m: '1 seat', a: 'try later', r: 'try later' }, true, ['ravi', 'mumbai']), { result: 'nobody got an answer' })
        n.step('The cable is whole again', 'Asha tries once more, both copies change together, and Ravi sees 0 seats. Nobody ever saw something wrong.', show({ d: '0 seats', m: '0 seats', a: 'booked', r: 'sold out' }, false, ['delhi', 'mumbai']), { result: 'consistent, but not available' })
      }
      return n.done()
    },
  }),
}
