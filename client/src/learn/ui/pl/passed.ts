import { useCallback, useSyncExternalStore } from 'react'
import type { PlLang } from '../../content/languages/langs'

/*
  The student's own programs that passed every test, kept on this device. The
  next step of a project starts from the one before (a make's `from`), and a
  review looks at the last one.
*/

const EVENT = 'nexora:pl:passed'
const keyOf = (topic: string, id: string, lang: PlLang) => `nexora:pl:passed:${topic}/${id}/${lang}`

export function savePassed(topic: string, id: string, lang: PlLang, code: string) {
  try {
    localStorage.setItem(keyOf(topic, id, lang), code)
    window.dispatchEvent(new Event(EVENT))
  } catch {
    /* the next step starts from ours */
  }
}

/** The program that passed, or null while there is none. It follows a step passed on the same page or in another tab. */
export function usePassed(topic: string, id: string | undefined, lang: PlLang): string | null {
  const read = useCallback(() => {
    if (!id) return null
    try {
      return localStorage.getItem(keyOf(topic, id, lang))
    } catch {
      return null
    }
  }, [topic, id, lang])
  return useSyncExternalStore(listen, read)
}
function listen(changed: () => void) {
  window.addEventListener(EVENT, changed)
  window.addEventListener('storage', changed)
  return () => {
    window.removeEventListener(EVENT, changed)
    window.removeEventListener('storage', changed)
  }
}
