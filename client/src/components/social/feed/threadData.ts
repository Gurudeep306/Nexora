/*
  The words and order behind a post's replies under Nexora Ink (05 §3.3).
  Pure helpers with no app imports, so node tests read them directly
  (tests/redesign-social-post-tag.test.js).
*/

export type ThreadComment = { id: number; parent_id: number | null; tombstone?: 'deleted' | 'removed' | null; created_at: number; likes: number }
export type Sort = 'top' | 'new'

/**
 * Top-level replies, each with the replies under it. A reply to a reply is
 * placed under its top-level reply (one level of indent, 05 §3.3), in the
 * order the server gave. A reply whose parent is missing becomes top level.
 */
export function threads<T extends ThreadComment>(list: T[]): { root: T; replies: T[] }[] {
  const byId = new Map(list.map((c) => [c.id, c]))
  const rootOf = (c: T): T => {
    let cur = c
    const seen = new Set<number>()
    while (cur.parent_id != null && byId.has(cur.parent_id) && !seen.has(cur.id)) {
      seen.add(cur.id)
      cur = byId.get(cur.parent_id)!
    }
    return cur
  }
  const out = new Map<number, { root: T; replies: T[] }>()
  for (const c of list) {
    const r = rootOf(c)
    if (r.id === c.id) {
      if (!out.has(c.id)) out.set(c.id, { root: c, replies: [] })
    } else {
      if (!out.has(r.id)) out.set(r.id, { root: r, replies: [] })
      out.get(r.id)!.replies.push(c)
    }
  }
  return [...out.values()]
}

/** Live replies (not deleted or removed). */
export function liveCount(list: ThreadComment[]): number {
  return list.filter((c) => !c.tombstone).length
}

/** "Replies · 14", "Replies". */
export function repliesHeading(n: number): string {
  return n > 0 ? `Replies · ${n.toLocaleString('en-IN')}` : 'Replies'
}

export function sortFrom(v: string | null): Sort {
  return v === 'new' ? 'new' : 'top'
}

/** The reply a `?reply=<id>` link points at, or null. */
export function replyTarget(v: string | null): number | null {
  if (!v || !/^\d{1,12}$/.test(v)) return null
  return Number(v)
}

/** Text a reply to a reply starts with, so the person it answers is named. */
export function replyPrefix(replyTo: { username: string } | null, rootAuthor: string | null, me: string | null): string {
  if (!replyTo || replyTo.username === rootAuthor || replyTo.username === me) return ''
  return `@${replyTo.username} `
}

/** "128 posts · 34 people", with plural words. */
export function tagFacts(stats: { posts: number; people: number } | null): string {
  if (!stats) return ''
  const p = (n: number, one: string, many: string) => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`
  return `${p(stats.posts, 'post', 'posts')} · ${p(stats.people, 'person', 'people')}`
}

/** Words of a tag or a lesson title, to compare them ("dynamic_programming" = "Dynamic programming"). */
export function words(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** The lesson or subject a tag names exactly, or null: never a loose match (05 §3.4). */
export function lessonFor<T extends { label: string; kind: string }>(tag: string, hits: T[]): T | null {
  const w = words(tag)
  if (!w) return null
  return hits.find((h) => (h.kind === 'subject' || h.kind === 'lesson') && words(h.label) === w) ?? null
}
