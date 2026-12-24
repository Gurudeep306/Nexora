import { rint } from '../../../algorithms/util'
import type { Tracer, TTree } from '../../../engine/tracer'

/*
 * Tries: helpers shared by the chapter's animations.
 *
 * A trie is drawn as a tree whose edges carry the letters. Each node shows
 * the letter that leads to it (the root shows ·), and a node where a word
 * ends carries a ★ under it. Children are kept in alphabetical order, so the
 * drawing is the same whatever order the words arrive in, and a left-to-right
 * walk reads the words sorted.
 */

export { traced } from '../binary-trees/shared'

export const WORD_RE = /^[a-z]+$/

/** Lowercase words from a text input. */
export function wordsOf(raw: unknown, opts: { max?: number; min?: number; maxLen?: number; what?: string } = {}): string[] {
  const { max = 8, min = 1, maxLen = 8, what = 'words' } = opts
  const ws = String(raw ?? '').toLowerCase().split(/[\s,]+/).filter(Boolean)
  if (ws.length < min) throw new Error(min === 1 ? `Type some ${what}, for example car cat dog.` : `Type at least ${min} ${what}.`)
  for (const w of ws) {
    if (!WORD_RE.test(w)) throw new Error(`"${w}" must use the letters a to z only.`)
    if (w.length > maxLen) throw new Error(`"${w}" is longer than ${maxLen} letters; keep words short so the tree fits.`)
  }
  if (ws.length > max) throw new Error(`At most ${max} ${what}, so the tree stays readable.`)
  return ws
}

export const TXT = (name: string, label: string, def: string, maxLen = 60) => ({ name, label, type: 'string' as const, default: def, maxLen })
export const NUM = (name: string, label: string, def: number, min?: number, max?: number) => ({
  name,
  label,
  type: 'number' as const,
  default: String(def),
  ...(min !== undefined ? { min } : {}),
  ...(max !== undefined ? { max } : {}),
})

const POOL = ['car', 'cat', 'cart', 'care', 'dog', 'do', 'dot', 'tea', 'ten', 'to', 'tin', 'inn', 'in', 'an', 'and', 'ant', 'bat', 'bad', 'ban', 'band']
/** A few random words that share prefixes. */
export function randomWords(n = rint(4, 6)) {
  const pool = [...POOL].sort(() => Math.random() - 0.5)
  return pool.slice(0, n).join(' ')
}

/**
 * A trie on the stage. Node ids are the tracer's; `kids` maps a node to its
 * letter → child, `end` counts the words ending there and `pass` the words
 * passing through (both shown only when asked).
 */
export class TrieView {
  T: TTree
  root: string
  kids = new Map<string, Map<string, string>>()
  end = new Map<string, number>()
  pass = new Map<string, number>()
  letter = new Map<string, string>()
  showPass: boolean

  constructor(t: Tracer, opts: { id?: string; label?: string; showPass?: boolean } = {}) {
    this.T = t.tree(opts.id ?? 'trie', { label: opts.label ?? 'trie' })
    this.showPass = !!opts.showPass
    this.root = this.T.node('·')
    this.T.setRoot(this.root)
    this.kids.set(this.root, new Map())
    this.letter.set(this.root, '')
    this.pass.set(this.root, 0)
  }

  child(id: string, ch: string) {
    return this.kids.get(id)?.get(ch) ?? null
  }
  /** Letters of the children of id, in alphabetical order. */
  letters(id: string) {
    return [...(this.kids.get(id)?.keys() ?? [])].sort()
  }
  isEnd(id: string) {
    return (this.end.get(id) ?? 0) > 0
  }
  /** The word spelled from the root to id. */
  wordOf(id: string): string {
    let s = ''
    let cur: string | null = id
    while (cur && cur !== this.root) {
      s = (this.letter.get(cur) ?? '') + s
      cur = this.T.parent(cur)
    }
    return s
  }

  /** Re-lay a node's children in alphabetical order (the drawing keeps slots by index). */
  private relay(id: string) {
    const ks = this.kids.get(id)!
    const sorted = [...ks.keys()].sort()
    const n = this.T.nodes.get(id)!
    n.children = []
    n.edgeLabels = []
    sorted.forEach((ch, i) => this.T.setChild(id, i, ks.get(ch)!, ch))
  }

  /** Make the child for ch under id (it must not exist yet). */
  make(id: string, ch: string) {
    const c = this.T.node(ch)
    this.kids.get(id)!.set(ch, c)
    this.kids.set(c, new Map())
    this.letter.set(c, ch)
    this.pass.set(c, 0)
    this.relay(id)
    this.paint(c)
    return c
  }

  /** Remove a leaf child ch of id. */
  drop(id: string, ch: string) {
    const c = this.kids.get(id)!.get(ch)!
    this.kids.get(id)!.delete(ch)
    this.T.remove(c)
    this.relay(id)
  }

  /** Write the node's note: ★ for a word end, and the pass count when shown. */
  paint(id: string) {
    if (id === this.root) {
      if (this.showPass) this.T.note(id, `${this.pass.get(id) ?? 0}`)
      return
    }
    const star = this.isEnd(id) ? '★' : ''
    const cnt = this.showPass ? String(this.pass.get(id) ?? 0) : ''
    const note = [cnt, star].filter(Boolean).join(' ')
    this.T.note(id, note || null)
  }

  setEnd(id: string, k: number) {
    if (k <= 0) this.end.delete(id)
    else this.end.set(id, k)
    this.paint(id)
  }
  addPass(id: string, d: number) {
    this.pass.set(id, (this.pass.get(id) ?? 0) + d)
    this.paint(id)
  }

  /** Insert without frames. Returns the end node. */
  insertQuiet(w: string) {
    let cur = this.root
    this.addPass(cur, 1)
    for (const ch of w) {
      cur = this.child(cur, ch) ?? this.make(cur, ch)
      this.addPass(cur, 1)
    }
    this.setEnd(cur, (this.end.get(cur) ?? 0) + 1)
    return cur
  }

  /** Light the edges from the root down to id (the path walked so far). */
  lightPath(id: string, role: 'active' | 'found' = 'active') {
    let cur: string | null = id
    while (cur && cur !== this.root) {
      const p = this.T.parent(cur)
      if (!p) break
      this.T.edgeRole(p, cur, role)
      cur = p
    }
    return this
  }

  clear() {
    this.T.clear()
    return this
  }
  nodeCount() {
    return this.kids.size
  }
}

/** Fixed-width binary of x. */
export const bin = (x: number, bits: number) => x.toString(2).padStart(bits, '0')
