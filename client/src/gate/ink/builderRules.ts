/*
  The test builder's rules: choosing subjects and topics, the time a size
  needs, and the test's name. Pure, tested by tests/gate-mock-builder.test.js.

  A choice is two lists, as the server reads them: `subjects` (whole
  subjects) and `topics` ("os/scheduling"). A subject is never in both: when
  all its topics are chosen it is the whole subject.
*/
export interface Scope {
  subjects: string[]
  topics: string[]
}

export const topicKey = (subject: string, topic: string) => `${subject}/${topic}`
const of = (subject: string) => (t: string) => t.startsWith(`${subject}/`)

export type Tick = 'all' | 'some' | 'none'

export function subjectTick(s: Scope, subject: string): Tick {
  if (s.subjects.includes(subject)) return 'all'
  return s.topics.some(of(subject)) ? 'some' : 'none'
}

export const topicOn = (s: Scope, subject: string, topic: string) => s.subjects.includes(subject) || s.topics.includes(topicKey(subject, topic))

/** The subject's own box: a whole subject clears; anything less becomes whole. */
export function toggleSubject(s: Scope, subject: string): Scope {
  const topics = s.topics.filter((t) => !of(subject)(t))
  return s.subjects.includes(subject) ? { subjects: s.subjects.filter((x) => x !== subject), topics } : { subjects: [...s.subjects, subject], topics }
}

/** One topic's box; `all` is every topic of the subject. */
export function toggleTopic(s: Scope, subject: string, topic: string, all: string[]): Scope {
  const now = all.filter((t) => topicOn(s, subject, t))
  const next = now.includes(topic) ? now.filter((t) => t !== topic) : [...now, topic]
  const rest: Scope = { subjects: s.subjects.filter((x) => x !== subject), topics: s.topics.filter((t) => !of(subject)(t)) }
  if (next.length === all.length) return { ...rest, subjects: [...rest.subjects, subject] }
  return { ...rest, topics: [...rest.topics, ...all.filter((t) => next.includes(t)).map((t) => topicKey(subject, t))] }
}

/** "Boolean algebra (duality, …)" as its name and what is in it. */
export function splitName(name: string): { name: string; detail: string } {
  const m = /^(.+?)\s*\((.+)\)$/.exec(name)
  return m ? { name: m[1]!, detail: m[2]! } : { name, detail: '' }
}

/** GATE gives 180 minutes for 100 marks; rounded to 5 minutes, at least 5. */
export const marksPace = (marks: number) => Math.max(5, Math.round((marks * 1.8) / 5) * 5)

export interface NamedSubject {
  id: string
  name: string
  topics: { id: string; name: string }[]
}

/** What the test is called: its topic, its subject, or its two subjects. */
export function testTitle(s: Scope, subjects: NamedSubject[]): string {
  const touched = subjects.filter((x) => subjectTick(s, x.id) !== 'none')
  if (!touched.length || touched.length > 2) return 'Custom mock'
  if (touched.length === 2) return `${touched[0]!.name} and ${touched[1]!.name} mock`.slice(0, 80)
  const only = touched[0]!
  const topics = only.topics.filter((t) => s.topics.includes(topicKey(only.id, t.id)))
  return `${topics.length === 1 ? splitName(topics[0]!.name).name : only.name} mock`.slice(0, 80)
}

/** A subject's or topic's name matches the search words. */
export function matchesSearch(q: string, ...names: string[]): boolean {
  const hay = names.join(' ').toLowerCase()
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w))
}

export interface TopicRow {
  key: string
  subject: string
  topic: string
  questions: number
  attempted: number
  correct: number
  gained: number
  lost: number
}

/** A finished test by topic, weakest first (topics with no answers last). */
export function topicRows(
  items: { questionId: string; outcome: string; marks: number }[],
  byId: Map<string, { subject: string; topic: string }>,
): TopicRow[] {
  const rows = new Map<string, TopicRow>()
  for (const it of items) {
    const q = byId.get(it.questionId)
    if (!q) continue
    const key = topicKey(q.subject, q.topic)
    const r = rows.get(key) ?? { key, subject: q.subject, topic: q.topic, questions: 0, attempted: 0, correct: 0, gained: 0, lost: 0 }
    r.questions++
    if (it.outcome !== 'skipped') r.attempted++
    if (it.outcome === 'correct') r.correct++
    if (it.marks > 0) r.gained += it.marks
    else r.lost -= it.marks
    rows.set(key, r)
  }
  const share = (r: TopicRow) => (r.attempted ? r.correct / r.attempted : 2)
  return [...rows.values()].sort((a, b) => share(a) - share(b) || b.questions - a.questions)
}
