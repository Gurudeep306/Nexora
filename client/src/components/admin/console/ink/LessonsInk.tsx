/*
  Admin → Lesson health (docs/languages/PLAN.md §10; research:
  docs/redesign/polish/research/languages-keep.md). Which pages of the
  languages course need work, and what on them goes wrong.

    Bar     language, time, and what to sort by
    Table   a page in one language: people, first answers wrong, tries, stopped
    Sheet   each thing on the page in its own order, the wrong answers people
            give in words, and what they did last before they stopped

  Counts only. The server says nothing about a page fewer than ten people used.
  The choices live in the address, so a page can be linked.
*/
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { Dropdown } from '@/components/sc/dropdown'
import { Segmented } from '@/components/sc/segmented'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { Inline } from '@/learn/md'
import type { Topic } from '@/learn/types'
import type { LangPack } from '@/learn/content/languages/pack'
import { PL_LANGS, plInfo, type PlLang } from '@/learn/content/languages/langs'
import { findPlTopic, loadPack } from '@/learn/content/languages/registry'
import { hasPractice } from '@/learn/content/languages/practice/has'
import { loadPractice } from '@/learn/content/languages/practice/load'
import { KIND_WORD, SORTS, pageHref, pageKeyOf, percent, pickWords, placeOf, sortFrom, sorted, stoppedShare, titleOf, triesEach, withPractice, wrongShare, type PageDetail, type PageHealth } from './lessons'
import './lessons-ink.css'

const DAYS = [
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: '365', label: 'A year' },
]
const stopTitle = (id: string) => findPlTopic(id)?.title ?? id
const langName = (id: string) => plInfo(id as PlLang).label

/** The page titles of the stops listed; each arrives with its lesson. */
function useTopics(ids: string[]): Record<string, Topic> {
  const [topics, setTopics] = useState<Record<string, Topic>>({})
  const wanted = ids.join(' ')
  useEffect(() => {
    let live = true
    for (const id of new Set(wanted.split(' ').filter(Boolean)))
      findPlTopic(id)
        ?.load?.()
        .then(async (t) => withPractice(t, hasPractice(id) ? await loadPractice(id) : null))
        .then((t) => live && setTopics((all) => (all[id] ? all : { ...all, [id]: t })))
        .catch(() => {}) // the id stands in for the title
    return () => {
      live = false
    }
  }, [wanted])
  return topics
}

export function LessonsInk() {
  const [params, setParams] = useSearchParams()
  const days = DAYS.some((d) => d.value === params.get('days')) ? params.get('days')! : '90'
  const by = sortFrom(params.get('by'))
  const lang = params.get('lang') ?? ''
  const openKey = params.get('page')
  const { data, error, refetch } = useApi(() => api.get<{ least: number; pages: PageHealth[] }>('/api/admin/lesson-health', { query: { days } }), [days], { cacheKey: `admin:lessons:${days}` })
  const patch = useCallback(
    (next: Record<string, string | null>) =>
      setParams(
        (p) => {
          const n = new URLSearchParams(p)
          for (const [k, v] of Object.entries(next)) {
            if (v) n.set(k, v)
            else n.delete(k)
          }
          return n
        },
        { replace: true },
      ),
    [setParams],
  )

  const rows = sorted((data?.pages ?? []).filter((p) => !lang || p.lang === lang), by)
  const topics = useTopics(rows.map((r) => r.topic))
  const open = data?.pages.find((p) => pageKeyOf(p) === openKey) ?? null
  const pageTitle = (p: PageHealth) => topics[p.topic]?.pages.find((x) => x.id === p.page)?.title ?? p.page

  return (
    <div className="lhi">
      <div className="lhi-bar">
        <Dropdown size="sm" aria-label="Language" value={lang} onChange={(e) => patch({ lang: e.target.value || null })}>
          <option value="">Every language</option>
          {PL_LANGS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </Dropdown>
        <Segmented label="Most first" size="sm" value={by} onValueChange={(v) => patch({ by: v === 'wrong' ? null : v })} options={SORTS} />
        <Segmented label="Time" size="sm" value={days} onValueChange={(v) => patch({ days: v === '90' ? null : v })} options={DAYS} />
      </div>

      {error && !data ? (
        <div className="aci-card lhi-msg" role="alert">
          <p>Lesson health couldn't load. {error}</p>
          <Button variant="outline" size="sm" onClick={refetch}>
            Try again
          </Button>
        </div>
      ) : !data ? (
        <div className="aci-card lhi-skel" aria-busy="true" aria-label="Loading lesson health" />
      ) : !rows.length ? (
        <div className="aci-card lhi-msg">
          <Icon icon={Check} size={20} />
          <p>
            No page{lang ? ` in ${langName(lang)}` : ''} has been used by {data.least} students in this time yet. A page appears here when it has, so the counts mean something and nobody can be picked out.
          </p>
        </div>
      ) : (
        <div className="aci-card aci-tablecard">
          <table className="lhi-table">
            <thead>
              <tr>
                <th scope="col">Page</th>
                <th scope="col">Students</th>
                <th scope="col">First answers wrong</th>
                <th scope="col">Tries per task</th>
                <th scope="col">Stopped there</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={pageKeyOf(p)}>
                  <th scope="row">
                    <button type="button" className="lhi-open" aria-haspopup="dialog" onClick={() => patch({ page: pageKeyOf(p) })}>
                      {pageTitle(p)}
                    </button>
                    <span className="lhi-where">
                      {stopTitle(p.topic)} · {langName(p.lang)}
                    </span>
                  </th>
                  <td data-label="Students">{p.people}</td>
                  <td data-label="First answers wrong">{p.asked ? <Share share={wrongShare(p)} /> : 'None yet'}</td>
                  <td data-label="Tries per task">{p.tasks ? triesEach(p).toFixed(1) : 'None yet'}</td>
                  <td data-label="Stopped there">
                    <Share share={stoppedShare(p)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <PageSheet p={open} topic={open ? (topics[open.topic] ?? null) : null} title={open ? pageTitle(open) : ''} days={days} onClose={() => patch({ page: null })} />
    </div>
  )
}

function Share({ share, word }: { share: number; word?: string }) {
  return (
    <span className="lhi-share">
      <span className="lhi-track" aria-hidden="true">
        <span style={{ inlineSize: percent(share) }} />
      </span>
      {percent(share)}
      {word && ` ${word}`}
    </span>
  )
}

function PageSheet({ p, topic, title, days, onClose }: { p: PageHealth | null; topic: Topic | null; title: string; days: string; onClose: () => void }) {
  const key = p && pageKeyOf(p)
  const { data, error, refetch } = useApi(() => api.get<PageDetail>('/api/admin/lesson-health/page', { query: { topic: p!.topic, page: p!.page, lang: p!.lang, days } }), [key, days], { skip: !p })
  const [pack, setPack] = useState<LangPack | null>(null)
  useEffect(() => {
    if (!key) return
    const [t, , l] = key.split('/')
    let live = true
    loadPack(t, l as PlLang).then(
      (x) => live && setPack(x),
      () => live && setPack(null),
    )
    return () => {
      live = false
    }
  }, [key])
  const items = p && data ? [...data.items].sort((a, b) => placeOf(topic, p.page, a.kind, a.item) - placeOf(topic, p.page, b.kind, b.item)) : []
  const most = Math.max(1, ...(data?.stops ?? []).map((s) => s.people))
  return (
    <Sheet open={!!p} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" size="lg">
        {p && (
          <>
            <SheetHeader>
              <SheetTitle>{title}</SheetTitle>
              <SheetDescription>
                {stopTitle(p.topic)} in {langName(p.lang)}. {p.people} students, {p.finished} reached the end.
              </SheetDescription>
            </SheetHeader>
            <SheetBody className="lhi-sheet">
              <Link className="lhi-go" to={pageHref(topic, p)}>
                Open the page <Icon icon={ArrowRight} size={16} />
              </Link>
              {error ? (
                <p className="lhi-line" role="alert">
                  The details couldn't load.{' '}
                  <button type="button" className="lhi-link" onClick={refetch}>
                    Try again
                  </button>
                </p>
              ) : !data ? (
                <p className="lhi-line">Loading the details…</p>
              ) : (
                <>
                  <section>
                    <h3 className="lhi-h">On this page, in order</h3>
                    <ul className="lhi-items">
                      {items.map((i) => (
                        <li key={`${i.kind}/${i.item}`}>
                          <div className="lhi-item">
                            <span>
                              <span className="lhi-name">{titleOf(topic, p.page, i.kind, i.item)}</span> <span className="lhi-kind">{KIND_WORD[i.kind]}</span>
                            </span>
                            {i.few ? (
                              <span className="lhi-kind">Too few answers yet</span>
                            ) : i.kind === 'make' || i.kind === 'arrange' ? (
                              <span>
                                {(i.tries / i.people).toFixed(1)} tries, {i.solved} of {i.people} got there
                              </span>
                            ) : (
                              <Share share={i.wrong / i.people} word="wrong" />
                            )}
                          </div>
                          {!i.few && i.picks.length > 0 && (
                            <ul className="lhi-picks">
                              {i.picks.map((x) => (
                                <li key={x.pick}>
                                  <span>
                                    <Inline text={pickWords(topic, pack?.lang === p.lang ? pack : null, p.page, i.kind, i.item, x.pick)} />
                                  </span>
                                  <span>{x.people}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                  {data.stops.length > 0 && (
                    <section>
                      <h3 className="lhi-h">What they did last before they stopped</h3>
                      <ul className="lhi-stops">
                        {data.stops.map((s) => (
                          <li key={`${s.kind}/${s.item}`}>
                            <span>{s.kind === 'page' ? 'Opened the page, answered nothing' : `${KIND_WORD[s.kind]}: ${titleOf(topic, p.page, s.kind, s.item)}`}</span>
                            <span className="lhi-track" aria-hidden="true">
                              <span style={{ inlineSize: percent(s.people / most) }} />
                            </span>
                            <span>{s.people}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              )}
            </SheetBody>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
