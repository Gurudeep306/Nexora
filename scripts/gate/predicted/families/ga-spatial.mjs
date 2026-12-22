/* General Aptitude, spatial questions. Pictures to choose from are the panels P, Q, R, S of one figure. */
import { F, R, tbl, code, range, sum, C, gcd, frac, fx, rawFig, T } from '../lib.mjs'

const s = 'ga'
const redraw = () => { throw new Error('redraw') }
const need = (x) => x || redraw()
/** A family of sub-forms; a form that draws an unsuitable picture is drawn again. */
const G = (f, forms) => F({ s, tp: 'spatial', ...f, gen(r) {
  const form = r.pick(forms)
  for (let i = 0; i < 3000; i++) {
    try { return form(r) } catch (e) { if (e.message !== 'redraw') throw e }
  }
  throw new Error(`form ${forms.indexOf(form)} finds no picture`)
} })
const num = (c, whyC, ws) => {
  const seen = [c]
  const w = []
  for (const [v, why] of ws) { if (!Number.isInteger(v) || v < 0 || seen.includes(v)) continue; seen.push(v); w.push([String(v), why]) }
  need(w.length >= 3)
  return { c: [String(c), whyC], w }
}
const PAN = ['P', 'Q', 'R', 'S']
/**
 * Four pictures, the right one at a random place. `items[0]` is right; each is
 * [picture, reason]. The options stay in the order P, Q, R, S: the kit shuffles
 * once with r.shuffle, so that one call sorts instead.
 */
function choose(r, items) {
  const all = r.shuffle(items.map((x, i) => ({ x, ok: i === 0 })))
  const at = all.findIndex((x) => x.ok)
  const old = r.shuffle
  r.shuffle = (xs) => { r.shuffle = old; return [...xs].sort((a, b) => (a[0] < b[0] ? -1 : 1)) }
  return { pics: all.map((x) => x.x[0]), datas: all.map((x) => x.x[2]), right: PAN[at], mcq: { c: [`Panel ${PAN[at]}`, items[0][1]], w: all.map((x, i) => [`Panel ${PAN[i]}`, x.x[1], x.ok]).filter((x) => !x[2]).map((x) => [x[0], x[1]]) }, others: all.map((x, i) => (x.ok ? null : `- Panel ${PAN[i]}: ${x.x[1]}`)).filter(Boolean).join('\n') }
}
/** Panels in one row under an optional picture. Each picture draws itself inside w × h. */
function panels(pics, w, h, title, top) {
  const W = Math.max(4 * w + 100, top ? top.w + 40 : 0)
  const x0 = (W - 4 * w - 60) / 2
  const y0 = top ? top.h + 52 : 10
  return rawFig(fx(W, 0), fx(y0 + h + 32, 0), title, `${top ? `<g transform="translate(${fx((W - top.w) / 2, 1)} 8)">${top.body}</g>${T(fx(W / 2, 1), top.h + 30, top.cap ?? 'Figure')}` : ''}${pics.map((b, i) => `<g transform="translate(${fx(x0 + i * (w + 20), 1)} ${y0})">${b}${T(w / 2, h + 22, PAN[i], 'font-weight="bold"')}</g>`).join('')}`)
}
const dark = 'fill="currentColor" fill-opacity="0.75"'
const P1 = (x) => fx(x, 1)
/** Unit squares given as [row, column], drawn centred in w × h. */
const cellsPic = (cs, u, w, h, o = 'fill="currentColor" fill-opacity="0.22"') => {
  const [H, W] = [Math.max(...cs.map((c) => c[0])) + 1, Math.max(...cs.map((c) => c[1])) + 1]
  return cs.map(([i, j]) => `<rect x="${P1((w - W * u) / 2 + j * u)}" y="${P1((h - H * u) / 2 + i * u)}" width="${u}" height="${u}" ${o}/>`).join('')
}
const norm = (cs) => { const [a, b] = [Math.min(...cs.map((c) => c[0])), Math.min(...cs.map((c) => c[1]))]; return cs.map(([i, j]) => [i - a, j - b]).sort((x, y) => x[0] - y[0] || x[1] - y[1]) }
const id = (cs) => norm(cs).map((c) => c.join()).join(' ')
const turn = (cs, k = 1) => (k ? turn(cs.map(([i, j]) => [j, -i]), k - 1) : norm(cs))
const flip = (cs) => norm(cs.map(([i, j]) => [i, -j]))
const turns = (cs) => [0, 1, 2, 3].map((k) => turn(cs, k))
const linked = (cs) => { const S = new Set(cs.map((c) => c.join())); const q = [cs[0]]; S.delete(cs[0].join()); while (q.length) { const [i, j] = q.pop(); for (const c of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (S.delete(c.join())) q.push(c) } return S.size === 0 }

/* ── Isometric drawing: x runs to the lower right, y to the lower left, z up ── */
const iso = (u) => (x, y, z) => [(x - y) * u * 0.866, (x + y) * u * 0.5 - z * u]
const pg = (ps, o = '') => `<polygon points="${ps.map((p) => `${P1(p[0])},${P1(p[1])}`).join(' ')}" stroke-linejoin="round" ${o}/>`
const FACE = ['fill="currentColor" fill-opacity="0.05"', 'fill="currentColor" fill-opacity="0.42"', 'fill="currentColor" fill-opacity="0.2"']
/** Visible unit faces of stacks with heights H[y][x] that never rise towards the viewer. */
function stackPic(H, u) {
  const p = iso(u)
  const [ny, nx] = [H.length, H[0].length]
  const out = []
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const h = H[y][x]
    if (h) out.push(pg([p(x, y, h), p(x + 1, y, h), p(x + 1, y + 1, h), p(x, y + 1, h)], FACE[0]))
    for (let z = H[y][x + 1] ?? 0; z < h; z++) out.push(pg([p(x + 1, y, z), p(x + 1, y + 1, z), p(x + 1, y + 1, z + 1), p(x + 1, y, z + 1)], FACE[1]))
    for (let z = H[y + 1]?.[x] ?? 0; z < h; z++) out.push(pg([p(x, y + 1, z), p(x + 1, y + 1, z), p(x + 1, y + 1, z + 1), p(x, y + 1, z + 1)], FACE[2]))
  }
  const top = Math.max(...H.flat())
  return { body: `<g transform="translate(${P1(ny * u * 0.866)} ${P1(top * u)})" stroke-width="1.3">${out.join('')}</g>`, w: (nx + ny) * u * 0.866, h: (nx + ny) * u * 0.5 + top * u }
}

/* ── Painted and cut solids ── */
G({ id: 'ga-solid-painted', m: 1, w: 1.8, tpl: 'ga.solid', tags: ['cube', 'spatial-aptitude'], basis: ['cse-2016-1-ga-5', 'cse-2024-2-ga-9'] }, [
  (r) => {
    const cube = r.bool()
    const [a, b, c] = cube ? Array(3).fill(r.int(3, 8)) : range(1, 3).map(() => r.int(3, 7))
    need(cube || new Set([a, b, c]).size > 1)
    const k = r.int(0, 3)
    const cnt = [0, 0, 0, 0]
    for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) for (let z = 0; z < c; z++) cnt[(x === 0) + (x === a - 1) + (y === 0) + (y === b - 1) + (z === 0) + (z === c - 1)]++
    const [p, q, t] = [a - 2, b - 2, c - 2]
    const f = [p * q * t, 2 * (p * q + q * t + p * t), 4 * (p + q + t), 8]
    const W = ['no painted face', 'exactly one painted face', 'exactly two painted faces', 'exactly three painted faces']
    need(k !== 3 || r.bool(0.3))
    const col = r.pick(['red', 'blue', 'green', 'black', 'yellow'])
    const why = [`They fill the inner block of ${p} × ${q} × ${t}.`, 'They lie inside the faces, away from the edges.', 'They lie on the edges, but not at the corners.', 'They are the corner cubes.']
    const pic = stackPic(range(1, b).map(() => Array(a).fill(c)), cube ? Math.min(28, 120 / a) : 24)
    return {
      t: `A solid ${cube ? `cube with an edge of ${a} cm` : `cuboid of ${a} cm × ${b} cm × ${c} cm`} is painted ${col} on all its outer faces. It is then cut into cubes with an edge of 1 cm, as shown in the figure. The number of these small cubes with ${W[k]} is`,
      fig: rawFig(fx(pic.w + 60, 0), fx(pic.h + 30, 0), `A solid of ${a} by ${b} by ${c} unit cubes`, `<g transform="translate(30 15)">${pic.body}</g>`),
      mcq: num(f[k], why[k], [...[0, 1, 2, 3].filter((x) => x !== k).map((x) => [f[x], `This is the number of cubes with ${W[x]}.`]), [k === 1 ? 2 * (a * b + b * c + a * c) : k === 2 ? 4 * (a + b + c) : k === 0 ? (a - 1) * (b - 1) * (c - 1) : 6, k === 1 ? 'This is the number of painted unit squares, which counts edge and corner cubes several times.' : k === 2 ? 'This counts the full edges with the corners.' : k === 0 ? 'This removes only one layer in each direction instead of two.' : 'This is the number of faces of the solid.'], [a * b * c, 'This is the number of all small cubes.']]),
      ap: 'Sort the small cubes by their place: corners, edges, faces and the inside. Each place gives a fixed number of painted faces.', con: ['Painted cube', 'Counting by position'],
      st: [['See which cubes are asked for', why[k]], ['Remove the outer layers', `Without the first and the last layer, the edges have ${p}, ${q} and ${t} unit cubes.`], ['Count', [`$${p} \\times ${q} \\times ${t} = ${f[0]}$.`, `Two faces of each kind: $2(${p} \\times ${q} + ${q} \\times ${t} + ${p} \\times ${t}) = ${f[1]}$.`, `Four edges in each direction: $4(${p} + ${q} + ${t}) = ${f[2]}$.`, 'A cuboid has 8 corners, so there are 8 such cubes.'][k]]],
      ver: `All kinds together: ${f.join(' + ')} = ${a * b * c} = ${a} × ${b} × ${c}.`,
      chk: () => cnt.join() === f.join(),
    }
  },
  (r) => {
    const n = r.int(3, 7)
    const kind = r.pick([['one unit cube is removed from every corner', 8, 0, 'Each corner cube takes away 3 unit squares and uncovers 3 new ones.'], ['one unit cube is removed from the middle of one edge, away from the corners', 1, 2, 'An edge cube takes away 2 unit squares and uncovers 4 new ones.'], ['one unit cube is removed from inside each of the six faces, away from the edges', 6, 4, 'A face cube takes away 1 unit square and uncovers 5 new ones.'], ['one unit cube is removed from one corner', 1, 0, 'A corner cube takes away 3 unit squares and uncovers 3 new ones.'], ['one unit cube is removed from inside each of two opposite faces, away from the edges', 2, 4, 'A face cube takes away 1 unit square and uncovers 5 new ones.']])
    const v = 6 * n * n + kind[1] * kind[2]
    // Independent count of the exposed unit squares.
    const gone = { 8: [0, n - 1].flatMap((x) => [0, n - 1].flatMap((y) => [0, n - 1].map((z) => [x, y, z]))), 6: [[0, 1, 1], [n - 1, 1, 1], [1, 0, 1], [1, n - 1, 1], [1, 1, 0], [1, 1, n - 1]], 2: [[1, 1, 0], [1, 1, n - 1]], 1: kind[2] ? [[1, 0, 0]] : [[0, 0, 0]] }[kind[1]]
    need(kind[1] !== 6 || n >= 4)
    const pic = stackPic(range(1, n).map(() => Array(n).fill(n)), Math.min(28, 125 / n))
    return {
      t: `A solid cube is built from ${n ** 3} unit cubes, as shown in the figure. After it is built, ${kind[0]}. The surface area of the resulting solid (in square units) is`,
      fig: rawFig(fx(pic.w + 60, 0), fx(pic.h + 30, 0), `A cube built from ${n} by ${n} by ${n} unit cubes`, `<g transform="translate(30 15)">${pic.body}</g>`),
      mcq: num(v, kind[3], [[6 * n * n, 'This is the surface area before any cube is removed.'], [6 * n * n - 3 * kind[1], 'This subtracts the lost squares but forgets the new ones.'], [6 * n * n - kind[1], 'This subtracts one square for each removed cube.'], [6 * n * n + 6 * kind[1], 'This adds the full surface of every removed cube.'], [n ** 3 - kind[1], 'This is the volume that is left, not the surface area.'], [6 * n * n + 5 * kind[1], 'This adds five new squares for each cube but forgets the lost one.'], [6 * n * n + 3 * kind[1], 'This adds the new squares but forgets the lost ones.']]),
      ap: 'Look at one removed cube. Compare the unit squares that disappear with those that become visible.', con: ['Surface area', 'Unit cubes'],
      st: [['Surface area at the start', `The edge has ${n} units, so the area is $6 \\times ${n}^2 = ${6 * n * n}$.`], ['Effect of one removed cube', `${kind[3]} The change is ${kind[2] ? `+${kind[2]}` : 'zero'}.`], ['Add the changes', `$${6 * n * n} + ${kind[1]} \\times ${kind[2]} = ${v}$.`]],
      chk: () => { const G1 = new Set(gone.map((x) => x.join())); const ex = (x, y, z) => [x, y, z].every((q) => q >= 0 && q < n) && !G1.has([x, y, z].join()); let c = 0; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) if (ex(x, y, z)) for (const [i, j, k] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (!ex(x + i, y + j, z + k)) c++; return c === v && gone.length === kind[1] },
    }
  },
])

/* ── Nets: every face gets its outward direction by folding ── */
const neg = (v) => v.map((x) => -x || 0)
function foldNet(cs) {
  const out = new Map()
  const go = (i, j, n, right, down) => {
    const k = `${i},${j}`
    if (out.has(k) || !cs.some((c) => c[0] === i && c[1] === j)) return
    out.set(k, n)
    go(i, j + 1, right, neg(n), down)
    go(i, j - 1, neg(right), n, down)
    go(i + 1, j, down, right, neg(n))
    go(i - 1, j, neg(down), right, n)
  }
  go(...cs[0], [0, 0, 1], [1, 0, 0], [0, -1, 0])
  return cs.map((c) => out.get(c.join()))
}
const NETS = ['.X../XXXX/.X..', 'X.../XXXX/X...', 'X.../XXXX/.X..', 'X.../XXXX/..X.', 'X.../XXXX/...X', '.X../XXXX/..X.', 'XX../.XXX/.X..', 'XX../.XXX/..X.', 'XX../.XXX/...X', 'XXX../..XXX', 'XX../.XX./..XX'].map((n) => n.split('/').flatMap((row, i) => [...row].map((c, j) => (c === 'X' ? [i, j] : null)).filter(Boolean)))
for (const n of NETS) if (n.length !== 6 || new Set(foldNet(n).map(String)).size !== 6) throw new Error('not a cube net')
const anyNet = (r) => { let n = turn(r.pick(NETS), r.int(0, 3)); if (r.bool()) n = flip(n); return n }
const same = (a, b) => a.join() === b.join()
G({ id: 'ga-solid-net', m: 1, w: 2, tpl: 'ga.solid', tags: ['cube', 'paper-folding'], basis: ['cse-2025-2-ga-4', 'cse-2023-ga-5'] }, [(r) => {
  const net = anyNet(r)
  const nr = foldNet(net)
  const L = r.pick([['P', 'Q', 'R', 'S', 'T', 'U'], ['1', '2', '3', '4', '5', '6'], ['A', 'B', 'C', 'D', 'E', 'F'], ['U', 'V', 'W', 'X', 'Y', 'Z']])
  const lab = r.shuffle(L)
  const opp = range(0, 5).map((i) => nr.findIndex((v) => same(v, neg(nr[i]))))
  const pairs = range(0, 5).filter((i) => i < opp[i]).map((i) => [i, opp[i]])
  // A short proof for each opposite pair: two steps in a straight line, or a turn around one square.
  const at = (c) => net.findIndex((x) => same(x, c))
  const straight = (i, j) => { const [a, b] = [net[i], net[j]]; return (a[0] === b[0] && Math.abs(a[1] - b[1]) === 2 && at([a[0], (a[1] + b[1]) / 2]) >= 0) || (a[1] === b[1] && Math.abs(a[0] - b[0]) === 2 && at([(a[0] + b[0]) / 2, a[1]]) >= 0) }
  const say = ([i, j]) => (straight(i, j) ? `**${lab[i]}** and **${lab[j]}** are in one line with exactly one square between them, so they become opposite faces.` : `**${lab[i]}** and **${lab[j]}** are the two faces that remain after the other pairs are found, or they stand on opposite sides of the strip that wraps around the cube, so they become opposite faces.`)
  need(pairs.filter((p) => straight(...p)).length >= 1)
  const order = [...pairs].sort((x, y) => straight(...y) - straight(...x))
  const u = 38
  const [H, W] = [Math.max(...net.map((c) => c[0])) + 1, Math.max(...net.map((c) => c[1])) + 1]
  const fig = rawFig(W * u + 60, H * u + 30, 'Six joined squares with labels, to be folded into a cube', `<g transform="translate(30 15)">${net.map(([i, j], q) => `<rect x="${j * u}" y="${i * u}" width="${u}" height="${u}"/>${T(j * u + u / 2, i * u + u / 2 + 6, lab[q])}`).join('')}</g>`)
  const base = { fig, ap: 'When the paper is folded, two squares in one line with one square between them become opposite faces. Find such pairs first. Opposite faces never share an edge.', con: ['Net of a cube', 'Opposite faces'] }
  const steps = [['Find squares with one square between them', order.filter((p) => straight(...p)).map((p) => `- ${say(p)}`).join('\n')], ['Find the remaining pairs', order.some((p) => !straight(...p)) ? order.filter((p) => !straight(...p)).map((p) => `- **${lab[p[0]]}** and **${lab[p[1]]}** ${order.filter((x) => !straight(...x)).length === 1 ? 'are the only two faces left, so they are opposite' : `are opposite: each of them, when folded, is joined to all four faces of the other pairs`}.`).join('\n') : 'All three pairs were found in the first step.']]
  const chk = () => pairs.length === 3 && pairs.flat().sort().join() === '0,1,2,3,4,5'
  const place = 'The faces that carry the labels are on the outside of the cube.'
  if (r.bool()) {
    const i = r.int(0, 5)
    const others = r.shuffle(range(0, 5).filter((x) => x !== i && x !== opp[i])).slice(0, 3)
    return { ...base, t: `The paper shown in the figure is folded along the lines to make a cube, where each square becomes one face. ${place} Which face is opposite to the face ${lab[i]}? (The labels, from the top row to the bottom row and from left to right, are ${lab.join(', ')}.)`,
      mcq: { c: [lab[opp[i]], 'These two faces point in opposite directions after folding.'], w: others.map((x) => [lab[x], `This face shares an edge with ${lab[i]} on the cube. Its opposite face is ${lab[opp[x]]}.`]) }, st: [...steps, ['Read the answer', `The face opposite to ${lab[i]} is ${lab[opp[i]]}.`]], chk }
  }
  const p = r.pick(pairs)
  const adj = r.shuffle(range(0, 5).flatMap((a) => range(a + 1, 5).map((b) => [a, b])).filter(([a, b]) => opp[a] !== b)).sort((x, y) => straight(...y) - straight(...x)).slice(0, 6)
  const w = r.sample(adj, 3)
  return { ...base, t: `The paper shown in the figure is folded along the lines to make a cube, where each square becomes one face. ${place} Which one of the following pairs of faces does NOT share an edge on the cube? (The labels, from the top row to the bottom row and from left to right, are ${lab.join(', ')}.)`,
    mcq: { c: [`${lab[p[0]]} and ${lab[p[1]]}`, 'These are opposite faces, and opposite faces have no common edge.'], w: w.map(([a, b]) => [`${lab[a]} and ${lab[b]}`, `The face opposite to ${lab[a]} is ${lab[opp[a]]}, so ${lab[a]} and ${lab[b]} are neighbours and share an edge.`]) }, st: [...steps, ['Read the answer', `Only opposite faces do not share an edge. Among the options, that is the pair ${lab[p[0]]} and ${lab[p[1]]}.`]], chk }
}])

/* Symbols that look the same after a quarter turn, on a unit square. */
const SYM = [
  ['a white circle', '<circle cx=".5" cy=".5" r=".27"/>'], ['a black circle', '<circle cx=".5" cy=".5" r=".27" fill="currentColor"/>'], ['a black square', '<rect x=".27" y=".27" width=".46" height=".46" fill="currentColor"/>'],
  ['a white square', '<rect x=".27" y=".27" width=".46" height=".46"/>'], ['a plus sign', '<path d="M.5 .18V.82M.18 .5H.82"/>'], ['a circle with a dot', '<circle cx=".5" cy=".5" r=".3"/><circle cx=".5" cy=".5" r=".09" fill="currentColor"/>'],
]
const onFace = (o, a, b, k) => `<g transform="matrix(${[a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]].map((x) => fx(x, 2)).join(' ')})" stroke-width=".07">${SYM[k][1]}</g>`
/** One cube with the symbols t (top), l (left face), g (right face). */
const cubePic = ([t, l, g], u, w, h) => {
  const p = iso(u)
  const f = [[p(0, 0, 1), p(1, 0, 1), p(0, 1, 1), p(1, 1, 1)], [p(0, 1, 1), p(1, 1, 1), p(0, 1, 0), p(1, 1, 0)], [p(1, 1, 1), p(1, 0, 1), p(1, 1, 0), p(1, 0, 0)]]
  return `<g transform="translate(${w / 2} ${P1((h - 2 * u) / 2 + u)})">${f.map((q) => pg([q[0], q[1], q[3], q[2]])).join('')}${f.map((q, i) => onFace(q[0], q[1], q[2], [t, l, g][i])).join('')}</g>`
}
const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])
G({ id: 'ga-solid-netcube', m: 2, w: 2, tpl: 'ga.solid', tags: ['cube', 'paper-folding'], basis: ['cse-2025-2-ga-4', 'cse-2023-ga-5'] }, [(r) => {
  const net = anyNet(r)
  const nr = foldNet(net)
  const k = r.shuffle(range(0, 5)) // symbol of each square
  const nm = (i) => SYM[k[i]][0]
  const the = (i) => nm(i).replace(/^an? /, 'the ')
  const tri = range(0, 5).flatMap((a) => range(0, 5).flatMap((b) => range(0, 5).map((c) => [a, b, c]))).filter((x) => new Set(x).size === 3)
  const d = (x) => det(...x.map((i) => nr[i]))
  const ok = tri.filter((x) => d(x) === 1)
  const mirror = tri.filter((x) => d(x) === -1)
  const flat = tri.filter((x) => d(x) === 0)
  const oppIn = (x) => { const [a, b] = [[0, 1], [0, 2], [1, 2]].find(([p, q]) => same(nr[x[p]], neg(nr[x[q]]))); return [x[a], x[b]] }
  const cyc = (x) => [x, [x[1], x[2], x[0]], [x[2], x[0], x[1]]]
  const good = r.pick(ok)
  const m1 = r.sample(mirror, r.pick([1, 2]))
  const fl = r.sample(flat, 3 - m1.length)
  const ring = (x) => { const [a, b, c] = cyc(ok.find((y) => [...y].sort().join() === [...x].sort().join()))[0]; return `${the(a)}, ${the(b)}, ${the(c)}` }
  const why = (x) => (d(x) === 0 ? (() => { const [a, b] = oppIn(x); return `It shows ${the(a)} and ${the(b)} on neighbouring faces, but they are opposite faces of the cube.` })() : `These three faces do meet at a corner, but in the other direction. Seen from outside, anticlockwise around the corner, the order must be ${ring(x)}.`)
  const u = 34
  const [H, W] = [Math.max(...net.map((c) => c[0])) + 1, Math.max(...net.map((c) => c[1])) + 1]
  const top = { w: W * u, h: H * u, cap: 'Paper', body: net.map(([i, j], q) => `<rect x="${j * u}" y="${i * u}" width="${u}" height="${u}"/><g transform="translate(${j * u} ${i * u}) scale(${u})" stroke-width=".07">${SYM[k[q]][1]}</g>`).join('') }
  const ch = choose(r, [[cubePic(good.map((i) => k[i]), 52, 115, 118), `The three faces meet at one corner in the right order: anticlockwise ${good.map(the).join(', ')}.`], ...[...m1, ...fl].map((x) => [cubePic(x.map((i) => k[i]), 52, 115, 118), why(x)])])
  const opp = range(0, 5).map((i) => nr.findIndex((v) => same(v, neg(nr[i]))))
  const ps = range(0, 5).filter((i) => i < opp[i])
  return {
    t: `The paper in the figure is folded along the lines to make a cube, with the symbols on the outside. The paper shows, from the top row to the bottom row and from left to right: ${range(0, 5).map(nm).join(', ')}.\n\nWhich one of the cubes in the panels P, Q, R and S can be the result?`,
    fig: panels(ch.pics, 115, 118, 'A net of six squares with symbols, and four cubes in the panels P, Q, R and S', top), mcq: ch.mcq,
    ap: 'First find the opposite faces and reject every cube that shows two of them together. For the rest, check the order of the three visible faces around their common corner.', con: ['Net of a cube', 'Orientation'],
    st: [['Find the opposite faces', ps.map((i) => `- ${the(i)} is opposite to ${the(opp[i])}`).join('\n')], ['Check the cubes one by one', ch.others], ['Confirm the remaining cube', `Panel ${ch.right} shows ${good.map(the).join(', ')}. No two of these are opposite, and folding the paper gives the same order around the corner.`]],
    pit: ['A cube can show three correct neighbouring faces and still be wrong, because the order around the corner is reversed.'],
    chk: () => ok.length === 24 && mirror.length === 24 && ps.length === 3 && [...m1, ...fl].every((x) => !cyc(x).some((y) => ok.some((z) => same(z, y)))),
  }
}])

/* ── Stacks of unit cubes ── */
const barsPic = (hs, u, w, h, max) => { const x0 = (w - hs.length * u) / 2; const y0 = (h - max * u) / 2 + max * u; return hs.map((v, i) => range(1, v).map((z) => `<rect x="${P1(x0 + i * u)}" y="${P1(y0 - z * u)}" width="${u}" height="${u}" fill="currentColor" fill-opacity="0.18"/>`).join('')).join('') + `<line x1="${P1(x0 - 6)}" y1="${P1(y0)}" x2="${P1(x0 + hs.length * u + 6)}" y2="${P1(y0)}" stroke-width="2.4"/>` }
G({ id: 'ga-solid-views', m: 2, w: 2.2, tpl: 'ga.solid', tags: ['3d-geometry', 'spatial-aptitude'], basis: ['cse-2026-1-ga-7'] }, [
  (r) => {
    // Heights that fall towards the viewer, so nothing is hidden.
    const n = 3
    const H = range(1, n).map(() => Array(n).fill(0))
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y][x] = Math.min(y ? H[y - 1][x] : 4, x ? H[y][x - 1] : 4) - r.pick([0, 0, 1, 1, 2])
    need(H.flat().every((v) => v >= 0) && H[2][0] > 0 && H[0][2] > 0 && Math.max(...H.flat()) > 2)
    const N = sum(H.flat())
    need(N > 9 && N < 26)
    const pic = stackPic(H, 34)
    const vis = H.flat().filter(Boolean).length
    const lev = range(1, 4).map((z) => H.flat().filter((h) => h >= z).length).filter(Boolean)
    const fr = sum(range(0, 2).map((x) => H[0][x]))
    const rt = sum(range(0, 2).map((y) => H[y][0]))
    const surf = 2 * vis + 2 * fr + 2 * rt
    const ask = r.bool()
    const why = `The layers from the bottom have ${lev.join(', ')} cubes.`
    const body = `The solid in the figure is made of unit cubes that stand in columns on the floor inside a 3 × 3 square. The columns never become taller from the back towards the viewer, so the top of every column can be seen. The tallest column has ${Math.max(...H.flat())} cubes.`
    return {
      t: `${body} The ${ask ? 'number of unit cubes in the solid' : 'total surface area of the solid, including the part that touches the floor (in square units),'} is`,
      fig: rawFig(fx(pic.w + 60, 0), fx(pic.h + 40, 0), 'A solid made of unit cubes that stand in columns', `<g transform="translate(30 20)">${pic.body}</g>`),
      mcq: ask ? num(N, why, [[N - lev.at(-1), 'This leaves out the top layer.'], [vis * Math.max(...H.flat()), 'This gives every column the height of the tallest one.'], [fr + rt, 'This counts only the cubes that touch the two visible sides.'], [sum(H.flat().map((h) => (h ? 1 : 0))) + sum(lev.slice(1)) - 1, 'This misses one hidden cube.'], [vis + fr + rt, 'This counts visible unit squares, not cubes.'], [N + 1, 'This counts one cube twice.']]) : num(surf, `Six views show ${vis}, ${vis}, ${fr}, ${fr}, ${rt} and ${rt} unit squares.`, [[vis + fr + rt, 'This counts only the three visible sides.'], [surf - vis, 'This leaves out the part that touches the floor.'], [6 * N, 'This adds the surfaces of all the cubes, although many of them touch.'], [N, 'This is the volume of the solid.'], [surf - 2, 'This misses two unit squares at the back.'], [2 * (vis + fr), 'This leaves out two of the six directions.']]),
      ap: ask ? 'Count layer by layer from the floor. A layer holds one cube for every column that reaches it.' : 'Look at the solid from each of the six directions. Opposite directions show the same number of unit squares.', con: ['Unit cubes', ask ? 'Counting by layers' : 'Surface area'],
      st: [['Write the heights of the columns', `From the back row to the front-left row, each read from left to right, the heights are ${H.map((x) => x.join(' ')).join(' / ')}.`], ...(ask ? [['Count each layer', lev.map((v, i) => `- Layer ${i + 1}: ${v} column${v > 1 ? 's reach' : ' reaches'} it, so ${v} cube${v > 1 ? 's' : ''}`).join('\n')], ['Add up', `$${lev.join(' + ')} = ${N}$.`]] : [['Count what each direction shows', `- From above and from below: ${vis} each\n- From the two sides along one direction: ${fr} each\n- From the two sides along the other direction: ${rt} each`], ['Add up', `$2 \\times (${vis} + ${fr} + ${rt}) = ${surf}$. No part of the surface is hidden from these six directions, because the columns fall towards the viewer.`]])],
      chk: () => { const has = (x, y, z) => z >= 0 && (H[y]?.[x] ?? 0) > z; let [c, f] = [0, 0]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let z = 0; z < 5; z++) if (has(x, y, z)) { c++; for (const [a, b, e] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (!has(x + a, y + b, z + e)) f++ } return c === N && f === surf },
    }
  },
  (r) => {
    // Plan with numbers of cubes; choose the front or side view.
    const n = r.pick([3, 3, 4])
    const H = range(1, n).map(() => range(1, n).map(() => r.pick([0, 1, 1, 2, 2, 3, 4])))
    const front = range(0, n - 1).map((x) => Math.max(...H.map((row) => row[x])))
    const right = range(0, n - 1).map((i) => Math.max(...H[n - 1 - i]))
    const side = r.bool()
    const v = side ? right : front
    need(v.every(Boolean) && Math.max(...v) >= 3 && front.every(Boolean) && right.every(Boolean))
    const cols = side ? range(0, n - 1).map((i) => H[n - 1 - i]) : range(0, n - 1).map((x) => H.map((row) => row[x]))
    const near = side ? H.map((row) => row[n - 1]).reverse() : H[n - 1]
    const cand = [[[...v].reverse(), 'This is the view from the opposite side, with left and right exchanged.'], [side ? front : right, `This is the view from the ${side ? 'front' : 'right'}.`], [near, 'This shows only the row nearest to the viewer and ignores taller columns behind it.'], [cols.map((c) => Math.min(4, sum(c))), 'This adds the columns that stand one behind the other. In a view, only the tallest counts.'], ...range(0, n - 1).map((i) => [v.map((x, j) => (j === i ? (x > 1 ? x - 1 : x + 1) : x)), `The ${['first', 'second', 'third', 'fourth'][i]} column from the left should have the height ${v[i]}, the largest number along that line.`])]
    const w = []
    for (const c of cand) if (c[0].join() !== v.join() && !w.some((x) => x[0].join() === c[0].join()) && w.length < 3) w.push(c)
    const u = 22
    const mk = (x) => barsPic(x, u, 100, 96, 4)
    const ch = choose(r, [[mk(v), `The heights from left to right are ${v.join(', ')}.`], ...w.map((x) => [mk(x[0]), x[1]])])
    const q = 30
    const top = { w: n * q + 130, h: n * q + 34, cap: 'Top view with the number of cubes in each column', body: `<g transform="translate(65 0)">${H.flatMap((row, i) => row.map((h, j) => `<rect x="${j * q}" y="${i * q}" width="${q}" height="${q}"/>${T(j * q + q / 2, i * q + q / 2 + 6, h)}`)).join('')}${side ? `<line x1="${n * q + 34}" y1="${(n * q) / 2}" x2="${n * q + 6}" y2="${(n * q) / 2}" marker-end="url(#ah)"/>${T(n * q + 44, (n * q) / 2 - 10, 'Right', 'font-size="13"')}` : `<line x1="${(n * q) / 2}" y1="${n * q + 30}" x2="${(n * q) / 2}" y2="${n * q + 5}" marker-end="url(#ah)"/>${T((n * q) / 2 + 30, n * q + 26, 'Front', 'font-size="13"')}`}</g>` }
    return {
      t: `Unit cubes are stacked in columns on a ${n} × ${n} square. The top view in the figure gives the number of cubes in each column: from the back row to the front row, ${H.map((x) => `(${x.join(', ')})`).join(', ')}. The solid is viewed from the ${side ? 'right side' : 'front'}, in the direction of the arrow.\n\nWhich one of the panels P, Q, R and S shows this view?`,
      fig: panels(ch.pics, 100, 96, `Top view of the columns and four possible ${side ? 'side' : 'front'} views in the panels P, Q, R and S`, top), mcq: ch.mcq,
      ap: `From the ${side ? 'right' : 'front'}, columns that stand one behind the other cover each other. Only the tallest one of each line gives the height in the view.`, con: ['Views of a solid', 'Orthographic projection'],
      st: [['Find what the viewer sees from left to right', side ? 'Looking from the right side, the front row of the plan is on the left of the view and the back row is on the right.' : 'Looking from the front, the left column of the plan is on the left of the view.'], ['Take the largest number along each line', cols.map((c, i) => `- Line ${i + 1} from the left: the numbers are ${c.join(', ')}, so the height is ${v[i]}`).join('\n')], ['Compare with the panels', `The view must have the heights ${v.join(', ')}. This is Panel ${ch.right}.\n${ch.others}`]],
      chk: () => w.length === 3 && w.every((x) => x[0].join() !== v.join()),
    }
  },
])

/* ── Tiling with a real search ── */
const TILES = {
  'a 2 × 2 square': [[0, 0], [0, 1], [1, 0], [1, 1]], 'a 1 × 4 bar': [[0, 0], [0, 1], [0, 2], [0, 3]], 'an L-shape of four squares': [[0, 0], [1, 0], [2, 0], [2, 1]], 'a T-shape of four squares': [[0, 0], [0, 1], [0, 2], [1, 1]], 'a Z-shape of four squares': [[0, 0], [0, 1], [1, 1], [1, 2]],
  'a 1 × 3 bar': [[0, 0], [0, 1], [0, 2]], 'an L-shape of three squares': [[0, 0], [1, 0], [1, 1]],
}
const poses = (t) => { const m = new Map(); for (const x of [...turns(t), ...turns(flip(t))]) m.set(id(x), x); return [...m.values()] }
/** All ways to put a tile over cell c inside the free cells. */
const covers = (free, c, ts) => ts.flatMap((t, k) => t.flatMap((p) => p.map(([i, j]) => p.map(([a, b]) => [a - i + c[0], b - j + c[1]])).filter((x) => x.every((y) => free.has(y.join()))).map((x) => ({ k, cells: norm0(x) }))))
const norm0 = (cs) => [...cs].sort((x, y) => x[0] - y[0] || x[1] - y[1])
const uniqBy = (xs, f) => [...new Map(xs.map((x) => [f(x), x])).values()]
function tile(cs, ts) {
  const free = new Set(cs.map((c) => c.join()))
  const out = []
  const go = () => {
    if (!free.size) return true
    const c = [...free][0].split(',').map(Number)
    for (const o of covers(free, c, ts)) { o.cells.forEach((x) => free.delete(x.join())); out.push(o); if (go()) return true; out.pop(); o.cells.forEach((x) => free.add(x.join())) }
    return false
  }
  return go() ? out : null
}
/** Why no tiling exists: forced tiles until some square cannot be covered. Null if a choice is needed. */
function stuck(cs, ts) {
  const free = new Set(cs.map((c) => c.join()))
  const log = []
  const nm = (c) => `row ${c[0] + 1}, column ${c[1] + 1}`
  while (free.size) {
    const all = [...free].map((k) => { const c = k.split(',').map(Number); return { c, o: uniqBy(covers(free, c, ts), (x) => x.cells.join(';')) } }).sort((x, y) => x.o.length - y.o.length)
    const { c, o } = all[0]
    if (!o.length) { log.push(`the square in ${nm(c)} cannot be covered by any tile${log.length ? ' any more' : ''}`); return log }
    if (o.length > 1) return null
    log.push(`the square in ${nm(c)} can be covered in only one way, which uses ${o[0].cells.map((x) => `(${x[0] + 1}, ${x[1] + 1})`).join(', ')}`)
    o[0].cells.forEach((x) => free.delete(x.join()))
  }
  return null
}
const picture = (sol) => { const all = sol.flatMap((o) => o.cells); const [H, W] = [Math.max(...all.map((c) => c[0])) + 1, Math.max(...all.map((c) => c[1])) + 1]; const g = range(1, H).map(() => Array(W).fill('.')); sol.forEach((o, i) => o.cells.forEach(([a, b]) => { g[a][b] = 'ABCDEFGH'[i] })); return g.map((x) => x.join(' ')).join('\n') }
/** A connected shape made of n random tiles. */
function grow(r, ts, n) {
  let cs = r.pick(r.pick(ts))
  for (let i = 1; i < n; i++) {
    const S = new Set(cs.map((c) => c.join()))
    const edge = uniqBy(cs.flatMap(([a, b]) => [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]).filter((c) => !S.has(c.join())), String)
    const c = r.pick(edge)
    const p = r.pick(r.pick(ts))
    const [i0, j0] = r.pick(p)
    const x = p.map(([a, b]) => [a - i0 + c[0], b - j0 + c[1]])
    if (x.some((y) => S.has(y.join()))) return null
    cs = [...cs, ...x]
  }
  return norm(cs)
}
/** A shape in words for the alt text: rows of X and dots. */
const rowsOf = (cs) => { const c = norm(cs); const S = new Set(c.map(String)); return range(0, Math.max(...c.map((x) => x[0]))).map((i) => range(0, Math.max(...c.map((x) => x[1]))).map((j) => (S.has(`${i},${j}`) ? 'X' : '.')).join('')).join('/') }
const small = (cs) => Math.max(...cs.map((c) => c[0])) < 5 && Math.max(...cs.map((c) => c[1])) < 5
G({ id: 'ga-solid-tiling', m: 1, w: 2.2, tpl: 'ga.solid', tags: ['geometry', 'spatial-aptitude'], basis: ['cse-2026-1-ga-2', 'cse-2022-ga-10', 'cse-2026-2-ga-7'] }, [(r) => {
  const four = r.bool(0.65)
  const nm = r.sample(Object.keys(TILES).filter((x) => TILES[x].length === (four ? 4 : 3)), 2)
  const ts = nm.map((x) => poses(TILES[x]))
  const n = four ? r.pick([2, 3]) : r.pick([3, 4])
  const cells = n * (four ? 4 : 3)
  const good = []
  for (let i = 0; i < 60 && good.length < 3; i++) { const g = grow(r, ts, n); if (g && small(g) && !good.some((x) => id(x) === id(g))) good.push(g) }
  need(good.length === 3)
  let bad = null
  let why = null
  for (let i = 0; i < 60 && !bad; i++) {
    // Move one square of a good shape, so that the bad one does not stand out.
    const g = [...r.pick(good)]
    g.splice(r.int(0, g.length - 1), 1)
    const S = new Set(g.map(String))
    const c = r.pick(uniqBy(g.flatMap(([a, b]) => [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]).filter((x) => !S.has(String(x))), String))
    const x = norm([...g, c])
    if (!linked(x) || !small(x) || tile(x, ts)) continue
    why = stuck(x, ts)
    if (why && why.length <= 3) bad = x
  }
  need(bad)
  const sols = good.map((g) => tile(g, ts))
  const u = 20
  const cap = (x) => x[0].toUpperCase() + x.slice(1)
  const ch = choose(r, [[cellsPic(bad, u, 110, 106), `It cannot be built: ${why.join('; then ')}.`, bad], ...good.map((g, i) => [cellsPic(g, u, 110, 106), `It can be built from ${sols[i].length} tiles, as the solution shows.`, g])])
  const [t1, t2] = nm.map((x) => TILES[x])
  const top = { w: 260, h: 76, cap: 'The two tiles', body: `${cellsPic(t1, 24, 110, 76)}<g transform="translate(150 0)">${cellsPic(t2, 24, 110, 76)}</g>` }
  const map = ch.datas.map((d) => good.indexOf(d))
  return {
    t: `The figure shows two tiles: ${nm[0]} and ${nm[1]}. Either one or both of the tiles can be used any number of times to construct a new pattern. The tiles may be rotated or turned over, but they may not overlap.\n\nWhich one of the patterns of ${cells} squares in the panels P, Q, R and S **cannot** be constructed?`,
    fig: panels(ch.pics, 110, 106, `Two tiles, and four patterns of squares. ${ch.datas.map((d, i) => `Panel ${PAN[i]}: ${rowsOf(d)}`).join('; ')}`, top), mcq: ch.mcq,
    ap: 'Start at a square that few tiles can cover, such as the end of an arm or a corner. Place the forced tiles first and see whether the rest can be covered.', con: ['Tiling', 'Forced moves'],
    st: [[`Test Panel ${ch.right}`, `Count rows from the top and columns from the left of the pattern.\n${why.map((x, i) => `${i + 1}. ${cap(x)}.`).join('\n')}\n\nSo this pattern cannot be constructed.`], ['Build the other three patterns', `Equal letters mark one tile.\n\n${map.map((g, i) => (g < 0 ? null : `Panel ${PAN[i]}:\n\n${code(picture(sols[g]), 'text')}`)).filter(Boolean).join('\n\n')}`], ['State the answer', `${cap(nm[0])} and ${nm[1]} can build every pattern except the one in Panel ${ch.right}.`]],
    pit: ['All four patterns have a suitable number of squares, so counting squares does not decide this question.'],
    chk: () => !tile(bad, ts) && sols.every((x, i) => x && id(x.flatMap((o) => o.cells)) === id(good[i])),
  }
}])

/* ── The other part of a square ── */
G({ id: 'ga-solid-otherpart', m: 1, w: 1.4, tpl: 'ga.solid', tags: ['spatial-aptitude', 'rotation'], basis: ['cse-2026-2-ga-2', 'cse-2021-2-ga-7', 'cse-2026-2-ga-7'] }, [(r) => {
  const n = r.pick([4, 5])
  const all = range(0, n - 1).flatMap((i) => range(0, n - 1).map((j) => [i, j]))
  const size = r.int(Math.floor(n * n * 0.35), Math.floor(n * n * 0.6))
  let a = [r.pick(all)]
  while (a.length < size) { const S = new Set(a.map(String)); a.push(r.pick(all.filter((c) => !S.has(String(c)) && a.some((x) => Math.abs(x[0] - c[0]) + Math.abs(x[1] - c[1]) === 1)))) }
  const A = new Set(a.map(String))
  const b = all.filter((c) => !A.has(String(c)))
  need(linked(b) && b.length > 5)
  const span = (cs) => [0, 1].map((k) => Math.max(...cs.map((c) => c[k])) - Math.min(...cs.map((c) => c[k])) + 1)
  need(span(a).join() === `${n},${n}` || span(b).join() === `${n},${n}`)
  const cls = (cs) => turns(cs).map(id).sort()[0]
  const seen = new Set([cls(b)])
  const w = []
  const add = (cs, why) => { if (w.length < 3 && linked(cs) && !seen.has(cls(cs)) && span(cs).every((x) => x <= n)) { seen.add(cls(cs)); w.push([cs, why]) } }
  add(flip(b), 'This is the mirror image of the missing part. It would fit only after turning it over.')
  for (let i = 0; i < 40 && w.length < 3; i++) {
    const g = [...b]
    g.splice(r.int(0, g.length - 1), 1)
    const S = new Set(g.map(String))
    const c = r.pick(all.filter((x) => !S.has(String(x)) && !b.some((y) => same(x, y)) && g.some((y) => Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) === 1)))
    if (c) add([...g, c], 'It has the right number of cells, but one cell is in the wrong place. It leaves a gap and overlaps the first part, however it is rotated.')
  }
  need(w.length === 3)
  const k = r.int(0, 3)
  const u = n === 4 ? 24 : 20
  const solid = (cs) => `<g stroke="none">${cellsPic(cs, u, 106, 106, 'fill="currentColor" fill-opacity="0.8" stroke="currentColor" stroke-width="0.8"')}</g>`
  const mk = (cs, q, why) => [solid(turn(cs, q)), why, turn(cs, q)]
  const ch = choose(r, [mk(b, k, 'It fills exactly the empty cells of the square.'), ...w.map((x) => mk(x[0], r.int(0, 3), x[1]))])
  const V = 26
  const top = { w: n * V, h: n * V, cap: 'First part, inside the outline of the square', body: `${a.map(([i, j]) => `<rect x="${j * V}" y="${i * V}" width="${V}" height="${V}" fill="currentColor" fill-opacity="0.8" stroke-width="0.8"/>`).join('')}<rect x="0" y="0" width="${n * V}" height="${n * V}" stroke-dasharray="5 4"/>` }
  const turnSay = ['It is already in the right position', 'It must be turned by 90° anticlockwise', 'It must be turned by 180°', 'It must be turned by 90° clockwise'][k]
  const rows = range(0, n - 1).map((i) => range(0, n - 1).map((j) => (A.has(`${i},${j}`) ? '#' : '.')).join(' ')).join('\n')
  return {
    t: `A ${r.pick(['black', 'dark', 'black wooden', 'dark paper'])} square, ruled into ${n} × ${n} equal cells, has been cut along the cell lines into two parts. One part, with ${a.length} cells, is shown in the figure inside the outline of the square.\n\nWhich one of the shapes in the panels P, Q, R and S is the other part? The parts may be rotated but not turned over.`,
    fig: panels(ch.pics, 106, 106, `One part of a square: ${range(0, n - 1).map((i) => range(0, n - 1).map((j) => (A.has(`${i},${j}`) ? 'X' : '.')).join('')).join('/')}. Four shapes. ${ch.datas.map((d, i) => `Panel ${PAN[i]}: ${rowsOf(d)}`).join('; ')}`, top), mcq: ch.mcq,
    ap: 'Look at the empty cells inside the outline. Note how many there are in each row, and look for the same shape in a rotated position.', con: ['Mental rotation', 'Complement of a shape'],
    st: [['Write down the empty cells', `The first part is marked #, and the missing cells are marked with a dot.\n\n${code(rows, 'text')}\n\nThe other part has $${n * n} - ${a.length} = ${b.length}$ cells. The numbers in the rows from the top are ${range(0, n - 1).map((i) => b.filter((c) => c[0] === i).length).join(', ')}.`], ['Compare the shapes', ch.others], ['Check the remaining shape', `Panel ${ch.right} has the same outline as the empty cells. ${turnSay} to fill the square.`]],
    chk: () => w.every((x) => !turns(x[0]).map(id).includes(id(b))) && turns(turn(b, k)).map(id).includes(id(b)),
  }
}])

/* ── Folding and punching: holes are followed back through the folds ── */
const refl = ([a, b, c]) => ([x, y]) => { const d = (2 * (a * x + b * y + c)) / (a * a + b * b); return [x - a * d, y - b * d] }
const sideOf = ([a, b, c], [x, y]) => a * x + b * y + c
const clip = (ps, l) => ps.flatMap((p, i) => { const q = ps[(i + 1) % ps.length]; const [u, v] = [sideOf(l, p), sideOf(l, q)]; const out = u >= -1e-9 ? [p] : []; if (u * v < -1e-9) out.push([p[0] + ((q[0] - p[0]) * u) / (u - v), p[1] + ((q[1] - p[1]) * u) / (u - v)]); return out })
const ptId = (ps) => ps.map((p) => p.map((x) => x.toFixed(2)).join()).sort().join(' ')
// A fold: [line with the kept side positive, words, name of the crease].
const V1 = { L: [[-1, 0, 4], 'the right half is folded over the left half', 'vertical'], R: [[1, 0, -4], 'the left half is folded over the right half', 'vertical'] }
const H1 = { T: [[0, -1, 4], 'the lower half is folded up over the upper half', 'horizontal'], B: [[0, 1, -4], 'the upper half is folded down over the lower half', 'horizontal'] }
G({ id: 'ga-fold-punch', m: 2, w: 2.2, tpl: 'ga.fold', tags: ['paper-folding', 'spatial-aptitude'], basis: ['cse-2021-1-ga-4', 'cse-2025-1-ga-9', 'cse-2024-1-ga-9'] }, [(r) => {
  const [v, h] = [r.pick(['L', 'R']), r.pick(['T', 'B'])]
  const x0 = v === 'L' ? 0 : 4
  const y0 = h === 'T' ? 0 : 4
  const two = r.shuffle([V1[v], H1[h]])
  const kind = r.pick(['two', 'two', 'half', 'diag', 'onediag'])
  let folds = two
  if (kind === 'half') folds = [...two, r.pick([[[-1, 0, x0 + 2], 'the right half of the folded paper is folded over its left half', 'vertical'], [[1, 0, -(x0 + 2)], 'the left half of the folded paper is folded over its right half', 'vertical'], [[0, -1, y0 + 2], 'the lower half of the folded paper is folded up over its upper half', 'horizontal'], [[0, 1, -(y0 + 2)], 'the upper half of the folded paper is folded down over its lower half', 'horizontal']])]
  // Diagonal of the small square, or of the whole sheet.
  const dg = (a, b, s1) => r.pick([[[1, -1, b - a], 'the lower left corner is folded onto the upper right corner', 'diagonal'], [[-1, 1, a - b], 'the upper right corner is folded onto the lower left corner', 'diagonal'], [[-1, -1, a + b + s1], 'the lower right corner is folded onto the upper left corner', 'diagonal'], [[1, 1, -(a + b + s1)], 'the upper left corner is folded onto the lower right corner', 'diagonal']])
  if (kind === 'diag') folds = [...two, dg(x0, y0, 4)]
  if (kind === 'onediag') folds = [dg(0, 0, 8)]
  const sheet = [[0, 0], [8, 0], [8, 8], [0, 8]]
  const reg = [sheet]
  for (const f of folds) reg.push(clip(reg.at(-1), f[0]))
  const end = reg.at(-1)
  // Points well inside the folded paper.
  const edges = end.map((p, i) => { const q = end[(i + 1) % end.length]; const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / L, (q[0] - p[0]) / L, ((q[1] - p[1]) * p[0] - (q[0] - p[0]) * p[1]) / L] })
  const inside = range(1, 15).flatMap((i) => range(1, 15).map((j) => [i / 2, j / 2])).filter((p) => edges.every((e) => sideOf(e, p) >= 0.62))
  const k = kind === 'onediag' ? r.int(2, 3) : kind === 'two' ? r.int(1, 2) : 1
  const holes = r.sample(inside, k)
  need(holes.length === k && holes.every((p, i) => holes.every((q, j) => i === j || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.3)))
  const unfold = (ps, fs) => [...fs].reverse().reduce((x, f) => [...x, ...x.map(refl(f[0]))], ps)
  const right = unfold(holes, folds)
  const S0 = ptId(right)
  const w = []
  const add = (ps, why) => { const q = ptId(ps); if (q !== S0 && w.length < 3 && !w.some((x) => ptId(x[0]) === q) && ps.every((p) => p.every((x) => x > 0.4 && x < 7.6)) && ps.every((p, i) => ps.every((z, j) => i === j || Math.hypot(p[0] - z[0], p[1] - z[1]) > 0.9))) w.push([ps, why]) }
  const slide = (ps, f) => { const [a, b] = f[0]; const len = f[2] === 'diagonal' ? null : folds.indexOf(f) >= 2 ? 2 : 4; return len && [...ps, ...ps.map(([x, y]) => [x - a * len, y - b * len])] }
  const cands = []
  const lastSlide = slide(holes, folds.at(-1))
  if (lastSlide) cands.push([unfold(lastSlide, folds.slice(0, -1)), 'The holes on the two sides of a crease are shifted copies of each other here. They must be mirror images.'])
  if (folds.length > 1) { const u = slide(unfold(holes, folds.slice(1)), folds[0]); if (u) cands.push([u, 'The two halves of the sheet are shifted copies of each other here. They must be mirror images in the first crease.']) }
  folds.forEach((f, i) => cands.push([unfold(holes, folds.filter((_, j) => j !== i)), `It has only half of the holes. The ${['first', 'second', 'third'][i]} fold is not undone correctly.`]))
  cands.push([right.map(([x, y]) => [y, x]), 'The whole pattern is turned: rows and columns of holes are exchanged.'], [right.map(([x, y]) => [8 - x, y]), 'This is the mirror image of the correct pattern.'], [right.map(([x, y]) => [8 - y, x]), 'This is the correct pattern after a quarter turn of the sheet.'])
  const alt2 = r.pick(inside)
  if (k === 1) cands.push([unfold([alt2], folds), 'The folds are undone correctly, but the first hole is in a different place on the folded paper.'])
  for (const c of r.shuffle(cands)) add(...c)
  need(w.length === 3)
  const u = 13
  const dots = (ps) => `<rect x="4" y="2" width="${8 * u}" height="${8 * u}"/>${ps.map(([x, y]) => `<circle cx="${P1(4 + x * u)}" cy="${P1(2 + y * u)}" r="5" fill="currentColor"/>`).join('')}`
  const ch = choose(r, [[dots(right), `Every fold gives a mirror image of the holes, which makes ${right.length} holes.`, right], ...w.map((x) => [dots(x[0]), x[1], x[0]])])
  const stage = (i) => {
    const ps = reg[i]
    const sc = ([x, y]) => [4 + x * u, 2 + y * u]
    let o = `${i ? `<rect x="4" y="2" width="${8 * u}" height="${8 * u}" stroke-opacity="0.25" stroke-dasharray="2 4" stroke-width="1"/>` : ''}${pg(ps.map(sc), i ? 'fill="currentColor" fill-opacity="0.12"' : '')}`
    const f = folds[i]
    if (f) {
      // Crease inside the present shape, and an arrow from the moving part to the part that stays.
      const cr = []
      ps.forEach((p, j) => { const q = ps[(j + 1) % ps.length]; const [a, b] = [sideOf(f[0], p), sideOf(f[0], q)]; if (Math.abs(a) < 1e-9) cr.push(p); else if (a * b < -1e-9) cr.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]) })
      o += `<line x1="${P1(sc(cr[0])[0])}" y1="${P1(sc(cr[0])[1])}" x2="${P1(sc(cr[1])[0])}" y2="${P1(sc(cr[1])[1])}" stroke-dasharray="5 4"/>`
      const kept = reg[i + 1]
      const c = [sum(kept.map((p) => p[0])) / kept.length, sum(kept.map((p) => p[1])) / kept.length]
      const m = refl(f[0])(c)
      const [A, B] = [sc(m), sc(c)]
      const [dx, dy] = [B[0] - A[0], B[1] - A[1]]
      o += `<path d="M${P1(A[0])},${P1(A[1])} Q${P1((A[0] + B[0]) / 2 + dy * 0.35)},${P1((A[1] + B[1]) / 2 - dx * 0.35)} ${P1(B[0])},${P1(B[1])}" marker-end="url(#ah)"/>`
    } else o += holes.map((p) => sc(p)).map((p) => `<circle cx="${P1(p[0])}" cy="${P1(p[1])}" r="5" fill="currentColor"/>`).join('')
    return o
  }
  const n = folds.length + 1
  const rn = ['(i)', '(ii)', '(iii)', '(iv)']
  const top = { w: n * 130 - 14, h: 132, cap: 'The folds, and the folded paper with the punched holes', body: range(0, n - 1).map((i) => `<g transform="translate(${i * 130} 0)">${stage(i)}${T(56, 126, rn[i])}</g>`).join('') }
  const words = folds.map((f) => f[1])
  let c = k
  const inWords = `${words[0]}${words.length > 1 ? `, then ${words[1]}` : ''}${words.length > 2 ? `, and then ${words[2]}` : ''}`
  return {
    t: `A square sheet of paper is folded along the dashed line${folds.length > 1 ? 's' : ''} as shown in the figure: ${inWords}. ${k === 1 ? 'One hole is' : `${['', '', 'Two', 'Three'][k]} holes are`} then punched through all the layers, as shown in (${['ii', 'iii', 'iv'][n - 2]}).\n\nWhich one of the panels P, Q, R and S shows the sheet after it is completely unfolded?`,
    fig: panels(ch.pics, 112, 108, `A sheet folded ${['', 'once', 'twice', 'three times'][folds.length]} and punched with ${k} hole${k > 1 ? 's' : ''}, and four unfolded sheets with holes, given in eighths from the left and top edges. Punched: ${holes.map((p) => p.map((x) => fx(x)).join(', ')).join(' and ')}. ${ch.datas.map((d, i) => `Panel ${PAN[i]}: ${d.map((p) => p.map((x) => fx(x)).join(', ')).join('; ')}`).join('. ')}`, top), mcq: ch.mcq,
    ap: 'Undo the folds in the reverse order. Each time, every hole gets a partner that is its mirror image in the crease.', con: ['Paper folding', 'Reflection'],
    st: [['Undo the folds one by one', [...folds].reverse().map((f, i) => { c *= 2; return `- Unfold ${folds.length - i === 1 && folds.length > 1 ? 'the first' : i === 0 ? 'the last' : 'the second'} fold (${f[2]} crease): each hole gets a mirror image, so there are ${c} holes.` }).join('\n')], ['Fix the positions', `Measure from the left edge and the top edge in eighths of the side of the sheet. The punched hole${k > 1 ? 's are' : ' is'} at ${holes.map((p) => `(${p.map((x) => fx(x)).join(', ')})`).join(' and ')}. After unfolding, the holes are at ${right.map((p) => `(${p.map((x) => fx(x)).join(', ')})`).join(', ')}.`], ['Compare with the panels', `Panel ${ch.right} has these holes.\n${ch.others}`]],
    pit: ['A hole and its partner are at equal distances from the crease, on opposite sides. They are not shifted copies.'],
    // Independent check: fold every point of a fine grid and see whether it lands in a hole.
    chk: () => { const go = (p) => folds.reduce((q, f) => (sideOf(f[0], q) < 0 ? refl(f[0])(q) : q), p); const hit = (p, hs) => hs.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.3); for (let i = 0; i <= 80; i++) for (let j = 0; j <= 80; j++) { const p = [i / 10 + 0.013, j / 10 + 0.017]; if (hit(go(p), holes) !== hit(p, right)) return false } return right.length === k * 2 ** folds.length },
  }
}])

/* ── Mirror images and rotations ── */
const MOVES = [
  ['rotated by 90° clockwise', ([i, j], n) => [j, n - i]], ['rotated by 180°', ([i, j], n) => [n - i, n - j]], ['rotated by 90° anticlockwise', ([i, j], n) => [n - j, i]],
  ['reflected in a vertical mirror line', ([i, j], n) => [i, n - j]], ['reflected in a horizontal mirror line', ([i, j], n) => [n - i, j]],
]
const act = (k, cs, n) => cs.map((c) => MOVES[k][1](c, n)).sort((x, y) => x[0] - y[0] || x[1] - y[1])
const HOW = ['Row 1 of the figure becomes the last column, read from top to bottom.', 'Row 1 becomes the last row, read backwards.', 'Row 1 becomes the first column, read from bottom to top.', 'Every row stays in its place and is read backwards.', 'The rows are taken in the reverse order, and none is read backwards.']
const board = (cs, n, u, x = 0, y = 0) => `<g transform="translate(${x} ${y})">${cs.map(([i, j]) => `<rect x="${j * u}" y="${i * u}" width="${u}" height="${u}" ${dark} stroke="none"/>`).join('')}${range(0, n).map((i) => `<path d="M0 ${i * u}H${n * u}M${i * u} 0V${n * u}" stroke-width="${i % n ? 0.8 : 1.8}"/>`).join('')}</g>`
const lines = (cs, n) => { const S1 = new Set(cs.map(String)); return range(0, n - 1).map((i) => range(0, n - 1).map((j) => (S1.has(`${i},${j}`) ? 'X' : '.')).join('')) }
const pattern = (r, n) => { const cs = r.sample(range(0, n - 1).flatMap((i) => range(0, n - 1).map((j) => [i, j])), r.int(n + 1, 2 * n)).sort((x, y) => x[0] - y[0] || x[1] - y[1]); const v = [cs, ...MOVES.map((_, k) => act(k, cs, n - 1)), act(3, act(0, cs, n - 1), n - 1), act(4, act(0, cs, n - 1), n - 1)].map(String); need(new Set(v).size === 8); return cs }
G({ id: 'ga-fold-mirror', m: 1, w: 2, tpl: 'ga.fold', tags: ['mirror-image', 'rotation'], basis: ['cse-2021-2-ga-2', 'cse-2023-ga-10', 'cse-2024-1-ga-10'] }, [
  (r) => {
    const n = r.pick([4, 4, 5])
    const cs = pattern(r, n)
    const k = r.int(0, 4)
    const w = r.sample(range(0, 4).filter((x) => x !== k), 2)
    const right = act(k, cs, n - 1)
    // One wrong cell in an otherwise right picture.
    const S1 = new Set(right.map(String))
    const [i0, j0] = r.pick(right)
    const c = r.pick([[i0 + 1, j0], [i0 - 1, j0], [i0, j0 + 1], [i0, j0 - 1]].filter((x) => x.every((q) => q >= 0 && q < n) && !S1.has(String(x))).concat([null]))
    need(c)
    const off = right.map((x) => (x[0] === i0 && x[1] === j0 ? c : x))
    const all = [cs, ...range(0, 4).map((q) => act(q, cs, n - 1))].map((x) => lines(x, n).join())
    need(!all.includes(lines(off, n).join()))
    const u = n === 4 ? 24 : 20
    const mk = (x, why) => [board(x, n, u, 5, 4), why, x]
    const ch = choose(r, [mk(right, `This is the figure ${MOVES[k][0]}.`), ...w.map((q) => mk(act(q, cs, n - 1), `This is the figure ${MOVES[q][0]}.`)), mk(off, 'One black cell is in the wrong place: it has moved to a neighbouring cell.')])
    const top = { w: n * 26, h: n * 26, cap: 'Given figure', body: board(cs, n, 26) }
    const L = lines(cs, n)
    return {
      t: `The figure shows a ${n} × ${n} grid with ${cs.length} black cells. The figure is ${MOVES[k][0]}${k > 2 ? ` placed at its ${k === 3 ? r.pick(['right', 'left']) : r.pick(['lower', 'upper'])} side` : ''}.\n\nWhich one of the panels P, Q, R and S shows the result?`,
      fig: panels(ch.pics, 108, 106, `A grid with the rows ${L.join(', ')} (X is a black cell), and four grids. ${ch.datas.map((d, i) => `Panel ${PAN[i]}: ${lines(d, n).join(', ')}`).join('; ')}`, top), mcq: ch.mcq,
      ap: k > 2 ? 'A mirror exchanges the two sides of the mirror line. Follow one row or one marked corner and check it in each panel.' : 'Follow one full row of the figure through the rotation. Then compare it with the panels.', con: [k > 2 ? 'Mirror image' : 'Rotation', 'Following one row'],
      st: [['Follow the first row', `${HOW[k]} The first row of the figure is \`${L[0]}\` (X is a black cell).`], ['Write the whole result', code(lines(right, n).join('\n'), 'text')], ['Compare with the panels', `Panel ${ch.right} agrees in every row.\n${ch.others}`]],
      chk: () => { const g = L.map((x) => [...x]); const t = range(0, n - 1).map((i) => range(0, n - 1).map((j) => [g[n - 1 - j]?.[i], g[n - 1 - i][n - 1 - j], g[j][n - 1 - i], g[i][n - 1 - j], g[n - 1 - i][j]][k]).join('')); return t.join() === lines(right, n).join() },
    }
  },
  (r) => {
    // Name the transformation from the first figure to the second.
    const n = 4
    const cs = pattern(r, n)
    const k = r.int(0, 4)
    const right = act(k, cs, n - 1)
    const nm = ['A rotation by 90° clockwise', 'A rotation by 180°', 'A rotation by 90° anticlockwise', 'A reflection in a vertical line', 'A reflection in a horizontal line']
    const L = lines(cs, n)
    const M = lines(right, n)
    const w = r.sample(range(0, 4).filter((q) => q !== k), 3)
    return {
      t: `The figure on the left, with ${cs.length} black cells in a 4 × 4 grid, is changed into the figure on the right by a single movement. Which one of the following options describes this movement?`,
      fig: rawFig(360, 165, `Two grids. Left, by rows (X is a black cell): ${L.join(', ')}. Right: ${M.join(', ')}`, `${board(cs, n, 28, 20, 14)}<line x1="150" y1="70" x2="208" y2="70" marker-end="url(#ah)"/>${board(right, n, 28, 226, 14)}${T(76, 150, 'Before')}${T(282, 150, 'After')}`),
      mcq: { c: [nm[k], HOW[k]], w: w.map((q) => [nm[q], `Then the first row would be ${lines(act(q, cs, n - 1), n)[0]}, but it is ${M[0]}${lines(act(q, cs, n - 1), n)[0] === M[0] ? '. The other rows show the difference' : ''}.`.replace(/, but it is (\S+)\. The other rows show the difference\.$/, ', as it is, but the other rows do not agree.')]) },
      ap: 'Follow the first row of the left figure and see where it is on the right, and in which direction it is read there.', con: ['Rotation', 'Reflection'],
      st: [['Write both figures by rows', `Before: \`${L.join(' / ')}\`. After: \`${M.join(' / ')}\`. X is a black cell.`], ['Follow the first row', `${HOW[k]} This agrees with the figure on the right.`], ['Check another row', `The last row before is \`${L[3]}\`. The same movement places it correctly, so the movement is: ${nm[k].toLowerCase().replace(/^a /, '')}.`]],
      chk: () => [0, 1, 2, 3, 4].filter((q) => lines(act(q, cs, n - 1), n).join() === M.join()).join() === String(k),
    }
  },
  (r) => {
    // A clock without numbers, seen in a mirror.
    const h = r.int(1, 12)
    const m = r.int(1, 11) * 5
    const say = (t) => { const x = ((t % 720) + 720) % 720; return `${Math.floor(x / 60) || 12}:${String(x % 60).padStart(2, '0')}` }
    const t0 = (h % 12) * 60 + m
    const v = 720 - t0
    const seen = r.bool()
    const hand = (deg, len, w) => `<line x1="100" y1="95" x2="${P1(100 + len * Math.sin((deg * Math.PI) / 180))}" y2="${P1(95 - len * Math.cos((deg * Math.PI) / 180))}" stroke-width="${w}" stroke-linecap="round"/>`
    const w = [[say(t0), 'This is the time as it is seen. A mirror exchanges left and right.'], [say(t0 + 360), 'This turns the clock by 180°, which is a rotation and not a reflection.'], [say(v - 60), 'The minute hand is right, but the hour hand is one hour too early.'], [say(v + 60), 'The minute hand is right, but the hour hand is one hour too late.'], [say(((12 - (h % 12)) % 12) * 60 + m), 'This reflects the hour hand but not the minute hand.']].filter((x, i, a) => x[0] !== say(v) && a.findIndex((y) => y[0] === x[0]) === i)
    return {
      t: `A wall clock with an hour hand, a minute hand and marks but no numbers is seen in a mirror on the opposite wall. ${seen ? `The image in the mirror looks like a clock that shows ${say(t0)}, as in the figure. What is the actual time?` : `The actual time is ${say(t0)}, as in the figure. What time does the image in the mirror seem to show?`}`,
      fig: rawFig(200, 190, `A clock face without numbers that looks like ${say(t0)}`, `<circle cx="100" cy="95" r="82"/>${range(0, 11).map((i) => { const a = (i * Math.PI) / 6; return `<line x1="${P1(100 + 74 * Math.sin(a))}" y1="${P1(95 - 74 * Math.cos(a))}" x2="${P1(100 + 82 * Math.sin(a))}" y2="${P1(95 - 82 * Math.cos(a))}" stroke-width="${i % 3 ? 1.6 : 3.4}"/>` }).join('')}${hand((t0 / 720) * 360, 42, 5)}${hand(m * 6, 64, 2.6)}<circle cx="100" cy="95" r="4" fill="currentColor"/>`),
      mcq: { c: [say(v), 'The two times add up to 12 hours.'], w },
      ap: 'A mirror exchanges left and right, so every hand that is a certain angle clockwise from 12 appears at the same angle anticlockwise from 12.', con: ['Mirror image', 'Clock angles'],
      st: [['Use the symmetry', 'The mirror line goes through 12 and 6. So an actual time $t$ after 12:00 looks like the time $t$ before 12:00.'], ['Subtract from 12:00', `12:00 − ${say(t0).replace(/^12:/, '0:')} = ${say(v)}, because ${t0} minutes from 720 minutes leaves ${v} minutes.`], ['Check with the hands', `At ${say(t0)} the minute hand is at ${m * 6}° clockwise from 12. In the image it is at ${360 - m * 6}°, which is the mark for ${60 - m} minutes. This agrees with ${say(v)}.`]],
      sc: 'Subtract the given time from 11:60.',
      chk: () => (t0 + v) % 720 === 0 && (m * 6 + (v % 60) * 6) % 360 === 0,
    }
  },
])

/* ── Shaded grids with counts ── */
G({ id: 'ga-solid-gridcount', tp: 'analytical', m: 2, w: 1.4, tpl: 'ga.puzzle', tags: ['grid-puzzle', 'analytical-reasoning'], basis: ['cse-2026-2-ga-9'] }, [(r) => {
  const n = r.pick([4, 4, 5])
  const cell = range(0, n - 1).flatMap((i) => range(0, n - 1).map((j) => [i, j]))
  const g = r.sample(cell, r.int(n + 2, n * n - n - 1))
  const cnt = (x) => [range(0, n - 1).map((j) => x.filter((c) => c[1] === j).length), range(0, n - 1).map((i) => x.filter((c) => c[0] === i).length)]
  const K = cnt(g)
  need(K.flat().every((x) => x > 0))
  const nth = ['first', 'second', 'third', 'fourth', 'fifth']
  const w = []
  for (let t = 0; t < 40 && w.length < 3; t++) {
    const S1 = new Set(g.map(String))
    const a = r.pick(g)
    const free = cell.filter((c) => !S1.has(String(c)))
    // First two: the rows (or columns) still agree. Third: anything with the same total.
    const b = r.pick(free.filter((c) => (w.length === 0 ? c[0] === a[0] : w.length === 1 ? c[1] === a[1] : true)).concat([null]))
    if (!b) continue
    const x = [...g.filter((c) => c !== a), b]
    const q = cnt(x)
    const pos = q[0].findIndex((v, i) => v !== K[0][i])
    const pr = q[1].findIndex((v, i) => v !== K[1][i])
    if (w.some((y) => lines(y[0], n).join() === lines(x, n).join()) || (pos < 0 && pr < 0)) continue
    w.push([x, pos >= 0 ? `The ${nth[pos]} column has ${q[0][pos]} shaded cell${q[0][pos] === 1 ? '' : 's'}, but it must have ${K[0][pos]}.` : `The ${nth[pr]} row has ${q[1][pr]} shaded cell${q[1][pr] === 1 ? '' : 's'}, but it must have ${K[1][pr]}.`])
  }
  need(w.length === 3)
  const u = n === 4 ? 24 : 20
  const ch = choose(r, [[board(g, n, u, 5, 4), 'All row counts and column counts agree.', g], ...w.map((x) => [board(x[0], n, u, 5, 4), x[1], x[0]])])
  const V = 28
  const top = { w: n * V + 34, h: n * V + 30, cap: 'Grid with the numbers of cells to be shaded', body: `<g transform="translate(28 26)">${board([], n, V)}${K[0].map((v, j) => T(j * V + V / 2, -8, v)).join('')}${K[1].map((v, i) => T(-14, i * V + V / 2 + 6, v)).join('')}</g>` }
  return {
    t: `The figure shows a grid with ${n} rows and ${n} columns. The numbers on the top (${K[0].join(', ')}) and on the left (${K[1].join(', ')}, from top to bottom) are the numbers of cells to be shaded in that column and row, respectively.\n\nWhich one of the panels P, Q, R and S shows a correctly shaded grid?`,
    fig: panels(ch.pics, 108, 106, `An empty grid with counts, and four shaded grids. ${ch.datas.map((d, i) => `Panel ${PAN[i]}: ${lines(d, n).join(', ')}`).join('; ')}`, top), mcq: ch.mcq,
    ap: 'Count the shaded cells of every row and every column of each panel. One wrong count is enough to reject a panel.', con: ['Row and column counts', 'Elimination'],
    st: [['Check that the numbers fit together', `The column numbers add up to ${sum(K[0])} and the row numbers also add up to ${sum(K[1])}. So ${sum(K[0])} cells must be shaded. All four panels have this total, so the rows and columns must be checked one by one.`], ['Reject three panels', ch.others], ['Confirm the last panel', `Panel ${ch.right} has the column counts ${K[0].join(', ')} and the row counts ${K[1].join(', ')}, as required.`]],
    chk: () => w.every((x) => cnt(x[0]).flat().join() !== K.flat().join() && x[0].length === g.length),
  }
}])

/* ── Maps and routes ── */
const netFig = (nodes, es, title, W, H, dir) => rawFig(W, H, title, `${es.map(([a, b, c]) => { const [A, B] = [nodes[a], nodes[b]]; const d = Math.hypot(B[0] - A[0], B[1] - A[1]); const [ux, uy] = [(B[0] - A[0]) / d, (B[1] - A[1]) / d]; return `<line x1="${P1(A[0] + ux * 16)}" y1="${P1(A[1] + uy * 16)}" x2="${P1(B[0] - ux * 17)}" y2="${P1(B[1] - uy * 17)}"${dir ? ' marker-end="url(#ah)"' : ''}/>${T(P1((A[0] + B[0]) / 2 - uy * 13 - ux * 10), P1((A[1] + B[1]) / 2 + ux * 13 + 5 - uy * 10), c, 'font-size="15"')}` }).join('')}${Object.entries(nodes).map(([k, p]) => `<circle cx="${p[0]}" cy="${p[1]}" r="16"/>${T(p[0], p[1] + 5, k)}`).join('')}`)
G({ id: 'ga-map-routes', tp: 'analytical', m: 2, w: 1.5, tpl: 'ga.map', tags: ['graphs', 'counting'], basis: ['cse-2020-ga-5', 'cse-2025-2-ga-10'] }, [
  (r) => {
    // Shortest routes on a street grid, with a point to visit or a closed street.
    const [m, n] = [r.int(3, 6), r.int(2, 4)]
    const mode = r.pick(['via', 'avoid', 'closed'])
    const [a, b] = [r.int(1, m - 1), r.int(mode === 'closed' ? 0 : 1, n - (mode === 'closed' ? 0 : 1))]
    const all = C(m + n, n)
    const p = C(a + b, b)
    const q = C(m - a + n - b, n - b)
    const q2 = C(m - a - 1 + n - b, n - b)
    need(mode === 'closed' || !(a + b === 0))
    const v = { via: p * q, avoid: all - p * q, closed: all - p * q2 }[mode]
    const U = 52
    const X = (i) => 40 + i * U
    const Y = (j) => 25 + (n - j) * U
    const fig = rawFig(m * U + 80, n * U + 55, `A street map with ${m} blocks from west to east and ${n} blocks from south to north`, `${range(0, n).map((j) => range(0, m - 1).map((i) => (mode === 'closed' && i === a && j === b ? `<line x1="${X(i)}" y1="${Y(j)}" x2="${X(i + 1)}" y2="${Y(j)}" stroke-dasharray="3 6" stroke-opacity="0.5"/>${T(X(i) + U / 2, Y(j) + 7, '✕', 'font-size="18"')}` : `<line x1="${X(i)}" y1="${Y(j)}" x2="${X(i + 1)}" y2="${Y(j)}"/>`)).join('')).join('')}${range(0, m).map((i) => `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(n)}"/>`).join('')}<circle cx="${X(0)}" cy="${Y(0)}" r="5" fill="currentColor"/><circle cx="${X(m)}" cy="${Y(n)}" r="5" fill="currentColor"/>${T(X(0) - 14, Y(0) + 17, 'P')}${T(X(m) + 15, Y(n) - 5, 'Q')}${mode === 'closed' ? '' : `<circle cx="${X(a)}" cy="${Y(b)}" r="6" fill="currentColor"/>${T(X(a) + 13, Y(b) + 18, 'R')}`}`)
    const where = `${a} block${a > 1 ? 's' : ''} east and ${b} block${b === 1 ? '' : 's'} north of P`
    return {
      t: `The figure shows the streets of a town as a grid with ${m} blocks from west to east and ${n} blocks from south to north. A person walks from P at the south-west corner to Q at the north-east corner along the streets, moving only towards the east or towards the north. ${{ via: `The crossing R is ${where}. The number of different routes that pass through R is`, avoid: `The crossing R is ${where}. The number of different routes that do NOT pass through R is`, closed: `The street segment marked ✕, which runs east from the crossing ${b === 0 && a === 0 ? 'P' : `that is ${where}`}, is closed. The number of different routes that are still possible is` }[mode]}`,
      fig, mcq: num(v, mode === 'via' ? `This is ${p} × ${q}, the routes from P to R times the routes from R to Q.` : `This is ${all} − ${all - v}, all routes without those that are not allowed.`, [[all, 'This is the number of all routes without any condition.'], [mode === 'via' ? all - p * q : mode === 'avoid' ? p * q : p * q2, mode === 'via' ? 'This is the number of routes that avoid R.' : mode === 'avoid' ? 'This is the number of routes that pass through R.' : 'This is the number of routes that use the closed segment.'], [p + q, 'This adds the numbers of routes of the two parts. They must be multiplied.'], [mode === 'closed' ? all - p * q : m * n, mode === 'closed' ? 'This removes all routes through the crossing, even those that turn north there.' : 'This is the number of blocks.'], [all - p, 'This subtracts only the routes of the first part.'], [all - q, 'This subtracts only the routes of the second part.'], [all - 1, 'This removes only one route.']]),
      ap: 'A route is an order of east steps and north steps. Count orders with combinations, and multiply the counts of two parts of a route.', con: ['Lattice paths', 'Combinations'],
      st: [['Count all routes', `Every route has ${m} steps east and ${n} steps north: $\\binom{${m + n}}{${n}} = ${all}$.`], [mode === 'closed' ? 'Count the routes that use the closed segment' : 'Count the routes through R', mode === 'closed' ? `To the start of the segment: $\\binom{${a + b}}{${b}} = ${p}$. Then one step east. From its end to Q: $\\binom{${m - a - 1 + n - b}}{${n - b}} = ${q2}$. Together $${p} \\times ${q2} = ${p * q2}$.` : `From P to R: $\\binom{${a + b}}{${b}} = ${p}$. From R to Q: $\\binom{${m - a + n - b}}{${n - b}} = ${q}$. Together $${p} \\times ${q} = ${p * q}$.`], ['Give the result', mode === 'via' ? `The number of routes through R is ${v}.` : `$${all} - ${mode === 'closed' ? p * q2 : p * q} = ${v}$.`]],
      chk: () => { const w = range(0, m).map(() => Array(n + 1).fill(0)); w[0][0] = 1; for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { if (i || j) w[i][j] = (i && !(mode === 'closed' && i - 1 === a && j === b) ? w[i - 1][j] : 0) + (j ? w[i][j - 1] : 0); if (mode === 'avoid' && i === a && j === b) w[i][j] = 0 } let t = w[m][n]; if (mode === 'via') { const z = range(0, m).map(() => Array(n + 1).fill(0)); z[a][b] = w[a][b]; for (let i = a; i <= m; i++) for (let j = b; j <= n; j++) if (i !== a || j !== b) z[i][j] = (i > a ? z[i - 1][j] : 0) + (j > b ? z[i][j - 1] : 0); t = z[m][n] } return t === v },
    }
  },
  (r) => {
    // Cheapest route in a small one-way network.
    const N = { 1: [30, 110], 2: [150, 35], 3: [150, 185], 4: [290, 35], 5: [290, 185], 6: [410, 110] }
    const es = [[1, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6], ...r.sample([[2, 3], [4, 5], [2, 5], [1, 4]], 3)].map((e) => [...e, r.int(1, 12)])
    const paths = []
    const go = (v, path, c) => { if (v === 6) { paths.push([path, c]); return } for (const e of es) if (e[0] === v) go(e[1], [...path, e[1]], c + e[2]) }
    go(1, [1], 0)
    paths.sort((x, y) => x[1] - y[1])
    need(paths.length >= 5 && paths[1][1] > paths[0][1] && paths[0][0].length >= 4)
    const [best, c] = paths[0]
    const greedy = (() => { let v = 1; let t = 0; while (v !== 6) { const e = es.filter((x) => x[0] === v).sort((x, y) => x[2] - y[2])[0]; t += e[2]; v = e[1] } return t })()
    const low = Math.min(...es.filter((e) => e[0] === 1).map((e) => e[2])) + Math.min(...es.filter((e) => e[1] === 6).map((e) => e[2]))
    const nm = (p) => p.join(' → ')
    const few = [...paths].sort((x, y) => x[0].length - y[0].length || x[1] - y[1])[0]
    const u = r.pick(['The cost of travel on a road, in rupees', 'The travel time on a road, in minutes', 'The toll on a road, in rupees'])
    const what = /time/.test(u) ? 'time (in minutes)' : 'cost (in rupees)'
    return {
      t: `The figure shows the one-way roads between six places 1 to 6. ${u}, is written beside the road. The roads are ${es.map((e) => `${e[0]} → ${e[1]} (${e[2]})`).join(', ')}. The least total ${what} for going from place 1 to place 6 is`,
      fig: netFig(N, es, 'Six places joined by one-way roads with a number on each road', 440, 225, true),
      mcq: num(c, `The route ${nm(best)} has this total.`, [...(low < c && r.next() < 0.7 ? [[low, 'This adds the cheapest road out of 1 and the cheapest road into 6. These two roads do not meet.']] : []), [greedy, 'This always takes the cheapest next road, which does not lead to the best total.'], [few[1], `This is the total of ${nm(few[0])}, which has few roads but is not the cheapest.`], ...paths.slice(1).map((p) => [p[1], `This is the total of the route ${nm(p[0])}.`])]),
      ap: 'List the routes in a fixed order, or find the least total for each place in turn from the start.', con: ['Shortest route', 'Systematic listing'],
      st: [['List all routes', paths.map((p) => `- ${nm(p[0])}: $${p[0].slice(1).map((v, i) => es.find((e) => e[0] === p[0][i] && e[1] === v)[2]).join(' + ')} = ${p[1]}$`).join('\n')], ['Compare the totals', `The smallest total is ${c}, and the next one is ${paths[1][1]}.`], ['Name the best route', `The route is ${nm(best)}.`]],
      chk: () => { const d = [0, 0, 99, 99, 99, 99, 99]; for (let i = 0; i < 6; i++) for (const [a, b, w] of es) d[b] = Math.min(d[b], d[a] + w); return d[6] === c },
    }
  },
])
const DIRS = ['north', 'east', 'south', 'west']
const DN = { '0,1': 'north', '0,-1': 'south', '1,0': 'east', '-1,0': 'west', '1,1': 'north-east', '1,-1': 'south-east', '-1,1': 'north-west', '-1,-1': 'south-west' }
G({ id: 'ga-map-directions', tp: 'analytical', m: 1, w: 1.6, tpl: 'ga.map', tags: ['graphs', 'analytical-reasoning'], basis: ['cse-2025-1-ga-5', 'cse-2017-2-ga-58'] }, [
  (r) => {
    const T3 = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25]]
    const k = r.int(3, 4)
    let d = r.int(0, 3)
    const start = d
    const legs = []
    let [x, y] = [0, 0]
    const pts = [[0, 0]]
    for (let i = 0; i < k; i++) {
      const L = r.int(2, 24)
      const tn = i ? r.pick(['right', 'left']) : null
      if (tn) d = (d + (tn === 'right' ? 1 : 3)) % 4
      x += [0, 1, 0, -1][d] * L
      y += [1, 0, -1, 0][d] * L
      legs.push({ L, tn, d })
      pts.push([x, y])
    }
    const [ax, ay] = [Math.abs(x), Math.abs(y)]
    const t3 = T3.find((q) => q[0] === Math.min(ax, ay) && q[1] === Math.max(ax, ay))
    need(t3)
    const nm = r.pick(['Asha', 'Bilal', 'Chitra', 'Dev', 'Gita', 'Irfan', 'Kiran', 'Latha', 'Omar', 'Sara'])
    const unit = r.pick(['km', 'm'])
    const tot = sum(legs.map((l) => l.L))
    const dir = DN[`${Math.sign(x)},${Math.sign(y)}`]
    const opp = DN[`${-Math.sign(x)},${-Math.sign(y)}`]
    const story = `${nm} walks ${legs[0].L} ${unit} towards the ${DIRS[start]}${legs.slice(1).map((l, i) => `, ${i === legs.length - 2 ? 'and then ' : ''}turns ${l.tn} and walks ${l.L} ${unit}`).join('')}.`
    const st = [['Follow the walk', legs.map((l, i) => `- ${l.L} ${unit} ${DIRS[l.d]}, now at (${pts[i + 1].join(', ')})`).join('\n')], ['Find the net movement', `Take east as $x$ and north as $y$. The net movement is ${ax} ${unit} ${x > 0 ? 'east' : 'west'} and ${ay} ${unit} ${y > 0 ? 'north' : 'south'}.`]]
    const base = { ap: 'Follow the walk step by step and note the direction after every turn. Then add the movements along east-west and north-south.', con: ['Directions', 'Pythagoras theorem'] }
    if (r.bool()) return { ...base, t: `${story} The straight-line distance (in ${unit}) from the starting point is now`, mcq: num(t3[2], `The net movements ${ax} and ${ay} are the sides of a right triangle.`, [[ax + ay, 'This adds the two net movements. The straight line is shorter.'], [tot, 'This is the whole length of the walk.'], [Math.max(ax, ay), 'This is the net movement along one direction only.'], [Math.min(ax, ay), 'This is the net movement along the other direction only.'], [Math.abs(ax - ay), 'This subtracts movements that are at right angles.']]), st: [...st, ['Find the distance', `$\\sqrt{${ax}^2 + ${ay}^2} = \\sqrt{${ax * ax + ay * ay}} = ${t3[2]}$ ${unit}.`]], chk: () => Math.hypot(x, y) === t3[2] }
    const ds = ['north-east', 'south-east', 'south-west', 'north-west']
    return { ...base, t: `${story} In which direction from the starting point is ${nm} now?`, mcq: { c: [dir[0].toUpperCase() + dir.slice(1), 'The net movement points this way.'], w: ds.filter((q) => q !== dir).map((q) => [q[0].toUpperCase() + q.slice(1), q === opp ? 'This is the direction of the starting point as seen from the end of the walk.' : 'One of the two parts of the net movement is in the opposite direction.']) }, st: [...st, ['Name the direction', `${ax} ${unit} ${x > 0 ? 'east' : 'west'} and ${ay} ${unit} ${y > 0 ? 'north' : 'south'} is towards the ${dir}.`]], chk: () => ds.includes(dir) }
  },
  (r) => {
    // Which statement about a map is right?
    const N = r.sample(['P', 'Q', 'R', 'S', 'T', 'U'], 5)
    const grid = r.sample(range(0, 5).flatMap((i) => range(0, 3).map((j) => [i, j])), 5)
    const at = Object.fromEntries(N.map((n, i) => [n, grid[i]]))
    const up = r.int(0, 3) // direction in which north points on the page: up, right, down, left
    const rel = (a, b) => { let [dx, dy] = [at[a][0] - at[b][0], at[b][1] - at[a][1]]; for (let i = 0; i < up; i++) [dx, dy] = [-dy, dx]; return DN[`${Math.sign(dx)},${Math.sign(dy)}`] }
    // Turning north to the right by one quarter: a page vector (1, 0) means north.
    const prs = N.flatMap((a) => N.filter((b) => b !== a).map((b) => [a, b])).filter(([a, b]) => at[a][0] !== at[b][0] && at[a][1] !== at[b][1])
    need(prs.length >= 6)
    const [c, ...o] = r.shuffle(uniqBy(prs, (p) => [...p].sort().join()))
    need(o.length >= 3)
    const DS = ['north-east', 'south-east', 'south-west', 'north-west']
    const truth = rel(...c)
    const say = (p, d) => `${p[0]} is ${d} of ${p[1]}`
    const w = o.slice(0, 3).map((p) => { const t = rel(...p); const d = r.pick(DS.filter((x) => x !== t)); return [say(p, d), `On the map, ${p[0]} is ${t} of ${p[1]}.`] })
    const pg0 = ['the top', 'the right side', 'the bottom', 'the left side'][up]
    const [x0, y0] = [365, 100]
    const v = [[0, -34], [34, 0], [0, 34], [-34, 0]][up]
    const [dx, dy] = [at[c[0]][0] - at[c[1]][0], at[c[1]][1] - at[c[0]][1]]
    return {
      t: `According to the map shown in the figure, which one of the following statements is correct?\n\nNote: The arrow shows north. The dots mark the villages ${[...N].sort().join(', ')}.`,
      fig: rawFig(420, 215, `A map with five villages. North points to ${pg0}. ${N.map((n) => `${n} at column ${at[n][0] + 1}, row ${at[n][1] + 1}`).join('; ')}`, `<rect x="15" y="12" width="295" height="190" stroke-opacity="0.4"/>${N.map((n) => { const [i, j] = at[n]; const [px, py] = [42 + i * 47, 42 + j * 43]; return `<circle cx="${px}" cy="${py}" r="4.5" fill="currentColor"/>${T(px + 14, py + 5, n)}` }).join('')}<line x1="${x0 - v[0]}" y1="${y0 - v[1]}" x2="${x0 + v[0]}" y2="${y0 + v[1]}" stroke-width="2.4" marker-end="url(#ah)"/>${T(x0 + v[0] * 1.45, y0 + v[1] * 1.45 + 5, 'N')}`),
      mcq: { c: [say(c, truth), 'The positions on the map agree with this.'], w },
      ap: 'Read the north arrow first. It need not point to the top of the page. Then compare the two villages of each statement.', con: ['Reading a map', 'Compass directions'],
      st: [['Fix the directions on the page', `North points to ${pg0} of the page. So east points to ${['the right side', 'the bottom', 'the left side', 'the top'][up]}, south to ${['the bottom', 'the left side', 'the top', 'the right side'][up]} and west to ${['the left side', 'the top', 'the right side', 'the bottom'][up]}.`], ['Test the correct statement', `On the page, ${c[0]} is to the ${dx > 0 ? 'right' : 'left'} of ${c[1]} and ${dy > 0 ? 'above' : 'below'} it. With this north arrow, that is ${truth}.`], ['Reject the others', w.map((x) => `- ${x[0]}: wrong. ${x[1]}`).join('\n')]],
      pit: ['Do not assume that north is at the top of the map.'],
      // Independent: components of the page vector along the page directions of north and east.
      chk: () => { const nv = [[0, 1], [1, 0], [0, -1], [-1, 0]][up]; const ev = [[1, 0], [0, -1], [-1, 0], [0, 1]][up]; const p = [dx, dy]; const [n1, e1] = [p[0] * nv[0] + p[1] * nv[1], p[0] * ev[0] + p[1] * ev[1]]; return `${n1 > 0 ? 'north' : 'south'}-${e1 > 0 ? 'east' : 'west'}` === truth },
    }
  },
])
/* A round trip that visits every city once. */
const LAY = [[[60, 14], [106, 48], [88, 100], [32, 100], [14, 48], [60, 60]], [[14, 16], [60, 16], [106, 16], [14, 92], [60, 92], [106, 92]], [[60, 10], [106, 40], [106, 84], [60, 108], [14, 84], [14, 40], [60, 58]]]
const crossing = (P, [a, b], [c, d]) => { if (new Set([a, b, c, d]).size < 4) return false; const o = (p, q, z) => Math.sign((q[0] - p[0]) * (z[1] - p[1]) - (q[1] - p[1]) * (z[0] - p[0])); return o(P[a], P[b], P[c]) !== o(P[a], P[b], P[d]) && o(P[c], P[d], P[a]) !== o(P[c], P[d], P[b]) }
const through = (P, [a, b]) => P.some((z, i) => i !== a && i !== b && Math.abs((P[b][0] - P[a][0]) * (z[1] - P[a][1]) - (P[b][1] - P[a][1]) * (z[0] - P[a][0])) < 15 * Math.hypot(P[b][0] - P[a][0], P[b][1] - P[a][1]) && Math.min(P[a][0], P[b][0]) - 1 <= z[0] && z[0] <= Math.max(P[a][0], P[b][0]) + 1 && Math.min(P[a][1], P[b][1]) - 1 <= z[1] && z[1] <= Math.max(P[a][1], P[b][1]) + 1)
function mapGraph(r) {
  const P0 = r.pick(LAY)
  const n = P0.length
  const E = []
  const pool0 = r.shuffle(range(0, n - 1).flatMap((a) => range(a + 1, n - 1).map((b) => [a, b])))
  const m = r.int(n, n + 3)
  for (const e of pool0) if (E.length < m && !through(P0, e) && !E.some((f) => crossing(P0, e, f))) E.push(e)
  const nb = range(0, n - 1).map((v) => E.filter((e) => e.includes(v)).map((e) => (e[0] === v ? e[1] : e[0])))
  const parts = (cut) => { const S1 = new Set(range(0, n - 1).filter((v) => !cut.includes(v))); let c = 0; while (S1.size) { c++; const q = [S1.values().next().value]; S1.delete(q[0]); while (q.length) for (const z of nb[q.pop()]) if (S1.delete(z)) q.push(z) } return c }
  if (parts([]) !== 1) return null
  let cyc = null
  const go = (path) => { if (cyc) return; if (path.length === n) { if (nb[path.at(-1)].includes(path[0])) cyc = path; return } for (const z of nb[path.at(-1)]) if (!path.includes(z)) go([...path, z]) }
  go([0])
  const one = nb.findIndex((x) => x.length === 1)
  let cut = null
  for (let k = 1; k <= 3 && !cut; k++) for (let b = 0; b < 2 ** n && !cut; b++) { const c = range(0, n - 1).filter((v) => b >> v & 1); if (c.length === k && parts(c) > k) cut = [c, parts(c)] }
  return { P0, E, n, cyc, one, cut }
}
G({ id: 'ga-map-tour', tp: 'analytical', m: 2, w: 1.2, tpl: 'ga.map', tags: ['graphs', 'hamiltonian'], basis: ['cse-2026-2-ga-8'] }, [(r) => {
  const yes = r.bool()
  const n = r.pick([6, 7])
  const got = [[], []]
  for (let i = 0; i < 400 && (got[1].length < (yes ? 1 : 3) || got[0].length < (yes ? 3 : 1)); i++) {
    const g = mapGraph(r)
    if (!g || g.n !== n || (!g.cyc && !g.cut)) continue
    // Not only dead ends: at most one graph with a city on a single road.
    if (!g.cyc && g.one >= 0 && (!yes || got[0].some((x) => x.one >= 0))) continue
    got[g.cyc ? 1 : 0].push(g)
  }
  const [bad, good] = got
  need(good.length >= (yes ? 1 : 3) && bad.length >= (yes ? 3 : 1))
  const L = 'abcdefg'
  const pic = (g) => `<g transform="translate(4 2)">${g.E.map(([a, b]) => `<line x1="${g.P0[a][0]}" y1="${g.P0[a][1]}" x2="${g.P0[b][0]}" y2="${g.P0[b][1]}"/>`).join('')}${g.P0.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="10" style="fill: var(--paper, #fff)"/>${T(p[0], p[1] + 5, L[i], 'font-size="14"')}`).join('')}</g>`
  const set = (c) => (c.length === 1 ? `city ${L[c[0]]}` : `the cities ${c.slice(0, -1).map((x) => L[x]).join(', ')} and ${L[c.at(-1)]}`)
  const why = (g) => (g.cyc ? `The trip ${[...g.cyc, g.cyc[0]].map((x) => L[x]).join(' – ')} works.` : g.one >= 0 ? `City ${L[g.one]} has only one highway. She could enter it but not leave it by another road.` : `Without ${set(g.cut[0])}, the other cities fall into ${g.cut[1]} separate groups. A round trip can pass between groups only through ${g.cut[0].length === 1 ? 'that one city' : `those ${g.cut[0].length} cities`}, and each may be used only once, so it cannot visit ${g.cut[1] === 2 ? 'both' : `all ${g.cut[1]}`} groups.`)
  const items = yes ? [good[0], ...bad.slice(0, 3)] : [bad[0], ...good.slice(0, 3)]
  const ch = choose(r, items.map((g) => [pic(g), why(g), g]))
  const all = ch.datas
  return {
    t: `The panels P, Q, R and S show four intercity highway systems. In each, the ${n} circles are cities and the line segments between them are highways. A salesperson wants to start from a city, visit each of the remaining cities exactly once, and finally return to the city from which she started.\n\nIn which one of the panels is such a trip ${yes ? 'possible' : 'NOT possible'}?`,
    fig: panels(ch.pics, 128, 122, `Four highway maps. ${all.map((g, i) => `Panel ${PAN[i]}: ${g.E.map((e) => L[e[0]] + L[e[1]]).join(', ')}`).join('; ')}`), mcq: ch.mcq,
    ap: 'Look for a closed trip in each map. If none is found, look for a few cities whose removal breaks the map into more pieces than cities removed.', con: ['Round trip through all cities', 'Hamiltonian cycle'],
    st: [['Use two simple tests', 'A round trip enters and leaves every city by two different highways. If $k$ cities are removed, a round trip breaks into at most $k$ pieces, so the map may not fall into more than $k$ pieces.'], ['Check the panels', all.map((g, i) => `- Panel ${PAN[i]}: ${why(g)}`).join('\n')], ['State the answer', `The trip is ${yes ? 'possible only' : 'impossible only'} in Panel ${ch.right}.`]],
    chk: () => all.filter((g) => !!g.cyc === yes).length === 1,
  }
}])
