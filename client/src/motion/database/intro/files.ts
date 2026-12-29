/* Chapter 1, the first lesson: the last seat of a train sold by two counters, and three other ways to lose a fact in plain files. */
import { view, type Goal, type Input, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Relation, type Row, type SessionLine, type Tone } from '../picture.ts'
import { RAILWAY, rail } from '../railway.ts'

/* ---------------------------------------------------- the last seat */

const [TRAIN, DAY] = [29101, '16 Jan']
const FREE = Number(RAILWAY.run.rows.find((r) => r[0] === TRAIN && r[1] === DAY)![2])
const sold = RAILWAY.booking.rows.filter((r) => r[2] === TRAIN && r[3] === DAY && r[4]).map((r) => String(r[4]))
const SEAT = String(RAILWAY.seat.rows.find((r) => r[0] === TRAIN && !sold.includes(String(r[1])))![1])
const PNR = Math.max(...RAILWAY.booking.rows.map((r) => Number(r[0])))
const COUNTERS = [{ id: 'a', name: 'Counter 1', pid: 3 }, { id: 'b', name: 'Counter 2', pid: 7 }].map((c) => ({ ...c, first: String(RAILWAY.passenger.rows.find((r) => r[0] === c.pid)![1]).split(' ')[0] }))
const OPEN = 'a1 b1 a2 b2'

export interface Moment { who: string; does: 'read' | 'save' | 'refuse' | 'wait'; saw: number; free: number; pnr?: number }
/** What the two counters do in this order. With a keeper, a counter that reads holds the row until it has saved. */
export function sell(order: string, keeper: boolean, start = FREE): Moment[] {
  const out: Moment[] = []
  const saw: Record<string, number> = {}
  let free = start
  let next = PNR + 1
  let holder = ''
  const late: string[] = []
  const go = (step: string) => {
    const who = step[0]
    if (step[1] === '1') {
      saw[who] = free
      holder = who
      out.push({ who, does: 'read', saw: free, free })
      return
    }
    const got = saw[who] > 0
    if (got) free = saw[who] - 1
    out.push({ who, does: got ? 'save' : 'refuse', saw: saw[who], free, pnr: got ? next++ : undefined })
    holder = ''
    while (late.length) go(late.shift()!)
  }
  for (const step of order.split(' ')) {
    if (keeper && holder && holder !== step[0]) {
      if (step[1] === '1') out.push({ who: step[0], does: 'wait', saw: 0, free })
      late.push(step)
    } else go(step)
  }
  return out
}
const tickets = (ms: Moment[]) => ms.filter((m) => m.does === 'save')
const serial = (order: string) => ['a1 a2 b1 b2', 'b1 b2 a1 a2'].includes(order)
const nameOf = (id: string) => COUNTERS.find((c) => c.id === id)!
const orderOf = (input: Input) => input.order ?? OPEN

/* ------------------------------------------------ three more accidents */

const T = (id: string, name: string, cols: string[], rows: Row[]): Relation => ({ id, name, cols, rows })
const show = (...tables: Relation[]): AnyPanel[] => [{ id: 'files', kind: 'relations', tables }]

export const fileViews: Views = {
  /** Two counters, one seat: the reader decides who reads and saves when, and who does the writing. */
  seat: view({
    controls: () => [
      {
        kind: 'order', key: 'order', label: 'Who does what, and when',
        items: COUNTERS.flatMap((c) => [{ id: `${c.id}1`, group: c.id, text: `${c.name} reads` }, { id: `${c.id}2`, group: c.id, text: `${c.name} saves` }]),
        tries: [{ name: 'At the same time', order: OPEN }, { name: 'One after the other', order: 'a1 a2 b1 b2' }],
      },
      { kind: 'choice', key: 'by', label: 'Who writes the data', options: [['file', 'Each program, into the file'], ['dbms', 'Only a DBMS']] },
    ],
    goals: () => [
      { ask: 'Keep the file. Move the steps so that only one ticket is printed.', why: 'One counter had finished before the other one began. Nothing makes them do so: it was luck.', met: (i) => i.by !== 'dbms' && serial(orderOf(i)), solution: { order: 'a1 a2 b1 b2', by: 'file' } },
      { ask: `Let ${COUNTERS[1].first} get the seat, and nobody else.`, why: 'Whoever reads first and saves first gets it. In this order the other counter sees 0.', met: (i) => { const t = tickets(sell(orderOf(i), i.by === 'dbms')); return t.length === 1 && t[0].who === 'b' }, solution: { order: 'b1 b2 a1 a2', by: 'file' } },
      { ask: 'Now mix the steps again, and still sell the seat only once.', why: 'The DBMS lets the second counter wait. The order of the clicks no longer matters.', met: (i) => i.by === 'dbms' && !serial(orderOf(i)), solution: { order: OPEN, by: 'dbms' } },
    ] satisfies Goal[],
    make: (_, input) => {
      const keeper = input.by === 'dbms'
      const moments = sell(orderOf(input), keeper)
      const n = db('One seat, two counters')
      const lines: SessionLine[] = []
      const rows: Row[] = rail('booking', { cols: ['pnr', 'pid', 'seat_no', 'status'], rows: (r) => r.train_no === TRAIN && r.day === DAY }).rows
      const [run, booked] = keeper ? ['run', 'booking'] : ['run file', 'booking file']
      const picture = (free: number, note: Record<string, string> = {}, tone?: Tone): AnyPanel[] => [
        { id: 'w', kind: 'sessions', who: COUNTERS.map((c) => ({ id: c.id, name: c.name, note: note[c.id] ?? `for ${c.first}` })), lines: structuredClone(lines) },
        {
          id: 't', kind: 'relations', tables: [
            { id: 'run', name: run, cols: [{ name: 'train_no', mark: 'key' }, { name: 'day', mark: 'key' }, 'seats_left'], rows: [{ id: 'r', cells: [TRAIN, DAY, free], tones: [undefined, undefined, tone] }] },
            { id: 'booking', name: booked, cols: [{ name: 'pnr', mark: 'key' }, 'pid', 'seat_no', 'status'], rows: structuredClone(rows) },
          ],
        },
      ]
      const quiet = () => { for (const l of lines) l.tone = l.tone === 'bad' ? 'bad' : undefined; for (const r of rows) if (r.tone === 'now') r.tone = undefined }
      n.step(`Seat ${SEAT} is the last one`, `Train ${TRAIN} on ${DAY}. ${COUNTERS[0].first} stands at one counter, ${COUNTERS[1].first} at the other. Both want to travel.`, picture(FREE), { result: '1 seat left' })
      moments.forEach((m, k) => {
        const c = nameOf(m.who)
        const other = COUNTERS.find((x) => x.id !== m.who)!
        quiet()
        if (m.does === 'wait') {
          lines.push({ id: `${m.who}1`, who: m.who, does: 'read seats_left', says: 'waiting …', wait: true, tone: 'now' })
          n.step(`${c.name} has to wait`, `${other.name} is still working on this row. The DBMS keeps the order in the queue and gives no number yet.`, picture(m.free, { [m.who]: 'waiting' }))
          return
        }
        if (m.does === 'read') {
          const mine = lines.find((l) => l.id === `${m.who}1`)
          const late = !!mine
          if (mine) Object.assign(mine, { says: String(m.saw), wait: false, tone: 'now' })
          else lines.push({ id: `${m.who}1`, who: m.who, does: 'read seats_left', says: String(m.saw), from: 't.run.r.2', tone: 'now' })
          const both = moments.slice(0, k).some((x) => x.does === 'read' && x.who !== m.who) && !tickets(moments.slice(0, k)).length
          n.step(`${c.name} reads ${m.saw}`, late ? `Now the row is free, and the number is the new one.` : both ? `${other.name} has not saved yet, so the file still says ${m.saw}. Both screens now show a free seat.` : m.saw ? `The seat is free. ${keeper ? 'The DBMS holds the row for this counter until it has saved.' : 'From now on the program works with the number on its screen.'}` : 'The other counter has already saved. No seat is left.', picture(m.free, {}, 'now'))
          return
        }
        if (m.does === 'refuse') {
          lines.push({ id: `${m.who}2`, who: m.who, does: 'no seat', says: 'waiting list', tone: 'now' })
          n.step(`${c.first} goes on the waiting list`, 'The number was 0, so the program sells nothing.', picture(m.free))
          return
        }
        const twice = tickets(moments.slice(0, k)).length > 0
        for (const r of rows) if (twice && r.id !== String(rows[0].id)) r.tone = 'bad'
        rows.push({ id: String(m.pnr), cells: [m.pnr!, c.pid, SEAT, 'CNF'], tone: twice ? 'bad' : 'now' })
        lines.push({ id: `${m.who}2`, who: m.who, does: `save ${m.saw} − 1 = ${m.saw - 1}`, says: `ticket ${m.pnr}, ${SEAT}`, tone: twice ? 'bad' : 'now' })
        n.step(twice ? `${c.name} sells ${SEAT} again` : `${c.name} sells ${SEAT}`, twice ? `The screen still showed ${m.saw}. The program does not look again, and the file takes what it is given.` : `${c.first} gets a ticket, and ${m.saw - 1} is written back.`, picture(m.free, {}, twice ? 'bad' : 'now'))
      })
      const t = tickets(moments)
      quiet()
      if (t.length > 1) n.step('Two tickets for one seat', `${COUNTERS[0].first} and ${COUNTERS[1].first} will meet at seat ${SEAT}. No program had an error, and the file looks tidy: 0 seats left.`, picture(moments.at(-1)!.free, {}, 'bad'), { result: `${SEAT} sold twice` })
      else n.step('One ticket', keeper ? 'The second counter read the number after the first one had saved. That is all the DBMS had to do.' : 'It went well, because the two counters did not overlap this time.', picture(moments.at(-1)!.free), { result: `${SEAT} for ${nameOf(t[0].who).first}` })
      return n.done()
    },
  }),

  /** Copies that disagree, work that stops half-way, a value that cannot be. */
  files: view({
    controls: () => [{ kind: 'choice', key: 'case', label: 'What happens', options: [['copy', 'A phone number changes'], ['power', 'The power fails'], ['rule', 'A wrong value']] }],
    make: (_, input) => {
      const n = db('Three more ways')
      const person = RAILWAY.passenger.rows.find((r) => r[0] === 1)!
      const [name, old, fresh] = [String(person[1]), String(person[2]), '98111 20001']
      if ((input.case ?? 'copy') === 'copy') {
        const trains = RAILWAY.booking.rows.filter((r) => r[1] === 1)
        const list = (phone: string, tone?: Tone) => T('book', 'booking file', ['pnr', 'name', 'phone', 'train_no'], trains.map((r) => ({ id: String(r[0]), cells: [r[0], name, phone, r[2]], tones: [undefined, undefined, tone] })))
        const refund = (phone: string, tone?: Tone) => T('refund', 'refund file', ['name', 'phone'], [{ id: 'r', cells: [name, phone], tones: [undefined, tone] }])
        n.step('Two programs, two files', 'The booking program needs the phone number, and so does the refund program. Each stores its own.', show(list(old), refund(old)), { result: `1 number, ${trains.length + 1} places` })
        n.step(`${name.split(' ')[0]} has a new number`, 'The booking counter changes it in every line of its file. It does not know of the other file.', show(list(fresh, 'now'), refund(old)))
        n.step(`Which number is ${name.split(' ')[0]}’s?`, 'The two files disagree, and nothing says which one is right. The message about the refund goes to the old phone.', show(list(fresh, 'bad'), refund(old, 'bad')), { result: '2 answers to 1 question' })
        const pid = (id: string) => ({ id, cells: [Number(id), 1, trains.find((r) => String(r[0]) === id)![2]] })
        n.step('In a database', 'The number stands once. A booking says only that it belongs to passenger 1, and every program finds the phone there.', show(T('book', 'booking', ['pnr', 'pid', 'train_no'], trains.map((r) => pid(String(r[0])))), T('refund', 'passenger', ['pid', 'name', 'phone'], [{ id: 'r', cells: [1, name, fresh], tones: [undefined, undefined, 'now'] }])), { result: 'one fact, one place' })
        return n.done()
      }
      if (input.case === 'power') {
        const [pnr, pid, amount] = [PNR + 1, 3, Number(RAILWAY.fare.rows.find((r) => r[0] === TRAIN)![2])]
        const last = RAILWAY.payment.rows.at(-3)!
        const pay = (yes: boolean, tone?: Tone) => T('payment', 'payment file', ['pay_id', 'pnr', 'amount'], [{ id: 'old', cells: [last[0], last[1], last[2]] }, ...(yes ? [{ id: 'new', cells: [14, pnr, amount], tone }] : [])])
        const book = (tone?: Tone) => T('booking', 'booking file', ['pnr', 'pid', 'seat_no'], [{ id: 'old', cells: [4112, 7, 'C1-12'] }, ...(tone ? [{ id: 'new', cells: [pnr, pid, SEAT], tone }] : [])])
        n.step('A ticket needs two writes', `Meera pays ${amount}. The program first writes the payment, then the booking.`, show(pay(false), book()))
        n.step('The payment is saved', 'One of the two writes is done.', show(pay(true, 'now'), book()))
        n.step('The power fails', `The money is there, and there is no booking ${pnr}. When the computer starts again, the files do not know that something is missing.`, show(pay(true, 'bad'), book()), { result: 'paid, but no ticket' })
        n.step('In a database', 'Before every change the DBMS writes into a log what it is going to do. After the restart it finds the unfinished work and takes it back.', show(pay(false), book()), { result: 'both writes, or none' })
        return n.done()
      }
      const fares = RAILWAY.fare.rows.filter((r) => [29101, 29205].includes(Number(r[0])))
      const at = (v: number, tone?: Tone, named = 'fare file') => T('fare', named, ['train_no', 'class', 'amount'], fares.map((r) => ({ id: String(r[0]), cells: [r[0], r[1], r[0] === 29205 ? v : r[2]], tones: r[0] === 29205 ? [undefined, undefined, tone] : undefined })))
      const right = Number(fares.find((r) => r[0] === 29205)![2])
      n.step('A fare is more than 0', 'The first program checks this. A second program, written later for changes of the fares, does not.', show(at(right)))
      n.step(`Somebody types −${right}`, 'The second program writes what it is given. The file takes everything.', show(at(-right, 'bad')), { result: 'the railway pays you to travel' })
      n.step('In a database', 'The rule amount > 0 is stored with the table and not in each program. Whoever writes, the DBMS checks it.', show(at(right, 'now', 'fare')), { result: `−${right} is refused` })
      return n.done()
    },
  }),
}
