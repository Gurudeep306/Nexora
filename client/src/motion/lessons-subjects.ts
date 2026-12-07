/*
  Nexora Motion: lessons beyond data structures, one per kind of picture the
  GATE subjects need. Operating systems (a Gantt chart with a ready queue, a
  process-state machine), databases (a join), theory of computation (a DFA
  run), digital logic (a circuit, a K-map) and algorithms (a DP table).
*/
import { parseNumbers, type LessonMaker } from './model.ts'
import { motion } from './record.ts'

export const roundRobin: LessonMaker = {
  id: 'round-robin',
  eyebrow: 'Operating systems',
  title: 'Round-robin scheduling',
  blurb: 'Each process runs for one time quantum, then waits at the back of the ready queue.',
  inputs: [
    { key: 'burst', label: 'Burst times (P1, P2, …)', kind: 'numbers', value: '5, 3, 1', hint: '1 to 5 processes, all arrive at 0' },
    { key: 'q', label: 'Quantum', kind: 'number', value: '2', hint: '1 to 5' },
  ],
  make(i) {
    const bursts = parseNumbers(i.burst, { min: 1, max: 5 })
    const q = Number(i.q)
    if (!Number.isInteger(q) || q < 1 || q > 5) throw new Error('Quantum must be a whole number from 1 to 5.')
    if (bursts.some((b) => !Number.isInteger(b) || b < 1 || b > 9)) throw new Error('Burst times must be whole numbers from 1 to 9.')
    const m = motion({
      id: 'round-robin',
      eyebrow: 'Operating systems',
      title: 'Round-robin scheduling',
      legend: 'The chart shows which process held the CPU at each moment. Finish time is when a process’s last slice ends.',
      code: { lang: 'Pseudo', lines: ['while ready queue not empty:', '    p = dequeue()', '    run p for min(q, remaining)', '    if p still has work: enqueue(p)', '    else: record finish time'] },
    })
    const names = bursts.map((_, k) => `P${k + 1}`)
    const T = m.table('proc', ['Process', 'Burst', 'Left', 'Finish'], names.map((n, k) => [n, bursts[k], bursts[k], '—']), { title: 'Processes' })
    const rows = T.ids()
    const G = m.timeline('cpu', { title: 'CPU' })
    const Q = m.queue('ready', names, { title: 'Ready queue' })
    G.clock(0)
    m.set({ q, t: 0 })
    m.step('All arrive at time 0', `The ready queue holds ${names.join(', ')} in order. The quantum is ${q}.`)
    const left = bursts.slice()
    let t = 0
    const done: number[] = []
    while (Q.size) {
      const name = String(Q.dequeue())
      const k = names.indexOf(name)
      T.mark(rows[k], 'active')
      const run = Math.min(q, left[k])
      const bar = G.bar(name, t, t, { tone: 'active' })
      m.step(`${name} gets the CPU`, `${name} leaves the front of the queue. It needs ${left[k]} more; it runs for ${run}.`, { line: 2 })
      t += run
      left[k] -= run
      G.extend(bar, t).clock(t)
      T.set(rows[k], 'Left', left[k])
      m.set({ t })
      m.step(`${name} runs ${run}`, `Time moves to ${t}. ${name} has ${left[k]} left.`, { line: 3 })
      m.block(bar).tone = 'base'
      if (left[k]) {
        Q.enqueue(name)
        T.mark(rows[k], null)
        m.step(`${name} goes to the back`, 'Its quantum is used up, so it waits behind everyone else.', { line: 4 })
      } else {
        T.set(rows[k], 'Finish', t).mark(rows[k], 'done')
        done[k] = t
        m.step(`${name} finishes at ${t}`, 'No work left: it leaves the system.', { line: 5 })
      }
    }
    const tat = done.map((f) => f)
    const wait = done.map((f, k) => f - bursts[k])
    const avg = (xs: number[]) => (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2)
    G.clock(null)
    m.step('All done', `Turnaround times: ${tat.join(', ')}. Waiting times: ${wait.join(', ')}.`, { result: `Average waiting ${avg(wait)}` })
    return m.done()
  },
}

export const processStates: LessonMaker = {
  id: 'process-states',
  eyebrow: 'Operating systems',
  title: 'The life of a process',
  blurb: 'A process moves between new, ready, running, waiting and done.',
  make() {
    const m = motion({
      id: 'process-states',
      eyebrow: 'Operating systems',
      title: 'The life of a process',
      legend: 'Each arrow is a transition and is labelled with what causes it.',
    })
    const G = m.graph(
      'ps',
      { New: [0, 0], Ready: [1, 1], Running: [2.6, 1], Waiting: [1.8, 2.4], Done: [3.6, 0] },
      [],
      { directed: true },
    )
    const edge = (a: string, b: string, label: string) => m.link(`ps:${a}>${b}`, a, b, { label })
    edge('New', 'Ready', 'admit')
    edge('Ready', 'Running', 'dispatch')
    edge('Running', 'Ready', 'timeout')
    edge('Running', 'Waiting', 'I/O wait')
    edge('Waiting', 'Ready', 'I/O done')
    edge('Running', 'Done', 'exit')
    G.startAt('New')
    const go = (state: string, title: string, text: string, via?: string) => {
      m.calm()
      m.mark(state, 'active').point('P1', state, 'active')
      if (via) m.links[via].tone = 'active'
      m.step(title, text)
      if (via) m.links[via].tone = 'base'
    }
    go('New', 'Created', 'P1 has just been created and is not yet allowed to compete for the CPU.')
    go('Ready', 'Admitted', 'The OS admits it: P1 now waits in the ready queue.', 'ps:New>Ready')
    go('Running', 'Dispatched', 'The scheduler picks P1 and gives it the CPU.', 'ps:Ready>Running')
    go('Ready', 'Time slice over', 'A timer interrupt pre-empts P1: back to ready.', 'ps:Running>Ready')
    go('Running', 'Dispatched again', 'P1 gets the CPU again.', 'ps:Ready>Running')
    go('Waiting', 'Waits for I/O', 'P1 asks for a disk read and cannot continue until it arrives.', 'ps:Running>Waiting')
    go('Ready', 'I/O complete', 'The read finishes. P1 does not get the CPU at once; it rejoins the ready queue.', 'ps:Waiting>Ready')
    go('Running', 'Runs to the end', 'Dispatched once more.', 'ps:Ready>Running')
    go('Done', 'Exits', 'P1 calls exit; the OS reclaims its resources.', 'ps:Running>Done')
    return m.done()
  },
}

export const naturalJoin: LessonMaker = {
  id: 'natural-join',
  eyebrow: 'Databases',
  title: 'Natural join',
  blurb: 'Pair every row of one table with the rows of the other that share the common column.',
  make() {
    const m = motion({
      id: 'natural-join',
      eyebrow: 'Databases',
      title: 'Natural join',
      legend: 'Student ⋈ Enrolled keeps a pair of rows only when their roll numbers are equal.',
      code: { lang: 'SQL', lines: ['SELECT *', 'FROM Student', 'NATURAL JOIN Enrolled;'] },
    })
    const S = m.table('S', ['roll', 'name'], [[1, 'Asha'], [2, 'Ravi'], [3, 'Meera']], { title: 'Student' })
    const E = m.table('E', ['roll', 'course'], [[1, 'DBMS'], [3, 'OS'], [1, 'TOC']], { title: 'Enrolled' })
    const R = m.table('R', ['roll', 'name', 'course'], [], { title: 'Result' })
    m.step('Two tables share a column', 'Both have roll. The join matches on it.', { line: 3 })
    for (const s of S.ids()) {
      S.mark(s, 'focus')
      const roll = S.get(s, 'roll')
      let found = 0
      for (const e of E.ids()) {
        const hit = E.get(e, 'roll') === roll
        E.mark(e, hit ? 'active' : 'muted')
        m.step(hit ? `roll ${roll} matches` : `roll ${roll} ≠ ${E.get(e, 'roll')}`, hit ? `${S.get(s, 'name')} takes ${E.get(e, 'course')}.` : 'No pair.')
        if (hit) {
          const r = R.add([roll as number, S.get(s, 'name') as string, E.get(e, 'course') as string])
          R.mark(r, 'active')
          found++
          m.step('Add the pair', 'The joined row has each column once.')
          R.mark(r, null)
        }
        E.mark(e, null)
      }
      if (!found) {
        S.mark(s, 'muted')
        m.step(`${S.get(s, 'name')} has no match`, 'A natural join drops rows without a partner (an outer join would keep them).')
      }
      S.mark(s, null)
    }
    m.step('The result', `${R.ids().length} rows. Same as σ(Student.roll = Enrolled.roll)(Student × Enrolled), with roll kept once.`, { result: `${R.ids().length} rows` })
    return m.done()
  },
}

export const dfaRun: LessonMaker = {
  id: 'dfa-run',
  eyebrow: 'Theory of computation',
  title: 'Run a DFA',
  blurb: 'A machine that accepts binary strings ending in 01, run one symbol at a time.',
  inputs: [{ key: 's', label: 'Input string', kind: 'text', value: '1101', hint: 'Up to 10 of 0 and 1' }],
  make(i) {
    const s = (i.s ?? '').trim()
    if (!/^[01]{1,10}$/.test(s)) throw new Error('Use 1 to 10 symbols, each 0 or 1.')
    const m = motion({
      id: 'dfa-run',
      eyebrow: 'Theory of computation',
      title: 'Run a DFA',
      legend: 'q0: no progress · q1: just read 0 · q2: just read 01 (accepting, double ring).',
    })
    const G = m.graph('M', { q0: [0, 1], q1: [1.5, 1], q2: [3, 1] }, [], { directed: true })
    const delta: Record<string, Record<string, string>> = { q0: { '0': 'q1', '1': 'q0' }, q1: { '0': 'q1', '1': 'q2' }, q2: { '0': 'q1', '1': 'q0' } }
    const labels = new Map<string, string[]>()
    for (const [a, row] of Object.entries(delta)) for (const [c, b] of Object.entries(row)) labels.set(`${a}>${b}`, [...(labels.get(`${a}>${b}`) ?? []), c])
    for (const [k, cs] of labels) {
      const [a, b] = k.split('>')
      m.link(`M:${k}`, a, b, { label: cs.join(', ') })
    }
    G.accept('q2').startAt('q0')
    const A = m.array('in', [...s], { title: 'Input' })
    let q = 'q0'
    m.mark(q, 'active').point('state', q, 'active')
    m.step('Start in q0', `Read "${s}" left to right.`)
    for (let k = 0; k < s.length; k++) {
      m.point('read', A.at(k), 'active')
      if (k) A.mark(k - 1, 'done')
      m.step(`Read ${s[k]}`, `From ${q}, the arrow labelled ${s[k]} goes to ${delta[q][s[k]]}.`)
      const nq = delta[q][s[k]]
      m.mark(q, null).mark(nq, 'active').point('state', nq, 'active')
      m.links[`M:${q}>${nq}`].tone = 'active'
      m.step(`Now in ${nq}`, nq === q ? `${q} loops back to itself.` : `Follow the arrow to ${nq}.`)
      m.links[`M:${q}>${nq}`].tone = 'base'
      q = nq
    }
    A.mark(s.length - 1, 'done')
    m.unpoint('read')
    const ok = q === 'q2'
    m.mark(q, ok ? 'done' : 'error')
    m.step(ok ? 'Accepted' : 'Rejected', `The input is used up in ${q}, which is ${ok ? '' : 'not '}an accepting state.`, { result: ok ? 'Accepted' : 'Rejected' })
    return m.done()
  },
}

export const halfAdder: LessonMaker = {
  id: 'half-adder',
  eyebrow: 'Digital logic',
  title: 'Half adder',
  blurb: 'Two gates add two bits: XOR gives the sum, AND gives the carry.',
  make() {
    const m = motion({
      id: 'half-adder',
      eyebrow: 'Digital logic',
      title: 'Half adder',
      legend: 'A wire lit in the accent colour carries 1. A lit output lamp shows 1.',
    })
    const C = m.circuit('ha')
    C.input('A', [0, 0])
    C.input('B', [0, 1.4])
    C.gate('xor', 'xor', [1.5, 0])
    C.gate('and', 'and', [1.5, 1.4])
    C.output('S', [3, 0])
    C.output('C', [3, 1.4])
    C.wire('A', 'xor', 0)
    C.wire('B', 'xor', 1)
    C.wire('A', 'and', 0)
    C.wire('B', 'and', 1)
    C.wire('xor', 'S')
    C.wire('and', 'C')
    const T = m.table('tt', ['A', 'B', 'S', 'C'], [], { title: 'Truth table' })
    C.evaluate()
    m.step('The circuit', 'Inputs A and B feed both gates.')
    for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]] as const) {
      C.set('A', a).set('B', b)
      const out = C.evaluate()
      m.step(`A = ${a}, B = ${b}`, `${a} + ${b} = ${a + b}: sum bit ${out.S}, carry ${out.C}. Watch the 1s flow through.`)
      const r = T.add([a, b, out.S, out.C])
      T.mark(r, 'active')
      m.step('Record the row', `S = A ⊕ B = ${out.S}, C = A · B = ${out.C}.`)
      T.mark(r, null)
    }
    m.step('Truth table complete', 'S = A ⊕ B and C = AB.', { result: 'S = A ⊕ B, C = A·B' })
    return m.done()
  },
}

export const kmap: LessonMaker = {
  id: 'kmap',
  eyebrow: 'Digital logic',
  title: 'Simplify with a K-map',
  blurb: 'Group neighbouring 1s in powers of two to read off a minimal sum of products.',
  inputs: [{ key: 'ones', label: 'Minterms (0 to 7)', kind: 'numbers', value: '1, 3, 5, 7, 6', hint: 'f(A, B, C) = Σm(…)' }],
  make(i) {
    const ones = new Set(parseNumbers(i.ones, { min: 1, max: 8 }))
    if ([...ones].some((x) => !Number.isInteger(x) || x < 0 || x > 7)) throw new Error('Minterms must be whole numbers from 0 to 7.')
    // Rows: A = 0, 1. Columns in Gray order of BC: 00, 01, 11, 10.
    const gray = ['00', '01', '11', '10']
    const mt = (r: number, c: number) => r * 4 + parseInt(gray[c], 2)
    const m = motion({
      id: 'kmap',
      eyebrow: 'Digital logic',
      title: 'Simplify with a K-map',
      legend: 'Columns run in Gray code (00, 01, 11, 10), so neighbours differ in one bit, and the left and right edges are neighbours too.',
    })
    const G = m.grid('K', [0, 1].map((r) => [0, 1, 2, 3].map((c) => (ones.has(mt(r, c)) ? 1 : 0))), { title: 'f(A, B, C)', rowHeads: ['A=0', 'A=1'], colHeads: gray.map((g) => `BC=${g}`) })
    m.step('Fill the map', `Put a 1 in the cell of every minterm: ${[...ones].sort((a, b) => a - b).join(', ')}.`)
    // Greedy cover by the largest groups (wrap-around groups kept to plain rectangles here).
    const cand: { r0: number; c0: number; r1: number; c1: number; term: string; cells: number[] }[] = []
    // Every rectangle of 1s whose sides are powers of two, including ones that wrap
    // round the left and right edges (columns 10 and 00 are neighbours).
    const colsOf = (c: number, w: number) => Array.from({ length: w }, (_, k) => (c + k) % 4)
    for (const [h, w] of [[2, 4], [1, 4], [2, 2], [2, 1], [1, 2], [1, 1]])
      for (let r = 0; r + h <= 2; r++)
        for (let c = 0; c < (w === 4 ? 1 : 4); c++) {
          const cs = colsOf(c, w)
          let all = true
          for (let y = r; y < r + h; y++) for (const x of cs) if (!ones.has(mt(y, x))) all = false
          if (!all) continue
          const lits: string[] = []
          if (h === 1) lits.push(r ? 'A' : 'A\u2032')
          const bits = cs.map((x) => gray[x])
          if (new Set(bits.map((b) => b[0])).size === 1) lits.push(bits[0][0] === '1' ? 'B' : 'B\u2032')
          if (new Set(bits.map((b) => b[1])).size === 1) lits.push(bits[0][1] === '1' ? 'C' : 'C\u2032')
          cand.push({ r0: r, c0: c, r1: r + h - 1, c1: cs[cs.length - 1], term: lits.join('') || '1', cells: cs.flatMap((x) => Array.from({ length: h }, (_, k) => mt(r + k, x))) })
        }
    const covered = new Set<number>()
    const chosen: typeof cand = []
    for (const g of cand) {
      if (g.cells.some((x) => !covered.has(x))) {
        chosen.push(g)
        g.cells.forEach((x) => covered.add(x))
      }
      if (covered.size === ones.size) break
    }
    // Drop any group whose cells the others already cover.
    for (let k = chosen.length - 1; k >= 0; k--) {
      const rest = chosen.filter((_, j) => j !== k).flatMap((g) => g.cells)
      if (chosen[k].cells.every((x) => rest.includes(x))) chosen.splice(k, 1)
    }
    const tones = ['active', 'done', 'warn', 'focus'] as const
    chosen.forEach((g, k) => {
      G.region(`g${k}`, g.r0, g.c0, g.r1, g.c1, tones[k % tones.length], g.term)
      const n = g.cells.length
      m.step(`Group of ${n}: ${g.term}`, `These ${n} cells agree on ${g.term === '1' ? 'nothing' : g.term}; every other variable changes inside the group, so it drops out.`)
    })
    const expr = chosen.map((g) => g.term).join(' + ') || '0'
    m.step('Read off the answer', 'Each group is one product term; the sum covers every 1.', { result: `f = ${expr}` })
    return m.done()
  },
}

export const lcs: LessonMaker = {
  id: 'lcs',
  eyebrow: 'Dynamic programming',
  title: 'Longest common subsequence',
  blurb: 'Fill the table from smaller prefixes; each cell looks up, left or diagonally.',
  inputs: [
    { key: 'a', label: 'First string', kind: 'text', value: 'ABCB', hint: 'Up to 6 letters' },
    { key: 'b', label: 'Second string', kind: 'text', value: 'BDCAB', hint: 'Up to 6 letters' },
  ],
  make(i) {
    const a = (i.a ?? '').trim().toUpperCase()
    const b = (i.b ?? '').trim().toUpperCase()
    if (!/^[A-Z]{1,6}$/.test(a) || !/^[A-Z]{1,6}$/.test(b)) throw new Error('Use 1 to 6 letters in each string.')
    const m = motion({
      id: 'lcs',
      eyebrow: 'Dynamic programming',
      title: 'Longest common subsequence',
      code: { lang: 'C', lines: ['if (a[i-1] == b[j-1])', '    L[i][j] = L[i-1][j-1] + 1;', 'else', '    L[i][j] = max(L[i-1][j], L[i][j-1]);'] },
    })
    const rows = a.length + 1
    const cols = b.length + 1
    const G = m.grid('L', Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (r === 0 || c === 0 ? 0 : null))), {
      rowHeads: ['', ...a],
      colHeads: ['', ...b],
    })
    const L = Array.from({ length: rows }, () => Array(cols).fill(0))
    m.step('Empty prefixes', 'Row 0 and column 0 are 0: nothing is common with an empty string.')
    for (let r = 1; r < rows; r++)
      for (let c = 1; c < cols; c++) {
        G.mark(r, c, 'focus')
        const same = a[r - 1] === b[c - 1]
        if (same) {
          L[r][c] = L[r - 1][c - 1] + 1
          G.mark(r - 1, c - 1, 'active').corner(r, c, '↖')
          G.set(r, c, L[r][c])
          m.step(`${a[r - 1]} = ${b[c - 1]}`, `Match: one more than the diagonal, ${L[r - 1][c - 1]} + 1 = ${L[r][c]}.`, { line: 2 })
        } else {
          const up = L[r - 1][c] >= L[r][c - 1]
          L[r][c] = Math.max(L[r - 1][c], L[r][c - 1])
          if (up) G.mark(r - 1, c, 'active').corner(r, c, '↑')
          else G.mark(r, c - 1, 'active').corner(r, c, '←')
          G.set(r, c, L[r][c])
          m.step(`${a[r - 1]} ≠ ${b[c - 1]}`, `Take the larger of above (${L[r - 1][c]}) and left (${L[r][c - 1]}): ${L[r][c]}.`, { line: 4 })
        }
        G.mark(r, c, null)
        if (same) G.mark(r - 1, c - 1, null)
        else {
          G.mark(r - 1, c, null)
          G.mark(r, c - 1, null)
        }
      }
    // Trace the arrows back from the corner: the ↖ cells spell one LCS.
    let r = rows - 1
    let c = cols - 1
    const out: string[] = []
    while (r > 0 && c > 0) {
      G.mark(r, c, 'done')
      if (a[r - 1] === b[c - 1]) {
        out.unshift(a[r - 1])
        r--
        c--
      } else if (L[r - 1][c] >= L[r][c - 1]) r--
      else c--
    }
    m.step('Answer in the corner', `The LCS has length ${L[rows - 1][cols - 1]}. Following the arrows back from the corner, the ↖ cells spell ${out.join('') || 'nothing'}.`, { result: `Length ${L[rows - 1][cols - 1]}: ${out.join('')}` })
    return m.done()
  },
}

export const SUBJECT_LESSONS: LessonMaker[] = [roundRobin, processStates, naturalJoin, dfaRun, halfAdder, kmap, lcs]
