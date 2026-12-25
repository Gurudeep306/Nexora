import type { Role, Scalar } from '../../engine/types'
import type { TGrid, Tracer } from '../../engine/tracer'

/*
 * What the reader typed into an animation, exactly, or an error that says what
 * to type. The player shows the error in the picture's place, so a picture
 * never quietly shows something other than the input.
 */

/** A text of the asked shape. */
export function typed(v: unknown, shape: RegExp, say: string): string {
  const text = String(v ?? '').trim()
  if (!shape.test(text)) throw new Error(say)
  return text
}

/** One of a few words, in any case; it comes back as it is written in `all`. */
export function oneOf<T extends string>(v: unknown, all: readonly T[]): T {
  const text = String(v ?? '').trim().toLowerCase()
  const hit = all.find((x) => x.toLowerCase() === text)
  if (!hit) throw new Error(`Type ${all.slice(0, -1).join(', ')} or ${all[all.length - 1]}.`)
  return hit
}

/** A whole number from lo to hi. */
export function whole(v: unknown, lo: number, hi: number): number {
  const n = Number(v)
  if (!Number.isInteger(n) || n < lo || n > hi) throw new Error(`Type a whole number from ${lo} to ${hi}.`)
  return n
}

/** Whole numbers from lo to hi, as many as allowed: at least `least`, at most `most`. */
export function wholes(v: unknown, least: number, most: number, lo = -999, hi = 999): number[] {
  const a = Array.isArray(v) ? (v as number[]) : []
  const many = least === most ? `${most}` : `${least} to ${most}`
  if (a.length < least || a.length > most || a.some((n) => !Number.isInteger(n) || n < lo || n > hi))
    throw new Error(`Type ${many} whole number${most === 1 ? '' : 's'} from ${lo} to ${hi}.`)
  return [...a]
}

/**
 * A sheet of paper with a name beside each line, for a story: `t.map` without
 * its column heads "key" and "value", which mean nothing to a first reader.
 */
export class Sheet {
  private grid: TGrid
  private names: Scalar[] = []
  constructor(t: Pick<Tracer, 'grid'>, id: string, opts: { label: string }) {
    this.grid = t.grid(id, [], { ...opts, rowLabels: [] })
  }
  has(name: Scalar) {
    return this.names.includes(name)
  }
  get(name: Scalar): Scalar | undefined {
    return this.grid.rows[this.names.indexOf(name)]?.[0]
  }
  /** Writes beside the name; a new name gets a line of its own. */
  set(name: Scalar, v: Scalar) {
    if (!this.has(name)) {
      this.names.push(name)
      this.grid.rows.push([v])
      // A new list each time: the frames drawn before keep theirs.
      this.grid.opts.rowLabels = this.names.map(String)
    } else this.grid.set(this.names.indexOf(name), 0, v)
    return this
  }
  add(name: Scalar, by = 1) {
    return this.set(name, Number(this.get(name) ?? 0) + by)
  }
  mark(name: Scalar, role: Role) {
    this.grid.role(this.names.indexOf(name), 0, role)
    return this
  }
  clear() {
    this.grid.clear()
    return this
  }
  get size() {
    return this.names.length
  }
  get entries() {
    return this.names.map((k, i) => ({ k, v: this.grid.rows[i][0] }))
  }
}
