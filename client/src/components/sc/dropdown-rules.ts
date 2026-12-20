/*
  Nexora Ink: the pure rules behind the dropdown pack (sc/dropdown.tsx).
  Dependency free so tests/dropdown-pack.test.js can import it.

  - A choice list grows a search field once it is long (SEARCH_AT), the way
    Linear and Vercel's menus do; short lists keep type-ahead only.
  - Search matches every word of the query, anywhere in the label, its group
    or its extra keywords, ignoring case and accents.
  - Options keep the order they were given; a group gathers under the place
    its first option stood.
*/

export interface OptionData {
  value: string
  /** Plain text of the label: what search, type-ahead and screen readers read. */
  text: string
  group?: string
  disabled?: boolean
  /** More words that should find this option (an id, another name). */
  keywords?: string
}

/** A list longer than this gets a search field when `search` is left on 'auto'. */
export const SEARCH_AT = 12

/** Whether a dropdown shows its search field. */
export function shouldSearch(search: boolean | 'auto' | undefined, count: number): boolean {
  if (search === true) return true
  if (search === false) return false
  return count > SEARCH_AT
}

/** A value as the dropdown stores it: always a string, '' for nothing. */
export function toValue(v: unknown): string {
  if (v == null) return ''
  return String(v)
}

/** Lower case, accents off, spaces collapsed. */
export function fold(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** True when every word of the query is found in the option. An empty query finds everything. */
export function matchOption(o: OptionData, query: string): boolean {
  const q = fold(query)
  if (!q) return true
  const hay = fold(`${o.text} ${o.group ?? ''} ${o.keywords ?? ''} ${o.value}`)
  return q.split(' ').every((w) => hay.includes(w))
}

export function filterOptions<T extends OptionData>(list: readonly T[], query: string): T[] {
  return list.filter((o) => matchOption(o, query))
}

export interface OptionGroup<T> {
  group?: string
  items: T[]
}

/** Gather options by group, each group where its first option stood; ungrouped runs stay in place. */
export function groupOptions<T extends OptionData>(list: readonly T[]): OptionGroup<T>[] {
  const out: OptionGroup<T>[] = []
  const named = new Map<string, OptionGroup<T>>()
  for (const o of list) {
    if (o.group) {
      let g = named.get(o.group)
      if (!g) {
        g = { group: o.group, items: [] }
        named.set(o.group, g)
        out.push(g)
      }
      g.items.push(o)
    } else {
      const last = out[out.length - 1]
      if (last && last.group === undefined) last.items.push(o)
      else out.push({ items: [o] })
    }
  }
  return out
}

export function optionFor<T extends OptionData>(list: readonly T[], value: unknown): T | undefined {
  const v = toValue(value)
  return list.find((o) => o.value === v)
}

/** The label split into the parts a query matched (drawn at weight 600, 01 §11.5). */
export function highlightParts(text: string, query: string): { text: string; hit: boolean }[] {
  const words = fold(query).split(' ').filter(Boolean)
  if (!words.length || !text) return [{ text, hit: false }]
  // Mark matched characters on the folded text; folding keeps one character per character for
  // plain letters, so only mark when the lengths agree (accented scripts fall back to no marks).
  const lower = text.toLowerCase()
  if (lower.length !== text.length) return [{ text, hit: false }]
  const hit = new Array<boolean>(text.length).fill(false)
  for (const w of words) {
    let i = lower.indexOf(w)
    while (i !== -1) {
      for (let k = i; k < i + w.length; k++) hit[k] = true
      i = lower.indexOf(w, i + w.length)
    }
  }
  const parts: { text: string; hit: boolean }[] = []
  for (let i = 0; i < text.length; i++) {
    const last = parts[parts.length - 1]
    if (last && last.hit === hit[i]) last.text += text[i]
    else parts.push({ text: text[i], hit: hit[i] })
  }
  return parts
}

/** What a polite live region says while searching (debounced by the caller). */
export function resultsText(n: number): string {
  if (n === 0) return 'No results'
  return n === 1 ? '1 result' : `${n} results`
}

/** Drop empty menu entries, and separators that would lead, trail or double up. */
export function tidyEntries<T extends { kind?: string }>(entries: readonly (T | null | false | undefined)[]): T[] {
  const out: T[] = []
  for (const e of entries) {
    if (!e) continue
    if (e.kind === 'separator' && (out.length === 0 || out[out.length - 1].kind === 'separator')) continue
    out.push(e)
  }
  while (out.length && out[out.length - 1].kind === 'separator') out.pop()
  return out
}
