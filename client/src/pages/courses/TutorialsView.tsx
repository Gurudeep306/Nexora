/*
  Courses → Tutorials under Nexora Ink (docs/redesign/03-learn.md §C4):
  short standalone tutorials as a contents list, grouped by category, with
  a category choice and a Not started / Finished filter (both in the URL).

  Opening a tutorial uses today's tutorial reader (`?t=<id>`, Back returns to
  the list); it moves into the one lesson reader (§E) when that is built.
*/
import { useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { Segmented } from '@/components/sc/segmented'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { ErrorRow } from '@/components/page/ErrorRow'
import { IndexRow, IndexRowSkeleton, useRowKeys } from '@/components/learn-kit'
import { TutorialReader } from '@/components/learn/TutorialReader'
import { CATEGORY_GROUPS, categoryLabel, type Tutorial } from '@/components/learn/types'
import { DONE_FILTERS, doneFrom, type DoneFilter } from './coursesData'

export default function TutorialsView() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const category = params.get('cat') ?? 'all'
  const done = doneFrom(params.get('done'))
  const openId = Number(params.get('t')) || null
  const list = useRef<HTMLDivElement>(null)
  useRowKeys(list)
  const res = useApi<Tutorial[]>(() => api.get<{ ok: boolean; tutorials: Tutorial[] }>('/api/tutorials').then((r) => r.tutorials ?? []), [], {
    cacheKey: 'tutorials:list',
  })

  const set = (key: string, value: string | null, push = false) =>
    setParams(
      (p) => {
        if (value === null) p.delete(key)
        else p.set(key, value)
        return p
      },
      { replace: !push },
    )

  // Categories in the catalogue's order, then any the catalogue doesn't name.
  const groups = useMemo(() => {
    const by = new Map<string, Tutorial[]>()
    for (const t of res.data ?? []) by.set(t.category, [...(by.get(t.category) ?? []), t])
    for (const l of by.values()) l.sort((a, b) => a.order_index - b.order_index)
    const known = CATEGORY_GROUPS.flatMap((g) => g.categories.map((c) => c.id))
    const order = [...known.filter((c) => by.has(c)), ...[...by.keys()].filter((c) => !known.includes(c)).sort()]
    return order.map((id) => ({ id, label: categoryLabel(id), tutorials: by.get(id)! }))
  }, [res.data])

  const open = openId ? res.data?.find((t) => t.id === openId) : null
  if (open) {
    return (
      <TutorialReader
        tutorials={res.data ?? []}
        tutorial={open}
        onBack={() => set('t', null, true)}
        onNavigate={(id) => set('t', String(id), true)}
        onCompleted={(id) => res.setData((prev) => prev?.map((t) => (t.id === id ? { ...t, completed: 1 as const } : t)) ?? null)}
      />
    )
  }

  const keep = (t: Tutorial) => !user || done === 'all' || (done === 'done' ? !!t.completed : !t.completed)
  const shown = groups.filter((g) => category === 'all' || g.id === category).map((g) => ({ ...g, tutorials: g.tutorials.filter(keep) })).filter((g) => g.tutorials.length)

  return (
    <div className="cx-tut">
      <div className="cx-filters">
        <NativeSelect aria-label="Category" value={category} onChange={(e) => set('cat', e.target.value === 'all' ? null : e.target.value)}>
          <NativeSelectOption value="all">All categories</NativeSelectOption>
          {groups.map((g) => (
            <NativeSelectOption key={g.id} value={g.id}>
              {g.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        {user && <Segmented label="Show tutorials" size="sm" value={done} onValueChange={(v: DoneFilter) => set('done', v === 'all' ? null : v)} options={DONE_FILTERS} />}
      </div>
      {res.loading && !res.data ? (
        <ol className="lk-index" aria-hidden>
          {Array.from({ length: 6 }, (_, i) => (
            <IndexRowSkeleton key={i} />
          ))}
        </ol>
      ) : res.error && !res.data ? (
        <ErrorRow message="Couldn't load the tutorials." onRetry={res.refetch} />
      ) : !shown.length ? (
        <p className="cx-empty">
          {done === 'done' ? 'No finished tutorials here yet.' : done === 'new' ? 'Every tutorial here is finished.' : 'No tutorials in this category yet.'}
        </p>
      ) : (
        <div ref={list}>
          {shown.map((g) => (
            <section key={g.id} className="cx-group" aria-labelledby={`ct-${g.id}`}>
              <h2 id={`ct-${g.id}`} className="cx-h2">
                {g.label}
              </h2>
              <ol className="lk-index">
                {g.tutorials.map((t) => (
                  <IndexRow
                    key={t.id}
                    title={t.title}
                    line={t.description}
                    facts={t.estimated_time || undefined}
                    state={user ? (t.completed ? 'done' : 'none') : 'none'}
                    stateFact={user ? (t.completed ? 'Finished' : 'Not started') : undefined}
                    onSelect={() => set('t', String(t.id), true)}
                  />
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
