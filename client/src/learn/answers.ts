import { api } from '@/lib/api'

/*
  What a student of the languages course answered, sent to the server as they
  go (src/learn/keep.js): it brings a few of them back later ("Keep it") and
  shows staff, as counts, where a lesson needs work ("Lesson health").
  progress.ts still says what is done; this says how it went the first time.
*/

/** `ask`: the animation's question. `page`: the page itself, opened (not ok), then read to its end (ok). `move`: a program moved to another language, ok when every piece was called right. */
export type AnswerKind = 'page' | 'ask' | 'lab' | 'break' | 'arrange' | 'make' | 'move' | 'q'

export interface Answer {
  lang: string
  topic: string
  page: string
  kind: AnswerKind
  /** Its id: a block's, an animation's, a question's or the page's own. */
  item: string
  ok: boolean
  /** Which wrong answer: the option's number, the line tapped, or a known mistake's id. Never what a student typed. */
  pick?: string
  /** Answered in Keep it, not in the lesson. */
  keep?: true
}

export interface Saved {
  /** Today in India, and the day it comes back; null when it never does. */
  today: string
  due: string | null
}

/** Saves an answer. Learning never waits for it: null when it did not arrive. */
export const sendAnswer = (a: Answer): Promise<Saved | null> => api.post<Saved>('/api/learn/answers', a).catch(() => null)
