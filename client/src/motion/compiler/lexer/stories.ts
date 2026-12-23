/* Nexora Motion, compiler, chapter 2: the runs of the scanner, step by step. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { readFortran } from './fortran.ts'
import { growsTo } from './grow.ts'
import { buffered } from './buffer.ts'
import { compile, race, type Rule } from './patterns.ts'
import { KIND_NAME, scan, type Kind, type Language } from './scan.ts'
import { box, clear, listing, paint, plural, said, sheet, tape } from './stage.ts'

const AN = (w: string) => (/^[aeiou]/.test(w) ? 'An' : 'A')
const SPECIAL: Partial<Record<Kind, string>> = {
  string: 'Everything between the quotes belongs to it, blanks and signs too. One token.',
  character: 'One character between single quotes: one token, quotes included.',
  keyword: 'A keyword is one token, however long it is.',
}

export function count(text: string, lang: Language): Lesson {
  const m = motion({ id: 'lexer-count', eyebrow: 'Scanner', title: 'Count the tokens' })
  const { pieces, tokens, stuck } = scan(text, lang)
  if (tokens.length > 32) throw new Error('This is more than 32 tokens. Try a shorter line.')
  const a = tape(m, 'text', text, 'The statement')
  m.set({ tokens: 0 })
  m.step('Start', 'Read from the first character. Cut off the longest piece that is a token, count it, and go on behind it.')
  let n = 0
  for (const p of pieces) {
    m.calm()
    const end = p.at + p.text.length
    if (p.kind === 'space') {
      paint(a, p.at, end, 'muted')
      continue
    }
    a.s.ranges = a.s.ranges!.map((r) => ({ ...r, tone: 'done' }))
    if (p.kind === 'comment') {
      paint(a, p.at, end, 'muted')
      m.step('A comment: no token', 'The scanner reads it and throws it away. The parser never sees it.')
      continue
    }
    box(a, `t${++n}`, p.at, end, 'active')
    m.block(a.at(p.at)!).under = String(n)
    m.set({ tokens: n })
    const two = p.kind === 'operator' && p.text.length > 1
    m.step(`Token ${n}: ${said(p.text)}`, SPECIAL[p.kind as Kind] ?? (two ? `${plural(p.text.length, 'character')}, one operator. The scanner takes the longest piece it can.` : `${AN(KIND_NAME[p.kind])} ${KIND_NAME[p.kind]}: one token.`))
  }
  if (stuck) {
    box(a, 'stuck', stuck.at, /^["'/]/.test(stuck.text) ? text.length : stuck.at + 1, 'error')
    m.step('Stuck', stuck.why, { result: 'lexical error' })
  } else {
    a.s.ranges = a.s.ranges!.map((r) => ({ ...r, tone: 'done' }))
    m.step(plural(tokens.length, 'token'), 'Every character is in a token or was thrown away.', { result: plural(tokens.length, 'token') })
  }
  return m.done()
}

/** After each piece: could it still grow? */
export function grow(text: string, lang: Language): Lesson {
  const { pieces, tokens, stuck } = scan(text, lang)
  if (stuck) throw new Error(stuck.why)
  if (!tokens.length || tokens.length > 16) throw new Error('Use 1 to 16 tokens.')
  const m = motion({ id: 'lexer-grow', eyebrow: 'Scanner', title: 'Could this token still grow?' })
  const a = tape(m, 'text', text, lang === 'pascal' ? 'Pascal' : 'C')
  m.set({ 'looks ahead': 0 })
  m.step('The question after every piece', 'Is there a longer token that starts with what I have? Only then the scanner needs the next character.')
  let looks = 0
  for (const p of pieces) {
    const end = p.at + p.text.length
    if (p.kind === 'space' || p.kind === 'comment') {
      paint(a, p.at, end, 'muted')
      continue
    }
    m.calm(false)
    pieces.filter((x) => x.at < p.at && (x.kind === 'space' || x.kind === 'comment')).forEach((x) => paint(a, x.at, x.at + x.text.length, 'muted'))
    a.s.ranges = a.s.ranges!.map((r) => ({ ...r, tone: 'done' }))
    box(a, `t${p.at}`, p.at, end, 'active')
    const more = growsTo(p.text, lang)
    if (!more) {
      m.step(`${said(p.text, 18)} is complete`, `No longer token starts with ${said(p.text)}. The scanner hands it over at once, without a look at the next character.`)
      continue
    }
    m.set({ 'looks ahead': ++looks })
    const next = text[end]
    if (next !== undefined) a.mark(end, 'focus')
    m.step(`${said(p.text, 18)} could grow`, `It could become ${said(more)}. So the next character is needed. ${next === undefined ? 'There is none' : `It is ${/\s/.test(next) ? 'a blank' : next}, and that does not fit`}: the token ends here.`)
  }
  m.calm(false)
  a.s.ranges = a.s.ranges!.map((r) => ({ ...r, tone: 'done' }))
  m.step(`${plural(looks, 'look')} ahead for ${plural(tokens.length, 'token')}`, 'The character that was looked at is not lost. It is put back and begins the next piece.', { result: `${looks} of ${tokens.length}` })
  return m.done()
}

/** The automaton of all tokens, and the one place where it cannot go on. */
export function stuck(text: string, lang: Language): Lesson {
  const r = scan(text, lang)
  if (!text.trim() || r.tokens.length > 16) throw new Error('Use 1 to 16 tokens.')
  const m = motion({ id: 'lexer-stuck', eyebrow: 'Scanner', title: 'Can a token be made?' })
  const a = tape(m, 'text', text, 'The line')
  const at: Record<string, [number, number]> = { start: [0, 1.5], word: [1.3, 0], number: [1.3, 1], sign: [1.3, 2], quoted: [1.3, 3] }
  const names = ['word', 'number', 'sign', 'quoted']
  const g = m.graph('dfa', at, names.map((n) => ['start', n] as [string, string]), { title: 'What can start here?', directed: true })
  names.forEach((n) => g.accept(n))
  const home: Record<string, string> = { keyword: 'word', name: 'word', number: 'number', operator: 'sign', mark: 'sign', string: 'quoted', character: 'quoted' }
  const still = () => names.forEach((n) => g.markEdge('start', n, null))
  m.mark('start', 'active')
  m.step('Each token begins at the start', 'The next character chooses the way: a letter, a digit, a sign or a quote.')
  for (const p of r.pieces) {
    const end = p.at + p.text.length
    if (p.kind === 'space' || p.kind === 'comment') {
      paint(a, p.at, end, 'muted')
      continue
    }
    m.mark(['start', ...names], null)
    still()
    a.s.ranges = a.s.ranges!.map((x) => ({ ...x, tone: 'done' }))
    box(a, `t${p.at}`, p.at, end, 'active')
    m.mark(home[p.kind], 'active')
    g.markEdge('start', home[p.kind], 'active')
    m.step(`${said(p.text)}: ${KIND_NAME[p.kind]}`, p.kind === 'name' ? 'Letters and digits, beginning with a letter: a good name. Whether anybody declared it is not asked here.' : p.kind === 'keyword' ? 'It is in the list of keywords. Whether it may stand here is a question for the parser.' : 'A whole token. Whether it may stand here is a question for the parser.')
  }
  still()
  m.mark(names, null)
  a.s.ranges = a.s.ranges!.map((x) => ({ ...x, tone: 'done' }))
  if (r.stuck) {
    const long = /^["'/]/.test(r.stuck.text)
    box(a, 'stuck', r.stuck.at, long ? text.length : r.stuck.at + 1, 'error')
    m.mark(long && r.stuck.text[0] !== '/' ? 'quoted' : 'start', 'error')
    m.step(long ? 'It never ends' : `${r.stuck.text}: no way out of the start`, r.stuck.why, { result: 'lexical error' })
  } else m.step('Every piece is a token', 'So there is no lexical error. The line may still be wrong, but another phase will say so.', { result: 'no lexical error' })
  return m.done()
}

/** Blanks mean nothing: the words show only when the comma or the dot is seen. */
export function fortran(line: string): Lesson {
  const f = readFortran(line)
  if (f.text.length > 28) throw new Error('Use at most 28 characters.')
  const m = motion({ id: 'lexer-fortran', eyebrow: 'Scanner', title: 'Where does the first token end?' })
  tape(m, 'line', line, 'As written')
  m.step('As the programmer wrote it', 'The blanks help us to read. For FORTRAN they are not there at all.')
  clear(m, 'line')
  const a = tape(m, 'text', f.text, 'As the scanner sees it')
  m.step('Take the blanks away', `${plural(f.text.length, 'character')} are left. Where is the first cut?`)
  const maybe = /^DO\d/.test(f.text)
  if (maybe) {
    box(a, 'do', 0, 2, 'focus')
    m.step('DO: a keyword, or the start of a name?', `Both are possible. DO may begin a loop, and ${f.text.slice(0, f.equals)} may be one long name: no word is reserved.`)
    a.s.ranges = []
    paint(a, 0, f.equals + 1, 'visited')
    a.mark(f.equals, 'active')
    m.step('Read on to the = sign', 'Still both are possible: a loop has it, and an assignment has it too.')
    m.calm(false)
    paint(a, 0, f.decides, 'visited')
    a.mark(f.decides, 'active')
    const c = f.text[f.decides]
    m.step(f.loop ? 'A comma: it is a loop' : c === '.' ? 'A dot: it is an assignment' : 'No comma comes: an assignment', f.loop ? 'Only a loop has two limits with a comma between them. Now, and not earlier, DO may be cut off.' : `Without a comma there is no second limit, so this is no loop. The name is ${f.text.slice(0, f.equals)}.`)
  }
  m.calm(false)
  f.tokens.forEach((t, i) => {
    box(a, `t${i}`, t.at, t.at + t.text.length, 'done')
    m.block(a.at(t.at)!).under = String(i + 1)
  })
  if (f.wrong) m.step('No valid statement', f.wrong, { result: 'not valid' })
  else m.step(plural(f.tokens.length, 'token'), maybe ? `The scanner had to look ${plural(f.decides - 1, 'character')} past DO before it could cut. A language with blanks between words never needs that.` : 'Nothing here can be read in two ways.', { result: plural(f.tokens.length, 'token') })
  return m.done()
}

/** Longest match, then the earlier rule. */
export function longest(rules: Rule[], text: string, o: { order?: boolean } = {}): Lesson {
  if (!text || text.length > 24) throw new Error('Use 1 to 24 characters.')
  const machines = rules.map((r) => compile(r.pattern))
  const m = motion({ id: 'lexer-longest', eyebrow: 'Scanner', title: 'Longest match' })
  const a = tape(m, 'text', text, 'Input')
  listing(m, 'patterns', 'Rules, in their order', rules.map((r) => `${r.name}: ${r.pattern}`))
  const t = sheet(m, 'rules', ['Rule', 'Now', 'Longest'])
  const rows = rules.map((r) => t.add([r.name, '', '']))
  m.step('Two things to remember', 'How far the scanner has read, and the last place where some rule had a whole match.')
  const out: string[] = []
  let from = 0
  const brief = text.length > 12
  while (from < text.length) {
    const { rows: run, best } = race(machines, text, from)
    rows.forEach((r) => t.set(r, 'Now', '').set(r, 'Longest', ''))
    const seen = rules.map(() => 0)
    run.forEach((states, k) => {
      m.calm(false)
      paint(a, 0, from, 'muted')
      box(a, 'run', from, from + k + 1, 'focus')
      m.point('read', a.at(from + k)!)
      rows.forEach((r, i) => {
        if (states[i] === 'match') seen[i] = k + 1
        t.set(r, 'Now', { dead: 'dead', open: 'open', match: 'match' }[states[i]]).set(r, 'Longest', seen[i] || '')
        t.mark(r, states[i] === 'match' ? 'active' : states[i] === 'dead' ? 'muted' : null, 1)
      })
      const hits = rules.filter((_, i) => states[i] === 'match').map((r) => r.name)
      const all = states.every((x) => x === 'dead')
      if (brief && k < run.length - 1) return
      const c = /\s/.test(text[from + k]) ? 'a blank' : text[from + k]
      m.step(all ? `Read ${c}: every rule is dead` : `Read ${c}`, all ? 'No rule can go on. Now the last whole match counts.' : hits.length ? `${hits.join(' and ')} ${hits.length > 1 ? 'have' : 'has'} a whole match here. Note it and read on: a longer one may come.` : 'No whole match here, but some rule can still go on.')
    })
    const n = Math.max(...best)
    m.unpoint('read').calm(false)
    if (!n) {
      box(a, 'run', from, from + 1, 'error')
      m.step('No rule has a match', `Nothing that starts with ${text[from]} is a token. This is a lexical error.`, { result: 'lexical error' })
      return m.done()
    }
    const win = best.indexOf(n)
    const tie = best.filter((x) => x === n).length > 1
    a.s.ranges = a.s.ranges!.filter((r) => r.id !== 'run')
    box(a, `c${from}`, from, from + n, rules[win].skip ? 'muted' : 'done')
    if (!rules[win].skip) {
      out.push(rules[win].name)
      m.block(a.at(from)!).under = rules[win].name.length <= 3 ? rules[win].name : String(out.length)
    }
    t.mark(rows[win], 'done')
    const back = run.length - n
    m.step(`Cut ${said(text.slice(from, from + n)).trim() || 'the blank'}: ${rules[win].name}`, `${tie ? `${rules.filter((_, i) => best[i] === n).map((r) => r.name).join(' and ')} are equally long, so the rule listed first wins.` : best.filter(Boolean).length > 1 ? `${n} is the longest match. The order of the rules does not matter here.` : 'Only this rule has a match.'}${back ? ` ${plural(back, 'character')} read too far: put back.` : ''}`)
    from += n
  }
  m.calm(false)
  rows.forEach((r) => t.set(r, 'Now', '').set(r, 'Longest', ''))
  m.step(o.order ? `Handed over: ${out.join(' ')}` : plural(out.length, 'token'), 'The input is used up. Each cut was the longest one possible at its place.', { result: out.length <= 6 ? out.join(' ') : plural(out.length, 'token') })
  return m.done()
}

/** Two halves that are filled in turn. */
export function buffer(text: string, half: number, sentinel: boolean): Lesson {
  if (!text || text.length > 14) throw new Error('Use 1 to 14 characters.')
  const m = motion({ id: 'lexer-buffer', eyebrow: 'Scanner', title: 'The input buffer' })
  const show = (from: number) => [...Array(half)].map((_, i) => text[from + i] ?? (from + i === text.length ? '■' : ' '))
  const make = (id: string, title: string, from: number) => tape(m, id, show(from).join('') + (sentinel ? '■' : ''), title)
  const A = make('a', 'Half 1', 0)
  const B = tape(m, 'b', ' '.repeat(half) + (sentinel ? '■' : ''), 'Half 2')
  const halves = [A, B]
  const fill = (k: number, from: number) => show(from).forEach((c, i) => (m.block(halves[k].at(i)!).fields[0].value = /\s/.test(c) ? '␣' : c))
  box(A, 'full', 0, half, 'done')
  B.s.order!.slice(0, half).forEach((b) => (m.block(b!).fields[0].value = ''))
  m.set({ tests: 0 })
  m.step('Read in blocks, not in characters', `One request to the disk brings ${half} characters.${sentinel ? ' Behind each half stands ■, a sign that no program contains.' : ''}`)
  for (const v of buffered(text.length, half, sentinel)) {
    m.calm(false)
    m.set({ tests: v.tests })
    const k = Math.floor(v.at / half) % 2
    if (v.kind === 'load') {
      fill(k, v.at)
      box(halves[k], 'full', 0, half, 'done')
      halves[1 - k].mark(sentinel ? half : half - 1, 'focus')
      m.point('read', halves[k].at(0)!)
      m.step(`Half ${2 - k} is used up: fill half ${k + 1}`, 'The other half keeps its characters. So a token that crosses the border is still complete.')
      continue
    }
    m.point('read', halves[k].at(v.at % half)!)
    halves[k].mark(v.at % half, 'active')
    if (v.kind === 'end') m.step('The input ends', `${plural(v.tests, 'test')} for ${plural(text.length, 'character')}. ${sentinel ? 'Only ■ needs a second question: end of a half, or end of the program?' : `With a sentinel it would be ${buffered(text.length, half, true).at(-1)!.tests}.`}`, { result: plural(v.tests, 'test') })
    else {
      const c = text[v.at] === ' ' ? 'a blank' : text[v.at]
      m.step(`Read ${c}`, sentinel ? 'One test: which character is it? If it is not ■, the half cannot be finished.' : 'Two tests: is the half finished? Which character is it?')
    }
  }
  return m.done()
}
