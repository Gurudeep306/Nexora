import NoteStore from '../db/store'
import type { Note } from '../shared/types'

const store = new NoteStore()

export function listNotes(): Note[] {
  return store.all()
}

export function addNote(text: string): Note {
  return store.put({ id: store.next(), text })
}
