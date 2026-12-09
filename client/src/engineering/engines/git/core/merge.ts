/*
  Line diff and three-way merge of one file's text, as Git's xdiff merge
  does by default (xdiff/xmerge.c, conflict style "merge", level
  "zealous"):

  - Lines are compared whole, newline included.
  - Changes from the base on each side are found with a longest-common-
    subsequence diff. Where only one side changed a region, that side wins;
    where both made the same change, it is taken once. Where both changed it
    differently, or their changes touch, it is a conflict.
  - "Zealous": inside a conflict, lines the two sides have in common are
    taken out of the conflict, which splits it into smaller ones.
  - Two conflicts with at most three unchanged lines between them become
    one conflict, so the reader sees one block instead of several.
  - A conflict is written with Git's markers:
      <<<<<<< ours-label
      …ours…
      =======
      …theirs…
      >>>>>>> theirs-label
*/

/** a text as lines, each keeping its newline (the last may have none) */
export function lines(text: string): string[] {
  const out: string[] = []
  let start = 0
  for (let i = 0; i < text.length; i++)
    if (text[i] === '\n') {
      out.push(text.slice(start, i + 1))
      start = i + 1
    }
  if (start < text.length) out.push(text.slice(start))
  return out
}

/** pairs (i, j) of a longest common subsequence of a and b, in order */
export function lcs(a: string[], b: string[]): [number, number][] {
  const n = a.length
  const m = b.length
  // lengths of the LCS of the suffixes, then a walk from the front
  const L: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  const out: [number, number][] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push([i, j])
      i++
      j++
    } else if (L[i + 1][j] >= L[i][j + 1]) i++
    else j++
  }
  return out
}

/** the changed regions of b against a: [aStart, aEnd) replaced by [bStart, bEnd) */
export function hunks(a: string[], b: string[]): { a0: number; a1: number; b0: number; b1: number }[] {
  const pairs = lcs(a, b)
  const out: { a0: number; a1: number; b0: number; b1: number }[] = []
  let i = 0
  let j = 0
  for (const [pi, pj] of [...pairs, [a.length, b.length] as [number, number]]) {
    if (pi > i || pj > j) out.push({ a0: i, a1: pi, b0: j, b1: pj })
    i = pi + 1
    j = pj + 1
  }
  return out
}

export interface MergeResult {
  text: string
  conflicts: number
}

type Segment = { kind: 'same'; lines: string[] } | { kind: 'change'; lines: string[] } | { kind: 'conflict'; o: string[]; t: string[] }

/** a three-way merge of one file's text */
export function merge3(base: string, ours: string, theirs: string, oursLabel: string, theirsLabel: string): MergeResult {
  const B = lines(base)
  const O = lines(ours)
  const T = lines(theirs)
  const ho = hunks(B, O).map((h) => ({ ...h, side: 'o' as const }))
  const ht = hunks(B, T).map((h) => ({ ...h, side: 't' as const }))
  // walk the base, grouping hunks that overlap or touch into regions
  const all = [...ho, ...ht].sort((x, y) => x.a0 - y.a0 || x.a1 - y.a1)
  const segs: Segment[] = []
  let pos = 0
  let k = 0
  while (k < all.length) {
    const first = all[k]
    let a1 = first.a1
    const group = [first]
    k++
    // hunks whose base ranges overlap or touch this region join it (as xdiff's i1 + chg1 < i2 test)
    while (k < all.length && all[k].a0 <= a1) {
      a1 = Math.max(a1, all[k].a1)
      group.push(all[k])
      k++
    }
    const a0 = Math.min(...group.map((h) => h.a0))
    if (a0 > pos) segs.push({ kind: 'same', lines: B.slice(pos, a0) })
    pos = a1
    const os = group.filter((h) => h.side === 'o')
    const ts = group.filter((h) => h.side === 't')
    // a side's text for the region: its hunks before the region shift where it starts; its hunks inside change its length
    const slice = (side: string[], every: { a0: number; a1: number; b0: number; b1: number }[], mine: { a0: number; a1: number; b0: number; b1: number }[]) => {
      const before = every.filter((h) => !mine.includes(h) && h.a0 < a0).reduce((d, h) => d + (h.b1 - h.b0) - (h.a1 - h.a0), 0)
      const inside = mine.reduce((d, h) => d + (h.b1 - h.b0) - (h.a1 - h.a0), 0)
      return side.slice(a0 + before, a1 + before + inside)
    }
    const oPart = os.length ? slice(O, ho, os) : B.slice(a0, a1)
    const tPart = ts.length ? slice(T, ht, ts) : B.slice(a0, a1)
    if (!ts.length) segs.push({ kind: 'change', lines: oPart })
    else if (!os.length) segs.push({ kind: 'change', lines: tPart })
    else if (oPart.join('') === tPart.join('')) segs.push({ kind: 'change', lines: oPart })
    else segs.push(...zealous(oPart, tPart))
  }
  if (pos < B.length) segs.push({ kind: 'same', lines: B.slice(pos) })
  const merged = simplify(segs)
  const out: string[] = []
  let conflicts = 0
  const nl = (x: string[]) => (x.length && !x[x.length - 1].endsWith('\n') ? [...x.slice(0, -1), x[x.length - 1] + '\n'] : x)
  for (const sg of merged) {
    if (sg.kind !== 'conflict') out.push(...sg.lines)
    else {
      conflicts++
      out.push(`<<<<<<< ${oursLabel}\n`, ...nl(sg.o), '=======\n', ...nl(sg.t), `>>>>>>> ${theirsLabel}\n`)
    }
  }
  return { text: out.join(''), conflicts }
}

/** split a conflict at the lines both sides share (xdl_refine_conflicts) */
function zealous(o: string[], t: string[]): Segment[] {
  const out: Segment[] = []
  const pairs = lcs(o, t)
  let i = 0
  let j = 0
  for (const [pi, pj] of [...pairs, [o.length, t.length] as [number, number]]) {
    if (pi > i || pj > j) out.push({ kind: 'conflict', o: o.slice(i, pi), t: t.slice(j, pj) })
    if (pi < o.length) {
      const last = out[out.length - 1]
      if (last && last.kind === 'same') last.lines.push(o[pi])
      else out.push({ kind: 'same', lines: [o[pi]] })
    }
    i = pi + 1
    j = pj + 1
  }
  return out
}

/**
  xdl_simplify_non_conflicts: two conflicts with at most 3 unchanged lines
  between them (and no other change) become one conflict.
*/
function simplify(segs: Segment[]): Segment[] {
  // join neighbouring unchanged runs first, so the gap between two conflicts is one segment
  const flat: Segment[] = []
  for (const sg of segs) {
    const last = flat[flat.length - 1]
    if (sg.kind === 'same' && last && last.kind === 'same') last.lines.push(...sg.lines)
    else flat.push(sg.kind === 'same' ? { kind: 'same', lines: [...sg.lines] } : sg)
  }
  const out: Segment[] = []
  for (let i = 0; i < flat.length; i++) {
    const sg = flat[i]
    const prev = out[out.length - 1]
    if (sg.kind === 'conflict' && prev && prev.kind === 'conflict') {
      prev.o.push(...sg.o)
      prev.t.push(...sg.t)
      continue
    }
    if (sg.kind === 'same' && prev && prev.kind === 'conflict' && sg.lines.length <= 3 && flat[i + 1]?.kind === 'conflict') {
      const next = flat[i + 1] as Extract<Segment, { kind: 'conflict' }>
      prev.o.push(...sg.lines, ...next.o)
      prev.t.push(...sg.lines, ...next.t)
      i++
      continue
    }
    out.push(sg.kind === 'conflict' ? { kind: 'conflict', o: [...sg.o], t: [...sg.t] } : sg)
  }
  return out
}
