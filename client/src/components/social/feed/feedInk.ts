/*
  Small rules for the Feed under Nexora Ink. The single keys under Nexora Ink (docs/redesign/05 §3.1):
  j/k move between posts, l like, s save, r reply, o or Enter open,
  n new post. Kept free of imports so the server tests can load it.
*/
export type FeedKey = 'next' | 'prev' | 'like' | 'save' | 'reply' | 'open' | 'new'

const KEYS: Record<string, FeedKey> = { j: 'next', k: 'prev', l: 'like', s: 'save', r: 'reply', o: 'open', Enter: 'open', n: 'new' }

/** What a key press means in the feed, or null to leave it alone. */
export function feedKey(e: { key: string; metaKey?: boolean; ctrlKey?: boolean; altKey?: boolean; shiftKey?: boolean }, typing: boolean): FeedKey | null {
  if (typing || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return null
  return KEYS[e.key] ?? null
}

/** The post to move to: from none, j starts at the first and k does nothing. */
export function stepPost(cur: number, count: number, dir: 1 | -1): number {
  if (count <= 0) return -1
  if (cur < 0) return dir === 1 ? 0 : -1
  return Math.min(count - 1, Math.max(0, cur + dir))
}

/** True when keys should not be taken: typing in a field or an open menu or dialog. */
export function isTyping(el: Element | null): boolean {
  if (!el) return false
  const tag = el.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  if ((el as HTMLElement).isContentEditable) return true
  return !!el.closest('[role="menu"],[role="dialog"],[role="listbox"],[contenteditable="true"]')
}

/** One line under the name: the first line of the member's bio, cut at 80.
    (The profile's `status` is presence, online or not, so it is not used.) */
export function cardLine(p: { bio?: string }): string {
  const b = (p.bio || '').split('\n')[0]?.trim() || ''
  return b.length > 80 ? `${b.slice(0, 79)}…` : b
}
