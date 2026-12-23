/*
  Nexora Motion, regular expressions: make an expression shorter, one identity
  at a time. Every step keeps the language exactly; the tests compare the
  expression before and after each one.
*/
import { difference, type Machine } from '../automata/machine.ts'
import { alphabetOf, dfaOf, nullable, print, renumber, type Re } from './regex.ts'

export interface Shorter {
  re: Re
  rule: string
  why: string
}
type Hit = { re: Re; rule: string; why: string } | null

const EMPTY: Re = { k: 'empty' }
const EPS: Re = { k: 'eps' }
const same = (a: Re, b: Re) => print(a) === print(b)
const make = (k: 'cat' | 'alt', l: Re[]): Re => {
  const flat = l.flatMap((x) => (x.k === k ? x.l : [x]))
  return flat.length === 0 ? (k === 'cat' ? EPS : EMPTY) : flat.length === 1 ? flat[0] : { k, l: flat }
}
const without = (l: Re[], i: number) => l.filter((_, j) => j !== i)
/** Does b make everything that a makes? */
function inside(a: Re, b: Re): boolean {
  const letters = alphabetOf(a, b)
  if (!letters.length) return !nullable(a) || nullable(b)
  const [x, y]: Machine[] = [dfaOf(renumber({ k: 'alt', l: [a, b] }), letters), dfaOf(renumber(b), letters)]
  return difference(x, y) === null
}

function here(r: Re): Hit {
  if (r.k === 'cat') {
    if (r.l.some((x) => x.k === 'empty')) return { re: EMPTY, rule: '∅r = ∅', why: 'One part can make nothing at all, so no string can be finished.' }
    const e = r.l.findIndex((x) => x.k === 'eps')
    if (e >= 0) return { re: make('cat', without(r.l, e)), rule: 'εr = r', why: 'Joining the empty string changes nothing.' }
    for (let i = 0; i + 1 < r.l.length; i++) {
      const [a, b] = [r.l[i], r.l[i + 1]]
      if (a.k === 'star' && b.k === 'star' && same(a, b)) return { re: make('cat', without(r.l, i)), rule: 'r*r* = r*', why: 'Some rounds and then some more rounds are just some rounds.' }
    }
  }
  if (r.k === 'alt') {
    const z = r.l.findIndex((x) => x.k === 'empty')
    if (z >= 0) return { re: make('alt', without(r.l, z)), rule: '∅ + r = r', why: '∅ adds no string to a union.' }
    for (let i = 0; i < r.l.length; i++)
      for (let j = 0; j < r.l.length; j++) {
        if (i === j) continue
        const [a, b] = [r.l[i], r.l[j]]
        if (same(a, b)) return { re: make('alt', without(r.l, Math.max(i, j))), rule: 'r + r = r', why: 'A union keeps each string once.' }
        if (a.k === 'eps' && b.k === 'plus') return { re: make('alt', without(r.l, i).map((x) => (x === b ? { k: 'star', x: b.x } : x))), rule: 'ε + r⁺ = r*', why: 'One or more rounds, or none: that is a star.' }
        if (a.k === 'eps' && b.k === 'cat' && b.l.length === 2 && ((b.l[1].k === 'star' && same(b.l[1].x, b.l[0])) || (b.l[0].k === 'star' && same(b.l[0].x, b.l[1])))) return { re: make('alt', without(r.l, i).map((x) => (x === b ? (b.l.find((y) => y.k === 'star') as Re) : x))), rule: 'ε + rr* = r*', why: 'One or more rounds, or none: that is a star.' }
        if (inside(a, b)) return { re: make('alt', without(r.l, i)), rule: 'the smaller side goes', why: `${print(b)} already makes everything that ${print(a)} makes.` }
      }
  }
  if (r.k === 'star' || r.k === 'plus') {
    const x = r.x
    if (x.k === 'empty') return r.k === 'star' ? { re: EPS, rule: '∅* = ε', why: 'No round is possible, but zero rounds always are. Zero rounds make ε.' } : { re: EMPTY, rule: '∅⁺ = ∅', why: 'At least one round is needed, and ∅ has none to give.' }
    if (x.k === 'eps') return { re: EPS, rule: 'ε* = ε', why: 'Any number of empty rounds is still the empty string.' }
    if (x.k === 'star' || (x.k === 'plus' && r.k === 'plus')) return { re: x, rule: x.k === 'star' ? '(r*)* = r*' : '(r⁺)⁺ = r⁺', why: 'Rounds of rounds are just rounds.' }
    if (x.k === 'plus') return { re: { k: 'star', x: x.x }, rule: '(r⁺)* = r*', why: 'Rounds of rounds are just rounds, and zero is allowed.' }
    if (x.k === 'alt') {
      const e = x.l.findIndex((y) => y.k === 'eps')
      if (e >= 0) return { re: { k: 'star', x: make('alt', without(x.l, e)) }, rule: '(ε + r)* = r*', why: 'An empty round adds nothing, and zero rounds already make ε.' }
      const s = x.l.findIndex((y) => y.k === 'star' || y.k === 'plus')
      if (s >= 0) return { re: { k: r.k, x: make('alt', x.l.map((y, i) => (i === s && 'x' in y ? y.x : y))) }, rule: '(r* + s)* = (r + s)*', why: 'The outer star repeats already, so the inner one is not needed.' }
      const extra = r.k === 'star' ? x.l.findIndex((y, i) => inside(y, { k: 'star', x: make('alt', without(x.l, i)) })) : -1
      if (extra >= 0) return { re: { k: 'star', x: make('alt', without(x.l, extra)) }, rule: 'the extra block goes', why: `Rounds of the other blocks already make ${print(x.l[extra])}.` }
    }
    if (x.k === 'cat' && x.l.every((y) => y.k === 'star')) return { re: { k: 'star', x: make('alt', x.l.map((y) => (y as { x: Re }).x)) }, rule: '(r*s*)* = (r + s)*', why: 'In one round all but one part may stay empty, so each round is a free choice.' }
  }
  return null
}

/** The first identity that fits, inner parts before outer ones. */
function once(r: Re): Hit {
  if ('l' in r) {
    for (let i = 0; i < r.l.length; i++) {
      const h = once(r.l[i])
      if (h) return { ...h, re: make(r.k, r.l.map((x, j) => (j === i ? h.re : x))) }
    }
  }
  if ('x' in r) {
    const h = once(r.x)
    if (h) return { ...h, re: { k: r.k, x: h.re } }
  }
  const h = here(r)
  // (r⁺ + s)⁺ is safe to open, but a star inside a plus brings ε with it.
  return h && r.k === 'plus' && nullable(r) && !nullable(h.re) ? { ...h, re: { k: 'star', x: (h.re as { x: Re }).x ?? h.re } } : h
}

export function shorten(r: Re): Shorter[] {
  const out: Shorter[] = []
  for (let now = r, i = 0; i < 12; i++) {
    const h = once(now)
    if (!h) break
    now = h.re
    out.push(h)
  }
  return out
}
