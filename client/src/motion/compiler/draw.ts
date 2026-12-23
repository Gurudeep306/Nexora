/*
  Nexora Motion, compiler: pieces more than one chapter draws. Add one when a
  second chapter needs it; keep what only one needs in its own views file.
*/
import type { Motion } from '../record.ts'

/** A parse or syntax tree: parents centred over their children, however many there are. Set `under` on a block for its attribute. */
export function parseTree(m: Motion, id: string, title?: string) {
  const t = m.tree(id, { title })
  // Without this a tree with two children per node is laid out as a binary search tree: wider, and it would jump when a third child comes.
  t.s.binary = false
  return t
}
