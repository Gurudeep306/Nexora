/*
  The GATE notebook as one list (docs/redesign/04-practice-gate.md §3.11):
  saved questions, notes, highlights, handwritten pages and mistakes become
  rows of one shape, so the page can filter, search, open and export them
  the same way. Pure: tested in tests/gate-ink-notebook.test.js.
*/
import { indiaToday } from '../../examSchedule.ts'

export type NoteKind = 'saved' | 'note' | 'highlight' | 'hand' | 'mistake'
export const KIND_LABEL: Record<NoteKind, string> = { saved: 'Saved', note: 'Notes', highlight: 'Highlights', hand: 'Handwritten', mistake: 'Mistakes' }
/** The collection API's kind for each row kind (mistakes are questions too). */
export const COLLECTION_KIND = { saved: 'question', mistake: 'question', note: 'note', highlight: 'highlight', hand: 'hand' } as const

export interface NoteRow {
  kind: NoteKind
  /** Unique within the notebook: `${kind}:${ref}`. */
  key: string
  /** What the collection API stores (a question id, a highlight id, …). */
  ref: string
  /** Where it came from: "GATE CSE 2024 Set 1 · Q37" or "Deadlock › Banker's algorithm". */
  source: string
  /** The text to show: the question's start, the note, the quote. */
  text: string
  /** Your own words on a highlight. */
  note?: string
  at: number
  /** Opens it in context. */
  href: string
  /** Handwritten pages: the first page's picture. */
  image?: string
}

export interface NotebookInput {
  saved: { id: string; at?: number }[]
  mistakes: { id: string; at?: number }[]
  notes: { questionId: string; text: string; updatedAt: number }[]
  highlights: { id: string; subject: string; lesson: string; quote: string; note: string; updatedAt: number; subjectTitle?: string; lessonTitle?: string; href?: string }[]
  hand: { id: string; target: string; images: string[]; note: string; createdAt: number; title?: string }[]
  /** A question's label and opening text, when loaded. */
  question: (id: string) => { label: string; text: string } | null
  questionHref: (id: string) => string
}

export function notebookRows(i: NotebookInput): NoteRow[] {
  const q = (id: string) => i.question(id) ?? { label: id, text: '' }
  const rows: NoteRow[] = [
    ...i.saved.map((s) => ({ kind: 'saved' as const, key: `saved:${s.id}`, ref: s.id, source: q(s.id).label, text: q(s.id).text, at: s.at ?? 0, href: i.questionHref(s.id) })),
    ...i.notes.map((n) => ({ kind: 'note' as const, key: `note:${n.questionId}`, ref: n.questionId, source: q(n.questionId).label, text: n.text, at: n.updatedAt, href: i.questionHref(n.questionId) })),
    ...i.highlights.map((h) => ({
      kind: 'highlight' as const,
      key: `highlight:${h.id}`,
      ref: h.id,
      source: [h.subjectTitle, h.lessonTitle ?? h.lesson].filter(Boolean).join(' › '),
      text: h.quote,
      note: h.note.trim() || undefined,
      at: h.updatedAt,
      href: `${h.href || `/courses/${encodeURIComponent(h.subject)}/${encodeURIComponent(h.lesson)}`}#hl=${h.id}`,
    })),
    ...i.hand.map((h) => ({
      kind: 'hand' as const,
      key: `hand:${h.id}`,
      ref: h.id,
      source: h.title ?? q(h.target).label,
      text: h.note.trim() || `${h.images.length} handwritten ${h.images.length === 1 ? 'page' : 'pages'}`,
      at: h.createdAt,
      href: i.questionHref(h.target),
      image: h.images[0],
    })),
    ...i.mistakes.map((m) => ({ kind: 'mistake' as const, key: `mistake:${m.id}`, ref: m.id, source: q(m.id).label, text: q(m.id).text, at: m.at ?? 0, href: i.questionHref(m.id) })),
  ]
  return rows.sort((a, b) => b.at - a.at)
}

/** Rows of one kind (or all), matching a search, in a collection (when given a set of `kind:ref`). */
export function filterRows(rows: NoteRow[], o: { kind?: NoteKind | null; q?: string; inCollection?: Set<string> | null }): NoteRow[] {
  const q = (o.q ?? '').trim().toLowerCase()
  return rows.filter(
    (r) =>
      (!o.kind || r.kind === o.kind) &&
      (!o.inCollection || o.inCollection.has(`${COLLECTION_KIND[r.kind]}:${r.ref}`)) &&
      (!q || `${r.source} ${r.text} ${r.note ?? ''}`.toLowerCase().includes(q)),
  )
}

const day = (t: number) => (t ? indiaToday(t) : '')
/** Markdown that reads well anywhere (Readwise-style): a heading per kind, a quote per highlight. */
export function exportMarkdown(rows: NoteRow[], o: { title?: string; origin?: string } = {}): string {
  const out: string[] = [`# ${o.title ?? 'GATE notebook'}`, '']
  const kinds = (['saved', 'note', 'highlight', 'hand', 'mistake'] as NoteKind[]).filter((k) => rows.some((r) => r.kind === k))
  for (const k of kinds) {
    out.push(`## ${KIND_LABEL[k]}`, '')
    for (const r of rows.filter((x) => x.kind === k)) {
      const link = `${o.origin ?? ''}${r.href}`
      if (k === 'highlight') {
        out.push(...r.text.split('\n').map((l) => `> ${l}`))
        if (r.note) out.push('', r.note)
        out.push('', `— ${r.source}${r.at ? `, ${day(r.at)}` : ''} ([open](${link}))`, '')
      } else if (k === 'note') {
        out.push(`### ${r.source}`, '', r.text, '', `[Open the question](${link})${r.at ? ` · ${day(r.at)}` : ''}`, '')
      } else {
        out.push(`- [${r.source}](${link})${r.text ? `: ${r.text}` : ''}`)
      }
    }
    if (k !== 'highlight' && k !== 'note') out.push('')
  }
  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`
}
