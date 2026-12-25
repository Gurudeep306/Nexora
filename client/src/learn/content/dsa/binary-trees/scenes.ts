import type { TTree } from '../../../engine/tracer'
import { trace } from '../../../engine/tracer'
import { rint } from '../../../algorithms/util'
import { count, scene } from '../plan-scene'

/* Binary trees — one everyday scene per lesson: the problem, played on real values. */

type Shape = [string, Shape?, Shape?] | undefined

/** Builds a small binary tree from nested tuples; returns the root and the ids by name. */
function grow(T: TTree, shape: Shape) {
  const ids: Record<string, string> = {}
  const go = (s: Shape): string | null => {
    if (!s) return null
    const id = T.node(s[0])
    ids[s[0]] = id
    ;[s[1], s[2]].forEach((c, i) => {
      const k = go(c)
      if (k) T.setChild(id, i, k)
    })
    return id
  }
  const root = go(shape)!
  T.setRoot(root)
  return { root, ids }
}

const park = scene({
  id: 'bt-scene-park',
  title: 'See every place in the park, and find the way back',
  blurb: 'Paths only lead away from the gate. A list of open turnings brings you back.',
  legend: { active: 'you are here', done: 'seen', compare: 'the turning you come back to' },
  plan: `
start at the gate                              // @start
at a fork: note it, take the left path         // @left
no path on: you are stuck, look at the notes   // @back
go back to the newest note, take its right path // @right
no notes left: everything is seen              // @done`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'the park', binary: true })
      const { root } = grow(T, ['Gate', ['Pond', ['Fish'], ['Duck']], ['Cave', ['Bats'], ['Owls']]])
      const S = t.stack('S', 'forks with a right path left')
      T.role(root, 'active')
      t.step('start', 'You stand at the gate and want to see everything. No path in this park leads backwards by itself.')
      const seen: string[] = []
      const go = (id: string) => {
        const name = String(T.v(id))
        const l = T.left(id)
        const r = T.right(id)
        T.keep('done').role(id, 'active')
        seen.push(name)
        if (l && r) {
          S.push(name)
          t.step('left', `${name}: two paths. Write "${name}" down, because its right path is still open, and go left.`)
          T.role(id, 'done')
          go(l)
          S.pop()
          T.keep('done').role(id, 'compare').role(r, 'active')
          t.step('right', `The newest note says ${name}. Cross it out and take its right path, to ${T.v(r)}.`)
          T.role(id, 'done')
          go(r)
        } else {
          t.step(S.length ? 'back' : 'done', S.length ? `${name}: the path ends here. The notes tell you where a turning is still open.` : `${name}, and no note is left. All ${seen.length} places are seen, in the order ${seen.join(', ')}.`)
          T.role(id, 'done')
        }
      }
      go(root)
    }),
})

const alarm = scene({
  id: 'bt-scene-alarm',
  title: 'Pass on the alarm, row by row',
  blurb: 'Everybody who has been told tells the two people below. Who hears it when?',
  legend: { active: 'tells the others now', compare: 'has just been told', done: 'finished' },
  plan: `
the head knows; put the head in the line       // @start
take the first person in the line
  tell the two below, they join at the back    // @tell
  nobody is below                              // @none
the line is empty: everybody knows             // @done`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'who tells whom', binary: true })
      const { root } = grow(T, ['Meera', ['Ravi', ['Om'], ['Ila']], ['Sana', undefined, ['Dev']]])
      const Q = t.queue('Q', 'the line: told, but has not passed it on')
      const line: [string, number][] = [[root, 0]]
      Q.push('Meera')
      T.role(root, 'compare')
      t.step('start', 'Meera hears the alarm first, at minute 0.', { minute: 0 })
      while (line.length) {
        const [id, row] = line.shift()!
        Q.pop()
        T.keep('done').role(id, 'active')
        const kids = [T.left(id), T.right(id)].filter((k): k is string => !!k)
        for (const k of kids) {
          line.push([k, row + 1])
          Q.push(String(T.v(k)))
          T.role(k, 'compare')
        }
        t.step(kids.length ? 'tell' : 'none', kids.length ? `${T.v(id)} is first in the line and tells ${kids.map((k) => T.v(k)).join(' and ')} at minute ${row + 1}. They join at the back, behind everybody told earlier.` : `${T.v(id)} has nobody below.`, { minute: kids.length ? row + 1 : row })
        T.role(id, 'done')
      }
      T.keep('done')
      t.step('done', 'Everybody knows after 2 minutes. The line kept the rows in order: nobody in row 2 was served before row 1 was finished.', { minute: 2 })
    }),
})

const cup = scene({
  id: 'bt-scene-cup',
  title: 'How many rounds until there is a champion?',
  blurb: 'A knockout cup. A match can start one round after the later of its two feeders.',
  legend: { active: 'worked out now', compare: 'the two answers it needs', done: 'known' },
  plan: `
a team without a match has played 0 rounds     // @team
a match asks both sides for their rounds
  rounds = the larger answer + 1               // @match
the final's answer is the height of the tree   // @final`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'F final, S1 and S2 semi-finals, M match', binary: true })
      const { root, ids } = grow(T, ['F', ['S1', ['M', ['A'], ['B']], ['C']], ['S2', ['D'], ['E']]])
      for (const n of 'ABCDE') T.note(ids[n], '0').role(ids[n], 'done')
      t.step('team', 'Five teams. A team has played 0 rounds before its first match. C, D and E start one round later than A and B.')
      const go = (id: string): number => {
        const l = T.left(id)
        const r = T.right(id)
        if (!l || !r) return 0
        const a = go(l)
        const b = go(r)
        const h = Math.max(a, b) + 1
        T.keep('done').role(l, 'compare').role(r, 'compare').role(id, 'active').note(id, String(h))
        t.step(id === root ? 'final' : 'match', id === root ? `The final: one side needs ${a} rounds, the other ${b}. It has to wait for the longer side: ${Math.max(a, b)} + 1 = ${h}. The cup takes ${h} rounds.` : `${T.v(id) === 'M' ? 'Match M' : `Semi-final ${T.v(id)}`}: its two sides say ${a} and ${b}. The later one decides: ${Math.max(a, b)} + 1 = ${h}.`)
        T.role(l, 'done').role(r, 'done').role(id, 'done')
        return h
      }
      go(root)
    }),
})

const villages = scene({
  id: 'bt-scene-villages',
  title: 'Which two villages are farthest apart?',
  blurb: 'Every trip climbs to one highest village and goes down again. Try each village as that point.',
  legend: { active: 'the highest point tried now', window: 'the longest trip through it', done: 'finished' },
  plan: `
for each village, from the bottom up
  left arm = longest way down on the left
  right arm = longest way down on the right
  trip through it = left arm + right arm       // @trip
the longest trip wins, wherever it turns       // @best`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'villages and roads, each road 1 km', binary: true })
      const { root } = grow(T, ['A', ['B', ['C', ['E', ['H']]], ['D', undefined, ['F', undefined, ['G']]]], ['K']])
      let best = 0
      let where = ''
      let route: string[] = []
      const go = (id: string): string[] => {
        const l = T.left(id)
        const r = T.right(id)
        const L = l ? go(l) : []
        const R = r ? go(r) : []
        const trip = L.length + R.length
        if (l || r) {
          T.clear().role(id, 'active')
          if (trip > best) {
            best = trip
            where = String(T.v(id))
            route = [...[...L].reverse(), id, ...R]
          }
          t.step('trip', `Turn at ${T.v(id)}: ${L.length} km down on the left, ${R.length} km on the right. The trip is ${trip} km. To the village above it can offer only the longer arm, ${Math.max(L.length, R.length)}.`, { longest: best })
        }
        return [id, ...(L.length >= R.length ? L : R)]
      }
      go(root)
      T.clear()
      for (const id of route) T.role(id, 'done')
      T.role(route[0], 'compare').role(route[route.length - 1], 'compare')
      t.step('best', `The longest trip is ${best} km, from ${T.v(route[0])} to ${T.v(route[route.length - 1])}. It turns at ${where}, not at the top of the map. That is why every village must be tried.`, { longest: best })
    }),
})

const photo = scene({
  id: 'bt-scene-photo',
  title: 'A family photo taken from the right side',
  blurb: 'In each row the person farthest right hides all the others.',
  legend: { active: 'seen by the camera', dim: 'hidden' },
  plan: `
for each row, from the oldest down
  line the row up from left to right
  only the last one is seen                    // @see
the photo shows one person per row             // @done`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'the family, camera on the right', binary: true })
      const { root } = grow(T, ['Dadi', ['Asha', ['Om'], ['Ila', ['Tia']]], ['Ravi', ['Dev']]])
      const P = t.array('P', [], { label: 'in the photo' })
      let row = [root]
      let r = 0
      while (row.length) {
        const last = row[row.length - 1]
        const keep = row.map((k) => String(T.v(k)))
        for (const id of row) T.role(id, 'dim')
        T.role(last, 'active')
        P.push(String(T.v(last)))
        t.step('see', row.length > 1 ? `Row ${r}: ${keep.join(', ')}. ${T.v(last)} stands farthest right and hides the rest.` : `Row ${r}: only ${T.v(last)}${r === 3 ? ', who stands under the left side. Nobody in this row is farther right, so the camera still sees the face' : ''}.`)
        T.role(last, 'done')
        row = row.flatMap((id) => [T.left(id), T.right(id)]).filter((k): k is string => !!k)
        r++
      }
      t.step('done', `The photo shows ${P.values().join(', ')}. Following only the right-hand links would have missed Tia. Going row by row does not.`)
    }),
})

const trek = scene({
  id: 'bt-scene-trek',
  title: 'Which trails climb exactly 22?',
  blurb: 'Carry one number down the hill map: how much climb is still needed.',
  legend: { active: 'you are here', done: 'a trail that fits', dim: 'a trail that does not', window: 'the way you came' },
  inputs: [{ name: 'goal', label: 'Total climb wanted', type: 'number', default: '22', min: 1, max: 40, hint: '17, 22 and 26 are possible' }],
  random: () => ({ goal: ['17', '22', '26'][rint(0, 2)] }),
  plan: `
still needed = the goal                        // @start
at each point: needed ← needed − its climb     // @climb
at a summit: needed is 0?                      // @hit
  not 0: this trail does not fit               // @miss
step back: the old number is valid again`,
  run: ({ goal }) => {
    const g = Number(goal)
    if (!Number.isInteger(g) || g < 1 || g > 40) throw new Error('Use a goal from 1 to 40.')
    return trace((t) => {
      const T = t.tree('T', { label: 'climb of each stretch, still needed below', binary: true })
      const root = T.node(5)
      T.setRoot(root)
      const put = (p: string, i: number, v: number) => {
        const k = T.node(v)
        T.setChild(p, i, k)
        return k
      }
      const a = put(root, 0, 4)
      const b = put(root, 1, 9)
      put(a, 0, 13)
      put(a, 1, 17)
      put(b, 0, 3)
      put(b, 1, 8)
      t.step('start', `You want trails with a total climb of ${g}. Instead of adding up each trail from the bottom, carry what is still needed.`, { needed: g })
      let hits = 0
      const go = (id: string, need: number, way: number[]) => {
        const c = Number(T.v(id))
        const left = need - c
        const trail = [...way, c]
        T.role(id, 'active').note(id, String(left))
        const kids = [T.left(id), T.right(id)].filter((k): k is string => !!k)
        if (kids.length) {
          t.step('climb', `${need} − ${c} = ${left} still needed. Both trails from here start with this number.`, { needed: left })
          for (const k of kids) {
            T.role(id, null)
            go(k, left, trail)
          }
        } else {
          if (left === 0) hits++
          t.step(left === 0 ? 'hit' : 'miss', left === 0 ? `A summit, and exactly 0 is left: ${trail.join(' + ')} = ${g}. This trail fits.` : `A summit, but ${left > 0 ? `${left} is still missing` : `it is ${-left} too much`}. This trail does not fit.`, { needed: left })
          T.role(id, left === 0 ? 'done' : 'dim')
        }
      }
      go(root, g, [])
      T.clear()
      t.step('start', `${count(hits, 'trail')} found. Every stretch was read once, although the first one belongs to all four trails.`, { needed: g })
    })
  },
})

const boss = scene({
  id: 'bt-scene-boss',
  title: 'Who is the lowest manager of both?',
  blurb: 'Write the chain of bosses for each person, from the top, and compare.',
  legend: { active: 'the last shared name', compare: 'the two people', done: 'shared' },
  inputs: [
    { name: 'a', label: 'First person', type: 'string', default: 'Om', hint: 'Ravi, Sana, Om, Ila, Dev or Tia' },
    { name: 'b', label: 'Second person', type: 'string', default: 'Ila', hint: 'Ravi, Sana, Om, Ila, Dev or Tia' },
  ],
  random: () => {
    const p = ['Om', 'Ila', 'Dev', 'Tia', 'Ravi', 'Sana']
    const i = rint(0, 5)
    return { a: p[i], b: p[(i + rint(1, 5)) % 6] }
  },
  plan: `
two people in the company                      // @who
write the chain from the top down to each      // @chains
walk along both chains while they agree        // @same
the last shared name is the answer             // @answer`,
  run: ({ a, b }) =>
    trace((t) => {
      const T = t.tree('T', { label: 'the company', binary: true })
      const { ids } = grow(T, ['Meera', ['Ravi', ['Om'], ['Ila']], ['Sana', ['Dev'], ['Tia']]])
      const find = (x: unknown) => Object.keys(ids).find((k) => k.toLowerCase() === String(x).trim().toLowerCase())
      const A = find(a)
      const B = find(b)
      if (!A || !B || A === B) throw new Error('Choose two different people from the company.')
      T.role(ids[A], 'compare').role(ids[B], 'compare')
      t.step('who', `${A} and ${B} have a disagreement. Somebody who is responsible for both must decide, and as low as possible.`)
      const chain = (x: string) => {
        const out: string[] = []
        for (let id: string | null | undefined = ids[x]; id; id = T.parent(id)) out.unshift(String(T.v(id)))
        return out
      }
      const ca = chain(A)
      const cb = chain(B)
      const X = t.array('X', ca, { label: `from the top to ${A}` })
      const Y = t.array('Y', cb, { label: `from the top to ${B}` })
      t.step('chains', 'Write down who is above each of them, from the top. Both chains begin with Meera.')
      let k = 0
      while (k < ca.length && k < cb.length && ca[k] === cb[k]) {
        X.role(k, 'done')
        Y.role(k, 'done')
        T.role(ids[ca[k]], 'done')
        t.step('same', `${ca[k]} stands in both chains at place ${k}. Go on, there may be somebody lower.`)
        k++
      }
      T.clear().role(ids[ca[k - 1]], 'active')
      t.step('answer', `After that the chains part or end. ${ca[k - 1]} is the lowest manager of both${ca[k - 1] === A || ca[k - 1] === B ? ': one of the two is above the other' : ''}. It took two searches and two stored chains; the lesson gets it in one walk.`)
    }),
})

const phone = scene({
  id: 'bt-scene-phone',
  title: 'Two trees that sound the same on the phone',
  blurb: 'Read "root first" to a friend, and two different trees give the same list.',
  legend: { active: 'the root', compare: 'where they differ' },
  plan: `
read tree 1, root first                        // @one
read tree 2, root first: the same list         // @two
now read both from left to right               // @inorder
the root's place tells left from right         // @tell`,
  run: () =>
    trace((t) => {
      const T1 = t.tree('T1', { label: 'tree 1', binary: true })
      const a = grow(T1, ['Asha', ['Om']])
      const T2 = t.tree('T2', { label: 'tree 2', binary: true })
      const b = grow(T2, ['Asha', undefined, ['Om']])
      const P = t.array('P', ['Asha', 'Om'], { label: 'root first, tree 1' })
      T1.role(a.root, 'active')
      t.step('one', 'Tree 1 has Om on the left. Read it root first: Asha, Om.')
      const R = t.array('R', ['Asha', 'Om'], { label: 'root first, tree 2' })
      T1.clear()
      T2.role(b.root, 'active')
      t.step('two', 'Tree 2 has Om on the right. Read it root first: Asha, Om again. Your friend cannot know which tree you hold.')
      t.drop(P)
      t.drop(R)
      T2.clear()
      const I = t.array('I', ['Om', 'Asha'], { label: 'left to right, tree 1' })
      const J = t.array('J', ['Asha', 'Om'], { label: 'left to right, tree 2' })
      t.step('inorder', 'Now read each tree from left to right instead: left side, root, right side. The two lists differ.')
      I.role(1, 'active')
      J.role(1, 'compare')
      I.role(0, 'compare')
      t.step('tell', 'We know from the first list that Asha is the root. Whoever stands before Asha is on the left, whoever stands after is on the right. Two lists together leave no doubt.')
    }),
})

const flat = scene({
  id: 'bt-scene-flat',
  title: 'Put a tree into a text file, and get it back',
  blurb: 'A quiz: each question leads to a "yes" side and a "no" side. The empty sides matter.',
  legend: { active: 'written or read now', compare: 'the empty side', done: 'finished' },
  plan: `
write the question                             // @write
an empty side: write #                         // @gap
the text is complete                           // @text
read it back: a word makes a node              // @read
# means: nothing here, go to the next side     // @skip`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'the quiz in memory', binary: true })
      const { root } = grow(T, ['Fur?', ['Cat'], ['Fly?', ['Bird']]])
      const F = t.array('F', [], { label: 'the text file' })
      const save = (id: string | null, parent: string | null, side: string) => {
        T.keep('done')
        F.clear()
        F.push(id ? String(T.v(id)) : '#')
        F.role(F.length - 1, id ? 'compare' : 'active')
        if (!id) {
          T.role(parent, 'compare')
          t.step('gap', `${T.v(parent)} has nothing on the ${side}. Write # so that the reader knows.`)
          return
        }
        T.role(id, 'active')
        t.step('write', `Write "${T.v(id)}", then its left side, then its right side.`)
        T.role(id, 'done')
        save(T.left(id), id, 'left')
        save(T.right(id), id, 'right')
      }
      save(root, null, '')
      T.clear()
      F.clear()
      t.step('text', `The program closes and memory is gone. What remains is one line of text with ${F.length} parts.`)
      t.drop(T)
      const N = t.tree('N', { label: 'built from the text', binary: true })
      let i = 0
      const read = (parent: string | null, side: number) => {
        const v = String(F.get(i))
        F.clear()
        F.role(i, 'compare')
        i++
        N.clear()
        if (v === '#') {
          t.step('skip', `Part ${i} is #: nothing on the ${side ? 'right' : 'left'} of ${N.v(parent)}.`)
          return
        }
        const id = N.node(v)
        if (parent) N.setChild(parent, side, id)
        else N.setRoot(id)
        N.role(id, 'active')
        t.step('read', parent ? `Part ${i} is "${v}". It goes on the ${side ? 'right' : 'left'} of ${N.v(parent)}.` : `Part ${i} is "${v}". The first part is the root.`)
        read(id, 0)
        read(id, 1)
      }
      read(null, 0)
      N.clear()
      F.clear()
      t.step('text', 'The same quiz stands in memory again. Every # closed one side, so there was never a choice.')
    }),
})

const thread = scene({
  id: 'bt-scene-thread',
  title: 'A thread to find the way back',
  blurb: 'A cave with one-way tunnels. Tie a thread in an empty place before you go down.',
  legend: { active: 'you are here', compare: 'the thread is tied here', done: 'written down' },
  plan: `
at a room with a left tunnel
  tie a thread from the last room there to here // @tie
  go left                                      // @left
no left tunnel: write the room down, go right  // @write
the thread brings you back: untie it           // @untie
  write the room down, go right
nothing on the right: finished                 // @done`,
  run: () =>
    trace((t) => {
      const G = t.graph(
        'G',
        [
          { id: '4', x: 60, y: 8 },
          { id: '2', x: 30, y: 42 },
          { id: '6', x: 90, y: 42 },
          { id: '1', x: 8, y: 90 },
          { id: '3', x: 54, y: 90 },
        ],
        [
          { from: '4', to: '2' },
          { from: '4', to: '6' },
          { from: '2', to: '1' },
          { from: '2', to: '3' },
        ],
        { label: 'rooms and tunnels', directed: true },
      )
      const O = t.array('O', [], { label: 'written down' })
      const left: Record<string, string> = { 4: '2', 2: '1' }
      const right: Record<string, string> = { 4: '6', 2: '3' }
      const tied: Record<string, string> = {}
      let cur: string | undefined = '4'
      const at = (id: string) => {
        G.keep('done')
        G.role(id, 'active')
      }
      while (cur) {
        const c: string = cur
        at(c)
        const l: string | undefined = left[c]
        if (!l) {
          O.push(c)
          const go: string | undefined = tied[c] ?? right[c]
          t.step('write', `Room ${c} has no left tunnel, so write it down.${go ? (tied[c] ? ` On its right hangs the thread: follow it to room ${go}.` : ` Go right to room ${go}.`) : ''}`)
          G.role(c, 'done')
          cur = go
          continue
        }
        let p: string = l
        while (right[p]) p = right[p]
        if (tied[p] !== c) {
          tied[p] = c
          G.addEdge(p, c)
          G.role(p, 'compare')
          t.step('tie', `Room ${c} must be written after everything on its left. The last room there is ${p}, and its right side is empty. Tie a thread from ${p} back to ${c}.`)
          at(l)
          t.step('left', `Go left to room ${l}. Nothing has to be remembered: the thread remembers.`)
          cur = l
        } else {
          delete tied[p]
          G.removeEdge(p, c)
          O.push(c)
          t.step('untie', `Back in room ${c} by the thread. So its left side is finished: untie the thread, write ${c} down and go right.`)
          G.role(c, 'done')
          cur = right[c]
        }
      }
      G.keep('done')
      t.step('done', `Written down: ${O.values().join(', ')}, in order. All threads are gone, the cave is as before, and no list of open turnings was carried.`)
    }),
})

export const scenes = [park, alarm, cup, villages, photo, trek, boss, phone, flat, thread]
