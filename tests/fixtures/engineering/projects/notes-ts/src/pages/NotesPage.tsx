import type { Note } from '../shared/types'
import { listNotes } from '../services'
import * as fmt from '../shared/format.js'

export function NotesPage(props: { title: string }): string {
  const notes: Note[] = listNotes()
  return `<h1>${fmt.title(props.title)}</h1>` + notes.map((n) => row(n)).join('')
}

function row(note: Note): string {
  return `<p>${fmt.short(note.text)}</p>`
}
