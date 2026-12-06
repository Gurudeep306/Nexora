import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { api } from '@/lib/api'
import { NOTES_ROUTES } from './api'
import { domId } from './render/ids'
import './bank.css'

/*
  Questions of every kind related to this one (server: relatedTo in
  src/gate/notes-bank.js): worked examples, practice questions and past GATE
  questions that test the same ideas. Under every question in the lessons, in
  the question bank and under a past question's solution on GATE practice, so
  each kind leads to the others. Loaded only when opened.
*/

interface Related {
  kind: 'example' | 'practice' | 'pyq'
  id: string
  lesson: string
  lessonTitle: string
  title?: string
  type?: string | null
  year?: number | null
  preview: string
}
type Group = { subject: string; subjectTitle?: string; related: Related[] }

const KIND = { example: 'Worked example', practice: 'Practice', pyq: 'Past GATE' } as const

function hrefOf(subject: string, r: Related): string {
  if (r.kind === 'pyq') return `/gate/practice?ids=${encodeURIComponent(r.id)}`
  if (r.kind === 'example') return `${NOTES_ROUTES.lesson(subject, r.lesson)}#${domId(r.id.split('#')[1] ?? '')}`
  return `/courses/${encodeURIComponent(subject)}?view=questions&q=${encodeURIComponent(r.id)}`
}

/** `pyq`: a past GATE question (any subject's notes). Else `subject` + `kind` + `id` of a bank item. */
export function RelatedQuestions(props: { pyq: string } | { subject: string; kind: Related['kind']; id: string }) {
  const [open, setOpen] = useState(false)
  const [groups, setGroups] = useState<Group[] | null>(null)
  const [failed, setFailed] = useState(false)
  const toggle = () => {
    const next = !open
    setOpen(next)
    if (!next || groups) return
    const url = 'pyq' in props ? `/api/gate/questions/${encodeURIComponent(props.pyq)}/related` : `/api/gate/notes/${encodeURIComponent(props.subject)}/bank/related`
    const req =
      'pyq' in props
        ? api.get<{ subjects: Group[] }>(url).then((r) => r.subjects)
        : api.get<{ subject: string; related: Related[] }>(url, { query: { kind: props.kind, id: props.id } }).then((r) => [{ subject: r.subject, related: r.related }])
    req.then(setGroups).catch(() => setFailed(true))
  }
  const all = groups?.flatMap((g) => g.related.map((r) => ({ r, subject: g.subject }))) ?? []
  // A past question nothing in the notes relates to says nothing at all.
  if ('pyq' in props && groups && !all.length) return null
  return (
    <section className="rq">
      <button type="button" className="rq-toggle" aria-expanded={open} onClick={toggle}>
        Related questions
        <ChevronDown className="size-3.5" aria-hidden="true" style={{ transform: open ? 'rotate(180deg)' : undefined }} />
      </button>
      {open && (
        <div className="rq-body">
          {failed ? (
            <p className="qb-count">They could not be loaded. Try again in a moment.</p>
          ) : !groups ? (
            <p className="qb-count">Finding related questions…</p>
          ) : !all.length ? (
            <p className="qb-count">Nothing closely related yet.</p>
          ) : (
            <ul className="rq-list">
              {all.map(({ r, subject }) => (
                <li key={`${r.kind}:${r.id}`}>
                  <Link to={hrefOf(subject, r)} className="rq-link">
                    <span className={`rq-kind is-${r.kind}`}>
                      {KIND[r.kind]}
                      {r.kind === 'pyq' && r.year ? ` ${r.year}` : ''}
                    </span>
                    <span className="rq-text">{r.kind === 'example' && r.title ? r.title : r.preview}</span>
                    <span className="rq-where">{r.lessonTitle}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
