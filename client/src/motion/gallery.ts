/*
  Nexora Motion: small examples for the structure kinds the library lessons
  do not draw (docs/redesign/03 §G12: the motion lab shows every kind, in
  every state, in both modes). Each is built the way real content is: the
  recorder for the engineering kinds, the GATE adapter for the maths kinds.
  The library lessons (lessons.ts) cover the rest.
*/
import type { Frame, Lesson } from './model.ts'
import { motion } from './record.ts'
import { gateFrame } from './adapt/gate.ts'
import { traceFrames } from './adapt/trace.ts'
import { trace } from '../learn/engine/tracer.ts'
import type { Frame as GFrame } from '../gate/solution/types.ts'

export interface KindExample {
  id: string
  /** The structure kind it shows (model.ts StructureKind). */
  kind: string
  title: string
  lesson: () => Lesson
}

/** A lesson from GATE scene frames, each with its step sentence. */
function fromGate(id: string, eyebrow: string, title: string, steps: [GFrame, string][]): Lesson {
  const frames: Frame[] = steps.map(([g, note]) => ({ ...gateFrame(g)!, note: { title: note } }))
  return { id, eyebrow, title, frames }
}

export const KIND_EXAMPLES: KindExample[] = [
  {
    id: 'ex-axis',
    kind: 'axis',
    title: 'A number line: where |x − 2| < 3 holds',
    lesson: () =>
      fromGate('ex-axis', 'Number line', 'Where |x − 2| < 3 holds', [
        [{ kind: 'numberline', min: -3, max: 7, step: 1, points: [{ x: 2, label: 'centre', tone: 'accent' }] }, 'The distance is measured from 2.'],
        [{ kind: 'numberline', min: -3, max: 7, step: 1, points: [{ x: 2, label: 'centre' }], intervals: [{ from: -1, to: 5, label: '(−1, 5)', open: [true, true] }] }, 'Everything closer than 3: the open interval from −1 to 5.'],
      ]),
  },
  {
    id: 'ex-venn',
    kind: 'venn',
    title: 'Two sets: inclusion and exclusion',
    lesson: () =>
      fromGate('ex-venn', 'Sets', 'Inclusion and exclusion', [
        [{ kind: 'venn', sets: [{ id: 'A', label: 'C programmers' }, { id: 'B', label: 'Java programmers' }], regions: { A: 12, AB: 5, B: 8, '-': 3 } }, 'Twelve know only C, eight only Java, five both.'],
        [{ kind: 'venn', sets: [{ id: 'A', label: 'C programmers' }, { id: 'B', label: 'Java programmers' }], regions: { A: 12, AB: 5, B: 8, '-': 3 }, hl: [{ region: 'AB' }] }, 'Counted twice if we add the sets: subtract the five once.'],
      ]),
  },
  {
    id: 'ex-sequence',
    kind: 'sequence',
    title: 'A sequence: stop-and-wait',
    lesson: () =>
      fromGate('ex-sequence', 'Networks', 'Stop-and-wait', [
        [{ kind: 'sequence', actors: ['Sender', 'Receiver'], messages: [{ from: 'Sender', to: 'Receiver', t0: 0, t1: 1, label: 'frame 0' }], unit: 'ms' }, 'The sender sends frame 0 and waits.'],
        [{ kind: 'sequence', actors: ['Sender', 'Receiver'], messages: [{ from: 'Sender', to: 'Receiver', t0: 0, t1: 1, label: 'frame 0', tone: 'muted' }, { from: 'Receiver', to: 'Sender', t0: 1, t1: 2, label: 'ack 0' }], unit: 'ms' }, 'The acknowledgement comes back; only now may frame 1 go.'],
      ]),
  },
  {
    id: 'ex-note',
    kind: 'note',
    title: 'Notes between structures: a product of matrices',
    lesson: () =>
      fromGate('ex-note', 'Matrices', 'A product of matrices', [
        [{ kind: 'matrix', terms: [{ name: 'A', rows: [[1, 2], [3, 4]] }, '×', { name: 'B', rows: [[0, 1], [1, 0]] }, '=', { name: 'AB', rows: [[2, 1], [4, 3]] }] }, 'Multiplying by B swaps the columns of A.'],
      ]),
  },
  {
    id: 'ex-wire',
    kind: 'wire',
    title: 'The wire: a request and its answer',
    lesson: () => {
      const m = motion({ id: 'ex-wire', eyebrow: 'Engineering', title: 'A request and its answer' })
      const W = m.wire('W', ['Browser', 'Server'])
      m.step('The browser and the server, nothing sent yet.')
      const q = W.send('Browser', 'Server', { text: 'GET /cart' })
      W.mark(q, 'active')
      m.step('The browser asks for the cart.')
      W.mark(q, 'base')
      W.send('Browser', 'Server', { text: '200 OK', tone: 'done' })
      m.step('The server answers with the page.')
      return m.done()
    },
  },
  {
    id: 'ex-pipeline',
    kind: 'pipeline',
    title: 'The server: a request through its stages',
    lesson: () => {
      const m = motion({ id: 'ex-pipeline', eyebrow: 'Engineering', title: 'A request through the server' })
      const P = m.pipeline('P', ['Parse', 'Check', 'Store'], { ends: ['Waiting', 'Answered'] })
      const r = P.arrive('POST /orders')
      m.step('A request arrives and waits.')
      P.at(r, 0, 'focus')
      m.step('The server reads it.')
      P.at(r, 2, 'focus')
      m.step('It writes the order.')
      P.answer(r)
      m.step('The answer goes back.')
      return m.done()
    },
  },
  {
    id: 'ex-filemap',
    kind: 'filemap',
    title: 'The project map: one call across files',
    lesson: () => {
      const m = motion({ id: 'ex-filemap', eyebrow: 'Engineering', title: 'One call across files' })
      const F = m.filemap('F', [
        { id: 'ui', label: 'Pages' },
        { id: 'api', label: 'Server' },
        { id: 'db', label: 'Data' },
      ])
      const a = F.file('cart.tsx', 'ui')
      const b = F.file('orders.js', 'api')
      const c = F.file('db.js', 'db')
      F.imports(a, b)
      F.imports(b, c)
      m.step('Three files, each importing the next.')
      F.hop(a, b, 1)
      m.step('The page calls the server.')
      F.hop(b, c, 2)
      m.step('The server calls the database.')
      return m.done()
    },
  },
  {
    id: 'ex-files',
    kind: 'filemap',
    title: 'One long file becomes two',
    lesson: () => {
      const m = motion({ id: 'ex-files', eyebrow: 'Languages', title: 'One long file becomes two' })
      m.frames = traceFrames(
        trace((t) => {
          const F = t.files('files', [{ id: 'main', name: 'main.py' }, { id: 'prices', name: 'prices.py' }])
          F.put('main', 'main()', 'main').put('total', 'total()', 'main').link('main', 'total')
          t.step('one', 'Two functions in one file.')
          F.move('total', 'prices').role('total', 'active')
          t.step('move', 'total moves to a file of its own.')
          F.clear().link('main', 'total', { label: 'import', role: 'active' })
          t.step('use', 'main imports it.')
        }),
      )
      return m.done()
    },
  },
  {
    id: 'ex-classes',
    kind: 'classes',
    title: 'Classes: an interface and two shapes',
    lesson: () => {
      const m = motion({ id: 'ex-classes', eyebrow: 'Design', title: 'An interface and two shapes' })
      const K = m.classes('K')
      K.card('Shape', 'Shape', [{ key: 'area', section: 'm', text: '+ area(): number' }], [1, 0], { kind: '«interface»' })
      K.card('Circle', 'Circle', [{ key: 'r', section: 'f', text: '− r: number' }, { key: 'area', section: 'm', text: '+ area(): number' }], [0, 1])
      K.card('Square', 'Square', [{ key: 's', section: 'f', text: '− s: number' }, { key: 'area', section: 'm', text: '+ area(): number' }], [2, 1])
      K.relate('Circle', 'Shape', 'implements')
      K.relate('Square', 'Shape', 'implements')
      m.step('Two classes keep one promise: area().')
      K.row('Circle', 'm', 'area', { tone: 'active' })
      m.step('A call to area() on a circle runs the circle’s own code.')
      return m.done()
    },
  },
  {
    id: 'ex-loop',
    kind: 'loop',
    title: 'A loop as a ring: test, body, update',
    lesson: () => {
      const m = motion({ id: 'ex-loop', eyebrow: 'Languages', title: 'A loop as a ring' })
      m.frames = traceFrames(
        trace((t) => {
          const R = t.loop('ring', { parts: [{ id: 'test', text: 'i <= 2', job: 'test' }, { id: 'body', text: 'print(i)', job: 'body' }, { id: 'step', text: 'i = i + 1', job: 'update' }], before: 'i = 1', after: 'the next line', counter: 'i' })
          R.go('in').count(1)
          t.step('init', 'The counter starts at 1.')
          for (let i = 1; i <= 2; i++) {
            R.pass(i).go('test')
            t.step('test', `${i} is at most 2: go in.`)
            R.go('body')
            t.step('body', `Print ${i}.`)
            R.go('step').count(i + 1)
            t.step('step', 'Count one more.')
          }
          R.go('test')
          t.step('test', '3 is more than 2: the loop ends.')
          R.go('out')
          t.step('out', 'The program goes on.')
        }),
      )
      return m.done()
    },
  },
  {
    id: 'ex-flow',
    kind: 'flow',
    title: 'A loop with one block',
    lesson: () => {
      const m = motion({ id: 'ex-flow', eyebrow: 'Flow graph', title: 'A loop with one block' })
      const G = m.flow('G', [['B1', 'B2'], ['B2', 'B2'], ['B2', 'B3']])
      G.block('B1', ['i = 0'], [0, 0])
      G.block('B2', ['i = i + 1', 'if i < 5 goto B2'], [0, 1])
      G.block('B3', ['print i'], [0, 2])
      G.edge('B1', 'B2')
      G.edge('B2', 'B3', { label: 'no' })
      m.step('Control falls from block to block.')
      G.edge('B2', 'B2', { label: 'yes', tone: 'active' })
      m.step('The jump goes back to its own block.')
      return m.done()
    },
  },
  {
    id: 'ex-frames',
    kind: 'frames',
    title: 'The call stack: a call, a shared list and a value handed back',
    lesson: () => {
      const m = motion({ id: 'ex-frames', eyebrow: 'Languages', title: 'The call stack' })
      m.frames = traceFrames(
        trace((t) => {
          const S = t.calls('calls', 'Call stack')
          S.object('list', 'list', [4, 7])
          S.push('main', { n: 5 }).ref('marks', 'list')
          t.step('start', 'main has a number and a list.')
          S.push('add', { x: 5 }).ref('xs', 'list').copy('n', 'x')
          t.step('call', 'x is a copy of n. xs is the same list.')
          S.clear().append('list', 5)
          t.step('run', 'The list grows, and both names see it.')
          S.clear().gives(3)
          t.step('gives', 'add hands back the new length.')
          S.pop('size')
          t.step('ret', 'The value lands in main.')
        }),
      )
      return m.done()
    },
  },
  {
    id: 'ex-listing',
    kind: 'listing',
    title: 'Cut a program into blocks',
    lesson: () => {
      const m = motion({ id: 'ex-listing', eyebrow: 'Basic blocks', title: 'Cut a program into blocks' })
      const L = m.listing('L', ['i = 0', 'i = i + 1', 'if i < 5 goto 2', 'print i'])
      m.step('A program, line by line.')
      for (const k of [0, 1, 3]) m.mark(L.at(k), 'group1')
      ;[0, 1, 3].forEach((k, i) => L.cut(L.at(k), `B${i + 1}`))
      m.step('Cut in front of every leader.')
      return m.done()
    },
  },
  {
    id: 'ex-space-collision',
    kind: 'space',
    title: 'Space and time: why Ethernet needs a minimum frame',
    lesson: () => {
      const [Tp, late] = [5, 4.5]
      const m = motion({ id: 'ex-space-collision', eyebrow: 'Networks', title: 'Why Ethernet needs a minimum frame' })
      const S = m.space('S', ['A', 'B'], { tp: Tp, shared: true, unit: 'µs' })
      const a = S.send('A', { at: 0, for: 2 * Tp, label: 'frame of A', tone: 'named' })
      S.clock(late)
      m.step('A starts to send', 'B has heard nothing yet, so for B the cable is free.')
      S.tone(a, 'base')
      const b = S.send('B', { at: late, for: 1.5, label: 'B', tone: 'named' })
      S.dot('B', Tp, 'error')
      S.clock(6)
      m.step('B starts just before A arrives', 'The two signals meet next to B, and B notices at once.')
      S.span('A', 0, late + Tp, 'about 2 Tp', { tone: 'named' })
      S.tone(b, 'base')
      S.dot('A', late + Tp, 'error')
      S.clock(late + Tp)
      m.step('The news needs one more trip', 'A hears of the collision almost 2 Tp after its start.')
      S.clock(null)
      m.step('So A must still be sending', 'A frame needs Tt of at least 2 Tp. A shorter one ends before the news arrives.', { result: 'L ≥ 2 · Tp · B' })
      return m.done()
    },
  },
  {
    id: 'ex-space-window',
    kind: 'space',
    title: 'Space and time: a window of three, one frame lost',
    lesson: () => {
      const m = motion({ id: 'ex-space-window', eyebrow: 'Networks', title: 'A window of three' })
      const S = m.space('S', ['Sender', 'Receiver'], { tp: 3, unit: 'ms' })
      for (let i = 0; i < 3; i++) S.send('Sender', { at: i, for: 1, label: `${i}`, lost: i === 1 ? 0.6 : undefined })
      S.span('Sender', 0, 1, 'Tt')
      S.clock(3)
      m.step('Three frames leave together', 'The sender does not wait between them.')
      S.send('Receiver', { at: 4, for: 0, to: 'Sender', label: 'ACK 1', tone: 'named' })
      S.clock(7)
      m.step('Frame 1 is lost on the way', 'The receiver confirms frame 0 and asks for frame 1.')
      S.send('Sender', { at: 7, for: 1, label: '1 again' })
      S.clock(null)
      m.step('Frame 1 goes out again')
      return m.done()
    },
  },
  {
    id: 'ex-space-hops',
    kind: 'space',
    title: 'Space and time: a packet through two routers',
    lesson: () => {
      const m = motion({ id: 'ex-space-hops', eyebrow: 'Networks', title: 'Store and forward' })
      const S = m.space('S', ['A', 'R1', 'R2', 'B'], { tp: 1.5, unit: 'ms' })
      const hops = ['A', 'R1', 'R2', 'B']
      let t = 0
      for (let i = 0; i < 3; i++) {
        S.send(hops[i], { at: t, for: 2, to: hops[i + 1], label: i ? undefined : 'packet' })
        t += 2.5
        S.clock(t)
        m.step(`${hops[i + 1]} has the whole packet`, i < 2 ? 'Only now may it pass the packet on.' : 'Three links, three times Tt + Tp.')
      }
      S.span('A', 0, 2, 'Tt')
      S.clock(null)
      m.step('The whole trip', 'Each link adds one Tt and its own Tp.', { result: '3 (Tt + Tp)' })
      return m.done()
    },
  },
  {
    id: 'ex-space-states',
    kind: 'space',
    title: 'Space and time: opening a TCP connection',
    lesson: () => {
      const m = motion({ id: 'ex-space-states', eyebrow: 'Networks', title: 'Opening a TCP connection' })
      const S = m.space('S', ['Client', 'Server'], { tp: 10, unit: 'ms' })
      S.state('Client', 0, 'CLOSED')
      S.state('Server', 0, 'LISTEN')
      m.step('The server waits', 'It listens before anyone calls.')
      const syn = S.send('Client', { at: 3, for: 0, label: 'SYN', tone: 'named' })
      S.state('Client', 3, 'SYN-SENT')
      S.state('Server', 13, 'SYN-RCVD')
      S.clock(13)
      m.step('The client asks', 'It sends SYN and waits for an answer.')
      S.tone(syn, 'base')
      const both = S.send('Server', { at: 14, for: 0, label: 'SYN + ACK', tone: 'named' })
      S.state('Client', 24, 'ESTABLISHED')
      S.clock(24)
      m.step('The server agrees and asks back', 'Its one segment carries both.')
      S.tone(both, 'base')
      S.send('Client', { at: 25, for: 0, label: 'ACK', tone: 'named' })
      S.state('Server', 35, 'ESTABLISHED')
      S.clock(35)
      m.step('The client confirms', 'Now both sides know that both directions work.', { result: 'one RTT before the client may send data' })
      return m.done()
    },
  },
  {
    id: 'ex-ring',
    kind: 'ring',
    title: 'A token ring: one frame goes round',
    lesson: () => {
      const m = motion({ id: 'ex-ring', eyebrow: 'Networks', title: 'One frame goes round' })
      const R = m.ring('R', ['A', 'B', 'C', 'D', 'E', 'F'], { bits: 40 })
      R.centre('latency', '40 bits')
      R.arc('token', R.at('A'), 0.02, { label: 'token', tone: 'named' })
      m.step('The token reaches A', 'Only the holder of the token may send.')
      R.remove('token')
      R.arc('frame', 0.4, 0.4, { label: 'frame' })
      m.mark(R.station('A'), 'active')
      m.step('A sends its frame', 'The frame passes every station. D will copy it.')
      R.arc('frame', 1, 0.6)
      m.step('The first bit is back at A', 'A takes its own frame off the ring, bit by bit.')
      R.remove('frame')
      R.arc('token', R.at('B'), 0.02, { label: 'token', tone: 'named' })
      m.calm()
      m.step('The token goes on to B')
      return m.done()
    },
  },
]
