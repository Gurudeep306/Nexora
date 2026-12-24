import { api, ApiError } from '@/lib/api'
import { plInfo, type PlLang } from '../../content/languages/langs'
import { tidy, type Judged, type JudgeReply } from './slips'

export { slipOf, tidy, type Judged, type JudgeReply, type Make } from './slips'

/*
  A task's program on the site's judge, and the draft kept on this device. For
  a lesson's Make and for the checkpoints (content/languages/checkpoints).
*/

export const draftKey = (topic: string, id: string, lang: PlLang) => `nexora:pl:draft:${topic}/${id}/${lang}`
export function readDraft(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
export function writeDraft(key: string, code: string | null) {
  try {
    if (code === null) localStorage.removeItem(key)
    else localStorage.setItem(key, code)
  } catch {
    /* the draft lasts for this visit */
  }
}

export interface Verdict {
  reply: JudgeReply
  /** One per test. */
  passed: boolean[]
  all: boolean
}

/** Runs a program on a task's tests. Throws an Error whose message is for the reader when it could not be run. */
export async function judge(b: Judged, code: string, lang: PlLang): Promise<Verdict> {
  if (navigator.onLine === false) throw new Error('Running needs a connection. Your code is kept.')
  try {
    const reply = await api.post<JudgeReply>('/api/judge', { code, language: plInfo(lang).judge, testcases: b.tests }, { timeoutMs: 90000 })
    const passed = b.tests.map((t, i) => {
      const r = reply.results[i]
      return !!r && (r.verdict === 'AC' || r.verdict === 'WA') && tidy(r.actual, b.exact) === tidy(t.output, b.exact)
    })
    return { reply, passed, all: !reply.compileError && passed.every(Boolean) }
  } catch (e) {
    const busy = e instanceof ApiError && (e.status === 429 || e.status === 503)
    throw new Error(busy ? 'The runner is busy. Wait a moment, then run it again.' : e instanceof ApiError ? e.message : 'Could not reach the code runner. Check your connection and try again.')
  }
}
