/*
  Git's objects, encoded byte for byte as Git stores them before
  compressing (Pro Git, "Git Internals - Git Objects"; Git's
  Documentation/gitformat-*.txt):

    blob:   "blob <size>\0<content>"
    tree:   "tree <size>\0" then per entry "<mode> <name>\0<20-byte id>",
            entries sorted by name, a tree's name compared as if it ended in "/"
    commit: "commit <size>\0tree <id>\n[parent <id>\n…]author <name> <<email>> <seconds> <zone>\n
             committer …\n\n<message>"

  The id of an object is the SHA-1 of those bytes, so the model's ids are
  real Git's ids.
*/
import { concat, hexToBytes, sha1, utf8 } from './sha1.ts'

export type Mode = '100644' | '100755' | '40000' | '120000'

export interface TreeEntry {
  mode: Mode
  name: string
  id: string
}

export interface Person {
  name: string
  email: string
  /** seconds since 1970 */
  time: number
  /** "+0000", "+0530", … */
  zone: string
}

export type GitObject =
  | { type: 'blob'; content: string }
  | { type: 'tree'; entries: TreeEntry[] }
  | { type: 'commit'; tree: string; parents: string[]; author: Person; committer: Person; message: string }

const header = (type: string, body: Uint8Array) => concat([utf8(`${type} ${body.length}\0`), body])

/** Git's tree order: by name bytes, with a tree's name taken as name + "/" */
export function sortEntries(entries: TreeEntry[]): TreeEntry[] {
  const key = (e: TreeEntry) => utf8(e.mode === '40000' ? e.name + '/' : e.name)
  return [...entries].sort((a, b) => {
    const x = key(a)
    const y = key(b)
    for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i]
    return x.length - y.length
  })
}

export const personLine = (p: Person) => `${p.name} <${p.email}> ${p.time} ${p.zone}`

/** the bytes Git hashes for an object (its header and its body) */
export function encode(o: GitObject): Uint8Array {
  if (o.type === 'blob') return header('blob', utf8(o.content))
  if (o.type === 'tree') {
    const parts: Uint8Array[] = []
    for (const e of sortEntries(o.entries)) parts.push(utf8(`${e.mode} ${e.name}\0`), hexToBytes(e.id))
    return header('tree', concat(parts))
  }
  const lines = [`tree ${o.tree}`, ...o.parents.map((p) => `parent ${p}`), `author ${personLine(o.author)}`, `committer ${personLine(o.committer)}`]
  return header('commit', utf8(`${lines.join('\n')}\n\n${o.message}`))
}

export const objectId = (o: GitObject) => sha1(encode(o))
