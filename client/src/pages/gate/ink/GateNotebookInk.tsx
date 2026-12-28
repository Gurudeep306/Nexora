/*
  Notebook under Nexora Ink (docs/redesign/04-practice-gate.md §3.11):
  everything you marked in one list, by kind or by your own collection,
  searchable and exportable to Markdown. Wide screens open the chosen item
  beside the list; narrower ones go straight to it in context. One box
  level. The address holds kind, collection, search and the open item.
  The rows come from gate/ink/notebook/model.ts (tested).
*/
import { PageLoading } from '@/components/page/Loading'
import { useMemo, useState, useSyncExternalStore } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { SearchInput } from '@/components/ui'
import { Icon } from '@/components/icon/Icon'
import { Bookmark, CircleX, Highlighter, LayoutList, PenLine, PencilRuler, Video, type LucideIcon } from '@/components/icon/lucide'
import { ErrorRow } from '@/components/page/ErrorRow'
import { handApi } from '@/components/hand/api'
import { MyVideos } from '@/explain/MyVideos'
import { useApi } from '@/hooks/useApi'
import { gateApi, type Collection } from '@/gate/api'
import { GateFrame } from '@/gate/ink/GateFrame'
import { COLLECTION_KIND, KIND_LABEL, exportMarkdown, filterRows, notebookRows, type NoteKind, type NoteRow } from '@/gate/ink/notebook/model'
import { snippet } from '@/gate/insights/format'
import { highlightsApi } from '@/gate/notes/highlights'
import { questionLink } from '@/gate/shell/links'
import { useGateProgressAll, useQuestionsByIds } from '@/gate/shell/useGateData'
import { paperLabel, qLabel } from '@/gate/types'
import './notebook-ink.css'

type Kind = NoteKind | 'video'
const KINDS: Kind[] = ['saved', 'note', 'highlight', 'hand', 'video', 'mistake']
const LABEL: Record<Kind, string> = { ...KIND_LABEL, video: 'Videos' }
const EMPTY: Record<Kind | 'all', string> = {
  all: 'Nothing here yet. Save a question, write a note, or highlight a lesson, and it shows up here.',
  saved: 'Tap the bookmark on any question to save it here.',
  note: 'Notes you write under a question collect here.',
  highlight: 'Select text in a lesson, a question or any other page to highlight it.',
  hand: "Under any question, 'Write by hand' adds your working from a tablet or phone.",
  video: '',
  mistake: 'Questions you get wrong collect here.',
}
/** Each kind's icon, colour and singular word, so a mixed list reads at a glance (never colour alone). */
const LOOK: Record<Kind, { icon: LucideIcon; tone: string; one: string }> = {
  saved: { icon: Bookmark, tone: 'blue', one: 'Saved' },
  note: { icon: PenLine, tone: 'violet', one: 'Note' },
  highlight: { icon: Highlighter, tone: 'amber', one: 'Highlight' },
  hand: { icon: PencilRuler, tone: 'jade', one: 'Handwritten' },
  video: { icon: Video, tone: 'indigo', one: 'Video' },
  mistake: { icon: CircleX, tone: 'ruby', one: 'Mistake' },
}
/** A note's text without Markdown's marks, for the one-line preview. */
const plain = (t: string) => t.replace(/\*\*|__|`/g, '').replace(/^#{1,6}\s+/gm, '')

/** The open-item pane needs room: 04 §3.11 says 1280px, but beside the sidebar that leaves the list too narrow, so 1440px. */
const WIDE = '(min-width: 1440px)'
function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(WIDE)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia(WIDE).matches,
    () => false,
  )
}
const day = (t: number) => (t ? new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '')

export default function GateNotebookInk() {
  const [params, setParams] = useSearchParams()
  const wide = useWide()
  const k = params.get('kind') as Kind | null
  const kind: Kind | null = k && (KINDS as string[]).includes(k) ? k : null
  const collection = params.get('collection')
  const query = params.get('q') ?? ''
  const itemKey = params.get('item')
  const set = (patch: Record<string, string | null>) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        for (const [key, v] of Object.entries(patch)) if (v === null || v === '') n.delete(key)
        else n.set(key, v)
        return n
      },
      { replace: true },
    )

  const progress = useGateProgressAll()
  const notes = useApi(() => gateApi.notes().then((r) => r.notes), [], { cacheKey: 'gate:me:notes' })
  const highlights = useApi(() => highlightsApi.list(), [], { cacheKey: 'gate:me:highlights' })
  const hand = useApi(() => handApi.mine(), [], { cacheKey: 'gate:me:handwritten' })
  const cols = useApi(() => gateApi.collections().then((r) => r.collections), [], { cacheKey: 'gate:me:collections' })
  const items = useApi(() => (collection ? gateApi.collectionItems(collection).then((r) => r.items) : Promise.resolve(null)), [collection], { skip: !collection })

  const entries = useMemo(() => Object.entries(progress.data ?? {}), [progress.data])
  const saved = useMemo(() => entries.filter(([, p]) => p.bookmarked).map(([id, p]) => ({ id, at: p.lastAt })), [entries])
  const mistakes = useMemo(() => entries.filter(([, p]) => p.outcome === 'wrong').map(([id, p]) => ({ id, at: p.lastAt })), [entries])
  const ids = useMemo(() => [...saved.map((s) => s.id), ...mistakes.map((m) => m.id), ...(notes.data ?? []).map((n) => n.questionId), ...(hand.data ?? []).map((h) => h.target)], [saved, mistakes, notes.data, hand.data])
  const qs = useQuestionsByIds(ids)

  const rows = useMemo(
    () =>
      notebookRows({
        saved,
        mistakes,
        notes: notes.data ?? [],
        highlights: highlights.data ?? [],
        hand: hand.data ?? [],
        question: (id) => {
          const q = qs.data?.[id]
          return q ? { label: `${paperLabel(q)} · ${qLabel(q)}`, text: snippet(q.text, 120) } : null
        },
        questionHref: questionLink,
      }),
    [saved, mistakes, notes.data, highlights.data, hand.data, qs.data],
  )
  const inCollection = useMemo(() => (items.data ? new Set(items.data.map((x) => `${x.kind}:${x.ref}`)) : null), [items.data])
  const shown = kind === 'video' ? [] : filterRows(rows, { kind: kind as NoteKind | null, q: query, inCollection: collection ? (inCollection ?? new Set()) : null })
  const counts = useMemo(() => {
    const c: Partial<Record<Kind | 'all', number>> = { all: rows.length }
    for (const r of rows) c[r.kind] = (c[r.kind] ?? 0) + 1
    return c
  }, [rows])
  const open = shown.find((r) => r.key === itemKey) ?? null
  const loading = (progress.loading && !progress.data) || (notes.loading && !notes.data)
  const collectionName = cols.data?.find((c) => c.id === collection)?.name

  const download = () => {
    const md = exportMarkdown(shown, { title: collectionName ?? (kind ? `GATE notebook: ${LABEL[kind]}` : 'GATE notebook'), origin: window.location.origin })
    const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `nexora-notebook${kind ? `-${kind}` : ''}.md`
    a.click()
    URL.revokeObjectURL(url)
  }
  const retest = (kind === 'saved' || kind === 'mistake') && shown.length > 0
  const retestHref = kind === 'mistake' ? '/gate/tests/build?from=mistakes' : `/gate/practice?ids=${shown.slice(0, 100).map((r) => r.ref).join(',')}`

  return (
    <GateFrame
      title="Notebook"
      fact={rows.length ? `${rows.length} ${rows.length === 1 ? 'thing' : 'things'} you kept: questions, notes, highlights and handwritten pages.` : undefined}
      primary={retest ? <Button render={<Link to={retestHref} />}>{`Retest these ${shown.length}`}</Button> : undefined}
      secondary={
        shown.length > 0 ? (
          <Button variant="ghost" onClick={download}>
            Export
          </Button>
        ) : undefined
      }
    >
      <div className="nbi" data-open={wide && open ? '' : undefined}>
        <Rail kind={kind} collection={collection} counts={counts} collections={cols.data ?? []} onPick={(patch) => set({ ...patch, item: null })} onCreated={cols.refetch} />
        <div className="nbi-list">
          {kind !== 'video' && <SearchInput value={query} onChange={(e) => set({ q: e.target.value })} onClear={() => set({ q: null })} placeholder="Search your notebook" aria-label="Search your notebook" containerClassName="nbi-search" />}
          {kind === 'video' ? (
            <MyVideos />
          ) : notes.error && !notes.data ? (
            <ErrorRow message="Your notebook couldn't load." onRetry={notes.refetch} />
          ) : loading ? (
            <PageLoading label="Loading your notebook" />
          ) : shown.length === 0 && !query && !collection && !kind ? (
            <section className="nbi-empty" aria-labelledby="nbi-empty-h">
              <h2 id="nbi-empty-h" className="nbi-empty-h">
                {EMPTY.all}
              </h2>
              <ul className="nbi-empty-kinds">
                {KINDS.filter((k) => EMPTY[k]).map((k) => (
                  <li key={k} data-tone={LOOK[k].tone}>
                    <span className="nbi-tile" aria-hidden="true">
                      <Icon icon={LOOK[k].icon} size={16} />
                    </span>
                    <span>
                      <strong>{LABEL[k]}</strong>
                      <span className="nbi-quiet">{EMPTY[k]}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : shown.length === 0 ? (
            <p className="nbi-quiet">{query ? `Nothing matches “${query}”.` : collection ? 'This collection is empty. Add items from their menu.' : EMPTY[kind ?? 'all']}</p>
          ) : (
            <ul className="nbi-rows">
              {shown.slice(0, 300).map((r) => (
                <Row key={r.key} r={r} wide={wide} selected={r.key === itemKey} onOpen={() => set({ item: r.key })} collections={cols.data ?? []} />
              ))}
            </ul>
          )}
        </div>
        {wide && open && <Pane r={open} collections={cols.data ?? []} onClose={() => set({ item: null })} />}
      </div>
    </GateFrame>
  )
}

function Rail({
  kind,
  collection,
  counts,
  collections,
  onPick,
  onCreated,
}: {
  kind: Kind | null
  collection: string | null
  counts: Partial<Record<Kind | 'all', number>>
  collections: Collection[]
  onPick: (patch: Record<string, string | null>) => void
  onCreated: () => void
}) {
  const [name, setName] = useState('')
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const create = async () => {
    const n = name.trim()
    if (!n) return
    setError(null)
    try {
      await gateApi.createCollection(n)
      setName('')
      setAdding(false)
      onCreated()
    } catch {
      setError("Couldn't make the collection. Try again.")
    }
  }
  const item = (label: string, n: number | undefined, current: boolean, patch: Record<string, string | null>, look?: { icon: LucideIcon; tone: string }) => (
    <li key={label}>
      <button type="button" className="nbi-kind" aria-current={current ? 'true' : undefined} onClick={() => onPick(patch)}>
        <span className="nbi-kind-label">
          {look && (
            <span className="nbi-kind-icon" data-tone={look.tone} aria-hidden="true">
              <Icon icon={look.icon} size={16} />
            </span>
          )}
          {label}
        </span>
        {n != null && n > 0 && <span className="nbi-n tnum">{n}</span>}
      </button>
    </li>
  )
  return (
    <nav className="nbi-rail" aria-label="Notebook">
      <ul>
        {item('All', counts.all, !kind && !collection, { kind: null, collection: null }, { icon: LayoutList, tone: 'gray' })}
        {KINDS.map((k) => item(LABEL[k], counts[k], kind === k && !collection, { kind: k, collection: null }, LOOK[k]))}
      </ul>
      <p className="nbi-rail-h">Collections</p>
      <ul>
        {collections.map((c) => item(c.name, c.count, collection === c.id, { collection: c.id, kind: null }))}
        <li>
          {adding ? (
            <input
              className="nbi-new"
              autoFocus
              aria-label="New collection name"
              placeholder="Name, then Enter"
              value={name}
              maxLength={60}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void create()
                if (e.key === 'Escape') setAdding(false)
              }}
              onBlur={() => !name.trim() && setAdding(false)}
            />
          ) : (
            <button type="button" className="nbi-kind nbi-add" onClick={() => setAdding(true)}>
              + New collection
            </button>
          )}
          {error && (
            <p className="nbi-err" role="alert">
              {error}
            </p>
          )}
        </li>
      </ul>
    </nav>
  )
}

function AddTo({ r, collections }: { r: NoteRow; collections: Collection[] }) {
  const [done, setDone] = useState<string | null>(null)
  if (!collections.length) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<button type="button" className="nbi-link" />}>{done ? `Added to ${done}` : 'Add to collection'}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Add to</DropdownMenuLabel>
        {collections.map((c) => (
          <DropdownMenuItem
            key={c.id}
            onClick={() =>
              void gateApi
                .addToCollection(c.id, COLLECTION_KIND[r.kind], r.ref)
                .then(() => setDone(c.name))
                .catch(() => setDone(null))
            }
          >
            {c.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Row({ r, wide, selected, onOpen, collections }: { r: NoteRow; wide: boolean; selected: boolean; onOpen: () => void; collections: Collection[] }) {
  const body = (
    <>
      <span className="nbi-meta">
        <span className="nbi-chip" data-tone={LOOK[r.kind].tone}>
          <Icon icon={LOOK[r.kind].icon} size={16} />
          {LOOK[r.kind].one}
        </span>
        <span className="nbi-source">{r.source}</span>
        <span className="nbi-date tnum">{day(r.at)}</span>
      </span>
      {r.image && <img src={r.image} alt="" className="nbi-thumb" loading="lazy" />}
      <span className={r.kind === 'highlight' ? 'nbi-text nbi-quote' : 'nbi-text'}>{r.kind === 'note' ? plain(r.text) : r.text}</span>
      {r.note && <span className="nbi-mine">{r.note}</span>}
    </>
  )
  return (
    <li className="nbi-row" aria-current={selected ? 'true' : undefined}>
      {wide ? (
        <button type="button" className="nbi-open" onClick={onOpen}>
          {body}
        </button>
      ) : (
        <Link to={r.href} className="nbi-open">
          {body}
        </Link>
      )}
      {!wide && (
        <span className="nbi-actions">
          <AddTo r={r} collections={collections} />
        </span>
      )}
    </li>
  )
}

function Pane({ r, collections, onClose }: { r: NoteRow; collections: Collection[]; onClose: () => void }) {
  return (
    <aside className="nbi-pane" aria-label={`${KIND_LABEL[r.kind]}: ${r.source}`}>
      <div className="nbi-pane-top">
        <p className="nbi-meta">
          {KIND_LABEL[r.kind]} · {r.source}
        </p>
        <button type="button" className="nbi-link" onClick={onClose}>
          Close
        </button>
      </div>
      {r.image && <img src={r.image} alt={`Handwritten page for ${r.source}`} className="nbi-pane-img" />}
      <p className={r.kind === 'highlight' ? 'nbi-pane-text nbi-quote' : 'nbi-pane-text'}>{r.kind === 'note' ? plain(r.text) : r.text}</p>
      {r.note && (
        <p className="nbi-pane-note">
          <span className="nbi-meta">Your note</span>
          <br />
          {r.note}
        </p>
      )}
      <p className="nbi-meta">{r.at ? `Kept ${new Date(r.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}</p>
      <div className="nbi-pane-actions">
        <Button render={<Link to={r.href} />}>Open in context</Button>
        <AddTo r={r} collections={collections} />
      </div>
    </aside>
  )
}
