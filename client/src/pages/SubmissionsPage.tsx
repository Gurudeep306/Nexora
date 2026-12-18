import { Fragment, Suspense, lazy, useMemo, useState } from 'react'
import { useInk } from '@/lib/ink'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, ChevronLeft, ChevronRight, RefreshCw, Search, X } from 'lucide-react'
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  LoadingBlock,
  PageHeader,
  Select,
  StatCard,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { PlatformBadge, VerdictBadge } from '@/components/shared/PlatformBadge'
import { cn, formatDate, timeAgo } from '@/lib/utils'
import { SubmissionDetails } from '@/components/submissions/SubmissionDetails'
import { fetchSubmissionHistory, parseSubmittedAt, type SubmissionRow } from '@/components/submissions/fetchHistory'

const PAGE_SIZE = 25

function ClassicSubmissionsPage() {
  const { data, loading, error, refetch } = useApi(() => fetchSubmissionHistory(), [])
  const [verdict, setVerdict] = useState('all')
  const [language, setLanguage] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [expanded, setExpanded] = useState<number | null>(null)

  const rows = useMemo(() => data ?? [], [data])

  const verdictOptions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.verdict).filter(Boolean))).sort(),
    [rows],
  )
  const languageOptions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.language).filter((l): l is string => Boolean(l)))).sort(),
    [rows],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter((r) => {
      if (verdict !== 'all' && r.verdict !== verdict) return false
      if (language !== 'all' && r.language !== language) return false
      if (q && !r.title.toLowerCase().includes(q) && !r.problem_id.toLowerCase().includes(q)) return false
      return true
    })
  }, [rows, verdict, language, search])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount - 1)
  const pageRows = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  const acCount = rows.filter((r) => r.verdict === 'AC').length
  const accuracy = rows.length ? Math.round((acCount / rows.length) * 100) : 0
  const hasFilters = Boolean(search.trim()) || verdict !== 'all' || language !== 'all'
  const rangeStart = filtered.length === 0 ? 0 : safePage * PAGE_SIZE + 1
  const rangeEnd = Math.min((safePage + 1) * PAGE_SIZE, filtered.length)

  const resetFilters = () => {
    setSearch('')
    setVerdict('all')
    setLanguage('all')
    setPage(0)
  }

  return (
    <div className="space-y-4">
      <PageHeader
        icon="submissions"
        eyebrow="Your record"
        title="Submissions"
        subtitle="Every verdict the judge has given you, with the code you sent."
        actions={
          <Button variant="outline" size="sm" onClick={refetch} aria-label="Refresh submissions" className="rounded-[6px]">
            <RefreshCw className="size-3.5" />
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Total Runs" value={rows.length} icon="submissions" sub="archived submissions" />
        <StatCard label="Accepted" value={acCount} icon="check-circle" accent="success" sub="accepted runs" />
        <StatCard label="Accuracy" value={`${accuracy}%`} icon="crosshair" accent="cyan" sub="AC / total" />
        <StatCard
          label="Last Verdict"
          value={rows[0]?.verdict ?? '—'}
          icon="activity"
          accent="warning"
          sub={rows[0] ? timeAgo(parseSubmittedAt(rows[0].submitted_at)) : 'no activity'}
        />
      </div>

      {loading ? (
        <LoadingBlock rows={8} />
      ) : error ? (
        <div className="rounded-[10px] ui-solid bg-bg-surface">
          <ErrorState message={error} onRetry={refetch} />
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-[10px] ui-solid bg-bg-surface">
          <EmptyState
            icon="submissions"
            title="No submissions yet"
            description="Once you submit code from the solve IDE, the full verdict history shows up here."
          />
        </div>
      ) : (
        <>
          {/* filters */}
          <div className="flex flex-wrap items-center gap-2 rounded-[10px] ui-solid bg-bg-surface/75 p-2.5">
            <div className="relative min-w-44 flex-1 sm:max-w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(0)
                }}
                placeholder="Search problem or ID…"
                aria-label="Search submissions by problem"
                className="h-8.5 rounded-[6px] pl-8 text-[13px]"
              />
            </div>
            <Select
              value={verdict}
              onChange={(e) => {
                setVerdict(e.target.value)
                setPage(0)
              }}
              aria-label="Filter by verdict"
              className="h-8.5 w-auto min-w-34 rounded-[6px] text-[13px]"
            >
              <option value="all">All verdicts</option>
              {verdictOptions.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </Select>
            <Select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value)
                setPage(0)
              }}
              aria-label="Filter by language"
              className="h-8.5 w-auto min-w-34 rounded-[6px] text-[13px]"
            >
              <option value="all">All languages</option>
              {languageOptions.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </Select>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8.5 rounded-[6px] px-2.5 text-xs text-text-muted hover:text-text-primary">
                <X className="size-3.5" aria-hidden="true" />
                Clear
              </Button>
            )}
            <span className="ml-auto font-mono text-[12px] text-text-muted tabular-nums">
              {filtered.length} result{filtered.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="overflow-hidden rounded-[10px] ui-solid bg-bg-surface">
            <Table>
              <THead>
                <TR className="border-b border-border bg-bg-surface-2/40 hover:bg-bg-surface-2/40">
                  <TH className="w-9">
                    <span className="sr-only">Details</span>
                  </TH>
                  <TH className="text-[12px] font-medium text-text-muted">Verdict</TH>
                  <TH className="text-[12px] font-medium text-text-muted">Problem</TH>
                  <TH className="hidden text-[12px] font-medium text-text-muted md:table-cell">Platform</TH>
                  <TH className="hidden text-[12px] font-medium text-text-muted lg:table-cell">Language</TH>
                  <TH className="text-right text-[12px] font-medium text-text-muted">Runtime</TH>
                  <TH className="hidden text-right text-[12px] font-medium text-text-muted sm:table-cell">When</TH>
                </TR>
              </THead>
              <TBody>
                {pageRows.map((row: SubmissionRow) => {
                  const open = expanded === row.id
                  return (
                    <Fragment key={row.id}>
                      <TR
                        className={cn(
                          'cursor-pointer border-b border-border/60 transition-colors last:border-b-0 hover:bg-text-primary/[0.03]',
                          open && 'bg-text-primary/[0.04]',
                        )}
                        onClick={() => setExpanded(open ? null : row.id)}
                      >
                        <TD className="pr-0 text-text-muted">
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={(e) => {
                              e.stopPropagation()
                              setExpanded(open ? null : row.id)
                            }}
                            className="grid size-6 cursor-pointer place-items-center rounded-[6px] transition-colors hover:bg-text-primary/[0.06] hover:text-text-primary"
                          >
                            <ChevronDown
                              className={cn('size-3.5 transition-transform duration-150', open && 'rotate-180')}
                              aria-hidden="true"
                            />
                            <span className="sr-only">{open ? 'Hide' : 'Show'} the code of submission {row.id}</span>
                          </button>
                        </TD>
                        <TD>
                          <VerdictBadge verdict={row.verdict} className="rounded-[6px]" />
                        </TD>
                        <TD>
                          <span className="block max-w-64 truncate text-[13.5px] font-medium text-text-primary">{row.title}</span>
                          <span className="font-mono text-[11px] text-text-muted tabular-nums">#{row.id} · {row.problem_id}</span>
                        </TD>
                        <TD className="hidden md:table-cell">
                          <PlatformBadge platform={row.platform} className="rounded-[6px]" />
                        </TD>
                        <TD className="hidden lg:table-cell">
                          {row.language ? (
                            <span className="inline-flex items-center rounded-[6px] ui-solid/70 bg-bg-surface-2/60 px-1.5 py-0.5 font-mono text-[11px] text-text-secondary">
                              {row.language}
                            </span>
                          ) : (
                            <span className="font-mono text-xs text-text-muted">—</span>
                          )}
                        </TD>
                        <TD className="text-right font-mono text-[12px] whitespace-nowrap text-text-secondary tabular-nums">
                          {row.exec_time_ms} ms
                        </TD>
                        <TD className="hidden text-right font-mono text-[12px] whitespace-nowrap text-text-muted tabular-nums sm:table-cell">
                          {formatDate(parseSubmittedAt(row.submitted_at))}
                        </TD>
                      </TR>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.tr
                            key="details"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.16 }}
                          >
                            <TD colSpan={7} className="border-b border-border/60 bg-bg-app/50 px-4 py-4">
                              <SubmissionDetails row={row} />
                            </TD>
                          </motion.tr>
                        )}
                      </AnimatePresence>
                    </Fragment>
                  )
                })}
                {pageRows.length === 0 && (
                  <TR className="hover:bg-transparent">
                    <TD colSpan={7} className="py-12 text-center">
                      <p className="mb-1 text-sm font-medium text-text-primary">No submissions match these filters</p>
                      <p className="mb-3 text-xs text-text-muted">Try adjusting your search query, verdict, or language.</p>
                      {hasFilters && (
                        <Button variant="outline" size="sm" onClick={resetFilters} className="rounded-[6px]">
                          Reset filters
                        </Button>
                      )}
                    </TD>
                  </TR>
                )}
              </TBody>
            </Table>
          </div>

          {/* pagination */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <p className="font-mono text-[12px] text-text-muted tabular-nums">
              {filtered.length > 0 ? `${rangeStart}–${rangeEnd} of ${filtered.length} · ` : ''}Page {safePage + 1} / {pageCount}
            </p>
            <div className="flex gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage === 0}
                onClick={() => setPage(safePage - 1)}
                aria-label="Previous page"
                className="rounded-[6px]"
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= pageCount - 1}
                onClick={() => setPage(safePage + 1)}
                aria-label="Next page"
                className="rounded-[6px]"
              >
                Next
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

const Ink = lazy(() => import('./submissions/SubmissionsInk'))

/** Nexora Ink draws the list with filters, paging and the submission drawer (04 §2.4); members keep this one until the flip. */
export default function SubmissionsPage() {
  const ink = useInk()
  if (ink)
    return (
      <Suspense fallback={null}>
        <Ink />
      </Suspense>
    )
  return <ClassicSubmissionsPage />
}
