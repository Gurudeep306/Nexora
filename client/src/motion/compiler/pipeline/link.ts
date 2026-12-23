/*
  Nexora Motion, compiler, chapter 1: after the compiler. Object files with holes, a linker that fills them, a loader
  that moves the program, and a two-pass assembler. One instruction takes one word. Checked against _lib01.py.
*/
export interface Instr {
  op: string
  /** A name that another file may define. */
  ref?: string
  /** An address inside its own file. */
  own?: number
  /** Anything else, such as #5. */
  arg?: string
}
export interface ObjectFile {
  name: string
  /** The names it defines, with their place in the file. */
  defines: Record<string, number>
  code: Instr[]
}
export interface Linked {
  starts: number[]
  /** Every defined name with its address in the joined program. */
  names: Record<string, number>
  code: { op: string; arg?: string; address?: number }[]
  /** A name nobody defines, or two files define. */
  wrong: { name: string; why: 'missing' | 'twice' } | null
}

export function link(files: ObjectFile[]): Linked {
  const starts: number[] = []
  const names: Record<string, number> = {}
  let at = 0
  let wrong: Linked['wrong'] = null
  for (const f of files) {
    starts.push(at)
    for (const [n, i] of Object.entries(f.defines)) {
      if (n in names) wrong ??= { name: n, why: 'twice' }
      else names[n] = at + i
    }
    at += f.code.length
  }
  const code = files.flatMap((f, k) =>
    f.code.map((c) => {
      if (c.ref !== undefined && !(c.ref in names)) wrong ??= { name: c.ref, why: 'missing' }
      return { op: c.op, arg: c.arg, address: c.ref !== undefined ? names[c.ref] : c.own !== undefined ? starts[k] + c.own : undefined }
    }),
  )
  return { starts, names, code, wrong }
}
export const loaded = (l: Linked, base: number) => l.code.map((c) => (c.address === undefined ? c : { ...c, address: c.address + base }))

export interface Assembled {
  lines: { label?: string; op: string; arg?: string; at: number }[]
  labels: Record<string, number>
  /** Labels used before they are defined: the reason for two passes. */
  early: string[]
}
export function assemble(lines: string[], origin = 0): Assembled {
  const labels: Record<string, number> = {}
  const early = new Set<string>()
  const read = lines.map((text, i) => {
    const m = /^\s*(?:([A-Za-z]\w*)\s*:)?\s*([A-Za-z]\w*)(?:\s+(\S+))?\s*$/.exec(text)
    if (!m) throw new Error(`Line ${i + 1}: write label: OP operand, and leave out what you do not need.`)
    return { label: m[1], op: m[2].toUpperCase(), arg: m[3], at: origin + i }
  })
  const all = new Set(read.map((l) => l.label).filter(Boolean))
  for (const l of read) {
    if (l.label) {
      if (l.label in labels) throw new Error(`The label ${l.label} is defined twice.`)
      labels[l.label] = l.at
    }
    if (l.arg && all.has(l.arg) && !(l.arg in labels)) early.add(l.arg)
    if (l.arg && /^[A-Za-z]/.test(l.arg) && !all.has(l.arg)) throw new Error(`${l.arg} is used, but no line has this label.`)
  }
  return { lines: read, labels, early: [...early] }
}
