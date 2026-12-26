/* Who reads from whom: view serializability, who falls with an abort, and the classes of recoverability. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Tone } from '../picture.ts'
import { blind, classOf, cycle, dirtyReads, dirtyWrites, finals, items, orders, parse, permutations, precedence, reads, rollback, serial, tooEarly, transactions, viewEquivalent, viewOrders, write, type Schedule } from '../rules/schedule.ts'
import { and, columns, graphOf, onCircle, order, plural, table } from './words.ts'

interface Cases { cases: { name: string; schedule: string }[] }
const pick = (d: Cases) => (d.cases.length > 1 ? [{ kind: 'choice' as const, key: 'case', label: 'Schedule', options: d.cases.map((c, i): [string, string] => [String(i), c.name]) }] : [])
const chosen = (d: Cases, input: Record<string, string>) => d.cases[Number(input.case ?? 0)]

/** What a schedule shows to its transactions: who each read reads from, who writes each item last. */
function sight(s: Schedule) {
  const last = finals(s)
  const by = (i: number | null) => (i === null ? 'start' : s[i].t)
  const seen = reads(s).map((r) => ({ id: s[r.at].id, label: `${s[r.at].t} reads ${s[r.at].item}${s[r.at].id.endsWith("'") ? ' again' : ''} from`, who: by(r.from) }))
  return [...seen.sort((a, b) => a.id.localeCompare(b.id)), ...items(s).filter((x) => last[x] !== null).map((x) => ({ id: `last${x}`, label: `Last to write ${x}`, who: by(last[x]) }))]
}
const from_ = (who: string) => (who === 'start' ? 'the start' : who)
const from = (s: Schedule, tone?: Tone): [number, number, Tone?][] => reads(s).filter((r) => r.from !== null && s[r.from].t !== s[r.at].t).map((r) => [r.from!, r.at, tone])

/** Is there a serial order in which every read sees the same write, and the same writes stay? */
export function sees(title: string, s: Schedule) {
  const n = db(title)
  const ts = transactions(s)
  const mine = sight(s)
  const good = viewOrders(s)
  const c = cycle(s)
  const rows = (other?: ReturnType<typeof sight>) => mine.map((r) => { const o = other?.find((x) => x.id === r.id)?.who; return { id: r.id, cells: [r.label, r.who, o ?? ''], tones: o ? [undefined, undefined, o === r.who ? 'done' as const : 'bad' as const] : undefined } })
  const cols = (o: string) => ['', 'Here', o]
  const edges = precedence(s)
  n.step(c ? 'The graph has a circle' : 'The graph has no circle', c ? 'So the schedule is not conflict serializable. But is it wrong? Let us look at what the transactions really see.' : 'So the schedule is conflict serializable. Then it is view serializable too, and the table will show it.', [columns(s, {}, ts), graphOf(ts, edges.map((e) => ({ a: e.a, b: e.b, tone: c && onCircle(c, e) ? 'bad' : undefined })), 'Who must come first')])
  n.step('Who sees what?', 'For each read: who wrote the value? For each item: who wrote it last? Nothing else can be noticed from outside.', [columns(s, { arrows: from(s, 'now') }, ts), table('v', cols(''), rows())])
  const all = permutations(ts)
  const wrong = all.filter((o) => !viewEquivalent(s, serial(s, o)))
  // The nearest misses first: they say most.
  const miss = (o: string[]) => { const x = sight(serial(s, o)); return mine.filter((r) => x.find((y) => y.id === r.id)?.who !== r.who).length }
  const tries = [...wrong.sort((a, b) => miss(a) - miss(b)).slice(0, good.length ? 1 : 3), ...good.slice(0, 1)]
  for (const o of tries) {
    const t = serial(s, o)
    const x = sight(t)
    const bad = mine.filter((r) => x.find((y) => y.id === r.id)?.who !== r.who)
    n.step(`Try ${order(o)}`, bad.length ? `${bad[0].label}${bad[0].id.startsWith('last') ? ':' : ''} ${from_(x.find((y) => y.id === bad[0].id)!.who)}, not ${from_(bad[0].who)}. ${bad.length > 1 ? `And ${plural(bad.length - 1, 'more line')} ${bad.length > 2 ? 'differ' : 'differs'}.` : 'One line is enough to refuse this order.'}` : 'Every line agrees: each read sees the same write, and the same writes stay at the end.', [columns(t, { arrows: from(t, bad.length ? undefined : 'done') }, ts), table('v', cols(order(o)), rows(x))], { result: bad.length ? `not ${order(o)}` : `view equivalent to ${order(o)}` })
  }
  const b = blind(s)
  const end = columns(s, { tones: new Map(b.map((i) => [i, 'seen' as Tone])) }, ts)
  if (good.length) n.step('View serializable', c ? `At least one arrow of the circle stands for an order that nobody can notice. The marked writes are blind: their transaction never read the item before.` : `It is right in both senses: no circle, and the same view as ${good.map(order).join(' and ')}.`, [end, table('v', cols(order(good[0])), rows(sight(serial(s, good[0]))))], { result: c ? 'view, but not conflict serializable' : 'view and conflict serializable' })
  else n.step('Not view serializable', `${all.length === 2 ? 'Neither of the two serial orders shows' : `None of the ${all.length} serial orders shows`} the same.${b.length ? '' : ' There is no blind write here, so the circle in the graph had already said it.'}`, [end, table('v', cols(''), rows())], { result: 'not view serializable' })
  return n.done()
}

/** Three gates, each narrower than the one before. */
export function gates(title: string, s: Schedule) {
  const n = db(title)
  const ts = transactions(s)
  const k = classOf(s)
  const at = (seen: number, pair?: { at: number; from: number }, ok?: boolean, commits: number[] = []): AnyPanel[] => [
    columns(s, { tones: new Map([...commits.map((i) => [i, 'seen'] as [number, Tone]), ...(pair ? [[pair.from, ok ? 'now' : 'bad'], [pair.at, ok ? 'now' : 'bad']] as [number, Tone][] : [])]), arrows: pair ? [[pair.from, pair.at, ok ? 'now' : 'bad']] : [] }, ts),
    table('k', ['Class', 'Holds?'], ([['recoverable', 'Recoverable'], ['cascadeless', 'Cascadeless'], ['strict', 'Strict']] as const).map(([id, label], i) => ({ id, cells: [label, i < seen ? (k[id] ? 'yes' : 'no') : ''], tone: i < seen ? (k[id] ? 'done' : 'bad') : undefined }))),
  ]
  const commit = (t: string) => s.flatMap((o, i) => (o.t === t && (o.act === 'c' || o.act === 'a') ? [i] : []))
  const all = reads(s).filter((r) => r.from !== null && s[r.from].t !== s[r.at].t) as { at: number; from: number }[]
  n.step('Three questions, one after another', 'Who commits first? Who reads what is not committed? Who writes over what is not committed? Each class asks for more than the one before.', at(0))
  const early = tooEarly(s)[0]
  const some = early ?? all[0]
  const [r, w] = some ? [s[some.at].t, s[some.from].t] : ['', '']
  n.step(k.recoverable ? 'Recoverable: yes' : 'Recoverable: no', early ? `${r} read ${s[early.at].item} from ${w} and committed, but ${w} had not committed before. If ${w} fails now, ${r} cannot be taken back any more.` : some ? `${r} read ${s[some.at].item} from ${w}. ${commit(r).length ? `${w} committed first, so when ${r} commits, the value it used is safe.` : `${r} has not committed yet, so it can still be taken back.`}` : 'Nobody reads a value of another transaction, so nobody depends on anybody.', at(1, some, !early, some ? [...commit(r), ...commit(w)] : []))
  const dirty = dirtyReads(s)[0]
  n.step(k.cascadeless ? 'Cascadeless: yes' : 'Cascadeless: no', dirty ? `${s[dirty.at].t} reads ${s[dirty.at].item} while ${s[dirty.from].t}, who wrote it, is still running. If ${s[dirty.from].t} aborts, ${s[dirty.at].t} must abort as well.` : 'Every value that is read was committed before, or was there at the start. An abort stays alone.', at(2, dirty, false))
  const over = dirtyWrites(s)[0]
  n.step(k.strict ? 'Strict: yes' : 'Strict: no', over ? `${s[over.at].t} writes over ${s[over.at].item} while ${s[over.from].t}, who wrote it, is still running. Putting back the old value of ${s[over.from].t} would destroy the new one.` : k.strict ? 'Nobody reads or writes an item before its last writer has ended. To undo, just put the old value back.' : 'Strict forbids dirty reads as well as dirty writes, and there is a dirty read.', at(3, over ?? (k.strict ? undefined : dirty), false), { result: k.strict ? 'strict' : k.cascadeless ? 'cascadeless, not strict' : k.recoverable ? 'recoverable, not cascadeless' : 'not recoverable' })
  return n.done()
}

/** One transaction fails, and everybody who used its values goes with it. */
export function fall(title: string, s: Schedule, t: string) {
  const n = db(title)
  const ts = transactions(s)
  const out = rollback(s, t)
  const at = (k: number): AnyPanel[] => {
    const gone = [t, ...out.slice(0, k).map((x) => x.t)]
    const now = out[k - 1]
    const link = now && reads(s).find((r) => r.from !== null && s[r.at].t === now.t && s[r.from].t === now.from)!
    const p = columns(s, { tones: new Map(link ? [[link.from!, 'bad'], [link.at, 'bad']] : k === 0 ? s.flatMap((o, i): [number, Tone][] => (o.t === t ? [[i, 'bad']] : [])) : []), arrows: link ? [[link.from!, link.at, 'bad']] : [] }, ts)
    return [{ ...p, ts: ts.map((id) => ({ id, tone: gone.includes(id) ? 'bad' as const : undefined })) }, graphOf(ts, [...new Map(from(s).map(([a, b]) => [`${s[a].t}>${s[b].t}`, { a: s[a].t, b: s[b].t }])).values()].map((e) => ({ ...e, tone: out.slice(0, k).some((x) => x.t === e.b && x.from === e.a) ? 'bad' : undefined })), 'Who gave a value to whom', Object.fromEntries(gone.map((id) => [id, 'bad'])))]
  }
  n.step(`${t} fails`, `${t} must be taken back. ${s.some((o) => o.t === t && o.act === 'w') ? 'All its writes disappear. Has anybody used them?' : 'It has written nothing, so nobody can have used anything of it.'}`, at(0))
  out.forEach((x, i) => {
    const r = reads(s).find((y) => y.from !== null && s[y.at].t === x.t && s[y.from].t === x.from)!
    n.step(x.late ? `${x.t} cannot be saved` : `${x.t} goes too`, x.late ? `${x.t} read ${s[r.at].item} from ${x.from} and has committed already. A committed transaction cannot be taken back: the schedule was not recoverable.` : `${x.t} read ${s[r.at].item} from ${x.from}. That value never counted, so everything ${x.t} did with it is wrong.`, at(i + 1), { result: `taken back: ${[t, ...out.slice(0, i + 1).filter((y) => !y.late).map((y) => y.t)].join(', ')}` })
  })
  const safe = ts.filter((x) => x !== t && !out.some((o) => o.t === x))
  n.step(out.some((x) => x.late) ? 'Too late' : out.length ? 'The abort has cascaded' : `Only ${t} goes`, out.some((x) => x.late) ? 'Nothing can repair this any more. The system must prevent it before the commit.' : `${safe.length ? `${and(safe)} read nothing from ${out.length ? 'them' : t} and may go on. ` : ''}${out.length ? `One failure cost ${out.length + 1} transactions their work.` : 'Reading what others only read, and writing over it, does not make you depend on them.'}`, at(out.length), { result: out.length ? `${and(out.map((x) => x.t))} with ${t}` : `only ${t}` })
  return n.done()
}

const CLASSES = ['not recoverable', 'recoverable, not cascadeless', 'cascadeless, not strict', 'strict']
const classWord = (s: Schedule) => { const k = classOf(s); return CLASSES[k.strict ? 3 : k.cascadeless ? 2 : k.recoverable ? 1 : 0] }
const KINDS = ['conflict serializable', 'only view serializable', 'neither']
const kindWord = (s: Schedule) => KINDS[orders(s).length ? 0 : viewOrders(s).length ? 1 : 2]

export const classViews: Views = {
  /** View serializability: the table of who sees what, against the serial orders. */
  sees: view<Cases>({ controls: pick, make: (d, input) => { const c = chosen(d, input); return sees(c.name, parse(c.schedule)) } }),
  /** Recoverable, cascadeless, strict. */
  gates: view<Cases>({ controls: pick, make: (d, input) => { const c = chosen(d, input); return gates(c.name, parse(c.schedule)) } }),
  /** The reader's own schedule before the gates. */
  lab: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Schedule', tries: d.tries, max: 90 }],
    make: (_, input) => {
      const s = parse(input.s)
      if (s.length > 14) throw new Error('At most 14 steps fit here.')
      if (transactions(s).length > 3) throw new Error('At most 3 transactions fit here.')
      return gates('Your own schedule', s)
    },
  }),
  /** One transaction fails: who must go with it? */
  fall: view<{ schedule: string; fails: string[] }>({
    problems: (d) => d.fails.filter((t) => !transactions(parse(d.schedule)).includes(t)).map((t) => `there is no ${t}`),
    controls: (d) => (d.fails.length > 1 ? [{ kind: 'choice', key: 't', label: 'Fails', options: d.fails.map((t): [string, string] => [t, t]) }] : []),
    make: (d, input) => { const t = input.t ?? d.fails[0]; return fall(`${t} aborts`, parse(d.schedule), t) },
  }),
  /** Which class, or which kind of serializable? The answer is worked out. */
  ask: view<{ schedule: string; what: 'class' | 'kind'; ask: string }>({
    task: (d) => {
      const s = parse(d.schedule)
      const right = d.what === 'class' ? classWord(s) : kindWord(s)
      return {
        ask: d.ask, lines: [write(s)], clue: d.what === 'class' ? 'First find every read of a value that another transaction wrote.' : 'Draw the graph first. Only when it has a circle, compare who reads from whom.',
        gaps: [{ key: 'k', label: 'It is', options: d.what === 'class' ? CLASSES : KINDS }],
        answer: { k: right },
        check: (g) => (g.k === right ? { ok: true, say: `Yes: ${right}.` } : { ok: false, say: 'Not yet. Go through it step by step.', show: d.what === 'class' ? gates('The three gates', s) : sees('Who sees what', s) }),
      }
    },
  }),
}
