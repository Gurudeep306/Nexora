/*
  /jobs/tracker — every opening you saved or applied to (docs/jobs/README.md
  §10, §13.5): a list by default and a board with a column per stage. A
  stage is changed with the row's own menu (no drag needed, so it works by
  keyboard and on phones); each change is kept in the row's history. An
  opening that closed while only saved says so.
*/
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Columns3, List, Trash2 } from '@/components/icon/lucide'
import { PageHeader } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Illustrated } from '@/components/page/Illustrated'
import { RowsSkeleton } from '@/components/page/Skeletons'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/sc/select'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { Chip, CompanyLogo, fmtDate } from './parts'
import { JOBS_TABS } from './JobsFeedPage'
import { jobsApi } from './jobsApi'
import { primeTracker, useTracker } from './useTracker'
import { TRACK_LABEL, TRACK_STATES, jobHref, type TrackState, type TrackerItem } from './jobsData'
import { StaffAssistant } from './StaffAssistant'
import './jobs.css'

const TONE: Partial<Record<TrackState, 'ok' | 'warn' | 'err' | 'area'>> = { applied: 'area', assessment: 'warn', interview: 'warn', offer: 'ok', joined: 'ok', rejected: 'err' }
// The pipeline strip above the list: each step and the stages it counts.
const PIPE: { id: string; label: string; states: TrackState[] }[] = [
  { id: 'saved', label: 'Saved', states: ['saved'] },
  { id: 'applied', label: 'Applied', states: ['applied'] },
  { id: 'assessment', label: 'Online test', states: ['assessment'] },
  { id: 'interview', label: 'Interviewing', states: ['interview'] },
  { id: 'offer', label: 'Offer', states: ['offer', 'joined'] },
]
const BOARD: TrackState[] = ['saved', 'applied', 'assessment', 'interview', 'offer', 'rejected']

function StageMenu({ item, onChange }: { item: TrackerItem; onChange: (s: TrackState) => void }) {
  return (
    <Select value={item.state} onValueChange={(v) => v && onChange(v as TrackState)}>
      <SelectTrigger className="jb-select jk-stage" data-tone={TONE[item.state]} aria-label={`Stage of ${item.title}`}>
        <SelectValue>{TRACK_LABEL[item.state]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {TRACK_STATES.map((s) => (
          <SelectItem key={s} value={s}>
            {TRACK_LABEL[s]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function Row({ item, onChange, onRemove }: { item: TrackerItem; onChange: (s: TrackState) => void; onRemove: () => void }) {
  const closedEarly = item.status === 'closed' && item.state === 'saved'
  return (
    <div className="jk-row" data-closed={item.status === 'closed' || undefined}>
      <CompanyLogo id={item.company.id} name={item.company.name} size="sm" />
      <Link className="jk-main" to={jobHref(item.id, item.title)}>
        <span className="jb-row-title">{item.title}</span>
        <span className="jb-row-co">
          {item.company.name}
          {item.places.length > 0 && ` · ${item.places.join(', ')}`}
        </span>
      </Link>
      <span className="jk-when">
        {closedEarly ? <Chip tone="err">Closed before you applied</Chip> : item.status === 'closed' ? <Chip>Closed</Chip> : null}
        <span>{item.appliedAt ? `Applied ${fmtDate(item.appliedAt)}` : `Saved ${fmtDate(item.createdAt)}`}</span>
      </span>
      <StageMenu item={item} onChange={onChange} />
      <span className="jk-acts">
        {item.status === 'open' && (
          <a className="jb-icon-btn" href={item.applyUrl} target="_blank" rel="noopener noreferrer nofollow" aria-label={`Open the apply page for ${item.title}`} title="Apply page">
            <ArrowUpRight aria-hidden="true" />
          </a>
        )}
        <button type="button" className="jb-icon-btn" onClick={onRemove} aria-label={`Remove ${item.title} from your tracker`} title="Remove">
          <Trash2 aria-hidden="true" />
        </button>
      </span>
    </div>
  )
}

export default function JobsTrackerPage() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'board' ? 'board' : 'list'
  const stage = (TRACK_STATES as readonly string[]).includes(params.get('stage') ?? '') ? (params.get('stage') as TrackState) : null
  const list = useApi(() => jobsApi.tracker(), [user?.username], { skip: !user, cacheKey: `jobs:tracker` })
  const tracker = useTracker()
  const [items, setItems] = useState<TrackerItem[]>([])
  const [err, setErr] = useState<string | null>(null)
  // Board drag and drop (the browser's own HTML drag events). The stage menu on
  // each card stays the keyboard and touch way to move it.
  const [dragId, setDragId] = useState<number | null>(null)
  const [over, setOver] = useState<TrackState | null>(null)
  useEffect(() => {
    if (list.data && user) {
      setItems(list.data.items)
      primeTracker(user.username, list.data.items)
    }
  }, [list.data, user])

  const set = (k: string, v: string | null) => {
    const p = new URLSearchParams(params)
    if (v) p.set(k, v)
    else p.delete(k)
    setParams(p, { replace: true })
  }
  const change = async (item: TrackerItem, s: TrackState) => {
    setErr(null)
    const before = items
    const at = new Date().toISOString()
    setItems((xs) => xs.map((x) => (x.id === item.id ? { ...x, state: s, appliedAt: x.appliedAt ?? (s !== 'saved' ? at : null), updatedAt: at } : x)))
    try {
      await tracker.set(item.id, s)
    } catch (e) {
      setItems(before)
      setErr(`Couldn't change the stage. ${(e as Error).message}`)
    }
  }
  const remove = async (item: TrackerItem) => {
    setErr(null)
    const before = items
    setItems((xs) => xs.filter((x) => x.id !== item.id))
    try {
      await tracker.set(item.id, null)
    } catch (e) {
      setItems(before)
      setErr(`Couldn't remove it. ${(e as Error).message}`)
    }
  }

  const counts = useMemo(() => {
    const m = new Map<TrackState, number>()
    for (const i of items) m.set(i.state, (m.get(i.state) ?? 0) + 1)
    return m
  }, [items])
  const shown = stage ? items.filter((i) => i.state === stage) : items
  const applied = items.filter((i) => i.state !== 'saved').length

  if (!user) {
    return (
      <div className="jbx">
        <PageHeader title="Jobs" tabs={JOBS_TABS('tracker')} />
        <Illustrated scene="saved" title="Keep every application in one place" text="Sign in to save openings and follow each one from applied to offer.">
          <Link className="jb-open-full" to="/login?next=%2Fjobs%2Ftracker">
            Sign in
          </Link>
        </Illustrated>
      </div>
    )
  }

  return (
    <div className="jbx">
      <StaffAssistant />
      <PageHeader title="Jobs" fact={list.data ? `${items.length} tracked · ${applied} applied` : undefined} tabs={JOBS_TABS('tracker')} />
      {items.length > 0 && (
        <ol className="jk-pipe" aria-label="Where your applications stand">
          {PIPE.map((p) => {
            const n = p.states.reduce((sum, st) => sum + (counts.get(st) ?? 0), 0)
            return (
              <li key={p.id}>
                <button type="button" aria-pressed={stage === p.states[0]} data-empty={n === 0 || undefined} onClick={() => set('stage', stage === p.states[0] || n === 0 ? null : p.states[0])}>
                  <span className="jk-pipe-n">{n}</span>
                  <span className="jk-pipe-l">{p.label}</span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
      {items.length > 0 && <div className="jb-toolbar">
        <div className="jk-stages" role="group" aria-label="Show stage">
          <button type="button" aria-pressed={!stage} onClick={() => set('stage', null)}>
            All <span>{items.length}</span>
          </button>
          {TRACK_STATES.filter((s) => counts.get(s)).map((s) => (
            <button key={s} type="button" aria-pressed={stage === s} onClick={() => set('stage', s)}>
              {TRACK_LABEL[s]} <span>{counts.get(s)}</span>
            </button>
          ))}
        </div>
        <div className="jb-seg" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'list'} onClick={() => set('view', null)}>
            <List aria-hidden="true" /> List
          </button>
          <button type="button" aria-pressed={view === 'board'} onClick={() => set('view', 'board')}>
            <Columns3 aria-hidden="true" /> Board
          </button>
        </div>
      </div>}
      {err && <ErrorRow message={err} urgent />}
      {list.error && !list.data ? (
        <ErrorRow message="Couldn't load your tracker." onRetry={list.refetch} />
      ) : !list.data ? (
        <RowsSkeleton rows={5} />
      ) : items.length === 0 ? (
        <Illustrated scene="saved" title="Nothing tracked yet" text="Save an opening from the feed and it appears here. Mark it Applied when you apply.">
          <Link className="jb-open-full" to="/jobs">
            Browse openings
          </Link>
        </Illustrated>
      ) : view === 'list' ? (
        <div className="jk-list pm-card">
          {shown.map((i) => (
            <Row key={i.id} item={i} onChange={(s) => void change(i, s)} onRemove={() => void remove(i)} />
          ))}
        </div>
      ) : (
        <div className="jk-board">
          {BOARD.map((s) => {
            const col = items.filter((i) => i.state === s || (s === 'offer' && i.state === 'joined') || (s === 'rejected' && i.state === 'withdrawn'))
            return (
              <section
                key={s}
                className="jk-col"
                aria-label={TRACK_LABEL[s]}
                data-over={over === s || undefined}
                onDragOver={(e) => {
                  if (!dragId) return
                  e.preventDefault()
                  e.dataTransfer.dropEffect = 'move'
                  if (over !== s) setOver(s)
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver((o) => (o === s ? null : o))
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  const it = items.find((x) => x.id === dragId)
                  setOver(null)
                  setDragId(null)
                  // Dropping on the column it already sits in changes nothing.
                  if (it && !col.includes(it)) void change(it, s)
                }}
              >
                <h2 className="jk-col-head">
                  {TRACK_LABEL[s]} <span>{col.length}</span>
                </h2>
                {col.map((i) => (
                  <div
                    key={i.id}
                    className="jk-card pm-card"
                    draggable
                    data-dragging={dragId === i.id || undefined}
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = 'move'
                      e.dataTransfer.setData('text/plain', String(i.id))
                      setDragId(i.id)
                    }}
                    onDragEnd={() => {
                      setDragId(null)
                      setOver(null)
                    }}
                  >
                    <div className="jk-card-top">
                      <CompanyLogo id={i.company.id} name={i.company.name} size="sm" />
                      <span className="jb-row-co">{i.company.name}</span>
                    </div>
                    <Link className="jk-card-title" to={jobHref(i.id, i.title)}>
                      {i.title}
                    </Link>
                    <div className="jk-card-foot">
                      <span className="jk-when">{i.appliedAt ? `Applied ${fmtDate(i.appliedAt)}` : `Saved ${fmtDate(i.createdAt)}`}</span>
                      <StageMenu item={i} onChange={(st) => void change(i, st)} />
                    </div>
                  </div>
                ))}
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
