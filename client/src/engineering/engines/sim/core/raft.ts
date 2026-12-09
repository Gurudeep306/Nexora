/*
  Raft (Diego Ongaro and John Ousterhout, "In Search of an Understandable
  Consensus Algorithm", USENIX ATC 2014): leader election and log
  replication, followed rule by rule from the paper's Figure 2, in the same
  deterministic event-driven style as the simulator.

  - Persistent state survives a restart: currentTerm, votedFor, log.
  - Election timeouts are drawn at random from a range (the paper, §5.2 and
    §9.3: "e.g., 150–300ms"); a leader sends heartbeats more often than any
    follower times out.
  - A leader commits an entry once a majority has it and it is from the
    leader's own term (§5.4.2, the reason for Figure 8).
  - Nodes can be killed, restarted and partitioned; messages can be delayed
    and lost.

  The checker watches the safety properties of §5.2–§5.4 on every run:
  Election Safety (at most one leader per term), Log Matching, Leader
  Completeness, and State Machine Safety (no two nodes apply different
  entries at the same index).
*/
import { rng, type Rng } from '../../core/seed.ts'
import { eventQueue } from './queue.ts'
import { chance, draw, type Dist } from './dist.ts'

export interface RaftOptions {
  seed: number
  nodes: number
  /** the paper's example range: 150–300 ms (§5.2, §9.3) */
  electionTimeoutUs?: [number, number]
  /** how often a leader sends AppendEntries with no entries; default a third of the shortest election timeout */
  heartbeatUs?: number
  latencyUs?: Dist
  loss?: number
  onEvent?: (kind: string, data: Record<string, unknown>, at: number) => void
  /**
    Leave out one of the paper's rules, to show why it is there (and to prove
    the checker catches what goes wrong):
    - 'vote-without-log-check': vote for any candidate, however old its log (§5.4.1)
    - 'commit-old-terms': commit an entry from an earlier term once a majority has it (Figure 8, §5.4.2)
  */
  breakRule?: 'vote-without-log-check' | 'commit-old-terms'
}

export type RaftAction =
  | { at: number; kind: 'submit'; command: string }
  | { at: number; kind: 'kill'; node: number }
  | { at: number; kind: 'restart'; node: number }
  | { at: number; kind: 'partition'; groups: number[][] }
  | { at: number; kind: 'heal' }

interface Entry {
  term: number
  command: string
}

interface Node {
  id: number
  up: boolean
  // persistent
  currentTerm: number
  votedFor: number | null
  log: Entry[]
  // volatile
  role: 'follower' | 'candidate' | 'leader'
  commitIndex: number
  lastApplied: number
  applied: Entry[]
  votes: Set<number>
  nextIndex: number[]
  matchIndex: number[]
  /** incremented to cancel pending timers when the node restarts or resets its timer */
  timerGen: number
}

type Msg =
  | { type: 'vote'; term: number; from: number; lastLogIndex: number; lastLogTerm: number }
  | { type: 'voteReply'; term: number; from: number; granted: boolean }
  | { type: 'append'; term: number; from: number; prevLogIndex: number; prevLogTerm: number; entries: Entry[]; leaderCommit: number }
  | { type: 'appendReply'; term: number; from: number; success: boolean; matchIndex: number }

export function raft(opts: RaftOptions) {
  const r: Rng = rng(opts.seed)
  const q = eventQueue<() => void>()
  let now = 0
  const at = (t: number, f: () => void) => q.push(Math.max(t, now), f)
  const [eMin, eMax] = opts.electionTimeoutUs ?? [150_000, 300_000]
  const heartbeat = opts.heartbeatUs ?? Math.floor(eMin / 3)
  const latency = opts.latencyUs ?? { uniform: [1_000, 5_000] as [number, number] }
  const emit = (kind: string, data: Record<string, unknown>) => opts.onEvent?.(kind, data, now)
  const n = opts.nodes
  const majority = Math.floor(n / 2) + 1

  const nodes: Node[] = Array.from({ length: n }, (_, id) => ({
    id,
    up: true,
    currentTerm: 0,
    votedFor: null,
    log: [],
    role: 'follower',
    commitIndex: 0,
    lastApplied: 0,
    applied: [],
    votes: new Set(),
    nextIndex: [],
    matchIndex: [],
    timerGen: 0,
  }))
  let groups: number[][] | null = null
  const canTalk = (a: number, b: number) => !groups || groups.some((g) => g.includes(a) && g.includes(b))

  // ---------------------------------------------------------------- the safety checker

  /** a broken safety property: which one, when, and the facts (a view words it) */
  const violations: { property: 'election-safety' | 'leader-completeness' | 'state-machine-safety' | 'log-matching' | 'committed-entry-changed'; at: number; detail: Record<string, number> }[] = []
  const leaders = new Map<number, number>()
  const committed = new Map<number, Entry>()
  const check = (ok: boolean, property: (typeof violations)[number]['property'], detail: Record<string, number>) => {
    if (!ok && violations.length < 20) violations.push({ property, at: now, detail })
  }

  const lastIndex = (x: Node) => x.log.length
  const termAt = (x: Node, i: number) => (i === 0 ? 0 : x.log[i - 1]?.term ?? -1)

  // ---------------------------------------------------------------- messages and timers

  function send(from: number, to: number, m: Msg) {
    if (!canTalk(from, to) || chance(opts.loss ?? 0, r)) return
    at(now + draw(latency, r), () => {
      if (nodes[to].up && canTalk(from, to)) receive(nodes[to], m)
    })
  }

  function resetElectionTimer(x: Node) {
    const gen = ++x.timerGen
    at(now + r.int(eMin, eMax), () => {
      if (x.up && x.timerGen === gen && x.role !== 'leader') startElection(x)
    })
  }

  function becomeFollower(x: Node, term: number) {
    if (term > x.currentTerm) {
      x.currentTerm = term
      x.votedFor = null
    }
    if (x.role !== 'follower') emit('raft.role', { node: x.id, term: x.currentTerm, role: 'follower' })
    x.role = 'follower'
  }

  function startElection(x: Node) {
    x.currentTerm++
    x.role = 'candidate'
    x.votedFor = x.id
    x.votes = new Set([x.id])
    emit('raft.role', { node: x.id, term: x.currentTerm, role: 'candidate' })
    resetElectionTimer(x)
    for (const y of nodes) if (y.id !== x.id) send(x.id, y.id, { type: 'vote', term: x.currentTerm, from: x.id, lastLogIndex: lastIndex(x), lastLogTerm: termAt(x, lastIndex(x)) })
    if (x.votes.size >= majority) becomeLeader(x)
  }

  function becomeLeader(x: Node) {
    x.role = 'leader'
    check(!leaders.has(x.currentTerm) || leaders.get(x.currentTerm) === x.id, 'election-safety', { term: x.currentTerm, first: leaders.get(x.currentTerm) ?? -1, second: x.id })
    leaders.set(x.currentTerm, x.id)
    // Leader Completeness: every committed entry is in the new leader's log
    for (const [i, e] of committed) check(x.log[i - 1]?.term === e.term && x.log[i - 1]?.command === e.command, 'leader-completeness', { leader: x.id, term: x.currentTerm, index: i })
    x.nextIndex = nodes.map(() => lastIndex(x) + 1)
    x.matchIndex = nodes.map((y) => (y.id === x.id ? lastIndex(x) : 0))
    emit('raft.role', { node: x.id, term: x.currentTerm, role: 'leader' })
    heartbeatLoop(x, x.currentTerm)
  }

  function heartbeatLoop(x: Node, term: number) {
    if (!x.up || x.role !== 'leader' || x.currentTerm !== term) return
    for (const y of nodes) if (y.id !== x.id) replicate(x, y.id)
    at(now + heartbeat, () => heartbeatLoop(x, term))
  }

  function replicate(x: Node, to: number) {
    const prev = x.nextIndex[to] - 1
    send(x.id, to, { type: 'append', term: x.currentTerm, from: x.id, prevLogIndex: prev, prevLogTerm: termAt(x, prev), entries: x.log.slice(prev).map((e) => ({ ...e })), leaderCommit: x.commitIndex })
  }

  function receive(x: Node, m: Msg) {
    // all servers: a higher term makes it a follower (Figure 2, "Rules for Servers")
    if (m.term > x.currentTerm) becomeFollower(x, m.term)
    switch (m.type) {
      case 'vote': {
        const upToDate = m.lastLogTerm > termAt(x, lastIndex(x)) || (m.lastLogTerm === termAt(x, lastIndex(x)) && m.lastLogIndex >= lastIndex(x))
        const granted = m.term >= x.currentTerm && (x.votedFor === null || x.votedFor === m.from) && (upToDate || opts.breakRule === 'vote-without-log-check')
        if (granted) {
          x.votedFor = m.from
          resetElectionTimer(x)
        }
        emit('raft.vote', { from: x.id, to: m.from, term: x.currentTerm, granted })
        return send(x.id, m.from, { type: 'voteReply', term: x.currentTerm, from: x.id, granted })
      }
      case 'voteReply': {
        if (x.role !== 'candidate' || m.term !== x.currentTerm || !m.granted) return
        x.votes.add(m.from)
        if (x.votes.size >= majority) becomeLeader(x)
        return
      }
      case 'append': {
        if (m.term < x.currentTerm) return send(x.id, m.from, { type: 'appendReply', term: x.currentTerm, from: x.id, success: false, matchIndex: 0 })
        // a valid leader for this term: a candidate steps down
        if (x.role !== 'follower') becomeFollower(x, m.term)
        resetElectionTimer(x)
        if (m.prevLogIndex > lastIndex(x) || termAt(x, m.prevLogIndex) !== m.prevLogTerm)
          return send(x.id, m.from, { type: 'appendReply', term: x.currentTerm, from: x.id, success: false, matchIndex: 0 })
        // append new entries, deleting a conflicting suffix (never truncating on a mere heartbeat)
        m.entries.forEach((e, k) => {
          const i = m.prevLogIndex + 1 + k
          if (x.log[i - 1] && x.log[i - 1].term !== e.term) x.log.length = i - 1
          if (!x.log[i - 1]) x.log.push({ ...e })
        })
        const match = m.prevLogIndex + m.entries.length
        if (m.leaderCommit > x.commitIndex) x.commitIndex = Math.min(m.leaderCommit, match)
        apply(x)
        return send(x.id, m.from, { type: 'appendReply', term: x.currentTerm, from: x.id, success: true, matchIndex: match })
      }
      case 'appendReply': {
        if (x.role !== 'leader' || m.term !== x.currentTerm) return
        if (!m.success) {
          x.nextIndex[m.from] = Math.max(1, x.nextIndex[m.from] - 1)
          return replicate(x, m.from)
        }
        x.matchIndex[m.from] = Math.max(x.matchIndex[m.from], m.matchIndex)
        x.nextIndex[m.from] = x.matchIndex[m.from] + 1
        // commit the highest index a majority has, if its entry is from this term (§5.4.2)
        for (let i = lastIndex(x); i > x.commitIndex; i--) {
          const have = nodes.filter((y) => (y.id === x.id ? lastIndex(x) : x.matchIndex[y.id]) >= i).length
          if (have >= majority && (x.log[i - 1].term === x.currentTerm || opts.breakRule === 'commit-old-terms')) {
            for (let k = x.commitIndex + 1; k <= i; k++) {
              const e = x.log[k - 1]
              const before = committed.get(k)
              check(!before || (before.term === e.term && before.command === e.command), 'committed-entry-changed', { index: k })
              committed.set(k, { ...e })
            }
            x.commitIndex = i
            emit('raft.commit', { node: x.id, index: i, term: x.currentTerm })
            apply(x)
            break
          }
        }
        return
      }
    }
  }

  function apply(x: Node) {
    while (x.lastApplied < x.commitIndex) {
      x.lastApplied++
      const e = x.log[x.lastApplied - 1]
      x.applied.push({ ...e })
      // State Machine Safety: every node applies the same entry at each index
      for (const y of nodes) {
        const other = y.applied[x.lastApplied - 1]
        if (y !== x && other) check(other.term === e.term && other.command === e.command, 'state-machine-safety', { a: x.id, b: y.id, index: x.lastApplied })
      }
    }
  }

  /** Log Matching (§5.3): two logs with the same term at an index are identical up to it */
  function checkLogMatching() {
    for (const a of nodes)
      for (const b of nodes) {
        if (a.id >= b.id) continue
        const len = Math.min(a.log.length, b.log.length)
        for (let i = len; i >= 1; i--) {
          if (a.log[i - 1].term !== b.log[i - 1].term) continue
          for (let k = 1; k <= i; k++) check(a.log[k - 1].term === b.log[k - 1].term && a.log[k - 1].command === b.log[k - 1].command, 'log-matching', { a: a.id, b: b.id, index: k, matching: i })
          break
        }
      }
  }

  // ---------------------------------------------------------------- running

  const actions: RaftAction[] = []
  let submitted = 0

  function run(until: number) {
    for (const x of nodes) resetElectionTimer(x)
    for (const a of actions)
      at(a.at, () => {
        if (a.kind === 'submit') {
          const leader = nodes.find((x) => x.up && x.role === 'leader' && nodes.every((y) => y.currentTerm <= x.currentTerm || !canTalk(x.id, y.id) || !y.up))
            ?? nodes.filter((x) => x.up && x.role === 'leader').sort((p, q2) => q2.currentTerm - p.currentTerm)[0]
          if (!leader) return emit('raft.dropped', { command: a.command })
          leader.log.push({ term: leader.currentTerm, command: a.command })
          leader.matchIndex[leader.id] = lastIndex(leader)
          submitted++
          emit('raft.submit', { node: leader.id, term: leader.currentTerm, index: lastIndex(leader), command: a.command })
        } else if (a.kind === 'kill') {
          nodes[a.node].up = false
          emit('raft.down', { node: a.node })
        } else if (a.kind === 'restart') {
          const x = nodes[a.node]
          // volatile state is lost; currentTerm, votedFor and the log were on stable storage
          Object.assign(x, { up: true, role: 'follower', commitIndex: 0, lastApplied: 0, applied: [], votes: new Set(), nextIndex: [], matchIndex: [] })
          x.timerGen++
          emit('raft.up', { node: a.node })
          resetElectionTimer(x)
        } else if (a.kind === 'partition') groups = a.groups
        else groups = null
      })
    for (;;) {
      const e = q.peek()
      if (!e || e.at > until) break
      q.pop()
      now = e.at
      e.item()
      checkLogMatching()
    }
    now = until
    return {
      violations: violations.map((v) => ({ ...v, detail: { ...v.detail } })),
      leaders: [...leaders.entries()].map(([term, node]) => ({ term, node })),
      committed: committed.size,
      submitted,
      nodes: nodes.map((x) => ({ id: x.id, up: x.up, term: x.currentTerm, role: x.role, log: x.log.length, commitIndex: x.commitIndex, applied: x.applied.map((e) => e.command) })),
    }
  }

  return { act: (a: RaftAction) => actions.push(a), run }
}
