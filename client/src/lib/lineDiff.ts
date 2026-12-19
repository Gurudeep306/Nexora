/*
  Line diff for the course labs (docs/redesign/03-learn.md §I3): Myers'
  O(ND) algorithm over lines, no dependency. Output is compared byte for
  byte, like the course's own verification: a trailing space or a missing
  final newline is a difference. Pure: tests/ink-lab-diff.test.js loads it.
*/
export type DiffOp = { kind: 'same' | 'del' | 'add'; text: string; a?: number; b?: number }

/** Split output into lines; a final newline ends the last line rather than starting an empty one. */
export function splitLines(s: string): string[] {
  if (s === '') return []
  const lines = s.split('\n')
  if (lines[lines.length - 1] === '') lines.pop()
  return lines
}

/** Myers diff of two line lists. 'del' lines are only in a (expected), 'add' only in b (yours). */
export function diffLines(a: readonly string[], b: readonly string[]): DiffOp[] {
  const n = a.length
  const m = b.length
  const max = n + m
  const off = max + 1
  const v = new Array<number>(2 * max + 3).fill(0)
  const trace: number[][] = []
  let found = false
  for (let d = 0; d <= max && !found; d++) {
    trace.push(v.slice())
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]) ? v[off + k + 1] : v[off + k - 1] + 1
      let y = x - k
      while (x < n && y < m && a[x] === b[y]) {
        x++
        y++
      }
      v[off + k] = x
      if (x >= n && y >= m) {
        found = true
        break
      }
    }
  }
  // Walk back through the saved frontiers.
  const ops: DiffOp[] = []
  let x = n
  let y = m
  for (let d = trace.length - 1; d >= 0; d--) {
    const vd = trace[d]
    const k = x - y
    const prevK = k === -d || (k !== d && vd[off + k - 1] < vd[off + k + 1]) ? k + 1 : k - 1
    const prevX = d === 0 ? 0 : vd[off + prevK]
    const prevY = prevX - prevK
    while (x > prevX && y > prevY) {
      x--
      y--
      ops.push({ kind: 'same', text: a[x], a: x + 1, b: y + 1 })
    }
    if (d === 0) break
    if (x === prevX) {
      y--
      ops.push({ kind: 'add', text: b[y], b: y + 1 })
    } else {
      x--
      ops.push({ kind: 'del', text: a[x], a: x + 1 })
    }
  }
  return ops.reverse()
}

export interface OutputCompare {
  /** Byte for byte the same. */
  same: boolean
  ops: DiffOp[]
  /** Lines that differ (counted on the longer side of each changed run). */
  differing: number
  /** Words about the final newline when only one side has it. */
  newline?: string
}

/** Same number of lines: compare line by line, so a changed line reads as "line 2: expected 2, yours 3". */
function pairLines(a: readonly string[], b: readonly string[]): DiffOp[] {
  const ops: DiffOp[] = []
  a.forEach((t, i) => {
    if (t === b[i]) ops.push({ kind: 'same', text: t, a: i + 1, b: i + 1 })
    else ops.push({ kind: 'del', text: t, a: i + 1 }, { kind: 'add', text: b[i], b: i + 1 })
  })
  return ops
}

/**
 * Compare byte for byte. `finalNewline: false` ignores one newline at the very
 * end: some of the site's runners return the output without it, so a correct
 * program must not read as different for that alone.
 */
export function compareOutput(expected: string, yours: string, { finalNewline = true }: { finalNewline?: boolean } = {}): OutputCompare {
  if (!finalNewline) {
    expected = expected.replace(/\n$/, '')
    yours = yours.replace(/\n$/, '')
  }
  const a = splitLines(expected)
  const b = splitLines(yours)
  const ops = a.length === b.length ? pairLines(a, b) : diffLines(a, b)
  let differing = 0
  let dels = 0
  let adds = 0
  const flush = () => {
    differing += Math.max(dels, adds)
    dels = adds = 0
  }
  for (const o of ops) {
    if (o.kind === 'same') flush()
    else if (o.kind === 'del') dels++
    else adds++
  }
  flush()
  const eNl = expected.endsWith('\n')
  const yNl = yours.endsWith('\n')
  const newline =
    expected !== '' && yours !== '' && eNl !== yNl ? (yNl ? 'Your output ends with a newline; the expected output does not.' : 'Your output has no newline at the end.') : undefined
  return { same: expected === yours, ops, differing, newline }
}

/** Trailing spaces and tabs drawn as "·" and "→" so they can be seen. */
export function showTrailing(line: string): string {
  const m = /[ \t]+$/.exec(line)
  if (!m) return line
  return line.slice(0, m.index) + m[0].replace(/ /g, '·').replace(/\t/g, '→')
}

/** "Output matches" or "3 lines differ" (the log's announcement). */
export function diffSummary(c: OutputCompare): string {
  if (c.same) return 'Output matches'
  if (!c.differing) return c.newline ?? 'Output differs in spacing'
  return `${c.differing} line${c.differing === 1 ? '' : 's'} differ${c.differing === 1 ? 's' : ''}`
}
