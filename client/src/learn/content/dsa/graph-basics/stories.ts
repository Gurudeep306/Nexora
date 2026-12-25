import { choose, count, scene } from '../scene'
import { parseGrid } from './kit'

/*
 * Graphs, BFS and DFS: an everyday scene for each lesson, shown before its algorithm.
 */

const link = (pairs: [string, string][]) => pairs.map(([from, to]) => ({ from, to }))

/* ── What a graph is: a story becomes dots and lines ── */

const TRAINS: [string, string][] = [['Park', 'Mall'], ['Mall', 'Fort'], ['Mall', 'Lake'], ['Lake', 'Zoo'], ['Fort', 'Zoo'], ['Zoo', 'Port']]

export const gbStory = scene({
  id: 'gb-story',
  title: 'A story becomes a graph',
  blurb: 'Read the sentences one by one. Each new place becomes a dot, each track becomes a line. Then the questions answer themselves.',
  legend: { active: 'the sentence being read', new: 'a new place', compare: 'the track just drawn', found: 'the busiest station' },
  pseudo: `
an empty page                                  // @init
for each sentence "a track joins X and Y"
  draw X and Y if they are new, then the line  // @read
count the lines at each dot                    // @count
the dot with most lines is the busiest place   // @done`,
  run: (t) => {
    const spots: Record<string, [number, number]> = { Park: [50, 0], Mall: [50, 28], Fort: [15, 56], Lake: [85, 56], Zoo: [50, 84], Port: [50, 112] }
    const G = t.graph('g', Object.keys(spots).map((id) => ({ id, x: spots[id][0], y: spots[id][1] })), [], { label: 'the map' })
    const seen = new Set<string>()
    for (const k of Object.keys(spots)) G.role(k, 'dim')
    t.step('init', 'A stranger tells you about the city trains. You draw while they talk.', { places: 0, tracks: 0 })
    TRAINS.forEach(([a, b], i) => {
      const fresh = [a, b].filter((x) => !seen.has(x))
      G.clear()
      for (const x of [a, b]) seen.add(x)
      for (const k of Object.keys(spots)) if (!seen.has(k)) G.role(k, 'dim')
      G.addEdge(a, b)
      G.role(a, 'compare').role(b, 'compare').edgeRole(a, b, 'active')
      t.step('read', `"A track joins ${a} and ${b}." ${fresh.length ? `${fresh.join(' and ')} ${fresh.length > 1 ? 'are' : 'is'} new on the page.` : 'Both are on the page already.'} Draw the line.`, { places: seen.size, tracks: i + 1 })
    })
    const deg = (x: string) => TRAINS.filter((e) => e.includes(x)).length
    G.clear()
    for (const k of seen) G.note(k, count(deg(k), 'track'))
    t.step('count', 'The talking is over, and two lists are left: places and tracks. Count the tracks at each place.', { places: seen.size, tracks: TRAINS.length })
    const top = [...seen].sort((a, b) => deg(b) - deg(a))[0]
    G.role(top, 'active')
    t.step('done', `${top} is the busiest, with ${deg(top)} tracks. Change the names to people or web pages, and nothing in this drawing or this count has to change.`, { places: seen.size, tracks: TRAINS.length })
  },
})

/* ── Storing a graph: one long list against a page for each person ── */

const PEOPLE = ['Anu', 'Raj', 'Mia', 'Dev', 'Joy']
const PAIRS: [string, string][] = [['Anu', 'Raj'], ['Raj', 'Mia'], ['Anu', 'Dev'], ['Mia', 'Dev'], ['Dev', 'Joy'], ['Raj', 'Joy']]

export const gbContacts = scene({
  id: 'gb-contacts',
  title: 'One long list, or a page for each person',
  blurb: 'The same question asked twice: who are this person’s friends? First with one list of pairs, then with a page for each person.',
  legend: { active: 'being read', compare: 'a friend', done: 'read already' },
  inputs: [{ name: 'who', label: 'Whose friends?', type: 'string', default: 'Dev', hint: PEOPLE.join(', ') }],
  pseudo: `
one long list of friendships            // @init
for each line of the list
  does it name this person?             // @scan
make a page for each person, once       // @pages
open the page of this person            // @open
compare the number of lines read        // @done`,
  run: (t, { who }) => {
    const me = choose(who, PEOPLE, 'Whose friends')
    const L = t.grid('list', PAIRS.map((p) => [...p]), { label: 'every friendship' })
    t.step('init', `Six friendships, written down as they happened. Who are ${me}'s friends?`, { read: 0 })
    const mine: string[] = []
    PAIRS.forEach(([a, b], i) => {
      L.clear()
      L.role(i, 0, a === me ? 'active' : 'compare').role(i, 1, b === me ? 'active' : 'compare')
      const f = a === me ? b : b === me ? a : null
      if (f) mine.push(f)
      t.step('scan', f ? `Line ${i + 1} names ${me}: ${f} is a friend. We cannot stop, since there may be more.` : `Line ${i + 1} is about ${a} and ${b}. Read for nothing.`, { read: i + 1 })
    })
    L.clear()
    const pages = PEOPLE.map((p) => PAIRS.filter((e) => e.includes(p)).map(([a, b]) => (a === p ? b : a)))
    const w = Math.max(...pages.map((p) => p.length))
    const P = t.grid('pages', pages.map((p) => Array.from({ length: w }, (_, i) => p[i] ?? '')), { label: 'a page for each person', rowLabels: PEOPLE })
    t.step('pages', 'Now copy the list once. Each friendship goes on two pages, one for each of the two people.', { read: PAIRS.length })
    const r = PEOPLE.indexOf(me)
    pages[r].forEach((f, i) => {
      P.clear()
      P.role(r, i, 'active')
      t.step('open', `${me}'s page, entry ${i + 1}: ${f}. Every entry is a friend, so nothing is read for nothing.`, { read: i + 1 })
    })
    P.clear()
    t.step('done', `The list took ${PAIRS.length} reads, the page took ${mine.length}. With a million friendships the list takes a million reads for each question, and the page still takes ${mine.length}.`, { list: PAIRS.length, page: mine.length })
  },
})

/* ── DFS: a cave, and a ball of thread ── */

export const gbThread = scene({
  id: 'gb-thread',
  title: 'A ball of thread in a cave',
  blurb: 'Walk on while there is an unseen square. At a dead end, wind the thread back to the last place that still has another way.',
  legend: { active: 'you', window: 'the thread', removed: 'left behind: a dead end', dim: 'rock' },
  inputs: [{ name: 'cave', label: 'Cave (. open, # rock, X treasure)', type: 'string', default: '...# #.#. ...# .#.X ...#', hint: 'Rows separated by spaces' }],
  pseudo: `
tie the thread at the entrance                 // @init
until the treasure is found
  if a square beside you is open and unseen
    step on it and let the thread run          // @go
  else wind the thread back one square         // @back
the thread now shows a way to the treasure     // @done`,
  run: (t, { cave }) => {
    const g = parseGrid(String(cave), { chars: '.#X', maxR: 6, maxC: 7 })
    if (g[0][0] === '#') throw new Error('The top left square is the entrance, so it must be open.')
    if (!g.flat().includes('X')) throw new Error('Hide a treasure X somewhere in the cave.')
    const G = t.grid('cave', g.map((r) => r.map((c) => (c === '#' ? '■' : c === 'X' ? 'X' : ''))), { label: 'the cave' })
    g.forEach((r, i) => r.forEach((c, j) => c === '#' && G.role(i, j, 'dim')))
    const seen = new Set(['0,0'])
    const thread: [number, number][] = [[0, 0]]
    const paint = (back?: [number, number]) => {
      G.clear()
      g.forEach((r, i) => r.forEach((c, j) => c === '#' && G.role(i, j, 'dim')))
      for (const [r, c] of thread) G.role(r, c, 'window')
      if (back) G.role(back[0], back[1], 'removed')
      const [r, c] = thread[thread.length - 1]
      G.role(r, c, 'active')
    }
    paint()
    G.set(0, 0, 1)
    t.step('init', 'You stand at the entrance with a ball of thread. Numbers show the order in which you first enter a square.', { thread: 1, seen: 1 })
    const name = ['down', 'right', 'up', 'left']
    let n = 1
    while (thread.length) {
      const [r, c] = thread[thread.length - 1]
      if (g[r][c] === 'X') break
      const k = [[1, 0], [0, 1], [-1, 0], [0, -1]].findIndex(([dr, dc]) => g[r + dr]?.[c + dc] !== undefined && g[r + dr][c + dc] !== '#' && !seen.has(`${r + dr},${c + dc}`))
      if (k >= 0) {
        const [dr, dc] = [[1, 0], [0, 1], [-1, 0], [0, -1]][k]
        const v: [number, number] = [r + dr, c + dc]
        seen.add(v.join())
        thread.push(v)
        n++
        if (g[v[0]][v[1]] !== 'X') G.set(v[0], v[1], n)
        paint()
        t.step('go', `There is an unseen square ${name[k]} of here. Go on, and let the thread run.`, { thread: thread.length, seen: seen.size })
      } else {
        const last = thread.pop()!
        if (!thread.length) break
        paint(last)
        t.step('back', 'Dead end: nothing unseen on any side. Wind the thread back one square and look again.', { thread: thread.length, seen: seen.size })
      }
    }
    if (!thread.length) {
      G.clear()
      t.step('done', 'The thread is wound up, and you are back at the entrance. Every square you can reach was seen, so there is no way to the treasure.', { seen: seen.size })
      return
    }
    paint()
    t.step('done', `Treasure. The thread is ${thread.length} squares long and shows a way back. All you ever carried was the thread and the marks on the floor.`, { thread: thread.length, seen: seen.size })
  },
})

/* ── Connected components: how many generators? ── */

const HOMES = ['Ava', 'Bay', 'Cot', 'Dun', 'Elm', 'Fen', 'Gap', 'Hub']
const CABLES: [string, string][] = [['Ava', 'Bay'], ['Bay', 'Cot'], ['Ava', 'Cot'], ['Dun', 'Elm'], ['Gap', 'Hub'], ['Elm', 'Gap']]

export const gbGenerators = scene({
  id: 'gb-generators',
  title: 'A power cut, and as few generators as possible',
  blurb: 'A storm broke some cables. One generator lights every village that is still joined to it. Where do you need another one?',
  legend: { active: 'a generator goes here', new: 'gets light', found: 'has light', compare: 'the cable used' },
  pseudo: `
every village is dark                          // @init
for each village on the list
  if it has light already, go on               // @skip
  put a generator there                        // @place
  light runs along the cables to its group     // @light
generators used = number of groups             // @done`,
  run: (t) => {
    const G = t.graph('g', HOMES, link(CABLES), { label: 'cables that survived' })
    const lit: Record<string, number> = {}
    let gens = 0
    const paint = () => {
      G.clear()
      for (const h of HOMES) if (lit[h]) G.role(h, 'found')
    }
    t.step('init', 'Eight dark villages. A generator is expensive, so use as few as you can.', { generators: 0, lit: 0 })
    for (const h of HOMES) {
      if (lit[h]) {
        paint()
        G.role(h, 'compare')
        t.step('skip', `${h} has light already, from generator ${lit[h]}. No need for another.`, { generators: gens, lit: Object.keys(lit).length })
        continue
      }
      gens++
      lit[h] = gens
      paint()
      G.role(h, 'active').note(h, `no. ${gens}`)
      t.step('place', `${h} is dark, so no generator so far is joined to it. It needs a new one: number ${gens}.`, { generators: gens, lit: Object.keys(lit).length })
      const q = [h]
      while (q.length) {
        const u = q.shift()!
        for (const e of CABLES) {
          const v = e[0] === u ? e[1] : e[1] === u ? e[0] : null
          if (!v || lit[v]) continue
          lit[v] = gens
          q.push(v)
          paint()
          G.role(v, 'new').note(v, `no. ${gens}`).edgeRole(u, v, 'active')
          t.step('light', `The cable from ${u} lights ${v}.`, { generators: gens, lit: Object.keys(lit).length })
        }
      }
    }
    paint()
    t.step('done', `${gens} generators for ${HOMES.length} villages, and we looked at each village and each cable once. The number of generators is the number of connected components.`, { generators: gens, lit: HOMES.length })
  },
})

/* ── Cycles: a spreadsheet that waits for itself ── */

const CELLS: Record<string, string[]> = { A1: ['B1', 'C1'], B1: ['C1'], C1: ['D1'], D1: [], E1: ['F1'], F1: ['G1'], G1: ['E1'] }

export const gbSheet = scene({
  id: 'gb-sheet',
  title: 'A spreadsheet cell that waits for itself',
  blurb: 'To work out a cell, the program first needs the cells in its formula. Follow the needs, and watch the trail of cells that are still waiting.',
  legend: { active: 'being worked out', compare: 'still waiting', done: 'has its value', removed: 'the loop' },
  pseudo: `
to work out a cell: put it on the trail     // @enter
  for each cell its formula needs
    has a value already: just use it        // @use
    is on the trail: it waits for itself    // @loop
    otherwise work that cell out first
  take it off the trail; it has a value     // @value`,
  run: (t) => {
    const names = Object.keys(CELLS)
    const G = t.graph('g', names, names.flatMap((a) => CELLS[a].map((b) => ({ from: a, to: b }))), { label: 'an arrow means "needs"', directed: true })
    const S = t.stack('trail', 'the trail: cells still waiting')
    const state: Record<string, 'wait' | 'ok'> = {}
    const trail: string[] = []
    const paint = (now: string) => {
      G.clear()
      for (const n of names) if (state[n] === 'ok') G.role(n, 'done')
      for (const n of trail) G.role(n, 'compare')
      G.role(now, 'active')
    }
    const work = (c: string): boolean => {
      state[c] = 'wait'
      trail.push(c)
      S.push(c)
      paint(c)
      t.step('enter', CELLS[c].length ? `${c} needs ${CELLS[c].join(' and ')}. It has to wait, so it goes on the trail.` : `${c} is a plain number. It needs nobody.`, { waiting: trail.length })
      for (const d of CELLS[c]) {
        if (state[d] === 'ok') {
          paint(c)
          G.edgeRole(c, d, 'active')
          t.step('use', `${c} also needs ${d}, which has its value already. We have met ${d} before, and still there is no loop.`, { waiting: trail.length })
        } else if (state[d] === 'wait') {
          paint(c)
          G.role(d, 'removed').edgeRole(c, d, 'active')
          t.step('loop', `${c} needs ${d}, but ${d} is still on the trail, waiting for ${c}. Neither can ever finish. The sheet reports a circular reference: ${[...trail.slice(trail.indexOf(d)), d].join(' → ')}.`, { waiting: trail.length })
          return true
        } else if (work(d)) return true
      }
      trail.pop()
      S.pop()
      state[c] = 'ok'
      paint(c)
      t.step('value', `${c} has everything it needs. It gets its value and leaves the trail.`, { waiting: trail.length })
      return false
    }
    for (const n of names) if (!state[n] && work(n)) return
  },
})

/* ── Bipartite: two buses for a school trip ── */

const RIVALS: [string, string][] = [['Anu', 'Raj'], ['Raj', 'Mia'], ['Mia', 'Dev'], ['Anu', 'Dev'], ['Dev', 'Joy']]

export const gbBuses = scene({
  id: 'gb-buses',
  title: 'Two buses for the school trip',
  blurb: 'Some pairs quarrel and must not share a bus. Put one child in bus 1, and let the quarrels decide the rest.',
  legend: { active: 'takes a seat', compare: 'the child who forces it', removed: 'two rivals on one bus' },
  inputs: [{ name: 'extra', label: 'One more quarrel (or none)', type: 'string', default: 'none', hint: 'For example Anu-Joy, or Raj-Dev' }],
  pseudo: `
a line between two children is a quarrel         // @init
put the first child in bus 1                     // @first
for each seated child, for each of their rivals
  no seat yet: goes in the other bus             // @force
  in the other bus already: fine                 // @fine
  in the same bus: two buses are not enough      // @clash
everybody has a seat                             // @done`,
  run: (t, { extra }) => {
    const names = ['Anu', 'Raj', 'Mia', 'Dev', 'Joy']
    const all = [...RIVALS]
    const x = String(extra ?? 'none').trim()
    if (x && x.toLowerCase() !== 'none') {
      const [a, b] = x.split('-').map((n) => choose(n, names, 'A quarrel is two names, like Anu-Joy'))
      if (!b || a === b) throw new Error('A quarrel needs two different children, like Anu-Joy.')
      if (!all.some((p) => p.includes(a) && p.includes(b))) all.push([a, b])
    }
    const G = t.graph('g', names, link(all), { label: 'who quarrels with whom' })
    const B = t.grid('bus', [names.map(() => ''), names.map(() => '')], { label: 'seats', rowLabels: ['bus 1', 'bus 2'] })
    const bus: Record<string, number> = {}
    const seat = (n: string, b: number) => {
      const c = Object.values(bus).filter((v) => v === b).length
      bus[n] = b
      B.clear()
      B.set(b, c, n)
      G.note(n, `bus ${b + 1}`)
    }
    t.step('init', `Five children, ${all.length} quarrels. Nobody may share a bus with a rival.`, { seated: 0 })
    seat('Anu', 0)
    G.role('Anu', 'active')
    t.step('first', 'Anu goes in bus 1. This is a free choice: with the buses swapped, everything would work the same way.', { seated: 1 })
    const q = ['Anu']
    while (q.length) {
      const u = q.shift()!
      for (const p of all) {
        const v = p[0] === u ? p[1] : p[1] === u ? p[0] : null
        if (!v) continue
        G.clear()
        G.role(u, 'compare').edgeRole(u, v, 'active')
        if (bus[v] === undefined) {
          seat(v, 1 - bus[u])
          G.role(v, 'active')
          q.push(v)
          t.step('force', `${v} quarrels with ${u}, who is in bus ${bus[u] + 1}. So ${v} must take bus ${bus[v] + 1}. There is nothing to decide.`, { seated: Object.keys(bus).length })
        } else if (bus[v] === bus[u]) {
          B.clear()
          G.role(v, 'removed')
          t.step('clash', `${u} and ${v} quarrel, and both were forced into bus ${bus[u] + 1}. Only the first seat was a free choice, so no other plan can work either. You need a third bus.`, { seated: Object.keys(bus).length })
          return
        } else {
          B.clear()
          G.role(v, 'compare')
          t.step('fine', `${u} and ${v} are in different buses already. Good.`, { seated: Object.keys(bus).length })
        }
      }
    }
    G.clear()
    B.clear()
    t.step('done', 'Every quarrel runs between the two buses, never inside one. A graph that can be split like this is bipartite.', { seated: names.length })
  },
})

/* ── Grids: the paint bucket ── */

export const gbPaint = scene({
  id: 'gb-paint',
  title: 'The paint bucket in a drawing app',
  blurb: 'Click one square. The paint runs to every square of the same colour that touches it, and stops at any other colour.',
  legend: { active: 'the square painting now', new: 'gets paint', found: 'painted', dim: 'another colour' },
  inputs: [
    { name: 'pic', label: 'Picture (r, g, b)', type: 'string', default: 'rrgg rggb rrgb bbrr', hint: 'Rows separated by spaces' },
    { name: 'at', label: 'Click (row column)', type: 'string', default: '0 2' },
  ],
  pseudo: `
remember the colour of the clicked square       // @init
paint it and put it in the queue
while a painted square is waiting
  for each of its four sides
    same old colour: paint it, let it wait      // @paint
    other colour or edge of the picture: stop   // @stop
the paint has nowhere left to run               // @done`,
  run: (t, { pic, at }) => {
    const g = parseGrid(String(pic), { chars: 'rgb', maxR: 6, maxC: 7 })
    const [r0, c0] = String(at).trim().split(/[\s,]+/).map(Number)
    if (g[r0]?.[c0] === undefined) throw new Error('Click inside the picture: a row and a column, counted from 0.')
    const old = g[r0][c0]
    const G = t.grid('pic', g.map((r) => [...r]), { label: 'the picture', rowLabels: g.map((_, i) => String(i)), colLabels: g[0].map((_, i) => String(i)) })
    const done = new Set([`${r0},${c0}`])
    const paint = () => {
      G.clear()
      for (const k of done) {
        const [r, c] = k.split(',').map(Number)
        G.role(r, c, 'found')
      }
    }
    G.set(r0, c0, '●')
    G.role(r0, c0, 'active')
    t.step('init', `You click row ${r0}, column ${c0}. It is "${old}", so only squares with "${old}" may change.`, { painted: 1 })
    const q: [number, number][] = [[r0, c0]]
    while (q.length) {
      const [r, c] = q.shift()!
      let ran = false
      for (const [dr, dc, side] of [[-1, 0, 'above'], [0, 1, 'to the right'], [1, 0, 'below'], [0, -1, 'to the left']] as [number, number, string][]) {
        const x = r + dr
        const y = c + dc
        if (g[x]?.[y] !== old || done.has(`${x},${y}`)) continue
        ran = true
        done.add(`${x},${y}`)
        q.push([x, y])
        G.set(x, y, '●')
        paint()
        G.role(r, c, 'compare').role(x, y, 'active')
        t.step('paint', `The square ${side} of (${r}, ${c}) is "${old}" too. Paint it.`, { painted: done.size })
      }
      if (!ran) {
        paint()
        G.role(r, c, 'active')
        t.step('stop', `Around (${r}, ${c}) there is only paint, another colour or the edge. The paint stops here.`, { painted: done.size })
      }
    }
    paint()
    t.step('done', `${count(done.size, 'square')} changed. Nobody drew a graph, and still this was a graph search: the squares are the dots, and touching sides are the lines.`, { painted: done.size })
  },
})

/* ── Multi-source BFS: the nearest water tap ── */

export const gbTaps = scene({
  id: 'gb-taps',
  title: 'How far is the nearest water tap?',
  blurb: 'All taps open at the same moment, and the water moves one square a minute. The minute a square gets wet is its distance to the nearest tap.',
  legend: { active: 'wet just now', compare: 'where the water came from', found: 'wet already' },
  inputs: [{ name: 'camp', label: 'Camp (T tap, . tent)', type: 'string', default: 'T.... ..... ....T .....', hint: 'Rows separated by spaces' }],
  pseudo: `
write 0 on every tap                              // @init
minute 1, 2, 3, …                                 // @minute
  squares beside last minute's squares get wet:
  write the minute on them                        // @wet
every number is the way to the nearest tap        // @done`,
  run: (t, { camp }) => {
    const g = parseGrid(String(camp), { chars: 'T.', maxR: 5, maxC: 6 })
    const d: number[][] = g.map((r) => r.map((c) => (c === 'T' ? 0 : -1)))
    let ring: [number, number][] = []
    d.forEach((r, i) => r.forEach((v, j) => v === 0 && ring.push([i, j])))
    if (!ring.length) throw new Error('Put at least one tap T in the camp.')
    const taps = ring.length
    const cells = g.length * g[0].length
    const G = t.grid('camp', g.map((r) => r.map((c) => (c === 'T' ? 0 : ''))), { label: 'minutes until the square is wet' })
    for (const [r, c] of ring) G.role(r, c, 'found')
    t.step('init', `${count(taps, 'tap')}. Searching from each tap on its own would write on the whole camp ${taps} times. Open them all together instead.`, { minute: 0, written: taps })
    let written = taps
    for (let m = 1; ring.length; m++) {
      const next: [number, number][] = []
      for (const [r, c] of ring)
        for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
          const x = r + dr
          const y = c + dc
          if (d[x]?.[y] !== -1) continue
          d[x][y] = m
          next.push([x, y])
        }
      if (!next.length) break
      G.clear()
      d.forEach((r, i) => r.forEach((v, j) => v >= 0 && v < m && G.role(i, j, 'found')))
      for (const [x, y] of next) G.set(x, y, m)
      written += next.length
      t.step('minute', `Minute ${m}: ${count(next.length, 'square')} beside the water ${next.length === 1 ? 'gets' : 'get'} wet, around ${taps > 1 ? 'all the taps at once' : 'the tap'}.`, { minute: m, written })
      ring = next
    }
    const far = Math.max(...d.flat())
    const k = d.flat().indexOf(far)
    G.clear()
    G.role(Math.floor(k / g[0].length), k % g[0].length, 'active')
    t.step('wet', `This square was among the last, at minute ${far}. Water from the other side would have come later, and found it wet.`, { minute: far, written })
    G.clear()
    t.step('done', `Each of the ${cells} squares was written once, not ${taps} times. With 1,000 taps it would still be once.`, { written })
  },
})

export const scenes = [gbStory, gbContacts, gbThread, gbGenerators, gbSheet, gbBuses, gbPaint, gbTaps]
