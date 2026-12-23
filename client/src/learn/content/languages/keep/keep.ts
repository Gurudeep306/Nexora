import type { Block, Topic } from '../../../types'
import type { Question } from '../../../questions/types'
import type { LangPack } from '../pack'

/*
  Keep it (docs/languages/PLAN.md §10): the few things to bring back today. The
  server picks them from what this reader answered (src/learn/keep.js); here is
  what they are in the lessons, and the words around them.
*/

export interface KeptItem {
  topic: string
  page: string
  item: string
  kind: 'q' | 'lab' | 'break' | 'arrange'
  /** Answered wrong at some point, and not kept since. */
  missed: boolean
  /** When it was last answered (ms). */
  at: number
}

export type LessonBlock = Extract<Block, { t: 'breakit' | 'arrange' } | { t: 'lab'; id: string }>
export type Found = { t: 'block'; b: LessonBlock; title: string } | { t: 'question'; q: Question; title: string }

const T_OF = { lab: 'lab', break: 'breakit', arrange: 'arrange' } as const

/** Every block of a page, those inside folds and one-language parts too; with a language, only what its readers see. */
export const allBlocks = (blocks: Block[], lang?: string): Block[] =>
  blocks.flatMap((b) => (b.t === 'only' && lang && !(b.langs as string[]).includes(lang) ? [] : b.t === 'deeper' || b.t === 'only' ? allBlocks(b.blocks, lang) : [b]))

/** The thing itself in today's lesson; undefined when the lesson, or this language, no longer has it. */
export function findKept(k: Pick<KeptItem, 'kind' | 'item'>, topic: Topic, pack: LangPack): Found | undefined {
  if (k.kind === 'q') {
    const q = topic.questions.find((x) => x.id === k.item)
    return q && q.kind !== 'code' ? { t: 'question', q, title: q.title } : undefined
  }
  const kind = k.kind
  const own = { lab: pack.labs, break: pack.breaks, arrange: pack.arrange }[kind][k.item]
  // A mistake without its line has nothing to answer.
  if (!own || 'none' in own || (kind === 'break' && !('line' in own))) return undefined
  const b = topic.pages.flatMap((p) => allBlocks(p.blocks)).find((x) => x.t === T_OF[kind] && 'id' in x && x.id === k.item)
  return b ? { t: 'block', b: b as LessonBlock, title: (b as LessonBlock).title } : undefined
}

const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five']
const count = (n: number) => COUNT[n] ?? String(n)

/** The card's title: what kind of things these are. */
export function headline(items: Pick<KeptItem, 'missed'>[]): string {
  const missed = items.filter((i) => i.missed).length
  if (missed === items.length) return `${count(missed)} you missed`
  if (!missed) return `${count(items.length)} from a while ago`
  return `${count(items.length)} to bring back`
}

/** About how long they take, in whole minutes. */
const MINUTES = { q: 0.5, lab: 0.75, break: 1, arrange: 1.25 }
export const minutesFor = (items: Pick<KeptItem, 'kind'>[]) => Math.max(1, Math.round(items.reduce((n, i) => n + MINUTES[i.kind], 0)))

/** When it comes back, said from today; both are days (YYYY-MM-DD). */
export function backIn(today: string, due: string | null): string {
  if (!due) return 'You have this one'
  const days = Math.round((Date.parse(due) - Date.parse(today)) / 86400000)
  return days <= 1 ? 'Back tomorrow' : `Back in ${days} days`
}
