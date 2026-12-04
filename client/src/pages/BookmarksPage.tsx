import { useCallback, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { Star, Swords, X } from 'lucide-react'
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingBlock,
  PageHeader,
  SearchCombobox,
  Select,
  useToast,
  type ComboboxItem,
} from '@/components/ui'
import { PlatformBadge } from '@/components/shared/PlatformBadge'
import { api } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/context/AuthContext'
import { useSources } from '@/lib/sources'
import { cn } from '@/lib/utils'
import { BookmarkCard } from '@/components/library/BookmarkCard'
import type { BookmarkedProblem, BookmarksResponse } from '@/components/library/types'

type SortKey = 'recent' | 'rating_desc' | 'rating_asc' | 'title'

export default function BookmarksPage() {
  const { user } = useAuth()
  const username = user?.username ?? ''
  const toast = useToast()
  const sources = useSources()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [platform, setPlatform] = useState('all')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState<SortKey>('recent')
  const [pendingRemove, setPendingRemove] = useState<BookmarkedProblem | null>(null)
  const [removing, setRemoving] = useState(false)

  const bookmarksApi = useApi<BookmarksResponse>(
    () => api.get<BookmarksResponse>('/api/bookmarks', { query: { username } }),
    [username],
    { skip: !username },
  )

  const problems = useMemo(() => bookmarksApi.data?.problems ?? [], [bookmarksApi.data])

  const suggestions = useMemo<ComboboxItem[]>(() => {
    const q = search.trim().toLowerCase()
    if (q.length < 2) return []
    return problems
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) || p.problem_id?.toLowerCase().includes(q),
      )
      .slice(0, 6)
      .map((p) => ({
        id: 'bookmark:' + p.id,
        label: p.title,
        hint: p.problem_id || undefined,
        icon: Swords,
        trailing: <PlatformBadge platform={p.platform} className="rounded-[6px]" />,
        onSelect: () => navigate(`/solve/${p.id}`),
      }))
  }, [problems, search, navigate])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = problems.filter((p) => {
      if (platform !== 'all' && p.platform?.toLowerCase() !== platform) return false
      if (status !== 'all' && (p.solve_status ?? 'unsolved') !== status) return false
      if (q && !p.title.toLowerCase().includes(q) && !p.problem_id?.toLowerCase().includes(q))
        return false
      return true
    })
    return [...list].sort((a, b) => {
      switch (sort) {
        case 'rating_desc':
          return (b.rating ?? 0) - (a.rating ?? 0)
        case 'rating_asc':
          return (a.rating ?? 0) - (b.rating ?? 0)
        case 'title':
          return a.title.localeCompare(b.title)
        default:
          return (
            new Date(b.bookmarked_at ?? 0).getTime() - new Date(a.bookmarked_at ?? 0).getTime()
          )
      }
    })
  }, [problems, search, platform, status, sort])

  const counts = useMemo(() => {
    const byStatus = { solved: 0, attempted: 0, unsolved: 0 }
    for (const p of problems) {
      const s = p.solve_status ?? 'unsolved'
      if (s in byStatus) byStatus[s as keyof typeof byStatus] += 1
    }
    return byStatus
  }, [problems])

  const hasFilters = Boolean(search.trim()) || platform !== 'all' || status !== 'all'

  const resetFilters = () => {
    setSearch('')
    setPlatform('all')
    setStatus('all')
  }

  const confirmRemove = useCallback(async () => {
    if (!pendingRemove) return
    setRemoving(true)
    try {
      await api.delete(`/api/bookmarks/${pendingRemove.id}`, { query: { username } })
      toast.success('Bookmark removed', pendingRemove.title)
      setPendingRemove(null)
      bookmarksApi.refetch()
    } catch (err) {
      toast.error('Could not remove bookmark', err instanceof Error ? err.message : undefined)
    } finally {
      setRemoving(false)
    }
  }, [pendingRemove, username, toast, bookmarksApi])

  const statusTabs = [
    { id: 'all', label: 'All', count: problems.length, tone: 'border-border bg-bg-surface-2/70 text-text-primary' },
    { id: 'unsolved', label: 'Unsolved', count: counts.unsolved, tone: 'border-border bg-bg-surface-2/70 text-text-primary' },
    { id: 'attempted', label: 'Attempted', count: counts.attempted, tone: 'border-warning/35 bg-warning/10 text-warning' },
    { id: 'solved', label: 'Solved', count: counts.solved, tone: 'border-success/35 bg-success/10 text-success' },
  ] as const

  return (
    <div className="space-y-4">
      <PageHeader
        icon="bookmarks"
        eyebrow="Your record"
        title="Bookmarks"
        subtitle="Problems you saved for later."
        actions={
          problems.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex h-7 items-center gap-1.5 rounded-[6px] border border-border bg-bg-surface px-2 text-[12px] font-medium text-text-secondary tabular-nums">
                <Star className="size-3 text-gold" aria-hidden="true" />
                <span className="font-mono text-text-primary">{problems.length}</span>
                <span>saved</span>
              </span>
              <span className="inline-flex h-7 items-center gap-1 rounded-[6px] border border-success/30 bg-success/10 px-2 text-[12px] font-medium text-success tabular-nums">
                <span className="font-mono">{counts.solved}</span>
                <span>solved</span>
              </span>
            </div>
          ) : undefined
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 rounded-[10px] border border-border bg-bg-surface/80 p-3"
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <SearchCombobox
            value={search}
            onValueChange={setSearch}
            onSelect={() => setSearch('')}
            items={suggestions}
            placeholder="Search bookmarks…"
            emptyText="No bookmarks match."
            aria-label="Search bookmarks"
            className="!rounded-[6px] text-[13px]"
          />
          <Select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            aria-label="Filter by platform"
            className="rounded-[6px] text-[13px]"
          >
            <option value="all">All platforms</option>
            {sources.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </Select>
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by solve status"
            className="rounded-[6px] text-[13px]"
          >
            <option value="all">Any status</option>
            <option value="unsolved">Unsolved</option>
            <option value="attempted">Attempted</option>
            <option value="solved">Solved</option>
          </Select>
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort bookmarks"
            className="rounded-[6px] text-[13px]"
          >
            <option value="recent">Recently saved</option>
            <option value="rating_desc">Rating: high → low</option>
            <option value="rating_asc">Rating: low → high</option>
            <option value="title">Title A–Z</option>
          </Select>
        </div>

        {problems.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by status">
              {statusTabs.map((tab) => {
                const active = status === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatus(tab.id)}
                    aria-pressed={active}
                    className={cn(
                      'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[6px] border px-2 text-[11.5px] font-medium transition-colors',
                      active
                        ? tab.tone
                        : 'border-transparent bg-transparent text-text-muted hover:border-border/70 hover:bg-bg-surface-2/50 hover:text-text-secondary',
                    )}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-[11px] opacity-80 tabular-nums">{tab.count}</span>
                  </button>
                )
              })}
            </div>
            <div className="ml-auto flex items-center gap-2">
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11.5px] font-medium text-text-muted transition-colors hover:bg-text-primary/[0.06] hover:text-text-primary"
                >
                  <X className="size-3" aria-hidden="true" />
                  Clear
                </button>
              )}
              <span className="font-mono text-[12px] text-text-muted tabular-nums">
                {filtered.length} / {problems.length}
              </span>
            </div>
          </div>
        )}
      </motion.div>

      {bookmarksApi.loading ? (
        <LoadingBlock rows={6} />
      ) : bookmarksApi.error ? (
        <div className="rounded-[10px] border border-border bg-bg-surface">
          <ErrorState message={bookmarksApi.error} onRetry={bookmarksApi.refetch} />
        </div>
      ) : problems.length === 0 ? (
        <div className="rounded-[10px] border border-border bg-bg-surface">
          <EmptyState
            icon="star"
            title="No bookmarks yet"
            description="Bookmark a problem from the Problems page and it appears here."
            action={
              <Link to="/problems">
                <Button variant="primary" size="sm" className="rounded-[6px]">
                  Browse problems
                </Button>
              </Link>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[10px] border border-border bg-bg-surface">
          <EmptyState
            icon="bookmark"
            title="No bookmarks match"
            description="Try clearing the search or widening your filters."
            action={
              hasFilters ? (
                <Button variant="outline" size="sm" onClick={resetFilters} className="rounded-[6px]">
                  Reset filters
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p, i) => (
            <BookmarkCard
              key={p.id}
              problem={p}
              index={i}
              busy={removing && pendingRemove?.id === p.id}
              onRemove={setPendingRemove}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!pendingRemove}
        onClose={() => !removing && setPendingRemove(null)}
        onConfirm={() => void confirmRemove()}
        title="Remove bookmark?"
        danger
        loading={removing}
        confirmLabel="Remove"
        message={
          <>
            <span className="font-semibold text-foreground">{pendingRemove?.title}</span> will be
            removed from your vault. Your solve progress is untouched.
          </>
        }
      />
    </div>
  )
}
