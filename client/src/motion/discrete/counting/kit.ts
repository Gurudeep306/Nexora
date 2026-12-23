/* Nexora Motion, discrete: the few drawings the counting figures share. */
import { textWidth } from '../../layout.ts'
import type { Structure, Tone } from '../../model.ts'
import type { ArrayApi, Motion } from '../../record.ts'
import { range } from './math.ts'

/** One row of small cells. */
export function cells(m: Motion, id: string, values: (string | number)[], title?: string): ArrayApi {
  const a = m.array(id, values, { title, index: false })
  a.s.dense = true
  return a
}
/** A table that fits a phone: long words take more lines. */
export function sheet(m: Motion, id: string, columns: string[], rows: (string | number)[][] = [], wrapMax = 84) {
  const t = m.table(id, columns, rows)
  t.s.textMode = 'wrap'
  t.s.wrapMax = wrapMax
  t.s.tight = true
  return t
}
/** Room for the cells of a wall on the narrowest stage. */
const ROOM = 222
/**
 * A wall of small cells, as many in a row as a phone takes: every string, every
 * arrangement, one cell each. Cells glide when the wall is put in another order.
 */
export class Wall {
  readonly m: Motion
  readonly s: Structure
  readonly ids: string[] = []
  /** Cells in a row: as few as the longest text of the run asks for. */
  private per = 8
  constructor(m: Motion, id: string, values: (string | number)[], title?: string, dense = true) {
    this.m = m
    this.s = m.grid(id, [], { title }).s
    this.s.dense = dense
    values.forEach((v) => this.add(v))
  }
  private lay() {
    const [least, pad] = this.s.dense ? [28, 10] : [44, 18]
    const w = Math.max(...this.ids.map((id) => textWidth(this.text(id), 15) + pad), least)
    this.per = Math.max(1, Math.min(this.per, Math.floor((ROOM + 4) / (w + 4))))
    this.s.cells = range(Math.ceil(this.ids.length / this.per)).map((r) => this.ids.slice(r * this.per, (r + 1) * this.per))
  }
  private order(ids: string[]) {
    this.ids.splice(0, this.ids.length, ...ids)
    this.lay()
  }
  text(id: string) {
    return String(this.m.block(id).fields[0].value)
  }
  add(v: string | number) {
    const id = this.m.uid(`${this.s.id}_`)
    this.m.addBlock({ id, of: this.s.id, shape: 'cell', fields: [{ key: 'v', value: v }] })
    this.ids.push(id)
    this.lay()
    return this
  }
  mark(at: number | number[], tone: Tone | null) {
    for (const i of [at].flat()) this.m.mark(this.ids[i], tone)
    return this
  }
  corner(i: number, text: string) {
    const b = this.m.block(this.ids[i])
    b.fields = [b.fields[0], { key: 'corner', value: text }]
    return this
  }
  /** Cells that will show the same come to stand together. */
  gather(key: Map<string, string>) {
    const seen = [...new Set(this.ids.map((id) => key.get(id)!))]
    this.order(seen.flatMap((k) => this.ids.filter((id) => key.get(id) === k)))
    return this
  }
  /** Of the cells that show the same, the first one stays. */
  fold() {
    const seen = new Set<string>()
    const stay = this.ids.filter((id) => !seen.has(this.text(id)) && seen.add(this.text(id)))
    for (const id of this.ids) if (!stay.includes(id)) this.m.removeBlock(id)
    this.order(stay)
    return this
  }
}
export function whole(text: string, say: string): number[] {
  const v = text.trim().split(/[\s,]+/).filter(Boolean)
  if (!v.length || v.some((x) => !/^\d{1,3}$/.test(x))) throw new Error(say)
  return v.map(Number)
}
