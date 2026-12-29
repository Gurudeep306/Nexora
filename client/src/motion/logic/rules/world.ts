/*
  A small world: pieces on a board, and arrows between them. Sentences with "for all" and "there exists" are checked
  on it one piece after another, the way a person would. The values come from the Quantifier Lab's engine, whose twin
  is content/gate-notes/_checks/dm/predlib.py.
*/
import { evaluate, freeVars, parse, predicates, type Interp, type PForm } from '../../../gate/notes/labs/predLogic.ts'

export const SIZE = 5
export const MOST = 6
export const SHAPES = ['cube', 'ball', 'cone'] as const
export const COLOURS = ['red', 'blue', 'white'] as const
export interface Piece { id: string; shape: (typeof SHAPES)[number]; big: boolean; colour: (typeof COLOURS)[number]; /** Column from the left, row from the front. */ at: [number, number] }
export interface World { pieces: Piece[]; /** "a>b": an arrow from a to b; "a>a" is a loop. */ links: string[] }

/** "a big red cube 2,3" with its name in front: the short form of the figure files. */
export function piece(text: string): Piece {
  const m = /^([a-f]) (big|small) (red|blue|white) (cube|ball|cone) ([1-5]),([1-5])$/.exec(text)
  if (!m) throw new Error(`"${text}" is no piece, such as "a big red cube 2,3"`)
  return { id: m[1], big: m[2] === 'big', colour: m[3] as Piece['colour'], shape: m[4] as Piece['shape'], at: [Number(m[5]) - 1, Number(m[6]) - 1] }
}
export function worldOf(pieces: string[], links: string[] = []): World {
  const w = { pieces: pieces.map(piece), links: [...links] }
  const ids = w.pieces.map((p) => p.id)
  if (new Set(ids).size !== ids.length) throw new Error('two pieces have the same name')
  if (new Set(w.pieces.map((p) => p.at.join())).size !== ids.length) throw new Error('two pieces stand on one square')
  if (!ids.length || ids.length > MOST) throw new Error(`1 to ${MOST} pieces`)
  for (const l of links) if (!/^[a-f]>[a-f]$/.test(l) || !l.split('>').every((x) => ids.includes(x))) throw new Error(`"${l}" is no arrow between two pieces`)
  return w
}

const ONE: Record<string, (p: Piece) => boolean> = {
  Cube: (p) => p.shape === 'cube', Ball: (p) => p.shape === 'ball', Cone: (p) => p.shape === 'cone', Big: (p) => p.big, Small: (p) => !p.big,
  Red: (p) => p.colour === 'red', Blue: (p) => p.colour === 'blue', White: (p) => p.colour === 'white',
}
const TWO: Record<string, (p: Piece, q: Piece, w: World) => boolean> = {
  LeftOf: (p, q) => p.at[0] < q.at[0], RightOf: (p, q) => p.at[0] > q.at[0], Behind: (p, q) => p.at[1] > q.at[1], InFront: (p, q) => p.at[1] < q.at[1],
  Bigger: (p, q) => p.big && !q.big, R: (p, q, w) => w.links.includes(`${p.id}>${q.id}`),
}
export const WORDS = { one: Object.keys(ONE), two: Object.keys(TWO) }

/** What the words mean in this world. */
export const meaning = (w: World): Interp => ({
  ...Object.fromEntries(Object.entries(ONE).map(([k, f]) => [k, new Set(w.pieces.flatMap((p, i) => (f(p) ? [String(i)] : [])))])),
  ...Object.fromEntries(Object.entries(TWO).map(([k, f]) => [k, new Set(w.pieces.flatMap((p, i) => w.pieces.flatMap((q, j) => (f(p, q, w) ? [`${i},${j}`] : []))))])),
})
/** Reads a sentence; an Error with a plain sentence when it cannot be used here. */
export function sentence(text: string): PForm {
  const e = parse(text)
  for (const [name, n] of Object.entries(predicates(e))) {
    const has = ONE[name] ? 1 : TWO[name] ? 2 : 0
    if (!has) throw new Error(`The board does not know “${name}”. It knows ${[...WORDS.one, ...WORDS.two].join(', ')}.`)
    if (has !== n) throw new Error(`${name} speaks about ${has === 1 ? 'one piece' : 'two pieces'}: ${name}(${has === 1 ? 'x' : 'x, y'}).`)
  }
  const free = freeVars(e)
  if (free.length) throw new Error(`${free.join(', ')} has no ∀ or ∃ that covers it, so this is not yet a sentence.`)
  return e
}
export const holds = (e: PForm, w: World) => evaluate(e, w.pieces.length, meaning(w))

type Quant = PForm & { k: 'forall' | 'exists' | 'exists1' }
const isQ = (e: PForm): e is Quant => e.k === 'forall' || e.k === 'exists' || e.k === 'exists1'
export interface Look { /** The pieces looked at: the outer one, and the one that decides for it. */ x?: string; y?: string; ok: boolean; text: string }

/** The sentence with names of pieces in place of its variables. */
function write(e: PForm, names: Record<string, string>): string {
  const n = (v: string) => names[v] ?? v
  const SYM = { and: '∧', or: '∨', xor: '⊕', imp: '→', iff: '↔' }
  switch (e.k) {
    case 'const': return e.v ? 'T' : 'F'
    case 'pred': return `${e.name}(${e.args.map(n).join(', ')})`
    case 'eq': return `${n(e.a)} = ${n(e.b)}`
    case 'not': return e.a.k === 'eq' ? `${n(e.a.a)} ≠ ${n(e.a.b)}` : `¬${write(e.a, names)}`
    case 'forall': case 'exists': case 'exists1': return `${{ forall: '∀', exists: '∃', exists1: '∃!' }[e.k]}${e.x} ${write(e.a, names)}`
    default: return `(${write(e.a, names)} ${SYM[e.k]} ${write(e.b, names)})`
  }
}
const bare = (s: string) => (s[0] === '(' && s.at(-1) === ')' ? s.slice(1, -1) : s)
export const text = (e: PForm) => bare(write(e, {}))

/**
 * How the sentence is checked, look by look. "For all" stops at the first piece that fails, "there exists" at the first
 * that fits. A sentence that begins with another word is looked at part by part.
 */
export function check(e: PForm, w: World): { ok: boolean; looks: Look[] } {
  const [I, n] = [meaning(w), w.pieces.length]
  const id = (i: number) => w.pieces[i].id
  const val = (f: PForm, env: Record<string, number>) => evaluate(f, n, I, env)
  const ok = val(e, {})
  if (!isQ(e)) {
    if (e.k === 'not') return { ok, looks: [{ ok, text: `${bare(write(e.a, {}))} is ${!ok}, and ¬ turns that round.` }] }
    if (!('b' in e) || e.k === 'eq') return { ok, looks: [{ ok, text: write(e, {}) }] }
    const [a, b] = [val(e.a, {}), val(e.b, {})]
    const says = [`Left side: ${bare(write(e.a, {}))} is ${a}.`, `Right side: ${bare(write(e.b, {}))} is ${b}.`]
    if (e.k === 'imp' && !a) return { ok, looks: [{ ok: a, text: says[0] }, { ok, text: 'The left side is false, so the promise was never put to the test.' }] }
    return { ok, looks: [{ ok: a, text: says[0] }, { ok: b, text: says[1] }] }
  }
  const looks: Look[] = []
  for (let i = 0; i < n; i++) {
    const env = { [e.x]: i }
    const good = val(e.a, env)
    const inner = e.a
    if (isQ(inner)) {
      // The piece that decides: a partner for "there exists", an exception for "for all".
      const j = inner.k === 'exists1' ? -1 : w.pieces.findIndex((_, k) => val(inner.a, { ...env, [inner.x]: k }) === (inner.k === 'exists'))
      const named = (k: number) => bare(write(inner.a, { [e.x]: id(i), [inner.x]: id(k) }))
      looks.push({ x: id(i), ...(j >= 0 ? { y: id(j) } : {}), ok: good, text: j < 0 ? `${e.x} = ${id(i)}: ${inner.k === 'exists' ? `no piece will do for ${inner.x}` : inner.k === 'forall' ? `it holds for every ${inner.x}` : `${good ? 'exactly one piece' : 'not exactly one piece'} will do for ${inner.x}`}.` : `${e.x} = ${id(i)}: ${inner.x} = ${id(j)} ${inner.k === 'exists' ? 'fits' : 'is an exception'}, since ${named(j)} is ${inner.k === 'exists'}.` })
    } else {
      const why = inner.k === 'imp' && !val(inner.a, env) ? `${bare(write(inner.a, { [e.x]: id(i) }))} is false, so nothing is asked of ${id(i)}` : `${bare(write(inner, { [e.x]: id(i) }))} is ${good}`
      looks.push({ x: id(i), ok: good, text: `${e.x} = ${id(i)}: ${why}.` })
    }
    if ((e.k === 'forall' && !good) || (e.k === 'exists' && good)) break
  }
  return { ok, looks }
}
