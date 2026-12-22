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

/**
 * One topic tapped; `all` is every topic of the subject. From a whole subject
 * it takes only that topic (what a tap on one of twelve means); after that,
 * each tap adds or removes one. All of them is the whole subject again.
 */
export function toggleTopic(s: Scope, subject: string, topic: string, all: string[]): Scope {
  const now = s.subjects.includes(subject) ? [] : all.filter((t) => topicOn(s, subject, t))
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

/** A mix's largest parts first ({ "os/scheduling": 4 } marks), as subjects or, for one subject, its topics. */
export function mixParts(mix: Record<string, number>, subjects: NamedSubject[], most = 5): { parts: { id: string; name: string; marks: number }[]; more: number } {
  const ids = new Set(Object.keys(mix).map((k) => k.split('/')[0]!))
  const byTopic = ids.size === 1
  const sum = new Map<string, number>()
  for (const [k, n] of Object.entries(mix)) sum.set(byTopic ? k : k.split('/')[0]!, (sum.get(byTopic ? k : k.split('/')[0]!) ?? 0) + n)
  const nameOf = (k: string) => {
    const [id, t] = k.split('/')
    const s = subjects.find((x) => x.id === id)
    if (!t) return s?.name ?? 'Other'
    return splitName(s?.topics.find((x) => x.id === t)?.name ?? 'Other').name
  }
  const all = [...sum].map(([id, marks]) => ({ id, name: nameOf(id), marks })).sort((a, b) => b.marks - a.marks || a.name.localeCompare(b.name))
  return { parts: all.slice(0, most), more: Math.max(0, all.length - most) }
}

const MATHS = ['dm', 'la', 'calc', 'prob']
/** The quick choices above the subjects; a group whose subjects the paper lacks is left out. */
export function subjectGroups(subjects: { id: string }[]): { id: string; label: string; subjects: string[] }[] {
  const ids = subjects.map((s) => s.id)
  return [
    { id: 'main', label: 'Main subjects', subjects: ids.filter((id) => id !== 'ga' && !MATHS.includes(id)) },
    { id: 'maths', label: 'Engineering maths', subjects: ids.filter((id) => MATHS.includes(id)) },
    { id: 'ga', label: 'Aptitude', subjects: ids.filter((id) => id === 'ga') },
  ].filter((g) => g.subjects.length)
}
