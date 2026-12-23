import type { Page, Topic } from '@/learn/types'
import type { LangPack } from '@/learn/content/languages/pack'
import type { AnswerKind } from '@/learn/answers'
import { PRACTICE_ANCHOR, PRACTICE_PAGE, type PracticeSet } from '../../../../learn/content/languages/practice/shape.ts'
import { allBlocks } from '../../../../learn/content/languages/keep/keep.ts'

/*
  Admin → Lesson health: what the counts of src/learn/health.js mean, in the
  words of the lesson. The server knows only ids; the titles, options and known
  mistakes come from the lesson itself, so they are always today's.
*/

export interface PageHealth {
  topic: string
  page: string
  lang: string
  people: number
  finished: number
  /** Left before the end, and not back for three days. */
  stopped: number
  /** Predictions and questions answered, and how many of those first answers were wrong. */
  asked: number
  wrong: number
  /** Arranges and programs begun, and the tries they took in all. */
  tasks: number
  tries: number
}
export type ItemHealth = { kind: AnswerKind; item: string } & (
  | { few: true }
  | { few?: undefined; people: number; wrong: number; tries: number; solved: number; picks: { pick: string; people: number }[] }
)
export interface PageDetail {
  people: number
  items: ItemHealth[]
  stops: { kind: AnswerKind; item: string; people: number }[]
}

export type Sort = 'wrong' | 'tries' | 'stopped'
export const SORTS: { value: Sort; label: string }[] = [
  { value: 'wrong', label: 'Wrong answers' },
  { value: 'tries', label: 'Tries' },
  { value: 'stopped', label: 'Stopped' },
]
export const sortFrom = (v: string | null): Sort => (v === 'tries' || v === 'stopped' ? v : 'wrong')

const over = (a: number, b: number) => (b ? a / b : 0)
export const wrongShare = (p: PageHealth) => over(p.wrong, p.asked)
export const triesEach = (p: PageHealth) => over(p.tries, p.tasks)
export const stoppedShare = (p: PageHealth) => over(p.stopped, p.people)
const BY: Record<Sort, (p: PageHealth) => number> = { wrong: wrongShare, tries: triesEach, stopped: stoppedShare }

/** The pages that need a look first; more people first where they are equal. */
export const sorted = (pages: PageHealth[], by: Sort) => [...pages].sort((a, b) => BY[by](b) - BY[by](a) || b.people - a.people)

export const percent = (share: number) => `${Math.round(share * 100)}%`
export const pageKeyOf = (p: Pick<PageHealth, 'topic' | 'page' | 'lang'>) => `${p.topic}/${p.page}/${p.lang}`

export const KIND_WORD: Record<AnswerKind, string> = { page: 'The page', ask: 'Animation', lab: 'Prediction', break: 'Find the mistake', arrange: 'Arrange', make: 'Program', move: 'Moved program', q: 'Question' }

const T_OF: Partial<Record<AnswerKind, string>> = { lab: 'lab', break: 'breakit', arrange: 'arrange', make: 'make', move: 'move' }

/** A stop with its practice set as one more page, so its programs are named and counted like the lesson's. */
export const withPractice = (topic: Topic, set: PracticeSet | null): Topic =>
  set ? { ...topic, pages: [...topic.pages, { id: PRACTICE_PAGE, title: 'Practice set', summary: '', blocks: set.problems.map((p) => ({ t: 'make' as const, ...p })) }] } : topic
/** Where staff can look at it: the set is on the stop's last page. */
export const pageHref = (topic: Topic | null, p: Pick<PageHealth, 'topic' | 'page'>) =>
  `/learn/languages/${p.topic}/${p.page === PRACTICE_PAGE ? `${topic?.pages.findLast((x) => x.id !== PRACTICE_PAGE)?.id ?? ''}#${PRACTICE_ANCHOR}` : p.page}`

/** The block an answer belongs to. */
function blockOf(page: Page | undefined, kind: AnswerKind, item: string) {
  return page && allBlocks(page.blocks).find((b) => b.t === T_OF[kind] && 'id' in b && b.id === item)
}

/** What the lesson calls it; the id when the lesson no longer has it. */
export function titleOf(topic: Topic | null, pageId: string, kind: AnswerKind, item: string): string {
  if (!topic) return item
  if (kind === 'q') return topic.questions.find((q) => q.id === item)?.title ?? item
  if (kind === 'ask') return topic.algorithms?.find((a) => a.id === item)?.title ?? item
  const b = blockOf(topic.pages.find((p) => p.id === pageId), kind, item)
  return b && 'title' in b && b.title ? b.title : item
}

/** Where things stand on the page, to list them in the order a student meets them. */
export function placeOf(topic: Topic | null, pageId: string, kind: AnswerKind, item: string): number {
  const page = topic?.pages.find((p) => p.id === pageId)
  const at = page
    ? allBlocks(page.blocks).findIndex((b) => (kind === 'q' ? b.t === 'check' && b.ids.includes(item) : kind === 'ask' ? b.t === 'viz' && b.algo === item : b === blockOf(page, kind, item)))
    : -1
  return at < 0 ? 999 : at
}

/** A wrong answer in words: the option taken, the line tapped, or the known mistake. */
export function pickWords(topic: Topic | null, pack: LangPack | null, pageId: string, kind: AnswerKind, item: string, pick: string): string {
  if (kind === 'break') return pick === 'unsure' ? 'Ran it without tapping a line' : `Tapped line ${pick}`
  if (kind === 'make' && pick === 'compile') return 'Did not compile'
  const b = blockOf(topic?.pages.find((p) => p.id === pageId), kind, item)
  if (kind === 'make') return (b?.t === 'make' && b.slips?.find((s) => s.id === pick)?.say) || pick
  if (kind === 'move') return (b?.t === 'move' && b.pieces.find((p) => p.id === pick)?.name) || pick
  if (kind === 'lab') {
    const own = pack?.labs[item]
    const options = (own && 'ask' in own && own.ask?.options) || (b?.t === 'lab' && 'ask' in b ? b.ask.options : [])
    return options[Number(pick)] ?? pick
  }
  const q = topic?.questions.find((x) => x.id === item)
  const options = pack?.questions?.[item]?.options ?? (q?.kind === 'mcq' ? q.options : [])
  return options[Number(pick)] ?? pick
}
