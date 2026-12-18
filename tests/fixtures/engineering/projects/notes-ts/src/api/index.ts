import { addNote } from '../services/notes'

export function start(): void {
  addNote('first')
  void import('./admin').then((m) => m.audit())
}
