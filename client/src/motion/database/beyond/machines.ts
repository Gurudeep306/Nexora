/* Data on many machines: which machine keeps a row, how all of them commit together, and what a reader sees when copies differ. */
import type { LanesPanel, TimePanel } from '../../network/picture.ts'
import { view, type Goal, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Page, type Relation, type RingPanel, type Row, type Tone, type Value } from '../picture.ts'
import { rail } from '../railway.ts'
import { byMod, byRange, byRing, commit2, failover, messages2, moved, overlap, quorum, type Crash, type Spot, type Waits } from '../rules/beyond.ts'

const count = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`
const list = (xs: (string | number)[]) => xs.join(', ').replace(/, ([^,]+)$/, ' and $1')

export const views: Views = {
  /** What a leader sends: its log. The followers repeat it. */
  log: view({
    make: () => {
      const n = db('The log travels')
      const run = rail('run', { rows: (r) => r.train_no === 29417 && r.day === '21 Jan' })
      const LOG = ['INSERT booking 4114', 'UPDATE run: 1 left', 'COMMIT']
      const log = (id: string, name: string, k: number, from?: string, tone?: Tone): Relation => ({ id, name, cols: ['no', 'log'], rows: LOG.slice(0, k).map((x, i) => ({ id: `${i + 1}`, cells: [i + 1, x], tone, from: from && `${from}.${i + 1}` })) })
      const table = (id: string, name: string, left: number, lit?: boolean): Relation => ({ ...run, id, name, rows: run.rows.map((r) => ({ ...r, cells: [...r.cells.slice(0, -1), left], tone: lit ? 'now' as const : undefined })) })
      const show = (...tables: Relation[]): AnyPanel[] => [{ id: 't', kind: 'relations', order: ['lead', 'leadlog', 'follow', 'followlog'], tables }]
      n.step('Two machines, one table', 'The leader takes every change. The follower has the same rows and only answers questions.', show(table('lead', 'Leader: run', 2), table('follow', 'Follower: run', 2)), { result: '2 seats on both' })
      n.step('A seat is booked', 'The leader writes its log first, as always. That is the log which saves it after a power cut.', show(table('lead', 'Leader: run', 1, true), log('leadlog', 'Log', 3, undefined, 'now'), table('follow', 'Follower: run', 2)), { result: 'the follower still says 2' })
      n.step('The same log is sent on', 'Not the query is sent, but what was changed. So both machines must end with the same rows.', show(table('lead', 'Leader: run', 1), log('leadlog', 'Log', 3), table('follow', 'Follower: run', 2), log('followlog', 'Log, received', 3, 'leadlog', 'now')), { result: '3 entries on their way' })
      n.step('The follower repeats it', 'It does what a database does after a crash: it reads the log and changes its pages. Then it waits for the next entry, for ever.', show(table('lead', 'Leader: run', 1), log('leadlog', 'Log', 3), table('follow', 'Follower: run', 1, true), log('followlog', 'Log, received', 3)), { result: '1 seat on both' })
      return n.done()
    },
  }),
  /** A wrong DELETE travels as fast as a right one. */
  wipe: view<{ copy: 'follower' | 'backup' }>({
    controls: (d) => [{ kind: 'choice', key: 'copy', label: 'The second copy is', options: [['follower', 'a follower'], ['backup', 'a backup with the log']], value: d.copy }],
    make: (d, input) => {
      const back = (input.copy ?? d.copy) === 'backup'
      const n = db(back ? 'A backup and the log' : 'A follower')
      const all = rail('payment', { cols: ['pay_id', 'pnr', 'amount'], rows: (r) => Number(r.pay_id) <= 4 })
      const T = (id: string, name: string, k: number, from?: string, tone?: Tone): Relation => ({ ...all, id, name, rows: all.rows.slice(0, k).map((r) => ({ ...r, tone, from: from && `${from}.${r.id}` })) })
      const show = (...tables: Relation[]): AnyPanel[] => [{ id: 't', kind: 'relations', tables }]
      const name = back ? 'Backup of last night' : 'Follower: payment'
      const kept = back ? 3 : 4
      n.step(back ? 'A copy from last night' : 'Two copies', back ? 'It has the payments of yesterday. The log of today is kept beside it: payment 4 is in there.' : 'Every change of the leader is repeated at once.', show(T('lead', 'Leader: payment', 4), T('copy', name, kept)))
      n.step('Somebody forgets the WHERE', 'DELETE FROM payment; removes every row. For the leader this is an order like any other.', show(T('lead', 'Leader: payment', 0), T('copy', name, kept)), { result: 'the leader has 0 rows' })
      if (back) n.step('Go back in time', 'The backup is copied to a new machine. Then the log is repeated, up to the moment before the DELETE.', show({ ...T('lead', 'New machine: payment', 4, undefined, 'now'), rows: all.rows.map((r, i) => ({ ...r, tone: 'now' as const, from: i < 3 ? `copy.${r.id}` : undefined })) }, T('copy', name, 3)), { result: '4 rows are back' })
      else n.step('The follower repeats it', 'It does its duty. A moment later both copies are empty, and nobody has the rows any more.', show(T('lead', 'Leader: payment', 0), T('copy', name, 0)), { result: '0 rows on every machine' })
      return n.done()
    },
  }),
  /** One change, followers with a delay, and one read somewhere. */
  lag: view<{ delays: number[]; at: number; on: number; from: string; to: string; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'on', label: 'You read from', options: [['0', 'leader'], ...d.delays.map((_, i): [string, string] => [`${i + 1}`, `follower ${i + 1}`])], value: `${d.on}` }, { kind: 'number', key: 'at', label: 'ms after the booking', min: 0, max: 200, step: 10, value: d.at }]),
    goals: (d): Goal[] => (d.fixed ? [] : [
      { ask: 'Get the new answer from follower 2, as early as you can.', why: `Its log is ${d.delays[1]} ms behind, so every read before that is old.`, solution: { on: '2', at: `${d.delays[1]}` }, met: (i) => i.on === '2' && Number(i.at) === d.delays[1] },
      { ask: 'Read at 0 ms and see the new value.', why: 'Only the leader has it at once. So a program sends the reads of whoever has just written to the leader.', solution: { on: '0', at: '0' }, met: (i) => i.on === '0' && Number(i.at) === 0 },
    ]),
    make: (d, input) => {
      const [on, at] = [Number(input.on ?? d.on), Number(input.at ?? d.at)]
      const all = [0, ...d.delays]
      const [start, end] = [40, 260]
      const name = (i: number) => (i ? `Follower ${i}` : 'Leader')
      const n = db('Who knows of the booking?')
      const show = (now: number, read = false): AnyPanel[] => {
        const p: LanesPanel = { id: 'l', kind: 'lanes', title: `ms, the booking is made at ${start}`, span: end, now, ticks: [0, start, 100, 150, 200, 250], rows: [...all.map((_, i) => ({ id: `m${i}`, name: name(i) })), { id: 'you', name: 'You' }], bars: [
          ...all.flatMap((lag, i) => [{ id: `o${i}`, row: `m${i}`, from: 0, to: start + lag, name: d.from, short: d.from[0], tone: read && i === on && at < lag ? 'bad' as const : undefined }, { id: `n${i}`, row: `m${i}`, from: start + lag, to: end, name: d.to, short: d.to[0], tone: read && i === on && at >= lag ? 'now' as const : 'done' as const }]),
          ...(read ? [{ id: 'r', row: 'you', from: start + at, to: Math.min(end, start + at + 12), tone: 'now' as const }] : []),
        ] }
        return [p]
      }
      const old = at < all[on]
      n.step('A seat is booked', `The leader changes “${d.from}” to “${d.to}”. From this moment its answer is new.`, show(start + 2))
      n.step('The log arrives', `Follower 1 needs ${d.delays[0]} ms, follower 2 needs ${d.delays[1]} ms${d.delays[1] > 100 ? ', because it is busy with a long report' : ''}. Until then they give the old answer.`, show(end), { result: `behind by ${d.delays[0]} and ${d.delays[1]} ms` })
      n.step(`You read from ${on ? name(on).toLowerCase() : 'the leader'}`, old ? `${at} ms after the booking its log has not arrived: ${all[on] - at} ms are missing. The answer looks quite normal, and nothing warns you.` : on ? `The log was there after ${all[on]} ms, and you came after ${at} ms.` : 'It made the change itself. It is always right, but it has to do all of this work alone.', show(end, true), { result: old ? `“${d.from}”: an old answer` : `“${d.to}”: right` })
      return n.done()
    },
  }),
  /** The leader dies: who was told “booked”, and whose booking is still there? */
  failover: view<{ first: number; commits: number[]; away: [number, number]; crash: number; waits?: Waits; down?: boolean; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'waits', label: 'The leader waits for', options: [['none', 'nobody'], ['one', 'one follower'], ['all', 'both']], value: d.waits ?? 'none' }, { kind: 'choice', key: 'f2', label: 'Follower 2 is', options: [['up', 'working'], ['down', 'broken']], value: d.down ? 'down' : 'up' }]),
    goals: (d): Goal[] => (d.fixed ? [] : [
      { ask: 'Lose no booking that a passenger was told about, although follower 2 is broken.', why: 'One follower is enough. Whoever has the most of the log takes over, and it has every booking that was confirmed.', solution: { waits: 'one', f2: 'down' }, met: (i) => i.waits === 'one' && i.f2 === 'down' },
      { ask: 'Find the choice with which one broken follower stops everything.', why: 'Waiting for all means that every machine must work. More copies then make it stop more often, not less.', solution: { waits: 'all', f2: 'down' }, met: (i) => i.waits === 'all' && i.f2 === 'down' },
    ]),
    make: (d, input) => {
      const waits = (input.waits ?? d.waits ?? 'none') as Waits
      const down = input.f2 ? input.f2 === 'down' : !!d.down
      const f = failover(d.commits, [{ up: true, away: d.away[0] }, { up: !down, away: d.away[1] }], waits, d.crash)
      const n = db(waits === 'none' ? 'The leader waits for nobody' : waits === 'one' ? 'The leader waits for one follower' : 'The leader waits for both')
      const T = (told: boolean, has: boolean, end: boolean): AnyPanel[] => [{ id: 't', kind: 'table', title: 'Booking, and when it was written and confirmed (ms)', cols: ['pnr', 'Written', 'Told', 'F1', 'F2'], rows: f.rows.map((r, i) => ({
        id: `b${i}`, cells: [`${d.first + i}`, `${r.at}`, told ? (r.told === undefined ? 'no' : `${r.told}`) : '', ...r.has.map((h, k) => (k && down ? 'down' : has ? (h ? 'yes' : 'no') : ''))],
        tone: end && f.lost.includes(i) ? 'bad' as const : end && r.told !== undefined ? 'done' as const : undefined,
        tones: end && r.told === undefined ? [undefined, undefined, 'gone' as const] : undefined,
      })) }]
      const told = f.rows.filter((r) => r.told !== undefined).length
      n.step(`${d.commits.length} bookings`, `The leader writes them into its log. The way to follower 1 takes ${d.away[0]} ms${down ? ', and follower 2 is broken' : `, to follower 2 ${d.away[1]} ms`}.`, T(false, false, false))
      n.step('When is the passenger told?', waits === 'none' ? 'At once. That is as fast as with one machine.' : waits === 'one' ? 'When one follower has answered: there and back.' : down ? 'When both have answered. One of them never will, so nobody is told anything.' : 'When both have answered. The slowest one sets the pace.', T(true, false, false), { result: waits === 'none' ? 'wait: 0 ms' : waits === 'one' ? `wait: ${2 * d.away[0]} ms` : down ? 'everything stands still' : `wait: ${2 * d.away[1]} ms` })
      n.step(`The leader dies at ${d.crash} ms`, 'What was on its way at this moment never arrives. F1 and F2 say which followers have the booking.', T(true, true, false), { result: `follower 1 has ${f.rows.filter((r) => r.has[0]).length}, follower 2 has ${f.rows.filter((r) => r.has[1]).length}` })
      n.step(`Follower ${f.next + 1} takes over`, f.lost.length ? `It has the most of the log. But ${list(f.lost.map((i) => d.first + i))} ${f.lost.length === 1 ? 'was' : 'were'} confirmed and ${f.lost.length === 1 ? 'is' : 'are'} not in it. The seat will be sold again.` : told ? 'It has the most of the log, and every confirmed booking is in it. Whoever was not told tries again.' : 'Nothing was promised, so nothing is lost. But nobody could book.', T(true, true, true), { result: `${count(f.lost.length, 'confirmed booking')} lost` })
      return n.done()
    },
  }),
  /** The bookings: on one machine, cut into parts, or kept as copies. */
  split: view<{ cols: string[]; rows: number }>({
    make: (d) => {
      const T = rail('booking', { cols: d.cols, rows: (r) => Number(r.pnr) <= 4100 + d.rows })
      const half = Math.ceil(T.rows.length / 2)
      const n = db('Bookings on more than one machine')
      const part = (id: string, name: string, from: number, to: number, out?: string) => ({ ...T, id, name, rows: T.rows.slice(from, to).map((r) => ({ ...r, from: out && `${out}.${r.id}` })) })
      const show = (...tables: ReturnType<typeof part>[]): AnyPanel[] => [{ id: 't', kind: 'relations', tables }]
      const all = T.rows.length
      n.step('One machine', `All ${all} rows stand here. When the disk is full, or too many people book at once, everybody waits.`, show(part('m1', 'Machine 1', 0, all)), { result: `${all} rows in one place` })
      n.step('Copies do not help here', 'Each machine has every row. The questions can be shared out, but each new booking must still be written on both.', show(part('m1', 'Machine 1', 0, all), part('m2', 'Machine 2', 0, all, 'm1')), { result: 'every write twice' })
      n.step('Cut the table', 'Each machine has some of the rows, and together they have all. Twice the room, and each booking is written on one of them.', show(part('m1', 'Machine 1', 0, half), part('m2', 'Machine 2', half, all, 'm1')), { result: `${half} and ${all - half} rows` })
      return n.done()
    },
  }),
  /** Three questions to bookings that are spread by one column. */
  ask: view<{ machines: number; keys: string[]; key?: string; only?: number; fixed?: boolean }>({
    problems: (d) => (d.keys.every((k) => ['pid', 'train_no', 'day'].includes(k)) ? [] : ['a shard key is pid, train_no or day']),
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'key', label: 'The machine is chosen by', options: d.keys.map((k): [string, string] => [k, k]), value: d.key ?? d.keys[0] }]),
    goals: (d): Goal[] => (d.fixed ? [] : [
      { ask: 'Find the column with which the list of one train on one day comes from one machine, and new bookings do not all go to the same one.', why: 'The train number is in the question, and each day many trains are booked. So the work is spread, and the list stands together.', solution: { key: 'train_no' }, met: (i) => i.key === 'train_no' },
      { ask: 'Find the column that sends every ticket for 16 January to one machine.', why: 'All tickets for a day stand together. Before a holiday this machine has to do everything, and the others sleep.', solution: { key: 'day' }, met: (i) => i.key === 'day' },
    ]),
    make: (d, input) => {
      const key = input.key ?? d.key ?? d.keys[0]
      const B = rail('booking')
      const col = (name: string) => B.cols.findIndex((c) => (typeof c === 'string' ? c : c.name) === name)
      const value = (r: Row, name: string) => r.cells[col(name)] as Value
      const at = (v: Value) => byMod(typeof v === 'number' ? v : parseInt(String(v), 10), d.machines)
      const n = db(`Spread by ${key}`)
      const say = (r: Row, name: string) => (name === 'day' ? String(value(r, 'day')).split(' ')[0] : value(r, name))
      const show = (asked: number[], hit: (r: Row) => boolean): AnyPanel[] => [{ id: 'm', kind: 'relations', tables: Array.from({ length: d.machines }, (_, i) => ({
        id: `m${i}`, name: `Machine ${i + 1}`, tone: asked.includes(i) ? 'seen' as const : undefined, cols: ['pnr', ...(key === 'day' ? ['day'] : [key])],
        rows: B.rows.filter((r) => at(value(r, key)) === i).map((r) => ({ id: r.id, cells: [value(r, 'pnr'), key === 'day' ? value(r, 'day') : say(r, key)], tone: hit(r) ? 'now' as const : undefined })),
      })) }]
      const every = Array.from({ length: d.machines }, (_, i) => i)
      const Q: { title: string; knows: Record<string, Value>; what: string }[] = [
        { title: 'The bookings of Asha', knows: { pid: 1 }, what: 'pid = 1' },
        { title: 'The list of train 29205 on 16 January', knows: { train_no: 29205, day: '16 Jan' }, what: 'train_no = 29205 and the day' },
        { title: 'Booking 4107', knows: { pnr: 4107 }, what: 'pnr = 4107' },
      ]
      const size = every.map((i) => B.rows.filter((r) => at(value(r, key)) === i).length)
      n.step(`${B.rows.length} bookings on ${d.machines} machines`, `${key === 'day' ? 'The day of the month' : key} divided by ${d.machines}: the rest names the machine.`, show([], () => false), { result: `${list(size)} rows` })
      for (const q of d.only === undefined ? Q : [Q[d.only]]) {
        const asked = key in q.knows ? [at(q.knows[key])] : every
        const hit = (r: Row) => Object.entries(q.knows).every(([k, v]) => value(r, k) === v)
        const have = every.filter((i) => B.rows.some((r) => at(value(r, key)) === i && hit(r)))
        n.step(q.title, asked.length === 1 ? `The question says ${q.what}. So the machine is known before anybody is asked.` : `The question says ${q.what}, and nothing about ${key}. The rows could be anywhere, so all are asked, and the slowest one sets the pace.`, show(asked, hit), { result: `${count(asked.length, 'machine')} asked, ${have.length} ${have.length === 1 ? 'has' : 'have'} something` })
      }
      return n.done()
    },
  }),
  /** One booking that needs two machines, without any protocol. */
  half: view<{ first?: 'seats' | 'money' }>({
    controls: (d) => [{ kind: 'choice', key: 'first', label: 'Commit first', options: [['seats', 'the seat'], ['money', 'the money']], value: d.first ?? 'seats' }],
    make: (d, input) => {
      const seat = (input.first ?? d.first ?? 'seats') === 'seats'
      const n = db('One booking on two machines')
      const booking: Relation = rail('booking', { cols: ['pnr', 'seat_no'], rows: (r) => Number(r.train_no) === 29417 })
      const pay: Relation = rail('payment', { cols: ['pay_id', 'pnr', 'amount'], rows: (r) => [4103, 4110].includes(Number(r.pnr)) })
      const show = (b: boolean, p: boolean, dead?: 'b' | 'p'): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [
        { ...booking, id: 'b', name: dead === 'b' ? 'Seats: no answer' : 'Seats: booking', tone: dead === 'b' ? 'gone' : undefined, rows: [...booking.rows, ...(b ? [{ id: 'new', cells: [4114, 'A1-5'], tone: 'now' as const }] : [])] },
        { ...pay, id: 'p', name: dead === 'p' ? 'Money: no answer' : 'Money: payment', tone: dead === 'p' ? 'gone' : undefined, rows: [...pay.rows, ...(p ? [{ id: 'new', cells: [14, 4114, 2150], tone: 'now' as const }] : [])] },
      ] }]
      n.step('Two machines', 'One keeps the bookings, the other one the payments. Zoya wants seat A1-5 on 21 January and pays 2150.', show(false, false))
      n.step(seat ? 'The seat first' : 'The money first', seat ? 'The first machine commits. Booking 4114 stands in its table, for good.' : 'The first machine commits. Payment 14 stands in its table, for good.', show(seat, !seat), { result: 'half of it is done' })
      n.step('The other machine dies', seat ? 'Nobody took the money. And the first machine cannot take its commit back: the seat has been shown to others already.' : 'The money is gone, and there is no seat. The other order was not better.', show(seat, !seat, seat ? 'p' : 'b'), { result: seat ? 'a seat without a payment' : 'a payment without a seat' })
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
      step(2.9, 'The question', 'C is the coordinator. A has written the booking, and B the payment. Neither has committed. C asks both: could you commit, whatever happens now?')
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
            step(12.8, no ? 'A undoes its part' : 'Both follow', no ? 'No booking and no payment. It is as if nothing had happened.' : `Both write “commit” and let go of their locks. C hears that both are done and may forget the transaction. That was ${messages2(2)} messages.`, end)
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
    controls: (d) => [{ kind: 'choice', key: 'way', label: 'While the cable is cut', options: [['answer', 'answer all the same'], ['refuse', 'refuse']], value: d.way ?? 'answer' }],
    make: (d, input) => {
      const answer = (input.way ?? d.way ?? 'answer') !== 'refuse'
      const n = db('One seat, two copies')
      const run = rail('run', { rows: (r) => r.train_no === 29101 && r.day === '16 Jan' })
      const LOG: [string, string, string][] = answer
        ? [['Delhi', 'Meera books', '1 seat: booked'], ['Mumbai', 'Imran books', '1 seat: booked'], ['both', 'cable is back', '2 bookings, 1 seat']]
        : [['Delhi', 'Meera books', 'refused'], ['Mumbai', 'Imran looks', 'refused'], ['both', 'cable is back', 'Meera has it']]
      const show = (left: [number, number], k: number, o: { cut?: boolean; lit?: 0 | 1 | 2; bad?: boolean } = {}): AnyPanel[] => [
        { id: 't', kind: 'relations', title: o.cut ? 'The cable between them is cut' : 'Each change goes to the other side', tables: (['Delhi', 'Mumbai'] as const).map((city, i) => ({ ...run, id: city, name: `${city}: run`, rows: run.rows.map((r) => ({ ...r, cells: [...r.cells.slice(0, -1), left[i]], tone: o.bad ? 'bad' as const : o.lit === i || o.lit === 2 ? 'now' as const : undefined })) })) },
        { id: 'l', kind: 'table', cols: ['Machine', 'Asked', 'Answer'], rows: LOG.slice(0, k).map((c, i) => ({ id: `l${i}`, cells: c, tone: i === k - 1 ? (o.bad ? 'bad' as const : 'now' as const) : undefined })) },
      ]
      n.step('Two copies', 'One seat is left on train 29101. Both cities can sell it, and each change is told to the other side before the passenger hears “booked”.', show([1, 1], 0))
      n.step('The cable is cut', 'Both machines are alive, and each has its own passengers. But neither can ask the other one. No design prevents this: cables break.', show([1, 1], 0, { cut: true }))
      if (answer) {
        n.step('Meera books in Delhi', 'Delhi answers with what it has. The seat is sold, and Mumbai does not hear of it.', show([0, 1], 1, { cut: true, lit: 0 }), { result: 'Meera has the seat' })
        n.step('Imran books in Mumbai', 'Mumbai still shows one seat. It is an old value, but Mumbai cannot know that.', show([0, 0], 2, { cut: true, lit: 1 }), { result: 'both got an answer' })
        n.step('The cable is whole again', 'Now the copies compare their logs: two bookings for one seat. Somebody must decide who has to stand. For a counter of page views this would not matter.', show([0, 0], 3, { bad: true }), { result: 'available, but not consistent' })
      } else {
        n.step('Meera wants to book in Delhi', 'Delhi cannot tell Mumbai. So it refuses to sell: better no answer than a wrong one.', show([1, 1], 1, { cut: true, lit: 0 }), { result: 'no booking' })
        n.step('Imran asks in Mumbai', 'Mumbai refuses as well: perhaps its number is old. The seat stands empty, although both machines work.', show([1, 1], 2, { cut: true, lit: 1 }), { result: 'nobody got an answer' })
        n.step('The cable is whole again', 'Meera tries once more, and both copies change together. Nobody ever saw something wrong.', show([0, 0], 3, { lit: 2 }), { result: 'consistent, but not available' })
      }
      return n.done()
    },
  }),
}
