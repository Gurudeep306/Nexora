/*
  The registry of event kinds (CONTRACTS.md C2). Every kind an engine emits is
  registered here once: the engine that emits it, the shape of its `data`, and
  the message id of its step-list line (`eng.event.<kind>`, which must exist in
  i18n/en.json). The event log refuses a kind that is not registered, and a
  test fails if any engine emits one.

  Each engine's phase adds its own kinds here (P03 jsrun, P04 sandbox, P05
  browser, …). A step-list message gets the event's data as its values, plus
  `file` and `line` from the event's `at` when it has one.
*/
import type { EngineName } from '../contracts.ts'

/** The type of one field of an event's data. A trailing '?' marks it optional. */
export type FieldType = 'string' | 'number' | 'integer' | 'boolean' | 'bytes' | 'object' | 'array' | 'unknown'
export type FieldSpec = FieldType | `${FieldType}?`

export interface KindSpec {
  engine: EngineName
  /** the fields of `data` and their types; no other field is allowed */
  data: Record<string, FieldSpec>
}

/** Every registered kind. Keys are the kind ('http.request'); the message id is `eng.event.<kind>`. */
export const KINDS: Record<string, KindSpec> = {
  // jsrun (P03, ENGINES.md §5): JavaScript with every step recorded
  'code.line': { engine: 'jsrun', data: { step: 'integer', node: 'string' } },
  // jsrun 1.3.0 (lesson 15-03): how the entry file was read before it ran (knob `read`, core/read.ts)
  'code.words': { engine: 'jsrun', data: { file: 'string', words: 'array' } },
  'code.tree': { engine: 'jsrun', data: { file: 'string', trees: 'array' } },
  'var.set': { engine: 'jsrun', data: { name: 'string', value: 'unknown' } },
  'call.enter': { engine: 'jsrun', data: { fn: 'string', call: 'integer', depth: 'integer', cls: 'string?', obj: 'integer?', from: 'integer?', thread: 'integer?' } },
  'call.exit': { engine: 'jsrun', data: { fn: 'string', call: 'integer', depth: 'integer', obj: 'integer?', thread: 'integer?' } },
  // the code design view (P44): learner objects and their fields, and simulated threads
  'obj.create': { engine: 'jsrun', data: { obj: 'integer', cls: 'string', fields: 'object', thread: 'integer?' } },
  'obj.field': { engine: 'jsrun', data: { obj: 'integer', field: 'string', value: 'unknown', thread: 'integer?', race: 'object?' } },
  'thread.switch': { engine: 'jsrun', data: { thread: 'integer', from: 'integer?', reason: 'string' } },
  'stack': { engine: 'jsrun', data: { frames: 'array' } },
  'await.suspend': { engine: 'jsrun', data: { fn: 'string', call: 'integer', kind: 'string' } },
  'await.resume': { engine: 'jsrun', data: { fn: 'string', call: 'integer', value: 'unknown' } },
  'promise.state': { engine: 'jsrun', data: { promise: 'integer', state: 'string', value: 'unknown?' } },
  'promise.then': { engine: 'jsrun', data: { promise: 'integer', state: 'string' } },
  'microtask.queue': { engine: 'jsrun', data: { source: 'string', promise: 'integer' } },
  'microtask.run': { engine: 'jsrun', data: {} },
  'timer.set': { engine: 'jsrun', data: { timer: 'integer', delay: 'number', due: 'integer', repeat: 'boolean' } },
  'timer.clear': { engine: 'jsrun', data: { timer: 'integer' } },
  'task.queue': { engine: 'jsrun', data: { task: 'integer', timer: 'integer', source: 'string' } },
  'task.run': { engine: 'jsrun', data: { task: 'integer', timer: 'integer', source: 'string' } },
  'console': { engine: 'jsrun', data: { method: 'string', text: 'string' } },
  'error': { engine: 'jsrun', data: { name: 'string', message: 'string', uncaught: 'boolean' } },
  'limit.hit': { engine: 'jsrun', data: { limit: 'string' } },

  // sandbox (P04, ENGINES.md §1): the course's server framework, nexora:server
  'http.request': { engine: 'sandbox', data: { method: 'string', url: 'string', path: 'string', headers: 'array', body: 'string' } },
  'route.match': { engine: 'sandbox', data: { route: 'string', params: 'object' } },
  'mw.enter': { engine: 'sandbox', data: { name: 'string', index: 'integer' } },
  'mw.exit': { engine: 'sandbox', data: { name: 'string', index: 'integer' } },
  'handler.enter': { engine: 'sandbox', data: { name: 'string', route: 'string' } },
  'http.response': { engine: 'sandbox', data: { status: 'integer', reason: 'string', headers: 'array', body: 'string', raw: 'string' } },
  'error.thrown': { engine: 'sandbox', data: { name: 'string', message: 'string' } },
  'error.handled': { engine: 'sandbox', data: { name: 'string', message: 'string' } },
  'db.insert': { engine: 'sandbox', data: { store: 'string', id: 'string', row: 'unknown' } },
  'db.get': { engine: 'sandbox', data: { store: 'string', id: 'string', found: 'boolean' } },
  'db.list': { engine: 'sandbox', data: { store: 'string', count: 'integer' } },
  'db.update': { engine: 'sandbox', data: { store: 'string', id: 'string', row: 'unknown' } },
  'db.remove': { engine: 'sandbox', data: { store: 'string', id: 'string', found: 'boolean' } },
  'db.set': { engine: 'sandbox', data: { store: 'string', key: 'string', row: 'unknown' } },

  // browser (P05, ENGINES.md §2): Nexora Browser, a browser model following the standards
  'nav.start': { engine: 'browser', data: { url: 'string', method: 'string', how: 'string' } },
  'nav.error': { engine: 'browser', data: { url: 'string', error: 'string' } },
  'form.submit': { engine: 'browser', data: { url: 'string', method: 'string', enctype: 'string', entries: 'array' } },
  'request.build': { engine: 'browser', data: { method: 'string', url: 'string', headers: 'array', body: 'string', cookies: 'array', left: 'array', sameSite: 'boolean' } },
  'http.send': { engine: 'browser', data: { method: 'string', url: 'string', headers: 'array', body: 'string', start: 'string?', raw: 'string?' } },
  'http.receive': { engine: 'browser', data: { status: 'integer', url: 'string', headers: 'array', body: 'string', site: 'boolean', by: 'string?', raw: 'boolean?' } },
  'http.reject': { engine: 'browser', data: { url: 'string', status: 'integer', why: 'string', text: 'string?', promised: 'integer?', got: 'integer?' } },
  'http.extra': { engine: 'browser', data: { url: 'string', bytes: 'integer', text: 'string' } },
  'http.lost': { engine: 'browser', data: { method: 'string', url: 'string', status: 'integer' } },
  'redirect.follow': { engine: 'browser', data: { status: 'integer', from: 'string', to: 'string', method: 'string', nextMethod: 'string' } },
  'cookie.set': { engine: 'browser', data: { name: 'string', value: 'string', domain: 'string', path: 'string', expires: 'unknown', secure: 'boolean', httpOnly: 'boolean', sameSite: 'string', replaced: 'boolean' } },
  'cookie.reject': { engine: 'browser', data: { name: 'string', line: 'string' } },
  'cache.hit': { engine: 'browser', data: { url: 'string', age: 'integer' } },
  'cache.miss': { engine: 'browser', data: { url: 'string' } },
  'cache.revalidate': { engine: 'browser', data: { url: 'string', validators: 'array', outcome: 'string' } },
  'cache.bypass': { engine: 'browser', data: { url: 'string' } },
  'cache.store': { engine: 'browser', data: { url: 'string', stored: 'boolean' } },
  'history.push': { engine: 'browser', data: { index: 'integer', url: 'string', method: 'string', length: 'integer' } },
  'history.replace': { engine: 'browser', data: { index: 'integer', url: 'string', method: 'string', length: 'integer' } },
  'history.traverse': { engine: 'browser', data: { from: 'integer', to: 'integer', url: 'string', method: 'string' } },
  'page.load': { engine: 'browser', data: { url: 'string', status: 'integer', title: 'string', links: 'array', forms: 'array' } },
  'reload.confirm': { engine: 'browser', data: { url: 'string', method: 'string' } },
  'reload.answer': { engine: 'browser', data: { resend: 'boolean' } },
  // Be the system (P40): the learner plays a host
  'role.ask': { engine: 'browser', data: { role: 'string', host: 'string', method: 'string', url: 'string', headers: 'array', body: 'string' } },
  'role.answer': { engine: 'browser', data: { role: 'string', host: 'string', url: 'string', status: 'integer', headers: 'array', body: 'string' } },
  'role.refuse': { engine: 'browser', data: { action: 'string', reason: 'string', url: 'string?', status: 'unknown?', name: 'string?' } },
  'time.advance': { engine: 'browser', data: { ms: 'number', now: 'integer' } },
  'fetch.start': { engine: 'browser', data: { url: 'string', method: 'string', credentials: 'string' } },
  'fetch.done': { engine: 'browser', data: { url: 'string', ok: 'boolean', status: 'integer', headers: 'array', body: 'string' } },
  'fetch.fail': { engine: 'browser', data: { url: 'string', method: 'string', error: 'string' } },
  'cors.preflight': { engine: 'browser', data: { url: 'string', method: 'string', headers: 'array', cached: 'boolean', ok: 'boolean' } },
  'cors.allow': { engine: 'browser', data: { url: 'string' } },
  'cors.block': { engine: 'browser', data: { url: 'string', stage: 'string' } },

  // wire (P29, ENGINES.md §4): the lab's live probes, your own connection
  'dns.query': { engine: 'wire', data: { id: 'integer', server: 'string', serverName: 'string', zone: 'string', name: 'string', type: 'string', proto: 'string', depth: 'integer', bytes: 'integer', hex: 'string' } },
  'dns.answer': { engine: 'wire', data: { id: 'integer', server: 'string', serverName: 'string', zone: 'string', depth: 'integer', proto: 'string', ms: 'number', bytes: 'integer', hex: 'string', rcode: 'string', aa: 'boolean', tc: 'boolean', outcome: 'string', answers: 'array', authority: 'array', additional: 'array', next: 'string?' } },
  'dns.fail': { engine: 'wire', data: { server: 'string', serverName: 'string', zone: 'string', depth: 'integer', proto: 'string', ms: 'number', error: 'string' } },
  'dns.done': { engine: 'wire', data: { name: 'string', type: 'string', ok: 'boolean', outcome: 'string', records: 'array', ms: 'number', queries: 'integer', error: 'string?' } },
  'tls.hello': { engine: 'wire', data: { serverName: 'string?', versions: 'array', cipherSuites: 'array', groups: 'array', keyShares: 'array', alpn: 'array', ech: 'boolean', bytes: 'integer', tlsVersion: 'string?', cipher: 'string?', negotiatedAlpn: 'string?' } },
  'net.hop': { engine: 'wire', data: { hop: 'string', ms: 'number', host: 'string', kept: 'boolean' } },
  'net.timing': { engine: 'wire', data: { url: 'string', from: 'string', protocol: 'string', reused: 'boolean', dns: 'number', connect: 'number', tls: 'number', wait: 'number', download: 'number', total: 'number', bytes: 'integer' } },

  // machine (P42, ENGINES.md §11): the toy machine of Module 15
  'machine.start': { engine: 'machine', data: { cells: 'array', pc: 'integer', acc: 'integer' } },
  'machine.step': { engine: 'machine', data: { pc: 'integer', value: 'integer', op: 'string', cell: 'integer', read: 'array', wrote: 'array', acc: 'integer', next: 'integer', wrapped: 'boolean' } },
  'machine.print': { engine: 'machine', data: { value: 'integer', shown: 'array' } },
  'machine.halt': { engine: 'machine', data: { reason: 'string', pc: 'integer', count: 'integer' } },
  'machine.set': { engine: 'machine', data: { cell: 'integer', from: 'integer', to: 'integer', asked: 'integer', wrapped: 'boolean' } },
  'machine.encode': { engine: 'machine', data: { text: 'string', cell: 'integer', chars: 'array', bytes: 'integer', fit: 'boolean' } },
  'machine.reset': { engine: 'machine', data: { cells: 'array' } },

  // db (P16, ENGINES.md §3): NexoraDB, a teaching database following PostgreSQL
  'db.parse': { engine: 'db', data: { session: 'integer?', statements: 'integer', kinds: 'array' } },
  'db.plan': { engine: 'db', data: { session: 'integer?', shape: 'unknown', text: 'array' } },
  'db.page.read': { engine: 'db', data: { rel: 'string', page: 'integer', hit: 'boolean', evicted: 'unknown' } },
  'db.page.write': { engine: 'db', data: { rel: 'string', page: 'integer', hit: 'boolean', evicted: 'unknown' } },
  'db.btree.visit': { engine: 'db', data: { index: 'string', node: 'integer', level: 'integer', leaf: 'boolean' } },
  'db.btree.split': { engine: 'db', data: { index: 'string', node: 'integer', newNode: 'integer', level: 'integer', separator: 'array' } },
  'db.btree.merge': { engine: 'db', data: { index: 'string', kept: 'integer', removed: 'integer', level: 'integer' } },
  'db.btree.root': { engine: 'db', data: { index: 'string', root: 'integer', level: 'integer' } },
  'db.result': { engine: 'db', data: { session: 'integer?', command: 'string', columns: 'array', rows: 'array' } },
  'db.error': { engine: 'db', data: { session: 'integer?', code: 'string', message: 'string' } },
  // db, stage 2 (P17): transactions, row versions, locks, the write-ahead log
  'db.begin': { engine: 'db', data: { session: 'integer', isolation: 'string', readOnly: 'boolean' } },
  'db.commit': { engine: 'db', data: { session: 'integer', xid: 'integer' } },
  'db.rollback': { engine: 'db', data: { session: 'integer', xid: 'integer' } },
  'db.snapshot': { engine: 'db', data: { session: 'integer', xmin: 'integer', xmax: 'integer', xip: 'array' } },
  'db.xid': { engine: 'db', data: { session: 'integer', xid: 'integer' } },
  'db.row.version': { engine: 'db', data: { session: 'integer', rel: 'string', page: 'integer', slot: 'integer', xid: 'integer', action: 'string' } },
  'db.lock.wait': { engine: 'db', data: { session: 'integer', xid: 'integer', waitingFor: 'integer' } },
  'db.lock.grant': { engine: 'db', data: { session: 'integer', xid: 'integer', after: 'integer' } },
  'db.deadlock': { engine: 'db', data: { session: 'integer', xid: 'integer', waitingFor: 'integer' } },
  'db.recheck': { engine: 'db', data: { session: 'integer', rel: 'string', page: 'integer', slot: 'integer' } },
  'db.ssi.conflict': { engine: 'db', data: { reader: 'integer', writer: 'integer', rel: 'string', page: 'integer', slot: 'integer' } },
  'db.notice': { engine: 'db', data: { session: 'integer', code: 'string', message: 'string' } },
  'db.wal.append': { engine: 'db', data: { lsn: 'integer', record: 'string', xid: 'integer', rel: 'unknown' } },
  'db.wal.flush': { engine: 'db', data: { lsn: 'integer' } },
  'db.checkpoint': { engine: 'db', data: { lsn: 'integer' } },
  'db.vacuum': { engine: 'db', data: { rel: 'string', removed: 'integer' } },
  'db.crash': { engine: 'db', data: { lostRecords: 'integer', running: 'array' } },
  'db.recover': { engine: 'db', data: { fromLsn: 'integer', replayed: 'integer', aborted: 'array' } },
  // sim (P19, ENGINES.md §6): the scale and failure simulator, and Raft
  'sim.span': { engine: 'sim', data: { id: 'integer', client: 'string', op: 'string', key: 'integer', start: 'integer', end: 'integer', status: 'string', attempts: 'integer', hops: 'array' } },
  'sim.sample': { engine: 'sim', data: { part: 'string', queue: 'integer', busy: 'integer', utilization: 'number', hits: 'integer', misses: 'integer', done: 'integer', errors: 'integer' } },
  'sim.failure': { engine: 'sim', data: { at: 'integer', kind: 'string', part: 'string?', a: 'string?', b: 'string?', factor: 'number?' } },
  // Be the system (P40): the learner plays a balancer or a DNS server
  'sim.ask': { engine: 'sim', data: { part: 'string', role: 'string', t: 'integer', request: 'integer', op: 'string?', key: 'integer?', targets: 'array?', client: 'string?', n: 'integer' } },
  'sim.choice': { engine: 'sim', data: { part: 'string', role: 'string', request: 'integer', n: 'integer', target: 'string?', ttlUs: 'integer?', auto: 'boolean?' } },
  'sim.refuse': { engine: 'sim', data: { action: 'string', reason: 'string', part: 'string?' } },
  'sim.report': { engine: 'sim', data: { until: 'integer', requests: 'integer', ok: 'integer', errors: 'integer', timeouts: 'integer', goodput: 'number', latencyUs: 'object', little: 'object', firstFailure: 'unknown', parts: 'object' } },
  'raft.role': { engine: 'sim', data: { node: 'integer', term: 'integer', role: 'string' } },
  'raft.vote': { engine: 'sim', data: { from: 'integer', to: 'integer', term: 'integer', granted: 'boolean' } },
  'raft.commit': { engine: 'sim', data: { node: 'integer', index: 'integer', term: 'integer' } },
  'raft.submit': { engine: 'sim', data: { node: 'integer', term: 'integer', index: 'integer', command: 'string' } },
  'raft.dropped': { engine: 'sim', data: { command: 'string' } },
  'raft.down': { engine: 'sim', data: { node: 'integer' } },
  'raft.up': { engine: 'sim', data: { node: 'integer' } },
  'raft.report': { engine: 'sim', data: { violations: 'array', leaders: 'array', committed: 'integer', submitted: 'integer', nodes: 'array' } },
  // git (P22, ENGINES.md §7): Git's object model with real ids
  'git.object': { engine: 'git', data: { id: 'string', type: 'string' } },
  'git.ref': { engine: 'git', data: { ref: 'string', from: 'unknown', to: 'unknown' } },
  'git.head': { engine: 'git', data: { to: 'string', detached: 'boolean' } },
  'git.write': { engine: 'git', data: { path: 'string' } },
  'git.remove': { engine: 'git', data: { path: 'string' } },
  'git.add': { engine: 'git', data: { paths: 'array' } },
  'git.commit': { engine: 'git', data: { id: 'string', tree: 'string', parents: 'array', message: 'string' } },
  'git.checkout': { engine: 'git', data: { target: 'string', detached: 'boolean' } },
  'git.merge': { engine: 'git', data: { kind: 'string', id: 'unknown', base: 'unknown', theirs: 'string', conflicts: 'integer' } },
  'git.conflict': { engine: 'git', data: { path: 'string', kind: 'string' } },
  'git.rebase': { engine: 'git', data: { onto: 'unknown', picked: 'array', done: 'boolean' } },
  'git.abort': { engine: 'git', data: { operation: 'string' } },
  'git.error': { engine: 'git', data: { code: 'string', data: 'object' } },
  // map (P11, ENGINES.md §8): the Project map's live flow, placed on files and functions
  'map.file.enter': { engine: 'map', data: { file: 'string', fn: 'string', from: 'string' } },
  'map.file.exit': { engine: 'map', data: { file: 'string', fn: 'string', to: 'string' } },
  'map.call': { engine: 'map', data: { file: 'string', fn: 'string', fromFile: 'string', fromFn: 'string', args: 'array', result: 'unknown', found: 'string' } },
}

/** The message id of a kind's step-list line. */
export const messageIdOf = (kind: string): string => `eng.event.${kind}`

/** A registry the event log checks against: the real one, or a test's own. */
export type KindRegistry = Readonly<Record<string, KindSpec>>

/** Problems with an event's kind or data, as plain sentences for tests and logs (empty when it is valid). */
export function checkEventData(registry: KindRegistry, kind: string, data: Record<string, unknown>): string[] {
  const spec = registry[kind]
  if (!spec) return [`kind "${kind}" is not registered in engines/kinds.ts`]
  const problems: string[] = []
  for (const [field, typeSpec] of Object.entries(spec.data)) {
    const optional = typeSpec.endsWith('?')
    const type = (optional ? typeSpec.slice(0, -1) : typeSpec) as FieldType
    const value = data[field]
    if (value === undefined) {
      // not-shown: problems are for tests and engine logs
      if (!optional) problems.push(`${kind}: data.${field} is missing`)
      continue
    }
    // not-shown: problems are for tests and engine logs
    if (!matches(type, value)) problems.push(`${kind}: data.${field} should be ${type}`)
  }
  for (const field of Object.keys(data)) {
    // not-shown: problems are for tests and engine logs
    if (!(field in spec.data)) problems.push(`${kind}: data.${field} is not in the registered shape`)
  }
  return problems
}

function matches(type: FieldType, v: unknown): boolean {
  switch (type) {
    case 'string':
      return typeof v === 'string'
    case 'number':
      return typeof v === 'number' && Number.isFinite(v)
    case 'integer':
      return Number.isSafeInteger(v)
    case 'boolean':
      return typeof v === 'boolean'
    case 'bytes':
      return v instanceof Uint8Array
    case 'array':
      return Array.isArray(v)
    case 'object':
      return typeof v === 'object' && v !== null && !Array.isArray(v) && !(v instanceof Uint8Array)
    case 'unknown':
      return true
  }
}
