/*
  Where a learner's Engineering progress lives (CONTRACTS.md C7, RISKS.md R15):

  - on the server (the default for a signed-in member): the C7 API, which
    grades and refuses an early "complete" with 409;
  - on this device ("Keep my learning on this device"): the same rules
    (engineering/lesson/rules.ts) run here and the answers stay in this
    browser's storage; the server holds nothing. The site records no age, so
    anyone may choose it; it is the mode for learners known to be under 18.

  Both modes answer in the same shapes, so the player never knows which one
  it talks to. Turning the device mode on never copies or deletes anything:
  the page offers export and delete for that.
*/
import { api, ApiError } from '@/lib/api'
import type { AiCheckAnswer, CheckAnswer, LessonProgress, PlacementAnswer, ProgressAnswer } from '@/engineering/contracts'
import { aiCheckValid, answersSome, EMPTY, grade, gradePlacement, MAX_DRILL_CHARS, missingParts, predictionValid, type Lesson, type Placement } from '@/engineering/lesson/rules'
import { checkSeed, type Values } from '@/engineering/variants/variants'

export type CompleteAnswer = { ok: true } | { ok: false; missing: string[] }

/** The check's seeded variant a store gives (VALUE.md V2): the try number and its seed; the server also sends the values. */
export interface VariantRef {
  n: number
  seed: string
  values?: Values
}
/** The variant a check was answered in; `answers` are its right options (the page works them out in the device mode). */
export interface AnsweredVariant {
  n: number
  seed: string
  answers?: Record<string, string>
}

export interface ProgressStore {
  /** 'server' or 'device' (where the answers are kept) */
  where: 'server' | 'device'
  progress(): Promise<ProgressAnswer>
  predict(lesson: Lesson, step: string, option: string | number): Promise<void>
  /** the check's current variant: each try gets a new one */
  variant(lesson: Lesson): Promise<VariantRef>
  check(lesson: Lesson, answers: Record<string, string>, variant?: AnsweredVariant): Promise<CheckAnswer>
  aiCheck(lesson: Lesson, step: string, answer: string): Promise<AiCheckAnswer>
  drill(lesson: Lesson, drill: string, answer: string): Promise<void>
  complete(lesson: Lesson): Promise<CompleteAnswer>
  placement(placement: Placement, answers: Record<string, string>): Promise<PlacementAnswer>
  /** all my learning data, as JSON */
  exportData(): Promise<unknown>
  /** deletes all my learning data kept here */
  wipe(): Promise<void>
}

const A = '/api/engineering'

export function serverStore(): ProgressStore {
  return {
    where: 'server',
    progress: () => api.get<ProgressAnswer>(`${A}/progress`),
    predict: async (lesson, step, option) => void (await api.post(`${A}/lessons/${lesson.id}/predictions`, { step, option })),
    variant: (lesson) => api.get<VariantRef>(`${A}/lessons/${lesson.id}/variant`),
    check: (lesson, answers, variant) => api.post<CheckAnswer>(`${A}/lessons/${lesson.id}/check`, variant ? { answers, variant: variant.n } : { answers }),
    aiCheck: (lesson, step, answer) => api.post<AiCheckAnswer>(`${A}/lessons/${lesson.id}/ai-check`, { step, answer }),
    drill: async (lesson, drill, answer) => void (await api.post(`${A}/lessons/${lesson.id}/drill`, { drill, answer })),
    async complete(lesson) {
      try {
        await api.post(`${A}/lessons/${lesson.id}/complete`)
        return { ok: true }
      } catch (e) {
        const missing = e instanceof ApiError && e.status === 409 ? (e.data as { missing?: string[] } | undefined)?.missing : undefined
        if (missing) return { ok: false, missing }
        throw e
      }
    },
    placement: (placement, answers) => api.post<PlacementAnswer>(`${A}/placement/${placement.module}`, { answers }),
    exportData: () => api.get(`${A}/me/export`),
    wipe: async () => void (await api.delete(`${A}/me`)),
  }
}

/** What the device mode keeps: the same facts as the server's tables. */
interface DeviceData {
  v: 1
  /** this device's own id in its check seeds (made on the first check of a lesson with variants) */
  device?: string
  lessons: Record<string, LessonProgress & { checks: { answers: Record<string, string>; score: number; at: number; seed?: string }[]; drillAnswers: { drill: string; answer: string; at: number }[]; predictionAnswers: Record<string, string>; aiAnswers: Record<string, string> }>
  placement: Record<string, { tries: { answers: Record<string, string>; score: number; passed: boolean; at: number }[] }>
}

/** Storage the device mode writes to (window.localStorage in the page, a map in tests). */
export interface KeyValue {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

const fresh = (): DeviceData => ({ v: 1, lessons: {}, placement: {} })
/** A random id for this device's check seeds: letters and digits only (CONTRACTS.md C7 takes [A-Za-z0-9_-]). */
const deviceId = (): string => {
  const bytes = new Uint8Array(8)
  globalThis.crypto.getRandomValues(bytes)
  return `d${[...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')}`
}
const bad = () => new ApiError(400, 'eng.ui.player.bad-answer')

/**
 * The device mode. `key` names the storage slot ("eng.progress" for the
 * course, another for the staff preview so a preview never mixes with real
 * learning).
 */
export function deviceStore(storage: KeyValue | null, key = 'eng.progress', now: () => number = () => Date.now()): ProgressStore {
  let memory: DeviceData | null = null
  const read = (): DeviceData => {
    if (memory) return memory
    try {
      const v = JSON.parse(storage?.getItem(key) ?? 'null') as DeviceData | null
      memory = v && v.v === 1 ? v : fresh()
    } catch {
      memory = fresh()
    }
    return memory
  }
  const write = (d: DeviceData) => {
    memory = d
    try {
      storage?.setItem(key, JSON.stringify(d))
    } catch {
      // storage full or blocked: the answers stay for this visit
    }
  }
  const lessonOf = (d: DeviceData, lesson: Lesson) =>
    (d.lessons[lesson.id] ??= { version: lesson.version, state: 'started', predictions: [], ai: [], check: null, drills: [], doneAt: null, checks: [], drillAnswers: [], predictionAnswers: {}, aiAnswers: {} })
  const strip = (d: DeviceData): ProgressAnswer => {
    const lessons: Record<string, LessonProgress> = {}
    for (const [id, l] of Object.entries(d.lessons)) lessons[id] = { version: l.version, state: l.state, predictions: [...l.predictions], ai: [...l.ai], check: l.check, drills: [...l.drills], doneAt: l.doneAt }
    const placement: ProgressAnswer['placement'] = {}
    for (const [m, p] of Object.entries(d.placement)) {
      if (!p.tries.length) continue
      const pass = p.tries.find((t) => t.passed)
      placement[m] = { passed: !!pass, at: pass ? pass.at : p.tries[p.tries.length - 1]!.at }
    }
    return { lessons, placement }
  }
  return {
    where: 'device',
    progress: async () => strip(read()),
    async predict(lesson, step, option) {
      const s = lesson.steps.find((x) => x.id === step && x.kind === 'predict')
      if (!s || !predictionValid(s, option)) throw bad()
      const d = read()
      const l = lessonOf(d, lesson)
      if (!l.predictions.includes(step)) {
        l.predictions.push(step)
        l.predictionAnswers[step] = String(option)
      }
      write(d)
    },
    async variant(lesson) {
      const d = read()
      if (!d.device) {
        d.device = deviceId()
        write(d)
      }
      const n = d.lessons[lesson.id]?.checks.length ?? 0
      return { n, seed: checkSeed(lesson.id, lesson.version, d.device, n) }
    },
    async check(lesson, answers, variant) {
      if (!lesson.check.length || !answersSome(lesson.check, answers)) throw bad()
      const g = grade(lesson.check, answers, variant?.answers)
      const d = read()
      const l = lessonOf(d, lesson)
      const score = g.correct / g.total
      l.checks.push({ answers: { ...answers }, score, at: now(), ...(variant ? { seed: variant.seed } : {}) })
      l.check = Math.max(l.check ?? 0, score)
      write(d)
      return { correct: g.correct, reasons: g.reasons }
    },
    async aiCheck(lesson, step, answer) {
      const s = lesson.steps.find((x) => x.id === step && x.kind === 'ai-check')
      if (!s || !aiCheckValid(s, answer)) throw bad()
      const d = read()
      const l = lessonOf(d, lesson)
      if (!l.ai.includes(step)) {
        l.ai.push(step)
        l.aiAnswers[step] = answer
      }
      write(d)
      return { ok: true, correct: answer === String(s.answer) }
    },
    async drill(lesson, drill, answer) {
      const text = answer.trim()
      if (!lesson.drill.includes(drill) || !text || [...text].length > MAX_DRILL_CHARS) throw bad()
      const d = read()
      const l = lessonOf(d, lesson)
      l.drillAnswers.push({ drill, answer: text, at: now() })
      if (!l.drills.includes(drill)) l.drills.push(drill)
      write(d)
    },
    async complete(lesson) {
      const d = read()
      const l = d.lessons[lesson.id]
      const missing = missingParts(lesson, l ?? EMPTY)
      if (missing.length || !l) return { ok: false, missing }
      if (l.state !== 'done') {
        l.state = 'done'
        l.version = lesson.version
        l.doneAt = now()
        write(d)
      }
      return { ok: true }
    },
    async placement(placement, answers) {
      if (!answersSome(placement.questions, answers)) throw bad()
      const g = gradePlacement(placement, answers)
      const d = read()
      const p = (d.placement[placement.module] ??= { tries: [] })
      p.tries.push({ answers: { ...answers }, score: g.correct / g.total, passed: g.passed, at: now() })
      write(d)
      return g
    },
    exportData: async () => ({ kind: 'nexora-engineering-export', version: 1, where: 'device', exportedAt: new Date(now()).toISOString(), data: read() }),
    async wipe() {
      memory = fresh()
      try {
        storage?.removeItem(key)
      } catch {
        // nothing stored
      }
    },
  }
}

/** The learner's choice of where their learning lives ("eng.where": "device" or absent). */
const WHERE_KEY = 'eng.where'
export function keepsOnDevice(): boolean {
  try {
    return localStorage.getItem(WHERE_KEY) === 'device'
  } catch {
    return false
  }
}
export function setKeepOnDevice(on: boolean): void {
  try {
    if (on) localStorage.setItem(WHERE_KEY, 'device')
    else localStorage.removeItem(WHERE_KEY)
  } catch {
    // storage blocked: the choice lasts for this visit only
  }
}

export function browserStorage(): KeyValue | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}
