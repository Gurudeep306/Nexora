/*
  Courses → Guided paths under Nexora Ink (docs/redesign/03-learn.md §C5):
  ordered routes toward a goal. The list is rows; a path (`?path=<id>`) opens
  as a book page: a reading line, then its stages as numbered steps on one
  hairline, each topic with its state and a status choice that saves at once
  (POST /api/forge/topic/:id/status, as before). Nothing is ever locked.
*/
import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { ErrorRow } from '@/components/page/ErrorRow'
import { IndexRowSkeleton, StateGlyph, readingLine, useRowKeys } from '@/components/learn-kit'
import type { ForgePath, ForgeTopicStatus } from '@/components/learn/types'
import { pathFacts, percent, trackCounts, trackHref } from './coursesData'
import { useCourseProgress, useCourseTree } from '@/components/courses/tree'

const glyph = (s: ForgeTopicStatus) => (s === 'completed' ? 'done' : s === 'in-progress' ? 'part' : 'none')

export default function PathsView() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const list = useRef<HTMLOListElement>(null)
  useRowKeys(list)
  const tree = useCourseTree()
  const progress = useCourseProgress(tree.data ?? null)
  const res = useApi<ForgePath[]>(() => api.get<{ ok: boolean; paths: ForgePath[] }>('/api/forge/paths').then((r) => r.paths ?? []), [], {
    cacheKey: 'forge:paths',
  })
  const openId = params.get('path')
  const open = openId ? res.data?.find((p) => p.id === openId) : null
  if (open) return <PathPage path={open} signedIn={!!user} onChanged={res.refetch} />

  if (res.loading && !res.data)
    return (
      <ol className="lk-index" aria-hidden>
        {Array.from({ length: 4 }, (_, i) => (
          <IndexRowSkeleton key={i} />
        ))}
      </ol>
    )
  if (res.error && !res.data) return <ErrorRow message="Couldn't load the guided paths." onRetry={res.refetch} />
  const tracks = tree.data?.tracks ?? []
  return (
    <div className="cx-index">
      {tracks.length > 0 && (
        <section className="cx-group" aria-labelledby="cx-gate-paths">
          <h2 id="cx-gate-paths" className="cx-h2">
            GATE papers
          </h2>
          <ol className="cx-cards" data-cols="3">
            {tracks.map((t) => {
              const c = trackCounts(t.subjects, tree.data!.subjects, progress)
              return <PathCard key={t.id} title={t.name} line={t.line} to={trackHref(t.id)} facts={`${t.subjects.length} subjects`} share={user ? (c.total ? c.done / c.total : 0) : null} pct={percent(c.done, c.total)} area="gate" />
            })}
          </ol>
        </section>
      )}
      <section className="cx-group" aria-labelledby="cx-guided">
        <h2 id="cx-guided" className="cx-h2">
          Guided paths
        </h2>
        {!res.data?.length ? (
          <p className="cx-empty">No guided paths yet.</p>
        ) : (
          <ol ref={list} className="cx-cards" data-cols="3">
            {res.data.map((p) => (
              <PathCard
                key={p.id}
                title={p.title}
                line={p.description}
                to={`/courses?view=paths&path=${encodeURIComponent(p.id)}`}
                facts={user ? pathFacts(p.milestones.length, p.totalTopics, p.completedTopics) : `${p.milestones.length} steps · ${p.totalTopics} topics`}
                share={user ? Math.max(0, Math.min(1, p.progress / 100)) : null}
                pct={`${Math.round(p.progress)}%`}
                area="learn"
              />
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}

/** One path (a GATE paper's subjects, or a guided path) as a card: its name, line, size and a bar. */
function PathCard({ title, line, to, facts, share, pct, area }: { title: string; line?: string; to: string; facts: string; share: number | null; pct: string; area: 'gate' | 'learn' }) {
  return (
    <li className="cx-card" data-kind="path" data-area={area}>
      <Link to={to} className="cx-card-link" data-lk-row-link="">
        {title}
      </Link>
      {line && <span className="cx-card-line">{line}</span>}
      <span className="cx-card-facts t-num">
        {facts}
        {share != null && ` · ${pct}`}
      </span>
      {share != null && (
        <span className="cx-bar" aria-hidden>
          <span style={{ inlineSize: `${Math.round(share * 1000) / 10}%` }} />
        </span>
      )}
    </li>
  )
}



function PathPage({ path, signedIn, onChanged }: { path: ForgePath; signedIn: boolean; onChanged: () => void }) {
  const [overrides, setOverrides] = useState<Record<string, ForgeTopicStatus>>({})
  const [error, setError] = useState<string | null>(null)
  const statusOf = (id: string, s: ForgeTopicStatus) => overrides[id] ?? s
  const topics = path.milestones.flatMap((m) => m.topics)
  const done = topics.filter((t) => statusOf(t.id, t.status) === 'completed').length
  const next = topics.find((t) => statusOf(t.id, t.status) !== 'completed')
  // The current step: the first stage with a topic not finished.
  const current = path.milestones.findIndex((m) => m.topics.some((t) => statusOf(t.id, t.status) !== 'completed'))

  const save = async (id: string, status: ForgeTopicStatus) => {
    const before = overrides[id]
    setOverrides((o) => ({ ...o, [id]: status }))
    setError(null)
    try {
      await api.post(`/api/forge/topic/${encodeURIComponent(id)}/status`, { status, pathId: path.id })
      onChanged()
    } catch {
      setOverrides((o) => ({ ...o, [id]: before as ForgeTopicStatus }))
      setError("Couldn't save that. Check your connection and try again.")
    }
  }

  return (
    <article className="cp" aria-labelledby="cp-h">
      <Link to="/courses?view=paths" className="cp-back">
        All guided paths
      </Link>
      <h2 id="cp-h" className="cp-title">
        {path.title}
      </h2>
      {path.description && <p className="cp-line">{path.description}</p>}
      {signedIn && (
        // The reading line's look (A3) without its button: the steps below are the action.
        <div className="lk-rl cp-reading">
          <div className="lk-rl-row">
            <p className="lk-rl-text t-num">{readingLine({ done, total: topics.length, unit: 'topics', next: next?.title }).text}</p>
          </div>
          <span className="lk-rl-rule" aria-hidden>
            <span className="lk-rl-fill" style={{ inlineSize: `${topics.length ? (done / topics.length) * 100 : 0}%` }} />
          </span>
        </div>
      )}
      {error && <ErrorRow message={error} compact urgent />}
      {done >= topics.length && topics.length > 0 && <p className="cp-finished">All {path.milestones.length} steps done.</p>}
      <ol className="cp-steps">
        {path.milestones.map((m, i) => {
          const mDone = m.topics.filter((t) => statusOf(t.id, t.status) === 'completed').length
          const here = signedIn && i === current
          return (
            <li key={m.id ?? m.title} className="cp-step" aria-current={here ? 'step' : undefined} data-current={here || undefined}>
              <span className="cp-step-n t-num" aria-hidden>
                {i + 1}
              </span>
              <div className="cp-step-body">
                <h3 className="cp-step-title">
                  <span className="sr-only">Step {i + 1}: </span>
                  {m.title}
                </h3>
                <p className="cp-step-facts t-num">
                  {m.topics.length} {m.topics.length === 1 ? 'topic' : 'topics'}
                  {signedIn && ` · ${mDone} done`}
                </p>
                <ul className="cp-topics">
                  {m.topics.map((t) => {
                    const st = statusOf(t.id, t.status)
                    return (
                      <li key={t.id} className="cp-topic">
                        {signedIn && <StateGlyph state={glyph(st)} />}
                        <span className="cp-topic-main">
                          <span className="cp-topic-title">{t.title}</span>
                          {t.desc && <span className="cp-topic-line">{t.desc}</span>}
                        </span>
                        <span className="cp-topic-facts t-num">{[t.difficulty, t.time].filter(Boolean).join(' · ')}</span>
                        {signedIn && (
                          <NativeSelect aria-label={`Status of ${t.title}`} value={st} onChange={(e) => void save(t.id, e.target.value as ForgeTopicStatus)} className="cp-topic-status">
                            <NativeSelectOption value="not-started">Not started</NativeSelectOption>
                            <NativeSelectOption value="in-progress">In progress</NativeSelectOption>
                            <NativeSelectOption value="completed">Done</NativeSelectOption>
                          </NativeSelect>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </li>
          )
        })}
      </ol>
    </article>
  )
}
