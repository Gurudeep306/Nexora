import { count, scene } from '../scene'
import { at, cross, minus, paren, plane, pointsOf, sq, type Pt } from './plane'

/*
 * Geometry: an everyday scene for each lesson, shown before its algorithm.
 */

/* ── Vectors: a treasure map ── */

export const geoTreasure = scene({
  id: 'geo-treasure',
  title: 'A treasure map',
  blurb: 'Each line of the map says how far to go east and how far to go north. Going west or south is a negative number. Where do you end up?',
  legend: { active: 'you', window: 'your steps, and all of them as one arrow' },
  inputs: [{ name: 'walks', label: 'Walks ("east north", comma separated)', type: 'string', default: '3 1, 1 3, -2 2', hint: '2 to 4 walks, from −4 to 4' }],
  pseudo: `
start at (0, 0)                               // @init
for each walk (east, north)
  add east to x, and north to y               // @walk
all walks added up: one single arrow          // @sum`,
  run: (t, { walks }) => {
    const ws = pointsOf(walks, 'Walks', { min: 2, max: 4, lo: -4, hi: 4, repeats: true })
    const P: Pt[] = [{ name: 'O', x: 0, y: 0 }]
    ws.forEach((w, i) => P.push({ name: 'ABCD'[i], x: P[i].x + w.x, y: P[i].y + w.y }))
    if (new Set(P.map(at)).size !== P.length) throw new Error('With these walks you come to the same place twice. Change one of them.')
    const G = plane(t, 'map', P, 'the map, north is up', [], { directed: true })
    G.role('O', 'active')
    t.step('init', 'You stand at O. The points show where the walks will take you.', { x: 0, y: 0 })
    ws.forEach((w, i) => {
      G.addEdge(P[i].name, P[i + 1].name)
      G.clear()
      for (let k = 0; k < i; k++) G.edgeRole(P[k].name, P[k + 1].name, 'window')
      G.edgeRole(P[i].name, P[i + 1].name, 'active').role(P[i + 1].name, 'active')
      t.step('walk', `Walk ${i + 1}: ${count(Math.abs(w.x), 'step')} ${w.x < 0 ? 'west' : 'east'}, ${Math.abs(w.y)} ${w.y < 0 ? 'south' : 'north'}. ${minus(P[i].x)} + ${paren(w.x)} = ${minus(P[i + 1].x)}, and ${minus(P[i].y)} + ${paren(w.y)} = ${minus(P[i + 1].y)}. You are at ${P[i + 1].name} ${at(P[i + 1])}.`, { x: P[i + 1].x, y: P[i + 1].y })
    })
    const E = P[P.length - 1]
    G.edges = []
    G.clear()
    G.addEdge('O', E.name)
    G.edgeRole('O', E.name, 'window').role(E.name, 'active')
    t.step('sum', `All walks together are one arrow, ${at(E)}. No angle and no root was needed. Even the length can wait: its square is ${paren(E.x)}² + ${paren(E.y)}² = ${sq(P[0], E)}, a whole number.`, { x: E.x, y: E.y })
  },
})

/* ── Cross product: which side of the road? ── */

export const geoRoadSide = scene({
  id: 'geo-road-side',
  title: 'Which side of the road is the house on?',
  blurb: 'You drive from A to B. A house on the left gets its letters from the left postbox. One small calculation tells the side.',
  legend: { active: 'this house', window: 'left', found: 'right' },
  inputs: [{ name: 'houses', label: 'Houses ("x y", comma separated)', type: 'string', default: '1 5, 4 0, 5 7, 7 1', hint: 'Up to 6, from 0 to 7. The road goes from (0, 1) to (8, 5).' }],
  pseudo: `
the road goes from A to B                       // @init
for each house P
  number = road east × P north − road north × P east // @side
  above 0: left. below 0: right. 0: on the road
every house knows its side                      // @done`,
  run: (t, { houses }) => {
    const A: Pt = { name: 'A', x: 0, y: 1 }
    const B: Pt = { name: 'B', x: 8, y: 5 }
    const H = pointsOf(houses, 'Houses', { min: 1, max: 6, lo: 0, hi: 7, names: 'PQRSTU' })
    if (H.some((h) => sq(h, A) === 0)) throw new Error('One house stands exactly on A. Move it.')
    const G = plane(t, 'map', [A, B, ...H], 'the road from A to B', [{ from: 'A', to: 'B' }], { directed: true, notes: false })
    const side: Record<string, number> = {}
    const paint = () => {
      G.clear()
      G.edgeRole('A', 'B', 'window')
      for (const n in side) G.role(n, side[n] > 0 ? 'window' : side[n] < 0 ? 'found' : 'compare')
    }
    paint()
    t.step('init', 'From A the road runs 8 to the east and 4 to the north. You see at once who lives on the left. How does a program see it?', {})
    for (const h of H) {
      const v = cross(A, B, h)
      side[h.name] = v
      paint()
      G.role(h.name, 'active')
      t.step('side', `${h.name} is ${minus(h.x - A.x)} east and ${minus(h.y - A.y)} north of A. 8 × ${paren(h.y - A.y)} − 4 × ${paren(h.x - A.x)} = ${minus(v)}. ${v > 0 ? 'Above 0, so it is on the left.' : v < 0 ? 'Below 0, so it is on the right.' : 'Exactly 0: it stands on the line of the road.'}`, { number: v })
    }
    paint()
    const n = Object.values(side)
    t.step('done', `${n.filter((v) => v > 0).length} on the left, ${n.filter((v) => v < 0).length} on the right${n.includes(0) ? `, ${n.filter((v) => v === 0).length} on the line` : ''}. Two multiplications for each, all in whole numbers, and no slope to divide by.`, {})
  },
})

/* ── Segments: can the two friends see each other? ── */

const WALLS: [Pt, Pt][] = [
  [{ name: 'C', x: 0, y: 6 }, { name: 'D', x: 2, y: 8 }],
  [{ name: 'E', x: 3, y: 0 }, { name: 'F', x: 3, y: 5 }],
  [{ name: 'G', x: 8, y: 7 }, { name: 'H', x: 8, y: 1 }],
]

export const geoSight = scene({
  id: 'geo-sight',
  title: 'Can they see each other?',
  blurb: 'Ana stands at A, Ben at B, and there are three walls. A wall is in the way if it separates them, and their line of sight separates the ends of the wall.',
  legend: { active: 'the wall checked now', window: 'the line of sight', removed: 'in the way', found: 'not in the way' },
  inputs: [
    { name: 'ana', label: 'Ana at ("x y")', type: 'string', default: '0 2', hint: 'From 0 to 8' },
    { name: 'ben', label: 'Ben at ("x y")', type: 'string', default: '6 4', hint: 'From 0 to 8' },
  ],
  pseudo: `
draw the line of sight                          // @init
for each wall
  both ends on one side of the line: harmless   // @one
  both people on one side of the wall: harmless // @two
  otherwise the wall is in the way              // @block
no wall is in the way: they see each other      // @done`,
  run: (t, { ana, ben }) => {
    const A = { ...pointsOf(ana, 'Ana', { max: 1, lo: 0, hi: 8 })[0], name: 'A' }
    const B = { ...pointsOf(ben, 'Ben', { max: 1, lo: 0, hi: 8 })[0], name: 'B' }
    const ends = WALLS.flat()
    if (sq(A, B) === 0) throw new Error('Ana and Ben need two different places.')
    for (const p of [A, B]) if (ends.some((e) => sq(e, p) === 0)) throw new Error('That place is the end of a wall. Choose another one.')
    const G = plane(t, 'yard', [A, B, ...ends], 'the yard from above', [{ from: 'A', to: 'B' }, ...WALLS.map(([p, q]) => ({ from: p.name, to: q.name }))], { notes: false })
    const state: ('found' | 'removed')[] = []
    const paint = (i?: number) => {
      G.clear()
      G.edgeRole('A', 'B', 'window')
      state.forEach((s, k) => G.edgeRole(WALLS[k][0].name, WALLS[k][1].name, s))
      if (i !== undefined) G.edgeRole(WALLS[i][0].name, WALLS[i][1].name, 'active')
    }
    paint()
    t.step('init', 'The line of sight runs from A to B. Three walls stand in the yard: C–D, E–F and G–H.', { blocked: 0 })
    const s = (o: Pt, p: Pt, q: Pt) => Math.sign(cross(o, p, q))
    WALLS.forEach(([p, q], i) => {
      const blocked = () => state.filter((x) => x === 'removed').length
      const w = `${p.name}–${q.name}`
      paint(i)
      if (s(A, B, p) * s(A, B, q) > 0) {
        t.step('one', `Wall ${w}: both ends lie on the same side of the line of sight. It cannot be in the way.`, { blocked: blocked() })
        state.push('found')
      } else if (s(p, q, A) * s(p, q, B) > 0) {
        t.step('two', `Wall ${w}: the line passes between its ends if you make it longer. But Ana and Ben are on the same side of the wall, so it does not stand between them.`, { blocked: blocked() })
        state.push('found')
      } else {
        t.step('block', `Wall ${w}: its ends lie on different sides of the line (or on it), and Ana and Ben are on different sides of the wall. It is in the way.`, { blocked: blocked() + 1 })
        state.push('removed')
      }
    })
    paint()
    const n = state.filter((x) => x === 'removed').length
    t.step('done', n ? `${count(n, 'wall')} in the way, so they cannot see each other. Only the question "which side?" was asked, four times for a wall at most.` : 'No wall is in the way. They see each other.', { blocked: n })
  },
})

/* ── Area: strips down to the road ── */

export const geoStrips = scene({
  id: 'geo-strips',
  title: 'Measuring a field from the road below',
  blurb: 'Walk round the field. Under each side lies a strip of land that reaches down to the road (y = 0). Going to the right takes the strip away, and going to the left adds it.',
  legend: { active: 'the side you walk now', window: 'added', removed: 'taken away' },
  inputs: [{ name: 'field', label: 'Corners, anticlockwise ("x y", comma separated)', type: 'string', default: '1 2, 6 1, 7 5, 3 6', hint: '3 to 6 corners, from 0 to 8' }],
  pseudo: `
sum = 0                                          // @init
for each side, round the field
  strip = way to the left × middle height        // @strip
  going to the right makes it negative
  add it to the sum
the sum is the area of the field                 // @done`,
  run: (t, { field }) => {
    const P = pointsOf(field, 'Corners', { min: 3, max: 6, lo: 0, hi: 8 })
    const sides = P.map((p, i) => [p, P[(i + 1) % P.length]] as const)
    const G = plane(t, 'field', P, 'the field, with the road at y = 0', sides.map(([a, b]) => ({ from: a.name, to: b.name })), { directed: true })
    t.step('init', 'A field with slanted sides. A strip below a side is easy to measure: its width times its height in the middle.', { sum: 0 })
    let sum = 0
    const done: [string, string, number][] = []
    const paint = () => {
      G.clear()
      for (const [a, b, s] of done) G.edgeRole(a, b, s < 0 ? 'removed' : 'window')
    }
    for (const [a, b] of sides) {
      const s = ((a.x - b.x) * (a.y + b.y)) / 2
      sum += s
      paint()
      G.edgeRole(a.name, b.name, 'active').role(b.name, 'active')
      t.step('strip', `From ${a.name} to ${b.name}: ${a.x === b.x ? 'straight up or down, so there is no strip.' : `${Math.abs(a.x - b.x)} to the ${b.x > a.x ? 'right' : 'left'}, middle height (${a.y} + ${b.y}) / 2 = ${(a.y + b.y) / 2}. ${b.x > a.x ? `Take away ${-s}.` : `Add ${s}.`}`} Sum: ${minus(sum)}.`, { sum })
      done.push([a.name, b.name, s])
    }
    paint()
    t.step('done', `${Math.abs(sum)}. The land between the field and the road was added once under the upper sides, and taken away once under the lower ones. Only the field is left.${sum < 0 ? ' (The sum is negative because these corners go clockwise.)' : ''}`, { sum })
  },
})

/* ── Convex hull: which pairs carry the fence? ── */

export const geoFencePairs = scene({
  id: 'geo-fence-pairs',
  title: 'Which pairs of trees carry the fence?',
  blurb: 'A fence goes round all the trees. A straight piece between two trees belongs to it exactly when all the other trees stand on one side of it. So test each pair.',
  legend: { active: 'the pair tested now', window: 'a piece of the fence', removed: 'trees on both sides' },
  inputs: [{ name: 'trees', label: 'Trees ("x y", comma separated)', type: 'string', default: '1 1, 6 0, 7 5, 3 6, 4 3', hint: '4 or 5 trees, from 0 to 8' }],
  pseudo: `
for each pair of trees
  all others on one side: a piece of the fence   // @yes
  others on both sides: no                       // @no
the pieces close to a fence                      // @done`,
  run: (t, { trees }) => {
    const P = pointsOf(trees, 'Trees', { min: 4, max: 5, lo: 0, hi: 8 })
    const G = plane(t, 'trees', P, 'the trees from above', [], { notes: false })
    const fence: [string, string][] = []
    let looks = 0
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++) {
        const [a, b] = [P[i], P[j]]
        const rest = P.filter((p) => p !== a && p !== b)
        const left = rest.filter((p) => cross(a, b, p) > 0).map((p) => p.name)
        const right = rest.filter((p) => cross(a, b, p) < 0).map((p) => p.name)
        looks += rest.length
        const ok = !left.length || !right.length
        G.edges = []
        G.clear()
        for (const [x, y] of fence) {
          G.addEdge(x, y)
          G.edgeRole(x, y, 'window')
        }
        G.addEdge(a.name, b.name)
        G.edgeRole(a.name, b.name, ok ? 'active' : 'removed')
        G.role(a.name, 'active')
        if (ok) fence.push([a.name, b.name])
        t.step(ok ? 'yes' : 'no', ok ? `${a.name}–${b.name}: all the others are on one side. A piece of the fence.` : `${a.name}–${b.name}: ${left.join(', ')} on one side, ${right.join(', ')} on the other. No.`, { checks: looks })
      }
    G.edges = []
    G.clear()
    for (const [x, y] of fence) {
      G.addEdge(x, y)
      G.edgeRole(x, y, 'window')
    }
    t.step('done', `${count(fence.length, 'piece')}. It works, but ${P.length} trees took ${looks} checks. With 1,000 trees there are about 500,000 pairs and 1,000 looks for each: half a billion.`, { checks: looks })
  },
})

export const scenes = [geoTreasure, geoRoadSide, geoSight, geoStrips, geoFencePairs]
