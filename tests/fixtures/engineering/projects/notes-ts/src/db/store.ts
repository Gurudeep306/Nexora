import type { Note } from '../shared/types'

export default class NoteStore {
  private rows: Note[] = []

  all(): Note[] {
    return [...this.rows]
  }

  put(note: Note): Note {
    this.rows.push(note)
    return note
  }

  next(): number {
    return this.count() + 1
  }

  count(): number {
    return this.rows.length
  }
}
