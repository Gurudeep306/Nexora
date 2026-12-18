import { listNotes } from './notes'

export function search(q: string) {
  return listNotes().filter((n) => n.text.includes(q))
}
