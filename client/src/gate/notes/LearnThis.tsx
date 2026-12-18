import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen } from 'lucide-react'
import { useInk } from '@/lib/ink'
import { api } from '@/lib/api'
import { NOTES_ROUTES } from './api'
import { domId } from './render/ids'
import './bank.css'

/*
  From a past GATE question back to the lesson that teaches it (PLAN §6, links
  both ways): the lesson and the exact sections (definitions, theorems, traps)
  the coverage map says this question tests (GET /api/gate/questions/:id/teaching).
  Under the solution on GATE practice; after a wrong answer it reads "Revise".
  A question no written lesson covers yet shows nothing.
*/

type Block = { id: string; name: string; title: string }
type Teaching = { subject: string; subjectTitle?: string; lesson: string; title: string; blocks: Block[] }

export function LearnThis({ pyq, wrong }: { pyq: string; wrong?: boolean }) {
  const [items, setItems] = useState<Teaching[] | null>(null)
  const ink = useInk()
  useEffect(() => {
    let live = true
    api
      .get<{ teaching: Teaching[] }>(`/api/gate/questions/${encodeURIComponent(pyq)}/teaching`)
      .then((r) => live && setItems(r.teaching))
      .catch(() => live && setItems([]))
    return () => {
      live = false
    }
  }, [pyq])
  if (!items?.length) return null
  return (
    <section className={ink ? 'lt' : 'lt ui-solid'} aria-label={wrong ? 'Revise the lesson' : 'Learn this in a lesson'}>
      <p className="lt-label">
        <BookOpen className="size-3.5" aria-hidden="true" /> {wrong ? 'Revise' : 'Learn this'}
      </p>
      <ul className="lt-list">
        {items.slice(0, 3).map((t) => (
          <li key={`${t.subject}/${t.lesson}`}>
            <Link to={NOTES_ROUTES.lesson(t.subject, t.lesson)} className="lt-lesson">
              {t.title}
            </Link>
            {t.subjectTitle && <span className="lt-subject"> · {t.subjectTitle}</span>}
            {t.blocks.length > 0 && (
              <span className="lt-blocks">
                {/* Only sections with a title: a link must have words, and internal names ("viz") mean nothing to a reader. */}
                {t.blocks.filter((b) => b.title?.trim()).slice(0, 4).map((b) => (
                  <Link key={b.id} to={`${NOTES_ROUTES.lesson(t.subject, t.lesson)}#${domId(b.id)}`} className="lt-block">
                    {b.title}
                  </Link>
                ))}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
