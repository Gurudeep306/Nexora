/*
  Syllabus under Nexora Ink (docs/redesign/04-practice-gate.md §3.9): the
  official syllabus as one table that shows where the marks are and how far
  you've got. Subjects open to their topics; each topic links to its past
  questions. Marks a paper is the average of the last five years' papers.
  The level rule (gate/insights/format.ts masteryOf) is stated in the key.
  The address holds the filter, the search and the open subjects.
*/
import { Fragment, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Segmented } from '@/components/sc/segmented'
import { SearchInput } from '@/components/ui'
import { GateFrame } from '@/gate/ink/GateFrame'
import { MASTERY, masteryOf, pct, type MasteryLevel } from '@/gate/insights/format'
import { avgMarks, usePlanInputs } from '@/gate/insights/planInputs'
import { useGateExam } from '@/gate/shell/examStore'
import { practiceLink } from '@/gate/shell/links'
import { useGateSummary } from '@/gate/shell/useGateData'
import './syllabus-ink.css'

type Filter = 'all' | 'todo' | 'weak' | 'strong'
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'Not started' },
  { value: 'weak', label: 'Weak' },
  { value: 'strong', label: 'Strong' },
]
/** The level as a ring that fills by quarters (0 empty … 4 full). */
function Glyph({ level }: { level: MasteryLevel }) {
  const r = 5.5
  const a = (level / 4) * 2 * Math.PI
  const x = 7 + r * Math.sin(a)
  const y = 7 - r * Math.cos(a)
  return (
    <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" className="syi-glyph">
      <circle cx="7" cy="7" r={r} className="syi-glyph-ring" />
      {level === 4 ? <circle cx="7" cy="7" r={r} className="syi-glyph-fill" /> : level > 0 ? <path d={`M7 7V${7 - r}A${r} ${r} 0 ${level > 2 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}Z`} className="syi-glyph-fill" /> : null}
    </svg>
  )
}
const marks = (n: number) => (n ? n.toFixed(1) : '–')
const SYLLABUS_URL = 'https://gate2027.iitm.ac.in/'

function Level({ level }: { level: MasteryLevel }) {
  return (
    <span className="syi-level" data-level={level}>
      <Glyph level={level} />
      <span className="sr-only">{MASTERY[level]!.label}</span>
    </span>
  )
}

export default function GateSyllabusInk() {
  const [exam] = useGateExam()
  const [params, setParams] = useSearchParams()
  const summary = useGateSummary()
  const inputs = usePlanInputs(exam)
  const f = params.get('filter')
  const filter: Filter = f === 'todo' || f === 'weak' || f === 'strong' ? f : 'all'
  const query = params.get('q') ?? ''
  const open = useMemo(() => new Set((params.get('open') ?? '').split(',').filter(Boolean)), [params])
  const set = (patch: Record<string, string | null>) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        for (const [k, v] of Object.entries(patch)) if (v === null || v === '') n.delete(k)
        else n.set(k, v)
        return n
      },
      { replace: true },
    )

  const tStat = useMemo(() => new Map((summary.data?.byTopic ?? []).map((t) => [`${t.subject}/${t.topic}`, t])), [summary.data])
  const sStat = useMemo(() => new Map((summary.data?.bySubject ?? []).map((t) => [t.subject, t])), [summary.data])
  const byYear = useMemo(() => inputs.trends.data?.marksBySubjectYear ?? {}, [inputs.trends.data])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return inputs.subjects
      .map((s) => {
        const topics = s.topics.map((t) => {
          const st = tStat.get(`${s.id}/${t.id}`)
          return { ...t, pyqs: inputs.topicCount[`${s.id}/${t.id}`] ?? 0, attempted: st?.attempted ?? 0, right: st?.attempted ? pct(st.accuracy) : null, level: masteryOf(st?.attempted ?? 0, st?.accuracy) }
        })
        const hit = !q || s.name.toLowerCase().includes(q)
        const shown = topics
          .filter((t) => hit || t.name.toLowerCase().includes(q))
          .filter((t) => (filter === 'all' ? true : filter === 'todo' ? t.level === 0 : filter === 'strong' ? t.level >= 3 : t.attempted >= 3 && (t.right ?? 0) < 50))
          .sort((a, b) => b.pyqs - a.pyqs)
        const st = sStat.get(s.id)
        return {
          ...s,
          shown,
          pyqs: inputs.counts.data?.subject?.[s.id] ?? topics.reduce((a, t) => a + t.pyqs, 0),
          avg: avgMarks(byYear[s.id]),
          attempted: st?.attempted ?? 0,
          right: st?.attempted ? pct(st.accuracy) : null,
          level: masteryOf(st?.attempted ?? 0, st?.accuracy),
        }
      })
      .filter((s) => s.shown.length > 0 || (!q && filter === 'all'))
      .sort((a, b) => b.avg - a.avg || b.pyqs - a.pyqs)
  }, [inputs, tStat, sStat, byYear, query, filter])

  const topicTotal = inputs.subjects.reduce((a, s) => a + s.topics.length, 0)
  const started = rows.filter((s) => s.attempted > 0).length
  const top = [...rows].sort((a, b) => b.avg - a.avg)[0]
  const searching = query.trim() !== '' || filter !== 'all'
  const toggle = (id: string) => {
    const n = new Set(open)
    if (n.has(id)) n.delete(id)
    else n.add(id)
    set({ open: [...n].join(',') })
  }
  const maxAvg = Math.max(1, ...rows.map((s) => s.avg))

  const fact = inputs.loading ? undefined : (
    <>
      {inputs.subjects.length} subjects, {topicTotal} topics,{' '}
      <a href={SYLLABUS_URL} target="_blank" rel="noreferrer" className="syi-link">
        GATE 2027 syllabus (IIT Madras) ↗
      </a>
      . {started ? `You've started ${started}.` : ''}
      {top && top.avg ? ` Most marks: ${top.name}, ${marks(top.avg)} a paper.` : ''}
    </>
  )

  return (
    <GateFrame
      title="Syllabus"
      fact={fact}
      secondary={
        <Button variant="outline" render={<Link to="/gate/tests?build=1&from=unseen" />}>
          Test me on unseen questions
        </Button>
      }
    >
      <div className="syi">
        <div className="syi-main">
          <div className="syi-tools">
            <Segmented label="Show topics" value={filter} onValueChange={(v) => set({ filter: v === 'all' ? null : v })} options={FILTERS} size="sm" />
            <SearchInput value={query} onChange={(e) => set({ q: e.target.value })} onClear={() => set({ q: null })} placeholder="Search topics" aria-label="Search the syllabus" containerClassName="syi-search" />
          </div>
          {inputs.loading ? (
            <p className="syi-quiet">Loading the syllabus…</p>
          ) : rows.length === 0 ? (
            <p className="syi-quiet">{query ? `No topic matches “${query}”.` : 'Nothing here with this filter.'}</p>
          ) : (
            <table className="syi-table" role="treegrid" aria-label="GATE syllabus">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col" className="syi-num" title="Average over the last five years' papers">
                    Marks a paper
                  </th>
                  <th scope="col" className="syi-num syi-wide">
                    Questions
                  </th>
                  <th scope="col" className="syi-num syi-wide">
                    Tried
                  </th>
                  <th scope="col" className="syi-num" title="Shown after 3 answers">
                    Right
                  </th>
                  <th scope="col" className="syi-lv">
                    Level
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => {
                  const isOpen = searching || open.has(s.id)
                  return (
                    <Fragment key={s.id}>
                      <tr className="syi-subject" aria-level={1} aria-expanded={isOpen}>
                        <th scope="row">
                          <button type="button" className="syi-toggle" onClick={() => toggle(s.id)} aria-label={`${isOpen ? 'Close' : 'Open'} ${s.name}`} aria-expanded={isOpen}>
                            <span aria-hidden="true">{isOpen ? '▾' : '▸'}</span> {s.name}
                          </button>
                        </th>
                        <td className="syi-num">{marks(s.avg)}</td>
                        <td className="syi-num syi-wide">{s.pyqs.toLocaleString('en-IN')}</td>
                        <td className="syi-num syi-wide">{s.attempted || '–'}</td>
                        <td className="syi-num">{s.right != null && s.attempted >= 3 ? `${s.right}%` : '–'}</td>
                        <td className="syi-lv">
                          <Level level={s.level} />
                        </td>
                      </tr>
                      {isOpen &&
                        s.shown.map((t) => (
                          <tr key={t.id} className="syi-topic" aria-level={2}>
                            <th scope="row">
                              <Link to={practiceLink({ exam, subject: s.id, topic: t.id })} className="syi-topic-link">
                                {t.name}
                              </Link>
                            </th>
                            <td className="syi-num" />
                            <td className="syi-num syi-wide">{t.pyqs}</td>
                            <td className="syi-num syi-wide">{t.attempted || '–'}</td>
                            <td className="syi-num">{t.right != null && t.attempted >= 3 ? `${t.right}%` : '–'}</td>
                            <td className="syi-lv">
                              <Level level={t.level} />
                            </td>
                          </tr>
                        ))}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          )}
          <p className="syi-key">
            {MASTERY.map((m) => (
              <span key={m.level}>
                <Glyph level={m.level} /> {m.label}
                {m.level > 0 ? ` (${m.hint.replace(/^Started, /, '')})` : ''}
              </span>
            ))}
          </p>
        </div>
        {rows.some((s) => s.avg > 0) && (
          <aside className="syi-weights" aria-labelledby="syi-w-h">
            <h2 id="syi-w-h" className="syi-h">
              Marks a paper <span className="syi-quiet">(last 5 years)</span>
            </h2>
            <ul>
              {rows
                .filter((s) => s.avg > 0)
                .map((s) => (
                  <li key={s.id}>
                    <span className="syi-w-name">{s.name}</span>
                    <span className="syi-w-bar" aria-hidden="true">
                      <span style={{ inlineSize: `${(s.avg / maxAvg) * 100}%` }} />
                    </span>
                    <span className="syi-w-n tnum">{marks(s.avg)}</span>
                  </li>
                ))}
            </ul>
          </aside>
        )}
      </div>
    </GateFrame>
  )
}
