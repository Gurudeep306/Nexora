/* Several banks: where a word stands, and how long a block takes over one bus. */
import { view, type Views } from '../../compiler/view.ts'
import type { LaneBar, Panel } from '../../network/picture.ts'
import { computer, type BoardPart, type BoardWire, type Drawing, type Tone } from '../picture.ts'
import { bankOf, banksMet, readBlock, storeWords } from '../rules/memory.ts'
import { amount, formula, now, s, tidy } from './say.ts'

/** Four banks with four words each, and the bus under them. */
function bankDrawing(total: number): Drawing {
  const gap = total > 40 ? 2.4 : 0.6
  const w = (total - 3 * gap) / 4
  const parts: BoardPart[] = [{ id: 'bus', shape: 'box', name: total > 40 ? 'Data bus' : 'Bus', hue: 'io', at: [0, 17.6, total, 2.8] }]
  const wires: BoardWire[] = []
  for (let b = 0; b < 4; b++) {
    const x = b * (w + gap)
    parts.push({ id: `b${b}`, shape: 'group', name: total > 25 ? `Bank ${b}` : `B${b}`, at: [x, 0, w, 14.6] })
    for (let r = 0; r < 4; r++) parts.push({ id: `w${b}${r}`, shape: 'reg', name: '', hue: 'memory', at: [x + 0.7, 2.4 + r * 3, w - 1.4, 2.4] })
    wires.push({ id: `d${b}`, pts: [[x + w / 2, 14.6], [x + w / 2, 17.6]], arrow: 'both' })
  }
  return { cols: total, rows: 20.4, parts, wires }
}

interface Burst { words: number; banks: number; ask: number; work: number; send: number; unit: string; store?: boolean; try?: { banks?: number[]; words?: number[] }; cycle?: number }

export const banks: Views = {
  /** Loads of washing, one person, one to four machines. */
  washers: view<{ start: number }>({
    controls: (d) => [{ kind: 'number', key: 'm', label: 'Machines', min: 1, max: 4, value: d.start }],
    make: (_, input) => {
      const m = Number(input.m)
      const [send, rest] = [5, 40]
      const ps = storeWords(4, m, send, rest)
      const end = Math.max(...ps.map((p) => p.work[1]))
      const photo = (lit: number, tone: Tone = 'now'): Panel => ({ id: 'x', kind: 'photo', src: 'memory/washers', size: [26.8, 8.8], marks: Array.from({ length: 4 }, (_, i) => ({ id: `m${i}`, shape: 'box' as const, at: [0.45 + i * 6.6 - 0.05, 0.35, 6.1, 8.1] as [number, number, number, number], tone: i >= m ? ('gone' as Tone) : i < lit ? tone : undefined })) })
      const lanes = (t: number): Panel => ({
        id: 'l', kind: 'lanes', span: 180, unit: 'min', ticks: [0, 45, 90, 135, 180], now: t,
        rows: [{ id: 'you', name: 'You' }, ...Array.from({ length: m }, (_, i) => ({ id: `r${i}`, name: `Machine ${i}` }))],
        bars: ps.flatMap((p): LaneBar[] => [{ id: `y${p.word}`, row: 'you', from: p.bus[0], to: p.bus[1], tone: 'now' }, { id: `w${p.word}`, row: `r${p.bank}`, from: p.bus[1], to: p.work[1], name: `load ${p.word + 1}`, short: String(p.word + 1), tone: 'seen' }]),
      })
      const c = computer('Four loads of washing')
      c.step('Filling is quick, washing is slow', 'You need 5 minutes to fill a machine. Then it works for 40 minutes without you.', [photo(1), lanes(send)])
      c.step(m > 1 ? 'Fill the next one meanwhile' : 'With one machine you wait', m > 1 ? 'You have two hands and can fill only one machine at a time. But several of them can run at once.' : 'The second load can go in only when the first one is ready.', [photo(m), lanes(m > 1 ? m * send + 2 : send + rest)], { result: m > 1 ? `After ${m * send} minutes ${m} machines run` : '40 minutes of waiting' })
      c.step('All four loads are done', m === 4 ? 'Every machine had one load. You were busy for 20 minutes, and the washing overlapped.' : `${m} machine${m > 1 ? 's' : ''} for four loads: ${m === 1 ? 'nothing overlaps' : 'some loads have to wait for a machine'}.`, [photo(m, 'done'), lanes(180)], { result: `${end} minutes` })
      return c.done()
    },
  }),
  /** Which bits choose the bank: the last ones or the first ones. */
  deal: view<{ step?: number; way?: 'low' | 'high' }>({
    controls: (d) => [
      { kind: 'choice', key: 'way', label: 'Bank chosen by', options: [['low', 'last bits'], ['high', 'first bits']], value: d.way ?? 'low' },
      { kind: 'number', key: 'step', label: 'Read every … word', min: 1, max: 4, value: d.step ?? 1 },
    ],
    make: (_, input) => {
      const low = input.way === 'low'
      const step = Number(input.step)
      const put = (w: number) => { const { bank, row } = bankOf(w, 4, 4, low); return `w${bank}${row}` }
      const read = Array.from({ length: 4 }, (_, i) => i * step)
      const used = [...new Set(read.map((w) => bankOf(w, 4, 4, low).bank))]
      const board = (n: number, tone: (w: number) => Tone | undefined): Panel => ({ id: 'k', kind: 'board', wide: bankDrawing(62), narrow: bankDrawing(23.8), values: Object.fromEntries(Array.from({ length: n }, (_, w) => [put(w), String(w)])), tones: Object.fromEntries(Array.from({ length: n }, (_, w) => w).flatMap((w) => { const t = tone(w); return t ? [[put(w), t]] : [] })) })
      const b6 = (lit: 'bank' | 'row' | ''): Panel => ({ id: 'b', kind: 'bits', rows: [{ id: 'n', name: '6 =', cells: [...'0110'].map((v, i) => ({ v, tone: lit === 'bank' && (low ? i > 1 : i < 2) ? 'now' : undefined })) }], ranges: [{ id: 'x', row: 'n', from: 0, to: 1, label: low ? 'place in it' : 'bank', side: 'under' }, { id: 'y', row: 'n', from: 2, to: 3, label: low ? 'bank' : 'place in it', side: 'under' }] })
      const c = computer('Sixteen words in four banks')
      c.step(low ? 'Deal them out like cards' : 'Fill one bank, then the next', low ? 'Word 0 goes to bank 0, word 1 to bank 1, and after bank 3 it starts again.' : 'Words 0 to 3 go to bank 0, words 4 to 7 to bank 1, and so on.', [board(4, () => 'seen')])
      c.step('All 16 words', low ? 'Neighbours always stand in different banks.' : 'Neighbours nearly always stand in the same bank.', [board(16, () => undefined)])
      const at = bankOf(6, 4, 4, low)
      c.step(`Word 6 stands in bank ${at.bank}`, `6 is 0110 in binary. The ${low ? 'last' : 'first'} two bits name the bank, the other two the place inside it.`, [board(16, (w) => now(w === 6)), b6('bank')], { result: low ? `6 mod 4 = ${at.bank}` : `6 div 4 = ${at.bank}` })
      c.step(`Read words ${read.join(', ')}`, used.length === 4 ? 'Each of the four stands in a bank of its own. All four banks can work at the same time.' : used.length === 1 ? `All four stand in bank ${used[0]}. The other three banks have nothing to do.` : `They meet only ${used.length} banks, so some have to wait for others.`, [board(16, (w) => (read.includes(w) ? (used.length === 4 ? 'done' : 'bad') : undefined))], { result: `${used.length} of 4 banks work` })
      return c.done()
    },
  }),
  /** Steps through memory that come back to the same banks. */
  stride: view<{ step: number; banks: number }>({
    controls: (d) => [
      { kind: 'number', key: 'step', label: 'Every … word', min: 1, max: 16, value: d.step },
      { kind: 'choice', key: 'banks', label: 'Banks', options: [['8', '8'], ['16', '16']], value: String(d.banks) },
    ],
    make: (_, input) => {
      const [step, m] = [Number(input.step), Number(input.banks)]
      const met = banksMet(step, m)
      const g = m / met
      const visit = Array.from({ length: met }, (_, i) => (i * step) % m)
      const p = (k: number): Panel => ({ id: 'b', kind: 'bits', wrap: 8, rows: [{ id: 'n', name: 'Bank', cells: Array.from({ length: m }, (_, i) => ({ v: String(i), tone: visit.slice(0, k).includes(i) ? (visit[k - 1] === i ? 'now' : 'done') : undefined })) }] })
      const t = (k: number): Panel => ({ id: 't', kind: 'table', cols: ['Word', `mod ${m}`], rows: Array.from({ length: 4 }, (_, i) => ({ id: `r${i}`, cells: i < k ? [String(i * step), String((i * step) % m)] : ['', ''], tone: now(i === k - 1) })) })
      const c = computer('Which banks do the words meet?')
      c.step('Word 0: bank 0', `The bank is the remainder when the number of the word is divided by ${m}.`, [p(1), t(1)])
      c.step(`Word ${step}: bank ${step % m}`, `Every word is ${step} further than the last one.`, [p(Math.min(2, met)), t(2)])
      c.step(met === m ? 'All banks have their turn' : `After ${s(met, 'word')} bank 0 comes again`, met === m ? `${step} and ${m} have no common factor, so no bank is left out.` : `${step} and ${m} are both divisible by ${g}, so only every ${g === 2 ? '2nd' : `${g}th`} bank is met.`, [p(met), t(4), formula(String.raw`\frac{${m}}{\gcd(${step}, ${m})} = \frac{${m}}{${g}} = \now{${met}}`)], { result: `${s(met, 'bank')} of ${m} ${met === 1 ? 'works' : 'work'}` })
      return c.done()
    },
  }),
  /** A block over one bus. */
  burst: view<Burst>({
    controls: (d) => [
      { kind: 'choice', key: 'banks', label: 'Banks', options: (d.try?.banks ?? [1, 2, 4, 8]).map((b) => [String(b), String(b)]), value: String(d.banks) },
      ...(d.try?.words ? [{ kind: 'choice' as const, key: 'words', label: 'Words', options: d.try.words.map((b): [string, string] => [String(b), String(b)]), value: String(d.words) }] : []),
    ],
    make: (d, input) => {
      const [m, n] = [Number(input.banks), Number(input.words ?? d.words)]
      const u = d.unit
      const ps = d.store ? storeWords(n, m, d.send, d.work) : readBlock(n, m, d.ask, d.work, d.send)
      const end = d.store ? Math.max(...ps.map((p) => p.work[1])) : ps[n - 1].bus[1]
      // One picture for all numbers of banks: the span is that of the slowest offered one.
      const span = Math.max(...(d.try?.banks ?? [1, 2, 4, 8]).map((b) => (d.store ? Math.max(...storeWords(n, b, d.send, d.work).map((p) => p.work[1])) : readBlock(n, b, d.ask, d.work, d.send)[n - 1].bus[1])))
      const lanes = (t: number, lit: 'ask' | 'work' | 'bus' | '' = ''): Panel => ({
        id: 'l', kind: 'lanes', span, unit: u, now: t,
        rows: [...(d.ask ? [{ id: 'ask', name: 'Address' }] : []), ...Array.from({ length: m }, (_, i) => ({ id: `r${i}`, name: `Bank ${i}` })), { id: 'bus', name: 'Data bus' }],
        bars: [
          ...(d.ask ? [{ id: 'ask', row: 'ask', from: 0, to: d.ask, tone: now(lit === 'ask', 'done') }] : []),
          ...ps.flatMap((p): LaneBar[] => [
            { id: `w${p.word}`, row: `r${p.bank}`, from: d.store ? p.bus[1] : p.work[0], to: p.work[1], name: `word ${p.word}`, short: String(p.word), tone: now(lit === 'work', 'seen') },
            { id: `b${p.word}`, row: 'bus', from: p.bus[0], to: p.bus[1], name: String(p.word), tone: now(lit === 'bus', 'done') },
          ]),
        ],
      })
      const c = computer(d.store ? 'Storing words one after another' : 'A block of words over one bus')
      const x = (v: number) => tidy(v, 3)
      if (d.store) {
        const free = ps.every((p, i) => !i || p.bus[0] === ps[i - 1].bus[1])
        c.step(`The bus brings word 0: ${amount(d.send, u)}`, 'After that the bus is free again, but the bank is not.', [lanes(d.send, 'bus')])
        c.step(`The bank works on for ${amount(d.work, u)}`, m > 1 ? 'Meanwhile the bus already brings the next word to the next bank.' : 'There is no other bank, so the next word has to wait.', [lanes(Math.min(end, d.send + d.work), 'work')])
        c.step('Until the last word has left', free ? 'The bus never had to wait: a bank is ready again before its turn comes round.' : 'The bus has gaps: when a bank’s turn comes round, it is still busy.', [lanes(ps[n - 1].bus[1], 'bus')], { result: `Bus done at ${x(ps[n - 1].bus[1])} ${u}` })
        c.step('And until the last bank is ready', 'The last word is written only now. This tail is counted once, not for every word.', [lanes(end, 'work'), ...(free ? [formula(String.raw`${n} \times ${d.send} + ${d.work} = \now{${x(end)}}\ \text{${u}}`)] : [])], { result: `${x(end)} ${u}` })
        return c.done()
      }
      const round = d.work + m * d.send
      const rounds = Math.ceil(n / m)
      const chain = ps.every((p, i) => !i || p.bus[0] === ps[i - 1].bus[1])
      c.step(`The address goes out: ${amount(d.ask, u)}`, 'It is sent once, and every bank takes from it which word it has to bring.', [lanes(d.ask, 'ask')])
      c.step(m > 1 ? `${m} banks work side by side: ${amount(d.work, u)}` : `The bank looks for word 0: ${amount(d.work, u)}`, m > 1 ? 'They all began together, so this time passes once, not once for each word.' : 'With one bank this time comes back for every word.', [lanes(d.ask + d.work, 'work')])
      c.step(`The bus carries one word at a time: ${amount(d.send, u)}`, m > 1 ? `The words of all ${m} banks are ready, but they have to go one after another.` : 'Then the bank can look for the next one.', [lanes(ps[Math.min(m, n) - 1].bus[1], 'bus')], { result: `${Math.min(m, n)} word${Math.min(m, n) > 1 ? 's' : ''} after ${x(ps[Math.min(m, n) - 1].bus[1])} ${u}` })
      if (n > m) c.step(chain ? 'The next words are already there' : `Again, ${rounds} rounds in all`, chain ? 'Each bank began its next word as soon as its last one had left. When its turn comes round, the word is ready, so the bus never stops.' : 'A bank looks for its next word while the others send. What is left of its time, the bus has to wait.', [lanes(end, 'bus')])
      const simple = d.ask + rounds * round
      c.step('Add it up', n <= m ? 'Address once, bank once, bus once for every word.' : chain ? 'Address and bank once, and then the bus without a gap.' : 'Read the time off where the last word leaves the bus.', [lanes(end), n <= m || chain ? formula(String.raw`${d.ask} + ${d.work} + ${n} \times ${d.send} = \now{${x(end)}}\ \text{${u}}`) : m === 1 ? formula(String.raw`${d.ask} + ${n} \times (${d.work} + ${d.send}) = \now{${x(simple)}}\ \text{${u}}`) : formula(String.raw`T = \now{${x(end)}}\ \text{${u}}`)], { result: `${x(end)} ${u}` })
      return c.done()
    },
  }),
  /** Rounds one after another, as most questions count them: the next round begins when the last one is over. */
  rounds: view<{ words: number; banks: number; first: number; next: number; unit: string; ask?: number }>({
    controls: (d) => [{ kind: 'choice', key: 'banks', label: 'Banks', options: [1, 2, 4, 8].map((b) => [String(b), String(b)]), value: String(d.banks) }],
    make: (d, input) => {
      const m = Number(input.banks)
      const rounds = Math.ceil(d.words / m)
      const one = d.first + (m - 1) * d.next
      const ask = d.ask ?? 0
      const span = ask + d.words * d.first
      const lanes = (k: number, lit = -1): Panel => ({ id: 'l', kind: 'lanes', span, unit: d.unit, rows: [{ id: 'r', name: 'Memory' }], bars: [...(ask ? [{ id: 'ask', row: 'r', from: 0, to: ask, name: 'address', short: 'A', tone: 'done' as Tone }] : []), ...Array.from({ length: k }, (_, i) => ({ id: `r${i}`, row: 'r', from: ask + i * one, to: ask + (i + 1) * one, name: `round ${i + 1}`, short: String(i + 1), tone: now(i === lit, 'done') }))], braces: k ? [{ id: 'one', row: 'r', from: ask, to: ask + one, label: `${tidy(one)} ${d.unit}` }] : [] })
      const c = computer('Round by round')
      c.step(`${m} bank${m > 1 ? 's' : ''}: ${s(rounds, 'round')}`, `${d.words} words, and one round brings ${m} of them.`, [lanes(0), formula(String.raw`\left\lceil \frac{${d.words}}{${m}} \right\rceil = \now{${rounds}}\ \text{rounds}`)])
      c.step('How long is one round?', m > 1 ? `The first word needs ${d.first} ${d.unit}. The other ${m - 1} were looked for at the same time and only need ${d.next} ${d.unit} each.` : `One word, ${d.first} ${d.unit}.`, [lanes(1, 0), formula(String.raw`${d.first} + ${m - 1} \times ${d.next} = \now{${tidy(one)}}\ \text{${d.unit}}`)])
      c.step('All rounds', ask ? 'The time in front is paid once.' : 'The rounds follow each other.', [lanes(rounds, rounds - 1), formula(String.raw`${ask ? `${ask} + ` : ''}${rounds} \times ${tidy(one)} = \now{${tidy(ask + rounds * one)}}\ \text{${d.unit}}`)], { result: `${tidy(ask + rounds * one)} ${d.unit}` })
      return c.done()
    },
  }),
}
