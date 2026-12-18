/*
  Nexora Ink: one problem set (/problems/sets/:id, /problems/sets/company/:company),
  docs/redesign/04-practice-gate.md §2.2.

  The header names the set and one fact ("by NeetCode · 150 problems · 12
  solved"); the one primary is "Continue: <next unsolved>" (none once every
  hosted problem is solved: the fact says "Completed" instead). Problems sit in
  one table under their section headings (a <th colspan> row with the
  section's progress). Problems not hosted here link out with "↗ on LeetCode".
  Follow is a secondary toggle for stored sets. Owners get Move up / Move down
  / Remove per row and Delete in "⋯". On a phone, Continue is a sticky bar.
*/
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { tinykeys } from 'tinykeys'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { EmptyState } from '@/components/sc/empty-state'
import { DifficultyMeter } from '@/components/ink/DifficultyMeter'
import { StatusGlyph } from '@/components/ink/StatusGlyph'
import { isTyping } from '@/components/shell/keys/keymap'
import { useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { ApiError, api } from '@/lib/api'
import { type SetDetail, type SetItem } from '@/lib/problemSets'
import { sourceLabel } from '@/lib/sources'
import { allExternal, monthYear, nextUnsolved, sections, setProgress, sourceId, statusOf } from './problemsLogic'
import './problems-ink.css'

function hostOf(url: string): string {
  try {
    const h = new URL(url).hostname.replace(/^www\./, '')
    if (h.includes('leetcode')) return 'LeetCode'
    if (h.includes('codeforces')) return 'Codeforces'
    if (h.includes('geeksforgeeks')) return 'GeeksforGeeks'
    if (h.includes('hackerrank')) return 'HackerRank'
    return h
  } catch {
    return 'the source'
  }
}

export default function ProblemSetInk() {
  const { id = '', company } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const url = company ? `/api/problem-sets/company/${encodeURIComponent(company)}` : `/api/problem-sets/${encodeURIComponent(id)}`
  const d = useApi(() => api.get<SetDetail>(url), [url], { cacheKey: `set:${url}` })
  const [deleting, setDeleting] = useState(false)

  const items = useMemo(() => d.data?.items ?? [], [d.data])
  const groups = useMemo(() => sections(items as never[]) as unknown as { name: string; items: SetItem[]; solved: number; hosted: number }[], [items])
  const next = useMemo(() => nextUnsolved(items as never[]) as SetItem | null, [items])

  const set = d.data?.set
  const numericId = !!set && /^\d+$/.test(set.id)
  const canEdit = !!d.data?.canEdit && numericId

  const follow = async () => {
    if (!set || !user || !numericId) return
    try {
      const r = set.liked ? await api.delete<{ liked: boolean; likes: number }>(`/api/problem-sets/${set.id}/like`) : await api.put<{ liked: boolean; likes: number }>(`/api/problem-sets/${set.id}/like`)
      d.setData((cur) => (cur ? { ...cur, set: { ...cur.set, liked: r.liked, likes: r.likes } } : cur))
    } catch (e) {
      toast.error("Couldn't save that", e instanceof ApiError ? e.message : undefined)
    }
  }
  const move = async (pos: number, by: -1 | 1) => {
    if (!set) return
    const order = items.map((i) => i.position)
    const i = order.indexOf(pos)
    const j = i + by
    if (j < 0 || j >= order.length) return
    ;[order[i], order[j]] = [order[j], order[i]]
    try {
      await api.put(`/api/problem-sets/${set.id}/order`, { order })
      d.refetch()
    } catch (e) {
      toast.error("Couldn't move it", e instanceof ApiError ? e.message : undefined)
    }
  }
  const remove = async (pos: number) => {
    if (!set) return
    try {
      await api.delete(`/api/problem-sets/${set.id}/items/${pos}`)
      d.refetch()
    } catch (e) {
      toast.error("Couldn't remove it", e instanceof ApiError ? e.message : undefined)
    }
  }

  // Keys (04 §2.2): c continue, f follow.
  useEffect(
    () =>
      tinykeys(window, {
        c: (e) => {
          if (isTyping(e.target) || !next?.problem) return
          e.preventDefault()
          navigate(`/solve/${next.problem.id}`)
        },
        f: (e) => {
          if (isTyping(e.target)) return
          e.preventDefault()
          void follow()
        },
      }),
  )

  if (d.error && !d.data) {
    const missing = d.error.toLowerCase().includes("doesn't exist") || d.error.toLowerCase().includes('unknown')
    return (
      <IndexTemplate header={<PageHeader title="Problem set" />}>
        {missing ? (
          <EmptyState align="start" glyphSize={20} title="This set doesn't exist or is private" action={<Button variant="secondary" render={<Link to="/problems/sets" />}>All sets</Button>} />
        ) : (
          <ErrorRow message="Couldn't open this set." onRetry={d.refetch} />
        )}
      </IndexTemplate>
    )
  }
  if (!set) return <IndexTemplate.Skeleton />

  const hosted = items.filter((i) => i.problem).length
  const done = hosted > 0 && !next
  const by = set.owner ? (set.visibility === 'private' ? 'yours, private' : `by @${set.owner}`) : set.sourceUrl ? `from ${hostOf(set.sourceUrl)}` : ''
  const updated = monthYear(set.updatedAt)
  const fact = [by, `${set.count.toLocaleString('en-IN')} ${set.count === 1 ? 'problem' : 'problems'}`, done ? 'Completed' : `${set.solved.toLocaleString('en-IN')} solved`, updated && `updated ${updated}`].filter(Boolean).join(' · ')
  const continueBtn = next?.problem ? (
    <Button variant="primary" render={<Link to={`/solve/${next.problem.id}`} />}>
      Continue: {next.problem.title}
    </Button>
  ) : undefined

  // Row numbers run on across sections.
  const starts = groups.map((_, gi) => groups.slice(0, gi).reduce((a, g) => a + g.items.length, 0))
  return (
    <IndexTemplate
      className="ips-one"
      header={
        <PageHeader
          title={set.title}
          fact={fact}
          primary={continueBtn}
          secondary={
            numericId && user && set.owner !== user.username ? (
              <Button variant="secondary" aria-pressed={set.liked} onClick={() => void follow()}>
                {set.liked ? 'Following' : 'Follow'}
              </Button>
            ) : undefined
          }
          menu={
            canEdit ? (
              <DropdownMenuItem variant="destructive" onClick={() => setDeleting(true)}>
                Delete this set
              </DropdownMenuItem>
            ) : undefined
          }
        />
      }
    >
      {set.description && (
        <p className="ips-desc">
          {set.description}
          {set.sourceUrl && (
            <>
              {' '}
              <a href={set.sourceUrl} target="_blank" rel="noopener noreferrer">
                Source ↗
              </a>
            </>
          )}
        </p>
      )}
      {allExternal(items as never[]) && <p className="ips-note">None of these are hosted here yet; each links to the original.</p>}
      {!items.length ? (
        <EmptyState align="start" glyphSize={20} title={canEdit ? 'This set has no problems yet' : 'Nothing in this set right now'} description={canEdit ? 'Add problems from the Problems list: a row’s ⋯ → Add to set.' : 'Its problems come from judges that are switched off for now.'} action={canEdit ? <Button variant="secondary" render={<Link to="/problems" />}>Open Problems</Button> : undefined} />
      ) : (
        <table className="ips-table">
          <caption className="sr-only">Problems in {set.title}</caption>
          <colgroup>
            <col className="ips-c-n" />
            <col className="ips-c-st" />
            <col />
            <col className="ips-c-src" />
            <col className="ips-c-dif" />
            {canEdit && <col className="ips-c-st" />}
          </colgroup>
          <thead className="sr-only">
            <tr>
              <th scope="col">Number</th>
              <th scope="col">Status</th>
              <th scope="col">Problem</th>
              <th scope="col">Source</th>
              <th scope="col">Difficulty</th>
              {canEdit && <th scope="col">Actions</th>}
            </tr>
          </thead>
          {groups.map((g, gi) => {
            const p = setProgress(g.solved, g.hosted)
            return (
              <tbody key={g.name || '_'}>
                {g.name && (
                  <tr className="ips-sec">
                    <th scope="colgroup" colSpan={canEdit ? 6 : 5}>
                      <span className="ips-sec-in">
                        <span>{g.name}</span>
                        {g.hosted > 0 && (
                          <span className="ips-prog">
                            <span>
                              {p.text}
                              <span className="sr-only"> solved</span>
                            </span>
                            <span className="ips-rule" aria-hidden="true">
                              <span style={{ width: `${Math.round(p.share * 100)}%` }} />
                            </span>
                          </span>
                        )}
                      </span>
                    </th>
                  </tr>
                )}
                {g.items.map((it, ii) => {
                  return (
                    <tr key={it.position}>
                      <td className="ips-n">{starts[gi] + ii + 1}</td>
                      <td className="ips-st">{it.problem ? <StatusGlyph status={statusOf(it.status)} /> : null}</td>
                      <td className="ips-t">
                        {it.problem ? (
                          <Link to={`/solve/${it.problem.id}`}>{it.problem.title}</Link>
                        ) : it.link ? (
                          <a href={it.link.url} target="_blank" rel="noopener noreferrer">
                            {it.link.title} <span className="ips-out">↗ on {hostOf(it.link.url)}</span>
                          </a>
                        ) : null}
                        {it.problem && (
                          <span className="ips-sub-line">
                            {sourceId(it.problem.platform, '')} · {it.problem.rating || 'unrated'}
                          </span>
                        )}
                        {it.note && <span className="ips-item-note">{it.note}</span>}
                      </td>
                      <td className="ips-src">{it.problem ? sourceLabel(it.problem.platform) : ''}</td>
                      <td className="ips-dif">{it.problem ? <DifficultyMeter rating={it.problem.rating} /> : null}</td>
                      {canEdit && (
                        <td className="ips-st">
                          <DropdownMenu>
                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for ${it.problem?.title ?? it.link?.title ?? 'this row'}`} />}>
                              <span aria-hidden="true">⋯</span>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => void move(it.position, -1)}>Move up</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => void move(it.position, 1)}>Move down</DropdownMenuItem>
                              <DropdownMenuItem variant="destructive" onClick={() => void remove(it.position)}>
                                Remove from set
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            )
          })}
        </table>
      )}
      {continueBtn && <div className="ips-continue">{continueBtn}</div>}
      {canEdit && (
        <ConfirmDialog
          open={deleting}
          onOpenChange={setDeleting}
          title={`Delete ${set.title}?`}
          description="The set and its order go for good. The problems stay in the catalogue."
          actionLabel="Delete set"
          onConfirm={async () => {
            await api.delete(`/api/problem-sets/${set.id}`)
            navigate('/problems/sets?tab=mine')
          }}
        />
      )}
    </IndexTemplate>
  )
}
