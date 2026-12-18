import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Loader2, Plus } from 'lucide-react'
import { Button, EmptyState, LoadingBlock, Modal, SearchInput, useToast } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { useSearch } from './search'
import { PHASE_LABEL, when, type ContestSummary, type Kind } from './api'
import { useLoaded } from './useLoaded'
import { TopicChips, TopicFilterButton } from '@/components/topics/TopicChips'
import './hosted.css'

/*
  Pickers for the contest builder (a catalog problem, a GATE past-paper
  question, one of your Workshop problems) and "Add to a contest", which any
  problem or GATE question page can open.
*/


const PICKER_TITLE = { problem: 'Add a problem from the catalog', gate: 'Add a GATE past-paper question', workshop: 'Add one of your Workshop problems' } as const

export function ItemPicker({
  open,
  kind,
  me,
  have,
  onClose,
  onPick,
}: {
  open: boolean
  kind: 'problem' | 'gate' | 'workshop'
  me: string
  /** Already in the contest ("kind:ref"). */
  have: Set<string>
  onClose: () => void
  onPick: (kind: Kind, ref: string) => Promise<void>
}) {
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [topics, setTopics] = useState<string[]>([])
  const { items, error } = useSearch(kind, open ? q : '__closed__', me, kind === 'problem' ? topics : [])
  return (
    <Modal open={open} onClose={onClose} title={PICKER_TITLE[kind]} description={kind === 'gate' ? 'Only questions with a checked answer (MCQ, MSQ, NAT). Past papers are public, answers included: for a graded test, write your own questions.' : undefined} size="lg">
      <div className="hc-search-row">
        <SearchInput
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onClear={() => setQ('')}
          placeholder={kind === 'gate' ? 'Search by words, subject or year' : kind === 'problem' ? 'Search by name or topic' : 'Search by name'}
          aria-label="Search"
          autoFocus
        />
        {kind === 'problem' && <TopicFilterButton value={topics} onChange={setTopics} />}
      </div>
      <div className="mt-3 max-h-[60vh] overflow-y-auto" tabIndex={0} aria-label="Results">
        {error ? (
          <p className="hc-note text-state-error">{error}</p>
        ) : !items ? (
          <LoadingBlock rows={4} />
        ) : !items.length ? (
          <EmptyState icon="search" title="Nothing found" description={kind === 'workshop' ? 'Write a problem in the Workshop first, or write one for this contest.' : 'Try other words.'} />
        ) : (
          <ul className="hc-list">
            {items.map((it) => {
              const added = have.has(`${it.kind}:${it.ref}`)
              return (
                <li key={it.key} className="hc-item" style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}>
                  <div className="min-w-0">
                    <span className="hc-title">{it.title}</span>
                    <span className="hc-sub">{it.sub}</span>
                    {it.topics && it.topics.length > 0 && <TopicChips topics={it.topics} className="mt-1" />}
                  </div>
                  <Button
                    size="sm"
                    variant={added ? 'ghost' : 'outline'}
                    disabled={added || busy === it.key}
                    aria-label={added ? `${it.title}: added` : `Add ${it.title}`}
                    onClick={async () => {
                      setBusy(it.key)
                      try {
                        await onPick(it.kind, it.ref)
                      } finally {
                        setBusy(null)
                      }
                    }}
                  >
                    {added ? <Check /> : busy === it.key ? <Loader2 className="animate-spin" /> : <Plus />}
                    {added ? 'Added' : 'Add'}
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </Modal>
  )
}

/** "Add to a contest": from a problem or a GATE question, into a draft or upcoming contest you host, or a new one. */
export function AddToContest({ open, onClose, kind, refId, title }: { open: boolean; onClose: () => void; kind: Kind; refId: string; title: string }) {
  const toast = useToast()
  const navigate = useNavigate()
  const [busy, setBusy] = useState<number | 'new' | null>(null)
  // Contests you host that have not started; asked for again each time this opens.
  const loaded = useLoaded(async () => (open ? (await api.get<{ hosting: ContestSummary[] }>('/api/hosted/mine')).hosting.filter((c) => c.phase === 'draft' || c.phase === 'upcoming') : null), [open])
  const list = open ? loaded.data : null
  const error = loaded.error

  const add = async (c: ContestSummary) => {
    setBusy(c.id)
    try {
      const r = await api.post<{ added: boolean; reason?: string }>(`/api/hosted/${c.id}/items`, { kind, ref: refId })
      if (r.added) toast.success('Added', `“${title}” is in ${c.title}.`)
      else toast.info(r.reason || 'Already there')
      onClose()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Could not add it')
    } finally {
      setBusy(null)
    }
  }
  const fresh = async () => {
    setBusy('new')
    try {
      const r = await api.post<{ id: number }>('/api/hosted', { title: 'Untitled contest', item: { kind, ref: refId } })
      onClose()
      navigate(`/contests/${r.id}/edit`)
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Could not make the contest')
      setBusy(null)
    }
  }
  return (
    <Modal open={open} onClose={onClose} title="Add to a contest" description={`“${title}” goes into a contest you host that has not started.`}>
      {error ? (
        <p className="hc-note text-state-error">{error}</p>
      ) : !list ? (
        <LoadingBlock rows={3} />
      ) : (
        <>
          {list.length > 0 && (
            <ul className="hc-list mb-4">
              {list.map((c) => (
                <li key={c.id} className="hc-item" style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}>
                  <div className="min-w-0">
                    <span className="hc-title">{c.title}</span>
                    <span className="hc-sub">
                      {PHASE_LABEL[c.phase]} · {when(c.startTime)} · {c.items ?? 0} question{c.items === 1 ? '' : 's'}
                    </span>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => void add(c)} disabled={busy !== null} aria-label={`Add to ${c.title}`}>
                    {busy === c.id ? <Loader2 className="animate-spin" /> : <Plus />} Add
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <Button onClick={() => void fresh()} loading={busy === 'new'} disabled={busy !== null && busy !== 'new'}>
            <Plus /> New contest with it
          </Button>
        </>
      )}
    </Modal>
  )
}
