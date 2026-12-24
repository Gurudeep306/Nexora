/*
  The pictures of keys: who can open what, how many keys a group needs, RSA and Diffie-Hellman with small numbers.
  Every number comes from rules/keys.ts.
*/
import type { Lesson } from '../../model.ts'
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { plural } from '../../compiler/lexer/stage.ts'
import { net, type FormulaPanel, type MapPacket, type MapPanel, type Panel, type Tone } from '../picture.ts'
import { diffieHellman, factors, gcd, has, inverse, opens, pairKeys, power, prime, rsa, type Key } from '../rules/keys.ts'

type Lines = FormulaPanel['lines']
const formula = (lines: Lines, beside = false): Panel => ({ id: 'f', kind: 'formula', beside, lines })
const num = (key: string, label: string, min: number, max: number, value: number): Control => ({ kind: 'number', key, label, min, max, value })
const pick = (key: string, label: string, options: [string, string][]): Control => ({ kind: 'choice', key, label, options })
const whole = (i: Input, key: string, or: number, min: number, max: number, what: string) => {
  const n = Number(i[key] ?? or)
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${what}: choose ${min} to ${max}.`)
  return n
}

/** Asha and Ben, and Eve on the cable between them. */
export function three(o: { packet?: MapPacket; tones?: Record<string, Tone>; notes?: Record<string, string> } = {}): MapPanel {
  const node = (id: string, part: 'laptop' | 'host', at: number) => ({ id, part, name: id, note: o.notes?.[id], tone: o.tones?.[id], at: [at, 0] as [number, number] })
  return { id: 'map', kind: 'map', turn: false, nodes: [node('Asha', 'laptop', 0), node('Eve', 'host', 1), node('Ben', 'laptop', 2)], links: [{ a: 'Asha', b: 'Eve' }, { a: 'Eve', b: 'Ben' }], packets: o.packet ? [o.packet] : [] }
}

/* ------------------------------------------------------ who can open it */

const KEYS: Record<string, Key> = { bp: { of: 'Ben', kind: 'public' }, ap: { of: 'Ben', kind: 'private' }, as: { of: 'Asha', kind: 'private' }, bs: { of: 'Asha', kind: 'public' } }
const called = (k: Key) => `${k.of}'s ${k.kind} key`
function lockSteps(key: Key): Lesson {
  const n = net('Who can open it?')
  const other = opens(key)
  const people = ['Asha', 'Eve', 'Ben']
  const table = (k: number, extra?: Tone): Panel => ({ id: 't', kind: 'table', beside: true, cols: ['Who', `Has ${called(other)}?`], rows: people.slice(0, k).map((p, i) => ({ id: p, cells: [p, has(p, other) ? 'yes, can open it' : 'no'], tone: extra ?? (i === k - 1 ? ('now' as const) : undefined) })) })
  if (!has('Asha', key)) {
    n.step('Asha wants to lock a message', `The plan: use ${called(key)}.`, [three({ tones: { Asha: 'now' } }), table(0)])
    n.step('She does not have this key', `Only ${key.of} has it. A private key never leaves its owner, so nobody else can lock or open with it.`, [three({ tones: { [key.of]: 'now' }, notes: { [key.of]: 'has the key' } }), table(0)], { result: 'not possible' })
    return n.done()
  }
  n.step('Asha locks a message', `She uses ${called(key)}. What one key of a pair locks, only the other key of the same pair opens.`, [three({ packet: { id: 'm', at: 'Asha', name: 'locked', tone: 'now' } }), table(0)])
  n.step('It passes Eve', `Eve copies everything on the cable. ${has('Eve', other) ? `She has ${called(other)}, as everybody has. She can read it.` : `She does not have ${called(other)}. For her it is noise.`}`, [three({ packet: { id: 'm', at: 'Eve', name: has('Eve', other) ? 'open' : 'locked', tone: has('Eve', other) ? 'bad' : 'now' } }), table(2)])
  n.step('It reaches Ben', has('Ben', other) ? `Ben opens it with ${called(other)}.` : `Ben would need ${called(other)}. He cannot open it.`, [three({ packet: { id: 'm', at: 'Ben', via: ['Eve'], name: has('Ben', other) ? 'open' : 'locked', tone: has('Ben', other) ? 'done' : 'bad' } }), table(3)])
  const secret = has('Ben', other) && !has('Eve', other)
  const proof = key.kind === 'private'
  n.step('What was it good for?', secret ? 'Only Ben can read it: a secret. But everybody has the key that locked it, so it does not prove who sent it.' : proof ? 'Everybody can read it, so it is no secret. But only Asha can have locked it: a proof of the sender. This is a signature.' : 'Only Asha herself can open it. Ben has got something useless.', [three({ packet: { id: 'm', at: 'Ben', name: has('Ben', other) ? 'open' : 'locked', tone: 'seen' } }), table(3, 'seen')], { result: secret ? 'secret, no proof' : proof ? 'proof, no secret' : 'useless' })
  return n.done()
}

/* ------------------------------------------------------- how many keys */

function pairSteps(N: number): Lesson {
  const n = net('One key for each pair')
  const at = Array.from({ length: N }, (_, i): [number, number] => [1 - Math.cos((2 * Math.PI * i) / N), 1 - Math.sin((2 * Math.PI * i) / N)])
  const map = (k: number): Panel => ({
    id: 'map', kind: 'map', turn: false,
    nodes: at.map((p, i) => ({ id: `p${i}`, part: 'laptop', name: `P${i + 1}`, at: p, tone: i === k - 1 ? 'now' : i < k ? undefined : 'gone' })),
    links: at.flatMap((_, j) => at.slice(0, j).map((_, i) => ({ a: `p${i}`, b: `p${j}`, tone: j === k - 1 ? ('now' as const) : j < k ? ('seen' as const) : ('gone' as const), ...(j < k ? {} : { state: 'wireless' as const }) }))),
  })
  const sum = (k: number) => (k > 5 ? String.raw`1 + 2 + \cdots + ${k - 1}` : Array.from({ length: k - 1 }, (_, i) => i + 1).join(' + '))
  n.step('One person', 'Nobody to talk to, no key.', [map(1), formula([{ id: 'k', tex: String.raw`\text{keys} = 0` }])])
  for (let k = 2; k <= N; k++) n.step(`Person ${k} joins`, `P${k} needs a key of its own with each of the ${k - 1} before. A shared one would let the others read along.`, [map(k), formula([{ id: 'k', tex: String.raw`\text{keys} = ${k > 2 ? `${sum(k - 1)} + ` : ''}\now{${k - 1}}${k > 2 ? ` = ${pairKeys(k)}` : ''}` }])])
  n.step('The rule behind it', `Each of the ${N} has ${N - 1} keys. This counts every key twice, once at each end. So divide by 2.`, [map(N + 1), formula([{ id: 'k', tex: String.raw`\text{secret keys} = \frac{n(n-1)}{\now{2}}` }, { id: 'v', tex: String.raw`= \frac{${N} \cdot ${N - 1}}{2} = ${pairKeys(N)}` }])])
  n.step('With key pairs', 'With public key cryptography everybody has one pair and publishes one half of it. All the others use the same public key.', [map(N + 1), formula([{ id: 'k', tex: String.raw`\text{secret keys} = \frac{n(n-1)}{2} = ${pairKeys(N)}` }, { id: 'p', tex: String.raw`\text{public and private} = \now{2n} = ${2 * N}` }])], { result: `${pairKeys(N)} against ${2 * N}` })
  return n.done()
}

/* ----------------------------------------------------------------- RSA */

export interface RsaData { sets: { p: number; q: number; e: number }[]; m: number }
function rsaSteps(p: number, q: number, e: number, m: number): Lesson {
  const r = rsa(p, q, e, m)
  if (m >= r.n) throw new Error(`The message must be smaller than n = ${r.n}.`)
  const n = net('RSA with small numbers')
  const rows: [name: string, value: string, who: string][] = [['p, q', `${p}, ${q}`, 'Ben only'], ['n', String(r.n), 'everybody'], ['φ', String(r.phi), 'Ben only'], ['e', String(e), 'everybody'], ['d', String(r.d), 'Ben only']]
  const table = (k: number, now = k - 1): Panel => ({ id: 't', kind: 'table', beside: true, cols: ['', 'Value', 'Known to'], rows: rows.slice(0, k).map((c, i) => ({ id: c[0], cells: c, tone: i === now ? 'now' : undefined })) })
  const map = (o: Parameters<typeof three>[0] = {}) => three(o)
  n.step('Ben takes two primes', `Here ${p} and ${q}. Real ones have more than 300 digits. Their product n is published. To find p and q from a long n takes far too long.`, [map({ tones: { Ben: 'now' } }), table(2), formula([{ id: 'a', tex: String.raw`n = p \cdot q = ${p} \cdot ${q} = \now{${r.n}}` }])])
  n.step('Count the good numbers', `φ counts the numbers below n that share no divisor with it. Of ${r.n} numbers, strike the ${q} multiples of ${p} and the ${p} multiples of ${q}. Zero was struck twice, so add 1.`, [map({ tones: { Ben: 'now' } }), table(3), formula([{ id: 'a', tex: String.raw`\varphi = n - q - p + 1 = ${r.n} - ${q} - ${p} + 1` }, { id: 'b', tex: String.raw`= (p-1)(q-1) = \now{${r.phi}}` }])])
  n.step('Choose e, publish it', `Any number without a common divisor with φ will do. The public key is the pair (${e}, ${r.n}).`, [map({ tones: { Ben: 'now' } }), table(4), formula([{ id: 'a', tex: String.raw`\gcd(e, \varphi) = \gcd(${e}, ${r.phi}) = \now{1}` }])])
  n.step('Work out d', `d undoes e: their product leaves 1 when divided by φ, not by n. ${r.k} · ${r.phi} + 1 = ${r.k * r.phi + 1} can be divided by ${e}. Nobody can do this without φ.`, [map({ tones: { Ben: 'now' } }), table(5), formula([{ id: 'a', tex: String.raw`e \cdot d \equiv 1 \pmod{\varphi}` }, { id: 'b', tex: String.raw`d = \frac{${r.k} \cdot ${r.phi} + 1}{${e}} = \now{${r.d}}` }])])
  n.step(`Asha sends ${m}`, `She needs only Ben's public key. Eve sees ${r.c} and knows e and n, but not d.`, [map({ packet: { id: 'c', at: 'Eve', via: ['Asha'], name: String(r.c), tone: 'now' } }), table(5, -1), formula([{ id: 'a', tex: String.raw`c = m^e \bmod n = ${m}^{${e}} \bmod ${r.n} = \now{${r.c}}` }])])
  n.step('Ben opens it', `Only he has d = ${r.d}.`, [map({ packet: { id: 'c', at: 'Ben', name: String(r.back), tone: 'done' } }), table(5, 4), formula([{ id: 'a', tex: String.raw`m = c^d \bmod n = ${r.c}^{${r.d}} \bmod ${r.n} = \now{${r.back}}` }])])
  n.step('Why does it come back?', `Both powers together are m to the ${e} · ${r.d} = ${r.k} · φ + 1. Euler: m to the φ leaves 1. So φ can be taken away ${r.k === 1 ? 'once' : `${r.k} times`}, and m is left.`, [map({ tones: { Ben: 'now' } }), table(5, -1), formula([{ id: 'a', tex: String.raw`c^d = m^{ed} = m^{${r.k === 1 ? '' : r.k}\varphi + 1}` }, { id: 'b', tex: String.raw`= ${r.k === 1 ? String.raw`\now{m^{\varphi}}` : String.raw`(\now{m^{\varphi}})^{${r.k}}`} \cdot m \equiv m \pmod{n}` }])], { result: `${m} is back` })
  return n.done()
}

function inverseSteps(e: number, phi: number): Lesson {
  const { d, tries } = inverse(e, phi)
  const n = net('Find d')
  const shown = tries.slice(1)
  const table = (k: number): Panel => ({ id: 't', kind: 'table', cols: ['k', 'k · φ + 1', `Rest by ${e}`], rows: shown.slice(0, k).map((t, i) => ({ id: `k${t.k}`, cells: [String(t.k), String(t.sum), String(t.rest)], tone: i === k - 1 ? 'now' : undefined })) })
  n.step('What is wanted', `e = ${e}, φ = ${phi}. The product e · d must be one more than a multiple of φ.`, [table(0), formula([{ id: 'a', tex: String.raw`${e} \cdot d = k \cdot ${phi} + 1` }])])
  shown.forEach((t, i) => n.step(`k = ${t.k}: ${t.rest ? `rest ${t.rest}` : 'it fits'}`, t.rest ? `${t.sum} cannot be divided by ${e}. Add φ once more.` : `${t.sum} can be divided by ${e} without a rest.`, [table(i + 1), formula([{ id: 'a', tex: String.raw`${e} \cdot d = \now{${t.k}} \cdot ${phi} + 1 = ${t.sum}` }])]))
  n.step('Divide and check', `Check it: ${e} · ${d} = ${e * d}, and ${e * d} − 1 = ${e * d - 1} is a multiple of ${phi}.`, [table(shown.length), formula([{ id: 'a', tex: String.raw`d = \frac{${e * d}}{${e}} = \now{${d}}` }])], { result: `d = ${d}` })
  return n.done()
}

function factorSteps(N: number, phi: number): Lesson {
  const x = factors(N, phi)
  const n = net('From φ to the primes')
  const lines: Lines = []
  const step = (title: string, why: string, id: string, tex: string, plain: string, result?: string) => {
    n.step(title, why, [formula([...lines, { id, tex }])], result ? { result } : {})
    lines.push({ id, tex: plain })
  }
  step('Multiply φ out', 'φ is (p − 1)(q − 1). The two unknown primes appear as product and as sum. The product is n, and n is known.', 'a', String.raw`\varphi = \now{pq} - (p+q) + 1`, String.raw`\varphi = n - (p+q) + 1`)
  step('So the sum is known', 'Solve for p + q: n − φ + 1.', 'b', String.raw`p + q = ${N} - ${phi} + 1 = \now{${x.sum}}`, String.raw`p + q = ${x.sum}`)
  step('Sum and product give the difference', '(p − q)² = (p + q)² − 4pq. Everything on the right is known.', 'c', String.raw`(p-q)^2 = ${x.sum}^2 - 4 \cdot ${N} = \now{${x.square}}`, String.raw`p - q = \sqrt{${x.square}} = ${x.root}`)
  step('Half the sum, half the difference', 'Sum plus difference is 2p, sum minus difference is 2q.', 'd', String.raw`p = \tfrac{${x.sum} + ${x.root}}{2} = \now{${x.p}}`, String.raw`p = ${x.p}`)
  step('And the other one', `Check it: ${x.p} · ${x.q} = ${N}.`, 'e', String.raw`q = \tfrac{${x.sum} - ${x.root}}{2} = \now{${x.q}}`, '', `${x.p} and ${x.q}`)
  return n.done()
}

function powerSteps(base: number, exp: number, mod: number): Lesson {
  const r = power(base, exp, mod)
  const n = net('A power, small all the way')
  const bits = exp.toString(2)
  const show = (k: number, lines: Lines): Panel[] => [
    { id: 'b', kind: 'bits', rows: [{ id: 'e', name: `${exp} in binary`, cells: [...bits].map((v, i) => ({ v, tone: i === k ? ('now' as const) : i < k ? ('done' as const) : undefined })) }] },
    { id: 't', kind: 'table', cols: ['Bit', 'Square', 'Times base'], rows: r.steps.slice(0, Math.max(0, k + 1)).map((s, i) => ({ id: `r${i}`, cells: [s.bit, String(s.square), s.bit === '1' ? String(s.value) : '–'], tone: i === k ? 'now' : undefined })) },
    formula(lines),
  ]
  n.step('Do not multiply it out', `${base} to the ${exp} is a long number. Only the rest modulo ${mod} counts, so take the rest after every step.`, show(-1, [{ id: 'a', tex: String.raw`${base}^{${exp}} \bmod ${mod}` }]))
  r.steps.forEach((s, i) => n.step(`Bit ${s.bit}`, `Square: ${s.from}² leaves ${s.square}.${s.bit === '1' ? ` The bit is 1, so multiply by ${base}: ${s.square} · ${base} leaves ${s.value}.` : ' The bit is 0, so this is all.'}`, show(i, [{ id: 'a', tex: String.raw`${base}^{${parseInt(bits.slice(0, i + 1), 2)}} \equiv \now{${s.value}}` }])))
  n.step('Done', `${plural(bits.length, 'bit')}, so ${bits.length} squarings, and no number was larger than ${mod - 1}².`, show(bits.length, [{ id: 'a', tex: String.raw`${base}^{${exp}} \bmod ${mod} = \now{${r.value}}` }]), { result: String(r.value) })
  return n.done()
}

/* ------------------------------------------------------ Diffie-Hellman */

export interface DhData { groups: [p: number, g: number][]; a: number; b: number; eve?: number }
function dhSteps(p: number, g: number, a: number, b: number): Lesson {
  const r = diffieHellman(p, g, a, b)
  const n = net('One key, never sent')
  const know: Record<string, string[]> = { Asha: [], Eve: [], Ben: [] }
  const table = (now?: string): Panel => ({ id: 't', kind: 'table', cols: ['Who', 'Knows'], rows: Object.entries(know).map(([w, k]) => ({ id: w, cells: [w, k.join(', ') || '–'], tone: w === now ? 'now' : undefined })) })
  for (const w of Object.keys(know)) know[w].push(`p = ${p}`, `g = ${g}`)
  n.step('Two public numbers', `Everybody may know the prime p = ${p} and the base g = ${g}.`, [three(), table(), formula([{ id: 'a', tex: `p = ${p},\\quad g = ${g}` }])])
  know.Asha.push(`a = ${a}`)
  know.Ben.push(`b = ${b}`)
  n.step('Two secrets', `Asha chooses a = ${a}, Ben b = ${b}. Neither is ever sent, not even to the other one.`, [three({ notes: { Asha: `a = ${a}`, Ben: `b = ${b}` } }), table(), formula([{ id: 'a', tex: String.raw`\now{a = ${a}},\quad \now{b = ${b}}` }])])
  know.Eve.push(`A = ${r.A}`)
  know.Ben.push(`A = ${r.A}`)
  n.step(`Asha sends ${r.A}`, `Eve sees ${r.A}. To find a she would have to ask: ${g} to which power leaves ${r.A}? For long numbers nobody knows a fast way.`, [three({ packet: { id: 'A', at: 'Ben', via: ['Asha', 'Eve'], name: `A = ${r.A}`, tone: 'now' } }), table('Eve'), formula([{ id: 'a', tex: String.raw`A = g^a \bmod p = ${g}^{${a}} \bmod ${p} = \now{${r.A}}` }])])
  know.Eve.push(`B = ${r.B}`)
  know.Asha.push(`B = ${r.B}`)
  n.step(`Ben sends ${r.B}`, 'The same in the other direction. Now Eve has both, but no secret.', [three({ packet: { id: 'B', at: 'Asha', via: ['Ben', 'Eve'], name: `B = ${r.B}`, tone: 'now' } }), table('Eve'), formula([{ id: 'a', tex: String.raw`B = g^b \bmod p = ${g}^{${b}} \bmod ${p} = \now{${r.B}}` }])])
  know.Asha.push(`K = ${r.key}`)
  n.step('Asha works out the key', 'She raises what she got to her own secret.', [three({ tones: { Asha: 'now' } }), table('Asha'), formula([{ id: 'a', tex: String.raw`K = B^a \bmod p = ${r.B}^{${a}} \bmod ${p} = \now{${r.key}}` }])])
  know.Ben.push(`K = ${r.same}`)
  n.step('Ben gets the same', 'He does the same with his own secret.', [three({ tones: { Ben: 'now' } }), table('Ben'), formula([{ id: 'a', tex: String.raw`K = A^b \bmod p = ${r.A}^{${b}} \bmod ${p} = \now{${r.same}}` }])])
  n.step('Why are they equal?', 'Both have raised g to a and to b, only in another order. The order of factors in the exponent does not matter.', [three(), table(), formula([{ id: 'a', tex: String.raw`(g^b)^a = g^{\now{ab}} = (g^a)^b` }])], { result: `shared key ${r.key}` })
  return n.done()
}

/** Eve answers both sides herself. */
function middleSteps(p: number, g: number, a: number, b: number, z: number): Lesson {
  const left = diffieHellman(p, g, a, z)
  const right = diffieHellman(p, g, z, b)
  const Z = left.B
  const n = net('A stranger in the middle')
  const table = (rows: [string, string, Tone?][]): Panel => ({ id: 't', kind: 'table', cols: ['Between', 'Key'], rows: rows.map(([w, k, tone]) => ({ id: w, cells: [w, k], tone })) })
  n.step('Eve does more than listen', `Now she can also change what passes. She has a secret of her own, z = ${z}, and her number is ${Z}.`, [three({ tones: { Eve: 'now' } }), table([]), formula([{ id: 'a', tex: String.raw`Z = ${g}^{${z}} \bmod ${p} = \now{${Z}}` }])])
  n.step(`Asha's ${left.A} never arrives`, `Eve keeps it and sends Ben her own ${Z}. He takes it for Asha's number.`, [three({ packet: { id: 'x', at: 'Ben', via: ['Eve'], name: `“A” = ${Z}`, tone: 'bad' } }), table([]), formula([{ id: 'a', tex: String.raw`A = ${left.A} \;\to\; \now{${Z}}` }])])
  n.step(`Nor does Ben's ${right.B}`, `Asha gets ${Z} as well.`, [three({ packet: { id: 'y', at: 'Asha', via: ['Eve'], name: `“B” = ${Z}`, tone: 'bad' } }), table([]), formula([{ id: 'a', tex: String.raw`B = ${right.B} \;\to\; \now{${Z}}` }])])
  n.step('Two keys, both with Eve', 'Asha and Ben each share a key, but with her. She opens every message, reads it, and locks it again for the other side.', [three({ tones: { Eve: 'now' } }), table([['Asha and Eve', String(left.key), 'now'], ['Eve and Ben', String(right.key), 'now']]), formula([{ id: 'a', tex: String.raw`${Z}^{${a}} \bmod ${p} = \now{${left.key}}` }, { id: 'b', tex: String.raw`${Z}^{${b}} \bmod ${p} = \now{${right.key}}` }])])
  n.step('What is missing', 'The numbers are fine. What is missing is a proof of who sent them. That is why TLS signs the numbers of Diffie-Hellman.', [three({ tones: { Eve: 'bad' } }), table([['Asha and Eve', String(left.key)], ['Eve and Ben', String(right.key)]]), formula([{ id: 'a', tex: String.raw`\text{secret} \ne \text{proof}` }])], { result: 'no protection without a signature' })
  return n.done()
}

const group = (d: DhData, i: Input) => d.groups[Number(i.group ?? 0)]
export const views: Views = {
  lock: view<{ keys?: string[] }>({
    controls: (d) => ((d.keys?.length ?? 4) > 1 ? [pick('key', 'Asha locks with', (d.keys ?? Object.keys(KEYS)).map((k) => [k, called(KEYS[k])]))] : []),
    make: (d, i) => lockSteps(KEYS[i.key ?? d.keys?.[0] ?? 'bp']),
  }),
  pairs: view<{ n: number }>({ controls: (d) => [num('n', 'People n', 2, 7, d.n)], make: (d, i) => pairSteps(whole(i, 'n', d.n, 2, 7, 'People')) }),
  rsa: view<RsaData>({
    controls: (d) => [...(d.sets.length > 1 ? [pick('set', 'p, q, e', d.sets.map((s, k) => [String(k), `${s.p}, ${s.q}, ${s.e}`]))] : []), num('m', 'Message m', 2, Math.min(...d.sets.map((s) => s.p * s.q)) - 1, d.m)],
    make: (d, i) => {
      const s = d.sets[Number(i.set ?? 0)]
      return rsaSteps(s.p, s.q, s.e, whole(i, 'm', d.m, 2, s.p * s.q - 1, 'Message'))
    },
    problems: (d) => d.sets.filter((s) => !prime(s.p) || !prime(s.q) || s.p === s.q || gcd(s.e, (s.p - 1) * (s.q - 1)) !== 1).map((s) => `${s.p}, ${s.q}, ${s.e} is no RSA key`),
  }),
  inverse: view<{ tries: [e: number, phi: number][] }>({
    controls: (d) => (d.tries.length > 1 ? [pick('set', 'e and φ', d.tries.map(([e, f], k) => [String(k), `${e}, ${f}`]))] : []),
    make: (d, i) => inverseSteps(...d.tries[Number(i.set ?? 0)]),
    problems: (d) => d.tries.filter(([e, f]) => gcd(e, f) !== 1 || inverse(e, f).tries.length > 10).map(([e, f]) => `${e}, ${f}: no short way to d`),
  }),
  factor: view<{ tries: [n: number, phi: number][] }>({
    controls: (d) => (d.tries.length > 1 ? [pick('set', 'n and φ', d.tries.map(([e, f], k) => [String(k), `${e}, ${f}`]))] : []),
    make: (d, i) => factorSteps(...d.tries[Number(i.set ?? 0)]),
  }),
  power: view<{ base: number; exp: number; mod: number }>({
    controls: (d) => [num('base', 'Base', 2, 20, d.base), num('exp', 'Exponent', 2, 127, d.exp), num('mod', 'Modulus', 5, 99, d.mod)],
    make: (d, i) => powerSteps(whole(i, 'base', d.base, 2, 20, 'Base'), whole(i, 'exp', d.exp, 2, 127, 'Exponent'), whole(i, 'mod', d.mod, 5, 99, 'Modulus')),
  }),
  dh: view<DhData>({
    controls: (d) => [...(d.groups.length > 1 ? [pick('group', 'p and g', d.groups.map(([p, g], k) => [String(k), `${p}, ${g}`]))] : []), num('a', "Asha's secret a", 2, 9, d.a), num('b', "Ben's secret b", 2, 9, d.b)],
    make: (d, i) => dhSteps(...group(d, i), whole(i, 'a', d.a, 2, 9, 'a'), whole(i, 'b', d.b, 2, 9, 'b')),
  }),
  middle: view<DhData>({ make: (d) => middleSteps(...d.groups[0], d.a, d.b, d.eve ?? 4) }),
}
