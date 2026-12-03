import { useSyncExternalStore } from 'react'
import type { NotesLang } from './types'

/*
 * The language notes are read in (docs/lecture/DESIGN.md), remembered on this
 * device. A lesson that is not translated yet shows in English.
 */

export const NOTES_LANGS: { id: NotesLang; label: string; short: string; htmlLang: string }[] = [
  { id: 'en', label: 'English', short: 'EN', htmlLang: 'en' },
  { id: 'hinglish', label: 'Hinglish', short: 'Hinglish', htmlLang: 'hi-Latn' },
  { id: 'hi', label: 'हिंदी', short: 'हिंदी', htmlLang: 'hi' },
]
export const langInfo = (id: NotesLang) => NOTES_LANGS.find((l) => l.id === id) ?? NOTES_LANGS[0]
const isLang = (v: unknown): v is NotesLang => NOTES_LANGS.some((l) => l.id === v)

const KEY = 'nexora:notes:lang'
function read(): NotesLang {
  try {
    const v = localStorage.getItem(KEY)
    return isLang(v) ? v : 'en'
  } catch {
    return 'en'
  }
}

let current: NotesLang = typeof window === 'undefined' ? 'en' : read()
const listeners = new Set<() => void>()

export function setNotesLang(lang: NotesLang) {
  current = lang
  try {
    localStorage.setItem(KEY, lang)
  } catch {
    /* this visit still uses it */
  }
  listeners.forEach((l) => l())
}

export function useNotesLang(): NotesLang {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
    () => 'en' as NotesLang,
  )
}
