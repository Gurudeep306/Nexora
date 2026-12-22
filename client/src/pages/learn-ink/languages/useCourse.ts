import { useMemo } from 'react'
import { plInfo, type PlLang } from '@/learn/content/languages/langs'
import { isDone, useProgress } from '@/learn/progress'
import { finished, pathFor, tracksFor, upNext, written } from './course'

/** The course in one language with the reader's own progress. */
export function useCourse(lang: PlLang) {
  const { items, loaded } = useProgress()
  return useMemo(() => {
    const done = Object.keys(items).filter((k) => isDone(items[k]))
    const path = pathFor(lang, done)
    const tracks = tracksFor(lang, plInfo(lang).label, done)
    const stops = path.flatMap((s) => s.stops)
    const all = [...stops, ...tracks.flatMap((t) => t.stops)]
    return { loaded, path, tracks, next: upNext([...path, ...tracks]), done: finished(all).length, total: written(all).length, started: all.some((s) => s.read > 0) }
  }, [items, loaded, lang])
}
