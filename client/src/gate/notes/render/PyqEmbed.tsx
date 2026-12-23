/*
  A real previous-year question inside a lesson: the practice bank's
  question card (answer checking, attempts feed the review queue) with its
  worked v2 solution, minus the practice page's stats and similar-question
  chrome. Loaded lazily — the card pulls in the solution engine.
*/
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import { Icon } from '@/components/icon/Icon'
import { QuestionView } from '@/gate/QuestionView'
import type { GateDetail } from '@/gate/types'
import { lessonPracticeLink } from '../api'

/**
 * True once the element comes within a screen or so of the view, and stays true. A lesson can embed
 * twenty past questions; fetching them all on open sent twenty requests at once (crawl, 2026-12-19).
 */
function useNear<T extends Element>() {
  const ref = useRef<T>(null)
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '900px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [near])
  return [ref, near] as const
}

/** `topics` adds the link to the lesson's practice set; a row in a list of questions leaves it out. */
export default function PyqEmbed({ id, topics }: { id: string; topics?: string[] }) {
  const [ref, near] = useNear<HTMLDivElement>()
  const r = useApi(() => api.get<GateDetail>(`/api/gate/questions/${encodeURIComponent(id)}`), [id], { cacheKey: `gate:q:${id}`, skip: !near })
  return (
    <div className="npyq" ref={ref}>
      {(!near || (r.loading && !r.data)) && <div className="nb-loading" role="status" aria-busy="true" aria-label="Loading question" />}
      {r.error && !r.data && <p className="nb-missing">Couldn't load this question ({r.error}).</p>}
      {r.data && <QuestionView q={r.data.question} mode="practice" />}
      {topics && (
        <Link to={lessonPracticeLink(topics)} className="npyq-more">
          Practise all PYQs of this lesson
          <Icon name="external" className="size-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}
