/* Descriptors, the table of open files, and the inode with its names. One file of 40 bytes, a process P and the child it may have. */
export const SIZE = 40
export const READ = 10
/** Descriptors a process can have in the picture; they count from 3, because 0, 1 and 2 are taken from the start. */
export const FDS = 3
export type Who = 'P' | 'C'
export interface Entry { id: number; slot: number; at: number; refs: number }
export interface Files { fds: Record<Who, (number | null)[]>; child: 'none' | 'there' | 'ended'; entries: Entry[]; names: string[]; gone: boolean; made: number }
/** o: P opens the file. 0 to 2, 3 to 5: P, or its child, reads through that descriptor. f: fork. l: one more name. u: rm. c: P closes its lowest descriptor. e: the child ends. */
export const MOVES = 'o012345fluce'
export const start = (): Files => ({ fds: { P: [null, null, null], C: [null, null, null] }, child: 'none', entries: [], names: ['a.txt'], gone: false, made: 0 })
const other = (s: Files) => ['a.txt', 'b.txt'].find((n) => !s.names.includes(n))
/** Why a move cannot be tried at all; null when it can. An open() without a name can be tried: it fails. */
export function not(s: Files, m: string): string | null {
  if (m === 'o') return s.fds.P.includes(null) ? null : 'P has no free place in this picture'
  if ('012'.includes(m)) return s.fds.P[Number(m)] === null ? 'nothing is open here' : null
  if ('345'.includes(m)) return s.child !== 'there' || s.fds.C[Number(m) - 3] === null ? 'nothing is open here' : null
  if (m === 'f') return s.child === 'none' ? null : 'P has had its child'
  if (m === 'l') return !s.names.length ? 'there is no name to begin with' : other(s) ? null : 'two names are enough here'
  if (m === 'u') return s.names.length ? null : 'no name is left'
  if (m === 'c') return s.fds.P.some((x) => x !== null) ? null : 'P has nothing open'
  return s.child === 'there' ? null : 'there is no child'
}
const drop = (s: Files, ids: (number | null)[]): Files => {
  const entries = s.entries.map((e) => ({ ...e, refs: e.refs - ids.filter((x) => x === e.id).length })).filter((e) => e.refs > 0)
  return { ...s, entries, gone: s.gone || (!entries.length && !s.names.length) }
}
/** One move. `got`: how many bytes a read brought. `failed`: open() found no such name. */
export function move(s: Files, m: string): { s: Files; got?: number; failed?: boolean } {
  if (m === 'o') {
    if (!s.names.length) return { s, failed: true }
    const id = s.made + 1
    const slot = [0, 1, 2].find((k) => !s.entries.some((e) => e.slot === k))!
    const at = s.fds.P.indexOf(null)
    return { s: { ...s, made: id, entries: [...s.entries, { id, slot, at: 0, refs: 1 }], fds: { ...s.fds, P: s.fds.P.map((x, i) => (i === at ? id : x)) } } }
  }
  if (/\d/.test(m)) {
    const id = Number(m) < 3 ? s.fds.P[Number(m)] : s.fds.C[Number(m) - 3]
    const e = s.entries.find((x) => x.id === id)!
    const got = Math.min(READ, SIZE - e.at)
    return { s: { ...s, entries: s.entries.map((x) => (x.id === id ? { ...x, at: x.at + got } : x)) }, got }
  }
  if (m === 'f') return { s: { ...s, child: 'there', fds: { ...s.fds, C: [...s.fds.P] }, entries: s.entries.map((e) => ({ ...e, refs: e.refs * 2 })) } }
  if (m === 'l') return { s: { ...s, names: [...s.names, other(s)!] } }
  if (m === 'u') return { s: drop({ ...s, names: s.names.slice(1) }, []) }
  if (m === 'c') {
    const k = s.fds.P.findIndex((x) => x !== null)
    return { s: drop({ ...s, fds: { ...s.fds, P: s.fds.P.map((x, i) => (i === k ? null : x)) } }, [s.fds.P[k]]) }
  }
  return { s: drop({ ...s, child: 'ended', fds: { ...s.fds, C: [null, null, null] } }, s.fds.C) }
}
