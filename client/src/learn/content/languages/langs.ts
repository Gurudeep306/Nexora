import { useSyncExternalStore } from 'react'

/*
 * The Programming Languages course (docs/languages/README.md): the languages
 * it teaches, and the one the student picked (remembered on this device).
 */

export type PlLang = 'c' | 'cpp' | 'java' | 'python' | 'js' | 'go' | 'rust' | 'ts' | 'csharp' | 'kotlin' | 'swift'

export interface PlLangInfo {
  id: PlLang
  label: string
  /** The judge's and the visualizer's name for it (/api/run, /api/dryrun). */
  judge: string
  /** What the editor highlights it as. */
  editor: string
  blurb: string
}

/** The languages the course is taught in today: every picker, chip and check reads this list. */
export const PL_LANGS: PlLangInfo[] = [
  { id: 'python', label: 'Python', judge: 'python', editor: 'python', blurb: 'Readable, everywhere: scripts, data, AI' },
  { id: 'c', label: 'C', judge: 'c', editor: 'c', blurb: 'Close to the machine: memory, pointers, systems' },
  { id: 'cpp', label: 'C++', judge: 'cpp', editor: 'cpp', blurb: 'Speed with abstractions: STL, contests, engines' },
  { id: 'java', label: 'Java', judge: 'java', editor: 'java', blurb: 'Objects, the JVM, large applications' },
  { id: 'js', label: 'JavaScript', judge: 'javascript', editor: 'javascript', blurb: 'The language of the web, front and back' },
  { id: 'go', label: 'Go', judge: 'go', editor: 'go', blurb: 'Simple, fast servers and concurrency' },
  { id: 'rust', label: 'Rust', judge: 'rust', editor: 'rust', blurb: 'Safe systems code: ownership, no garbage collector' },
]
/**
 * Languages with a place kept for them (docs/languages/PLAN.md §2). Nothing
 * shows one of these until it moves up into PL_LANGS; a topic can already
 * carry its in/<language>.ts, and the checker runs it.
 */
export const PL_NEXT: PlLangInfo[] = [
  { id: 'ts', label: 'TypeScript', judge: 'typescript', editor: 'typescript', blurb: 'JavaScript with types checked before it runs' },
  { id: 'csharp', label: 'C#', judge: 'csharp', editor: 'csharp', blurb: 'Apps, games with Unity, and servers on .NET' },
  { id: 'kotlin', label: 'Kotlin', judge: 'kotlin', editor: 'kotlin', blurb: 'Android apps and shorter code on the JVM' },
  { id: 'swift', label: 'Swift', judge: 'swift', editor: 'swift', blurb: 'Apps for iPhone, iPad and Mac' },
]
export const plInfo = (id: PlLang) => PL_LANGS.find((l) => l.id === id) ?? PL_NEXT.find((l) => l.id === id) ?? PL_LANGS[0]
export const isPlLang = (v: unknown): v is PlLang => PL_LANGS.some((l) => l.id === v)

const KEY = 'nexora:pl:lang'
function read(): PlLang | null {
  try {
    const v = localStorage.getItem(KEY)
    return isPlLang(v) ? v : null
  } catch {
    return null
  }
}
let current: PlLang | null = typeof window === 'undefined' ? null : read()
const listeners = new Set<() => void>()

export function setPlLang(lang: PlLang) {
  current = lang
  try {
    localStorage.setItem(KEY, lang)
  } catch {
    /* this visit still uses it */
  }
  listeners.forEach((l) => l())
}

/** The student's language, or null before they picked one. */
export function usePlLangChoice(): PlLang | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
    () => null,
  )
}
/** The student's language (Python until they pick one). */
export const usePlLang = (): PlLang => usePlLangChoice() ?? 'python'
