import { NotesPage } from './pages/NotesPage'
import { start } from './api'

export default function main(): void {
  start()
  render(NotesPage({ title: 'Notes' }))
}

function render(html: string): void {
  console.log(html)
}
