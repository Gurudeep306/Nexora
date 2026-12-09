/*
  The Why chain (FEATURES.md B1, UX.md §3): select any event and ask "why did
  this happen?". The answer is the engine's own record, never a guess: each
  event's `cause` (CONTRACTS.md C2) names the earlier event, the code line or
  the rule that produced it, and `at` names the code that ran. The chain walks
  those links backwards, newest first.

  Where it ends:
  - a **line** of code (the event's `at`, a cause's `line`, or for an error
    with no place, the line that was running when it was thrown),
  - a **rule** with its published source (content/engineering/rules.json), or
  - the learner's own **action**, when the engines recorded nothing earlier:
    every event carries the action that caused it (C2 `action`), so "you
    opened the cart" is a true end, not a filler.

  Pure: no React, no engines. The panel (WhyPanel.tsx) draws the links.
*/
import type { CodeRef, EngineEvent } from '../../contracts.ts'

/** One rule's published source (content/engineering/rules.json). */
export interface RuleSource {
  source: { title: string; url: string }
}
export type Rules = Readonly<Record<string, RuleSource>>

export type WhyLink =
  /** an earlier event caused it */
  | { kind: 'event'; seq: number }
  /** a line of code did it; `seq` is the event the line belongs to (Show selects it) */
  | { kind: 'line'; ref: CodeRef; seq: number }
  /** a rule made it so; `seq` is the event that cites it */
  | { kind: 'rule'; rule: string; seq: number; source?: RuleSource['source'] }
  /** the learner's action started it; `seq` is that action's first event */
  | { kind: 'action'; action: number; seq: number }

/** Longest chain we walk: a guard against a broken record, far above any real run. */
const MAX_LINKS = 64

/** The first event of each learner action (the event "Show" moves to for an action link). */
function firstOfAction(events: readonly EngineEvent[], action: number): number {
  const e = events.find((x) => x.action === action)
  return e ? e.seq : 0
}

/**
 * Why did event `seq` happen? The links from its nearest cause back to where
 * the record ends, newest first. Empty only when there is no such event.
 */
export function whyChain(events: readonly EngineEvent[], seq: number, rules: Rules = {}): WhyLink[] {
  const start = events[seq]
  if (!start || start.seq !== seq) return []
  const links: WhyLink[] = []
  const seen = new Set<number>()
  let cur: EngineEvent | undefined = start
  while (cur && links.length < MAX_LINKS) {
    seen.add(cur.seq)
    const c: EngineEvent['cause'] = cur.cause
    // The code that ran (at), then a code line the cause names, then the rule.
    if (cur.at) links.push({ kind: 'line', ref: cur.at, seq: cur.seq })
    else if (cur.kind.startsWith('error.')) {
      // An error without a place was thrown by the line being run: the last code line before it.
      const by = thrower(events, cur.seq)
      if (by?.at) links.push({ kind: 'line', ref: by.at, seq: by.seq })
    }
    if (c?.line && !(cur.at && sameRef(cur.at, c.line))) links.push({ kind: 'line', ref: c.line, seq: cur.seq })
    if (c?.rule) links.push({ kind: 'rule', rule: c.rule, seq: cur.seq, ...(rules[c.rule] ? { source: rules[c.rule].source } : {}) })
    const next: EngineEvent | undefined = c?.event !== undefined ? events[c.event] : undefined
    // A cause must be earlier in the same run; anything else is a broken record and ends the walk.
    if (!next || next.seq !== c?.event || next.seq >= cur.seq || seen.has(next.seq)) break
    links.push({ kind: 'event', seq: next.seq })
    cur = next
  }
  const last = links[links.length - 1]
  if (!last || last.kind === 'event') {
    const from = last ? events[last.seq] : start
    const first = firstOfAction(events, from.action)
    // The learner's action is the root; if the chain already stands on that action's first event, say so once.
    links.push({ kind: 'action', action: from.action, seq: first })
  }
  return links
}

/** The code line an error without a place was thrown from: the last one run before it in the same request. */
function thrower(events: readonly EngineEvent[], seq: number): EngineEvent | undefined {
  const engine = (events[seq] as EngineEvent & { engine?: string }).engine
  for (let q = seq - 1; q >= 0; q--) {
    const e = events[q] as EngineEvent & { engine?: string }
    if (e.engine !== engine) continue
    if (e.kind === 'http.request') return undefined
    if (e.kind === 'code.line' && e.at) return e
  }
  return undefined
}

function sameRef(a: CodeRef, b: CodeRef): boolean {
  return a.file === b.file && a.line === b.line && (a.col ?? 0) === (b.col ?? 0)
}

/** Where the chain ends: the last link (a line, a rule or the learner's action). */
export function rootOf(chain: readonly WhyLink[]): WhyLink | undefined {
  return chain[chain.length - 1]
}

/** The source text of a code line, trimmed (for the panel), or '' when the file or line is not there. */
export function lineText(files: Readonly<Record<string, string>>, ref: CodeRef): string {
  const src = files[ref.file]
  if (src === undefined) return ''
  return (src.split('\n')[ref.line - 1] ?? '').trim()
}
