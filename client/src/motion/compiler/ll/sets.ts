/*
  Chapter 4, lesson 1: FIRST and FOLLOW. The sets fill as the rules are read;
  claims are tested on small grammars; candidate rules are held against given sets.
*/
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { cut, readGrammar, ruleText, starts, vanishes, type Grammar } from '../grammar.ts'
import { view, type Views } from '../view.ts'
import { END, EPS, cells, grammarControl, list, readOwn, rhsText, rulesGrid, setsGrid, setText, short, tokensOf, type Named } from './parts.ts'

/** FIRST, one variable at a time from the last rules to the first, until nothing changes. */
export function firstRun(g: Grammar): Lesson {
  const m = motion({ id: 'll-first', eyebrow: 'FIRST', title: 'FIRST, filled from the rules' })
  const R = rulesGrid(m, g)
  const columns = [...tokensOf(g), ...(g.nullable.size ? [EPS] : [])]
  const S = setsGrid(m, 'first', 'FIRST', g.vars, columns)
  const has: Record<string, Set<string>> = Object.fromEntries(g.vars.map((v) => [v, new Set<string>()]))
  m.step('Start', 'Ask of each variable: which token can stand first in what it makes? Begin with the variables whose rules start with a token.')
  /** What rule n gives now, the symbols that were looked at, and why. */
  const read = (n: number) => {
    const { lhs, rhs } = g.rules[n]
    const gives = new Set<string>()
    if (!rhs.length) return { gives: new Set([EPS]), seen: 1, why: `${lhs} → ε gives ε.` }
    let i = 0
    const skipped: string[] = []
    for (; i < rhs.length; i++) {
      const x = rhs[i]
      if (!g.vars.includes(x)) {
        gives.add(x)
        break
      }
      for (const t of has[x]) if (t !== EPS) gives.add(t)
      if (!has[x].has(EPS)) break
      skipped.push(x)
    }
    if (i === rhs.length) gives.add(EPS)
    const at = rhs[Math.min(i, rhs.length - 1)]
    const why = !skipped.length
      ? g.vars.includes(at)
        ? `${rhs.length > 1 ? `${rhsText(g.rules[n])} starts with ${at}, so` : `${ruleText(g.rules[n])}:`} FIRST(${at}) joins.`
        : `${ruleText(g.rules[n])} ${rhs.length > 1 ? 'starts with' : 'gives'} ${at}.`
      : i === rhs.length
        ? skipped.length > 1
          ? `In ${rhsText(g.rules[n])} everything can vanish, so all of them count and ε joins too.`
          : `${ruleText(g.rules[n])}, and ${at} can vanish: FIRST(${at}) joins, with ε.`
        : `In ${rhsText(g.rules[n])}, ${list(skipped)} can vanish, so look at ${at} as well.`
    return { gives, seen: Math.min(i + 1, rhs.length), why }
  }
  for (let more = true, pass = 0; more && pass < 12; pass++) {
    more = false
    for (const v of [...g.vars].reverse()) {
      const added: string[] = []
      const why: string[] = []
      m.calm(false)
      for (const [n, r] of g.rules.entries()) {
        if (r.lhs !== v) continue
        const { gives, seen, why: w } = read(n)
        const fresh = [...gives].filter((t) => !has[v].has(t))
        if (!fresh.length) continue
        for (let i = 0; i < seen; i++) R.mark(n, i, 'focus')
        fresh.forEach((t) => {
          has[v].add(t)
          S.add(v, t)
        })
        added.push(...fresh)
        why.push(w)
      }
      if (!added.length) continue
      more = true
      m.step(`FIRST(${v}) gets ${added.join(', ')}`.slice(0, 60), short(why))
    }
  }
  m.calm(false)
  m.step('Nothing new', 'One more look at every rule adds no symbol, so the sets are complete.')
  return m.done()
}

/** FOLLOW: every place where a variable stands on a right side, until nothing changes. */
export function followRun(g: Grammar): Lesson {
  const m = motion({ id: 'll-follow', eyebrow: 'FOLLOW', title: 'FOLLOW, filled from the rules' })
  const R = rulesGrid(m, g)
  const S = setsGrid(m, 'follow', 'FOLLOW', g.vars, [...tokensOf(g), END])
  const has: Record<string, Set<string>> = Object.fromEntries(g.vars.map((v) => [v, new Set<string>()]))
  has[g.start].add(END)
  S.add(g.start, END)
  m.step(`$ goes to ${g.start}`, `${g.start} is the start symbol, and the end of the input stands after a whole string.`)
  for (let more = true, pass = 0; more && pass < 12; pass++) {
    more = false
    for (const [n, { lhs, rhs }] of g.rules.entries())
      for (const [i, b] of rhs.entries()) {
        if (!g.vars.includes(b)) continue
        const rest = rhs.slice(i + 1)
        const near = [...starts(g, rest)].filter((t) => !has[b].has(t))
        const gone = vanishes(g, rest)
        const far = gone ? [...has[lhs]].filter((t) => !has[b].has(t) && !near.includes(t)) : []
        if (!near.length && !far.length) continue
        more = true
        m.calm(false)
        R.mark(n, i, 'focus')
        for (let k = i + 1; k < rhs.length; k++) {
          R.mark(n, k, 'active')
          if (!g.nullable.has(rhs[k])) break
        }
        if (far.length) far.forEach((t) => S.mark(lhs, t, 'focus'))
        for (const t of [...near, ...far]) {
          has[b].add(t)
          S.add(b, t)
        }
        const why = [`In ${ruleText(g.rules[n])}:`]
        if (near.length) why.push(g.vars.includes(rest[0]) ? `after ${b} comes ${rest.join(' ')}, which can start with ${list(near)}.` : `right after ${b} comes the token ${rest[0]}.`)
        if (far.length) why.push(rest.length ? `${rest.join(' ')} can vanish, so what follows ${lhs} follows ${b}: ${list(far)}.` : `${b} is the last symbol, so what follows ${lhs} follows ${b}: ${list(far)}.`)
        m.step(`FOLLOW(${b}) gets ${[...near, ...far].join(', ')}`.slice(0, 60), short(why))
      }
  }
  m.calm(false)
  m.step('Nothing new', 'One more look at every variable on a right side adds nothing. No set holds ε.')
  return m.done()
}

/* ------------------------------------------------------------------ claims */

type Verdict = { ok: true; say: string } | { ok: false; say: string; lit: [row: string, sym: string][] }
const first = (g: Grammar, v: string) => [...g.first[v], ...(g.nullable.has(v) ? [EPS] : [])]
/** Each claim, tested on one grammar. The words of the claim are in the figure's file. */
const CLAIMS: Record<string, (g: Grammar) => Verdict> = {
  'eps-in-first': (g) => {
    const r = g.rules.find((x) => !x.rhs.length)!
    return { ok: true, say: `${ruleText(r)} puts ε in FIRST(${r.lhs}).` }
  },
  'eps-in-follow': (g) => {
    const r = g.rules.find((x) => !x.rhs.length)!
    return { ok: false, say: `${ruleText(r)} is a rule, yet FOLLOW(${r.lhs}) is ${setText(g.follow[r.lhs])}. ε is not a symbol that can stand after anything.`, lit: [...g.follow[r.lhs]].map((t) => [`FOLLOW(${r.lhs})`, t]) }
  },
  'end-in-first': (g) => ({ ok: false, say: `FIRST(${g.start}) is ${setText(first(g, g.start))}. No rule ever makes $; it only stands after the whole string, so it is in FOLLOW(${g.start}).`, lit: [[`FOLLOW(${g.start})`, END]] }),
  /** A → … B: what follows A follows B. */
  'follow-down': (g) => {
    const r = g.rules.find((x) => x.rhs.length && x.lhs !== x.rhs.at(-1) && g.vars.includes(x.rhs.at(-1)!))!
    const b = r.rhs.at(-1)!
    return { ok: true, say: `${ruleText(r)}: FOLLOW(${r.lhs}) = ${setText(g.follow[r.lhs])} is inside FOLLOW(${b}) = ${setText(g.follow[b])}.` }
  },
  'follow-up': (g) => {
    for (const r of g.rules) {
      const b = r.rhs.at(-1)
      if (!b || !g.vars.includes(b)) continue
      const extra = [...g.follow[b]].filter((t) => !g.follow[r.lhs].has(t))
      if (extra.length) return { ok: false, say: `${b} ends ${ruleText(r)}, yet ${list(extra)} can follow ${b} and not ${r.lhs}: ${b} also stands somewhere else.`, lit: extra.map((t) => [`FOLLOW(${b})`, t]) }
    }
    return { ok: true, say: 'Here the two sets are equal.' }
  },
  /** S → A …: FIRST(S) is FIRST(A). */
  'first-is-first': (g) => {
    for (const r of g.rules) {
      if (g.rules.filter((x) => x.lhs === r.lhs).length > 1 || !g.vars.includes(r.rhs[0])) continue
      const extra = first(g, r.lhs).filter((t) => !first(g, r.rhs[0]).includes(t))
      if (extra.length) return { ok: false, say: `${r.rhs[0]} can vanish in ${ruleText(r)}, so ${list(extra)} can stand first too.`, lit: extra.map((t) => [`FIRST(${r.lhs})`, t]) }
    }
    return { ok: true, say: `${g.rules[0].rhs[0]} does not vanish, so here the two sets are equal.` }
  },
  /** FIRST(A) and FOLLOW(A) share nothing. */
  'first-off-follow': (g) => {
    for (const v of g.vars) {
      const both = [...g.first[v]].filter((t) => g.follow[v].has(t))
      if (both.length) return { ok: false, say: `${list(both)} can start ${v} and can also stand after ${v}.`, lit: both.flatMap((t) => [[`FIRST(${v})`, t], [`FOLLOW(${v})`, t]] as [string, string][]) }
    }
    return { ok: true, say: 'Here no variable shares a symbol between its two sets.' }
  },
}
interface Claims {
  claims: { name: string; test: string; grammars: string[][]; why: string }[]
}

function claimRun(c: Claims['claims'][number]): Lesson {
  const m = motion({ id: 'll-claim', eyebrow: 'FIRST and FOLLOW', title: c.name })
  let broken = false
  for (const [k, lines] of c.grammars.entries()) {
    const g = readGrammar(lines)
    while (m.structures.length) m.structures.pop()
    for (const id of Object.keys(m.blocks)) m.removeBlock(id)
    rulesGrid(m, g, { id: `rules${k}`, title: `Grammar ${k + 1}` })
    const names = g.vars.flatMap((v) => [`FIRST(${v})`, `FOLLOW(${v})`])
    const S = setsGrid(m, `sets${k}`, 'Its sets', names, [...tokensOf(g), EPS, END])
    for (const v of g.vars) {
      first(g, v).forEach((t) => S.add(`FIRST(${v})`, t, null))
      g.follow[v].forEach((t) => S.add(`FOLLOW(${v})`, t, null))
    }
    const r = CLAIMS[c.test](g)
    if (!r.ok) r.lit.forEach(([row, t]) => S.mark(row, t, 'error'))
    m.step(r.ok ? `Grammar ${k + 1}: the claim holds` : `Grammar ${k + 1} breaks the claim`, r.say)
    if (!r.ok) {
      broken = true
      break
    }
  }
  m.step(broken ? 'False' : 'True', c.why, { result: broken ? 'false' : 'true' })
  return m.done()
}

/* --------------------------------------------------------- sentential forms */

interface Forms {
  rules: string[]
  of: string
  order?: string
}
/** Every sentential form that one order of replacing reaches, and what stands right after the asked variable. */
function formsRun(g: Grammar, of: string, order: string): Lesson {
  const reach = [[g.start]]
  const seen = new Set([g.start])
  for (let i = 0; i < reach.length && reach.length < 9; i++) {
    const f = reach[i]
    const at = f.flatMap((s, k) => (g.vars.includes(s) ? [k] : []))
    for (const k of order === 'left' ? at.slice(0, 1) : order === 'right' ? at.slice(-1) : at)
      for (const r of g.rules.filter((x) => x.lhs === f[k])) {
        const to = [...f.slice(0, k), ...r.rhs, ...f.slice(k + 1)]
        if (to.length && !seen.has(to.join(' ')) && reach.length < 9) {
          seen.add(to.join(' '))
          reach.push(to)
        }
      }
  }
  const m = motion({ id: 'll-forms', eyebrow: 'FOLLOW', title: `What can stand after ${of}?` })
  const name = order === 'left' ? 'Leftmost' : order === 'right' ? 'Rightmost' : 'Any order'
  const G = cells(m, 'forms', [], { title: `${name}: the forms`, rowHeads: [] })
  const found = new Set<string>()
  reach.forEach((f, r) => {
    m.calm(false)
    G.s.rows!.push(String(r + 1))
    G.s.cells![r] = f.map((x, c) => G.make(r, c, x))
    const says: string[] = []
    f.forEach((x, c) => {
      if (x !== of) return
      G.mark(r, c, 'focus')
      const next = f[c + 1]
      if (next === undefined) says.push(`${of} is last, so no terminal stands after it.`)
      else if (g.vars.includes(next)) says.push(`${of} is followed by the variable ${next}. Only terminals count.`)
      else {
        found.add(next)
        G.mark(r, c + 1, 'active')
        says.push(`The terminal ${next} stands right after ${of}, so it counts.`)
      }
    })
    m.step(`Form ${r + 1}: ${f.join(' ')}`, says[0] ?? `There is no ${of} in this form.`)
  })
  m.calm(false)
  m.step(`Found: ${setText(found)}`, order === 'left' ? `The first variable is always replaced first. So while ${of} still stands, a variable after it has not been touched.` : order === 'right' ? 'The last variable is replaced first. So everything after the asked variable becomes terminals before it is touched.' : 'In any order you may finish the later part first, so every symbol that can stand there shows up.', { result: setText(found) })
  return m.done()
}

/* ------------------------------------------------ rules with holes in them */

interface Fit {
  /** Rules where (1), (2) … are holes. */
  rules: string[]
  /** The sets that are given, in the order to test them: ["FIRST(S)", "c d f"]. */
  sets: [name: string, symbols: string][]
  options: Record<string, string[]>
}
const fill = (rules: string[], with_: string[]) => rules.map((r) => r.replace(/\((\d)\)/g, (_, n) => with_[Number(n) - 1] ?? '?'))
const setOf = (g: Grammar, name: string) => {
  const [, kind, v] = /^(FIRST|FOLLOW)\((.+)\)$/.exec(name)!
  return new Set(kind === 'FIRST' ? first(g, v) : g.follow[v])
}
/** The first given set that a filled grammar does not have, or null when all agree. */
export function misfit(g: Grammar, sets: Fit['sets']): { name: string; extra: string[]; missing: string[] } | null {
  for (const [name, symbols] of sets) {
    const [want, got] = [new Set(symbols.split(' ')), setOf(g, name)]
    const extra = [...got].filter((t) => !want.has(t))
    const missing = [...want].filter((t) => !got.has(t))
    if (extra.length || missing.length) return { name, extra, missing }
  }
  return null
}
const saysMisfit = (x: NonNullable<ReturnType<typeof misfit>>) => [x.missing.length ? `${x.name} should hold ${list(x.missing)}, and it does not` : '', x.extra.length ? `${x.missing.length ? 'it gets' : `${x.name} gets`} ${list(x.extra)}, which is not in the given set` : ''].filter(Boolean).join('; ') + '.'

/** One sign per hole, so that a rule with a hole can be read as a grammar. */
const HOLES = '①②③'

function fitRun(d: Fit): Lesson {
  const m = motion({ id: 'll-fit', eyebrow: 'FIRST and FOLLOW', title: 'Which rules fit the sets?' })
  const columns = [...new Set(d.sets.flatMap(([, s]) => s.split(' ')))].sort((a, b) => Number(a === EPS || a === END) - Number(b === EPS || b === END) || (a < b ? -1 : 1))
  const S = setsGrid(m, 'given', 'Given sets', d.sets.map(([n]) => n), columns)
  for (const [n, s] of d.sets) for (const t of s.split(' ')) S.add(n, t, null)
  const blank = readGrammar(fill(d.rules, [...HOLES]))
  const H = rulesGrid(m, blank, { id: 'holes', title: 'Rules with holes' })
  blank.rules.forEach((rule, n) => rule.rhs.forEach((x, i) => HOLES.includes(x) && H.G.set(n, i, `(${HOLES.indexOf(x) + 1})`).mark(n, i, 'focus')))
  m.step('The sets are given', 'Put each option into the holes and compute one set at a time. The FIRST sets come first: they need no other set.')
  for (const [name, with_] of Object.entries(d.options)) {
    const g = readGrammar(fill(d.rules, with_))
    if (m.structures.length > 1) {
      const old = m.structures.pop()!
      for (const b of Object.values(m.blocks)) if (b.of === old.id) m.removeBlock(b.id)
    }
    m.calm(false)
    const R = rulesGrid(m, g, { id: `rules${name}`, title: `Option ${name}` })
    const bad = misfit(g, d.sets)
    g.rules.forEach((r, n) => with_.some((w) => w && cut(w, g.vars).join(' ') === r.rhs.join(' ')) && R.row(n, 'active'))
    if (bad) {
      bad.missing.forEach((t) => S.mark(bad.name, t, 'error'))
      m.step(`Option ${name}: ${bad.name} is wrong`, saysMisfit(bad))
    } else {
      for (const [n, s] of d.sets) for (const t of s.split(' ')) S.mark(n, t, 'done')
      m.step(`Option ${name} fits`, 'Every given set comes out exactly.', { result: `option ${name}` })
    }
  }
  return m.done()
}

interface Holes {
  rules: string[]
  sets: Fit['sets']
  /** The choices for each hole, and which of them is right (from 0). */
  holes: { options: string[]; right: number }[]
  ask: string
  clue?: string
}
interface Quiz {
  rules: string[]
  sets: string[]
  ask?: string
}
/** Symbols as a student types them: "{ (, id }", "( id" or "a,b,eps". */
export const typedSet = (text: string) => new Set(text.replace(/^\s*\{/, '').replace(/\}\s*$/, '').split(/[\s,]+/).filter(Boolean).map((t) => (/^(eps|epsilon|λ)$/i.test(t) ? EPS : t)))

export const setViews: Views = {
  first: view<{ tries: Named[] }>({ controls: (d) => [grammarControl(d.tries)], make: (_, i) => firstRun(readOwn(i.grammar)) }),
  follow: view<{ tries: Named[] }>({ controls: (d) => [grammarControl(d.tries)], make: (_, i) => followRun(readOwn(i.grammar)) }),
  claims: view<Claims>({
    controls: (d) => (d.claims.length > 1 ? [{ kind: 'choice', key: 'claim', label: 'The claim', options: d.claims.map((c, i) => [String(i), c.name]) }] : []),
    make: (d, i) => claimRun(d.claims[Number(i.claim ?? 0)]),
  }),
  forms: view<Forms>({
    controls: (d) => [{ kind: 'choice', key: 'order', label: 'Which variable is replaced first', options: [['any', 'Any order'], ['left', 'Leftmost'], ['right', 'Rightmost']], value: d.order ?? 'any' }],
    make: (d, i) => formsRun(readGrammar(d.rules), d.of, i.order),
  }),
  fit: view<Fit>({ make: fitRun }),
  holes: view<Holes>({
    task: (d) => ({
      ask: d.ask,
      clue: d.clue,
      gaps: d.holes.map((h, i) => ({ key: String(i), label: `(${i + 1})`, options: h.options })),
      answer: Object.fromEntries(d.holes.map((h, i) => [String(i), h.options[h.right]])),
      check: (given) => {
        const g = readGrammar(fill(d.rules, d.holes.map((_, i) => given[String(i)])))
        const bad = misfit(g, d.sets)
        return bad ? { ok: false, say: saysMisfit(bad), show: bad.name.startsWith('FIRST') ? firstRun(g) : followRun(g) } : { ok: true, say: 'Right: every given set comes out exactly.' }
      },
    }),
  }),
  quiz: view<Quiz>({
    task: (d) => {
      const g = readGrammar(d.rules)
      return {
        ask: d.ask ?? `${d.rules.join(', ')}. Type each set with commas. Write eps for ε.`,
        clue: 'For FOLLOW, look for the variable on right sides only, and ask what can vanish after it.',
        gaps: d.sets.map((name) => ({ key: name, label: name, max: 24 })),
        answer: Object.fromEntries(d.sets.map((name) => [name, [...setOf(g, name)].join(', ')])),
        check: (given) => {
          for (const name of d.sets) {
            const [want, got] = [setOf(g, name), typedSet(given[name] ?? '')]
            const extra = [...got].filter((t) => !want.has(t))
            const missing = [...want].filter((t) => !got.has(t))
            if (extra.length || missing.length)
              return { ok: false, say: `${name}: ${[extra.length ? `${list(extra)} does not belong` : '', missing.length ? `${missing.length} ${missing.length > 1 ? 'symbols are' : 'symbol is'} missing` : ''].filter(Boolean).join(', and ')}. Watch how it fills.`, show: name.startsWith('FIRST') ? firstRun(g) : followRun(g) }
          }
          return { ok: true, say: 'Right.' }
        },
      }
    },
  }),
}
