/*
  Admin → Device errors in words (docs/redesign/polish/research/admin-premium.md),
  free of React so they can be tested: the views and their counts, what a
  search finds, and the report to paste to whoever fixes it.
*/

export type IssueState = 'open' | 'back' | 'resolved' | 'ignored'
export type IssueKind = 'page' | 'app' | 'chunk' | 'panel' | 'link'
export interface Issue {
  key: string
  kind: IssueKind
  route: string
  message: string
  times: number
  reports: number
  firstAt: number
  lastAt: number
  state: IssueState
  by: string | null
  /** Reports per day, oldest first. */
  trend: number[]
}
export interface IssueDetail {
  stack: string
  browsers: { name: string; n: number }[]
  builds: { name: string; n: number }[]
  refs: { ref: string; at: number; ua: string }[]
}

export type View = 'open' | 'resolved' | 'ignored' | 'links'
export const VIEWS: { id: View; label: string; empty: string }[] = [
  { id: 'open', label: 'Open', empty: 'Nothing is broken. New errors appear here as members meet them.' },
  { id: 'resolved', label: 'Fixed', empty: 'Nothing marked as fixed in this time.' },
  { id: 'ignored', label: 'Ignored', empty: 'Nothing ignored.' },
  { id: 'links', label: 'Broken links', empty: 'No broken links reported. Members report them from the “page not found” screen.' },
]
export const viewFrom = (v: string | null): View => (VIEWS.some((x) => x.id === v) ? (v as View) : 'open')
export const daysFrom = (v: string | null): 1 | 7 | 30 => (v === '1' ? 1 : v === '30' ? 30 : 7)

export const KIND_WORD: Record<IssueKind, string> = {
  page: 'A page broke',
  app: 'The whole app broke',
  chunk: 'An old version was open',
  panel: 'One panel broke',
  link: 'Broken link',
}

/** A view's issues. A broken link stays in its own view until it is fixed or ignored. */
export function inView(i: Issue, view: View): boolean {
  if (view === 'resolved' || view === 'ignored') return i.state === view
  const open = i.state === 'open' || i.state === 'back'
  return open && (i.kind === 'link') === (view === 'links')
}
export const countsOf = (issues: readonly Issue[]): Record<View, number> =>
  Object.fromEntries(VIEWS.map((v) => [v.id, issues.filter((i) => inView(i, v.id)).length])) as Record<View, number>

/** A member's reference, as typed ("ng-tdk4jr", " NG-TDK4JR "), or null when it is not one. */
export function refOf(text: string): string | null {
  const t = text.trim().toUpperCase()
  return /^NG-[A-Z0-9]{4,12}$/.test(t) ? t : null
}
export function matches(i: Issue, q: string): boolean {
  const t = q.trim().toLowerCase()
  return !t || `${i.route} ${i.message} ${KIND_WORD[i.kind]}`.toLowerCase().includes(t)
}

/** Everything a fix needs, as plain text to paste. */
export function reportText(i: Issue, d: IssueDetail | null, when: (t: number) => string): string {
  const list = (xs: { name: string; n: number }[]) => xs.map((x) => `${x.name} (${x.n})`).join(', ') || 'Unknown'
  return [
    `NexoraGuru error: ${i.message}`,
    `Page: ${i.route}`,
    `Kind: ${KIND_WORD[i.kind]}`,
    `Seen: ${i.times} ${i.times === 1 ? 'time' : 'times'}, first ${when(i.firstAt)}, last ${when(i.lastAt)}`,
    ...(d
      ? [`Browsers: ${list(d.browsers)}`, `Site versions: ${list(d.builds)}`, `References: ${d.refs.slice(0, 5).map((r) => r.ref).join(', ')}`, '', 'Stack:', d.stack || 'None was sent.']
      : []),
  ].join('\n')
}
