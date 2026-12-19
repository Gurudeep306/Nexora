/*
  The 404 page in Nexora Ink (docs/redesign/06 D1), inside the frame the
  person already has (the shell when signed in): the mark
  drawn still with the G stopping short and the stop where the line broke,
  "This page isn't here.", the address that failed, up to three real pages it
  may have meant, a lesson search and one way home. Nothing moves.
*/
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MARK_G, MARK_N } from '@/components/brand/traversal'
import { useAuth } from '@/context/AuthContext'
import { FEATURE_GROUPS } from '@/pages/explore/features'
import { useLessonSearch } from '@/lib/lessonSearch'
import { newRef } from '@/components/shell/feedback/PageError'
import { previousPath } from '@/lib/backNav'
import { closestPages } from './nearest'
import './system-ink.css'

/** The mark with the line broken: N whole, G to 70%, the stop where it broke. Static. */
function BrokenMark() {
  const [stop, setStop] = useState<[number, number] | null>(null)
  return (
    <svg className="sx-mark" viewBox="0 0 32 32" width={48} height={48} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
        <path d={MARK_N} />
        <path
          d={MARK_G}
          pathLength={1}
          strokeDasharray="0.7 1"
          ref={(el) => {
            if (!el || stop) return
            const p = el.getPointAtLength(el.getTotalLength() * 0.7)
            setStop([p.x, p.y])
          }}
        />
      </g>
      {stop && <circle cx={stop[0]} cy={stop[1]} r={2.1} className="sx-stop" />}
    </svg>
  )
}

// The main addresses first (the Explore list leaves some out), then every feature Explore lists.
const MAIN = [
  { label: 'Home', hint: 'Today', to: '/hub' },
  { label: 'Courses', hint: 'Learn', to: '/courses' },
  { label: 'GATE past questions', hint: 'GATE', to: '/gate/pyqs' },
  { label: 'GATE report', hint: 'GATE', to: '/gate/report' },
  { label: 'Problems', hint: 'Practice', to: '/problems' },
  { label: 'Community', hint: 'People', to: '/social' },
  { label: 'Live', hint: 'People', to: '/live' },
  { label: 'Settings', hint: 'Account', to: '/settings' },
]
const PAGES = MAIN.concat(FEATURE_GROUPS.flatMap((g) => g.items.filter((f) => f.to.startsWith('/')).map((f) => ({ label: f.name, hint: g.title, to: f.to }))))

/**
  "Report a broken link" (06 D1): one anonymous report to /api/client-errors
  (kind "link"): the missing address and, when you came from another page of
  this site in this tab, that page's path. Never a query, another site's address or who
  you are. Once per page view.
*/
function ReportLink({ pathname }: { pathname: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const report = async () => {
    setState('sending')
    // The site sends no Referer (privacy), so the page before is this tab's own trail (lib/backNav).
    const from = previousPath(pathname) ?? ''
    try {
      const res = await fetch('/api/client-errors', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'omit',
        body: JSON.stringify({ ref: newRef(), kind: 'link', route: pathname, message: from ? `Broken link from ${from}` : 'Broken link (typed, or from another site)' }),
      })
      setState(res.ok ? 'sent' : 'failed')
    } catch {
      setState('failed')
    }
  }
  if (state === 'sent')
    return (
      <p className="sx-note" role="status">
        Thanks. The address is on the list to fix.
      </p>
    )
  return (
    <>
      <button type="button" className="sx-link" disabled={state === 'sending'} onClick={() => void report()}>
        Report a broken link
      </button>
      {state === 'failed' && (
        <p className="sx-note" role="alert">
          Couldn’t send the report. Try again.
        </p>
      )}
    </>
  )
}

export default function NotFoundInk() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const last = decodeURIComponent(pathname.split('/').filter(Boolean).pop() ?? '').replace(/[-_]+/g, ' ')
  const { hits } = useLessonSearch(last, { limit: 3 })
  const [q, setQ] = useState('')
  const search = useLessonSearch(q, { enabled: q.trim().length > 0, limit: 6 })

  // Search engines should not keep a missing address.
  useEffect(() => {
    const m = document.createElement('meta')
    m.name = 'robots'
    m.content = 'noindex'
    document.head.appendChild(m)
    const title = document.title
    document.title = "Page not found · NexoraGuru"
    return () => {
      m.remove()
      document.title = title
    }
  }, [])

  const meant = useMemo(() => {
    const near = closestPages(pathname, PAGES, 3)
    const seen = new Set(near.map((p) => p.to))
    // Only lessons whose name holds a whole word from the address (fuzzy matches on short words mislead).
    const words = last.toLowerCase().split(/\s+/).filter((w) => w.length >= 4)
    const lessons = hits
      .filter((h) => !seen.has(h.to) && words.some((w) => h.label.toLowerCase().split(/[^a-z0-9]+/).includes(w)))
      .map((h) => ({ label: h.label, hint: h.hint, to: h.to }))
    return [...near, ...lessons].slice(0, 3)
  }, [pathname, hits, last])

  // Signed in, the shell already gives the page its <main>; a visitor's 404 has no shell around it.
  const Root = user ? 'div' : 'main'
  return (
    <Root className="sx">
      <div className="sx-col">
        <BrokenMark />
        <p className="sx-code">404</p>
        <h1 className="sx-title">This page isn&apos;t here.</h1>
        <p className="sx-line">
          Nothing at <code>{pathname}</code>. It may have moved.
        </p>

        {meant.length > 0 && (
          <section className="sx-meant" aria-labelledby="sx-meant">
            <h2 id="sx-meant" className="sx-label">
              Did you mean
            </h2>
            <ul>
              {meant.map((m) => (
                <li key={m.to}>
                  <Link to={m.to} className="sx-row">
                    <span className="sx-row-label">{m.label}</span>
                    <span className="sx-row-hint">{m.hint}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <form className="sx-search" role="search" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="sx-q" className="sx-label">
            Search lessons and subjects
          </label>
          <input id="sx-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Binary search, deadlock, GATE 2019…" autoComplete="off" />
          {q.trim() && (
            <div aria-live="polite">
              {search.hits.length > 0 ? (
                <ul>
                  {search.hits.map((h) => (
                    <li key={h.id}>
                      <Link to={h.to} className="sx-row">
                        <span className="sx-row-label">{h.label}</span>
                        <span className="sx-row-hint">{h.hint}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                !search.loading && <p className="sx-empty">No pages match “{q.trim()}”.</p>
              )}
            </div>
          )}
        </form>

        <div className="sx-actions">
          <Link to={user ? '/hub' : '/'} className="sx-btn">
            Go home
          </Link>
          {!user && (
            <Link to="/auth" className="sx-link">
              Sign in
            </Link>
          )}
          <ReportLink pathname={pathname} />
        </div>
      </div>
    </Root>
  )
}
