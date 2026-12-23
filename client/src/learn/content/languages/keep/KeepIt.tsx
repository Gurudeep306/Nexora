/*
  Keep it, on the course home (docs/languages/PLAN.md §10; research and the
  published pieces used: docs/redesign/polish/research/languages-keep.md). At most five
  things this reader missed, or has not seen for a while, one at a time and
  exactly as the lesson asks them. No streak, no pile that grows, never in the
  way: "Not today" folds it until tomorrow, and nothing due draws nothing.
*/
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { Check, X } from '@/components/icon/lucide'
import { useAuth } from '@/context/AuthContext'
import { indiaToday } from '@/gate/examSchedule'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import type { Saved } from '../../../answers'
import { LocalQuestion } from '../../../ui/pl/LocalQuestion'
import { PackProvider, getPack } from '../../../ui/pl/packs'
import PlBlockView from '../../../ui/pl'
import { plInfo, type PlLang } from '../langs'
import { findPlTopic, packLangs } from '../registry'
import { backIn, findKept, headline, minutesFor, type Found, type KeptItem } from './keep'
import './keep.css'

type Ready = KeptItem & { found: Found; stop: string; pageTitle: string }
interface Result {
  item: Ready
  ok: boolean
  saved: Saved | null
}

const OFF_KEY = 'nexora:pl:keep-off'
const offToday = () => {
  try {
    return localStorage.getItem(OFF_KEY) === indiaToday()
  } catch {
    return false
  }
}

/** The items with their blocks. What a lesson no longer has is taken off the list, here and on the server. */
async function prepare(items: KeptItem[], lang: PlLang): Promise<Ready[]> {
  const out = await Promise.all(
    items.map(async (k): Promise<Ready | null> => {
      const load = findPlTopic(k.topic)?.load
      const topic = load && packLangs(k.topic).includes(lang) ? await load() : null
      const found = topic && findKept(k, topic, await getPack(k.topic, lang))
      if (topic && found) return { ...k, found, stop: topic.title, pageTitle: topic.pages.find((p) => p.id === k.page)?.title ?? topic.title }
      void api.post('/api/learn/keep/drop', { lang, topic: k.topic, page: k.page, kind: k.kind, item: k.item, ok: false }).catch(() => {})
      return null
    }),
  )
  return out.filter((x) => x !== null)
}

export default function KeepIt({ lang }: { lang: PlLang }) {
  const { user } = useAuth()
  // Another language is another list: start over with it.
  return user ? <Keep key={lang} lang={lang} /> : null
}

function Keep({ lang }: { lang: PlLang }) {
  const [off, setOff] = useState(offToday)
  const { data } = useApi(() => api.get<{ items: KeptItem[] }>('/api/learn/keep', { query: { lang } }), [lang], { skip: off })
  const [run, setRun] = useState<Ready[] | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'failed'>('idle')
  const items = data?.items ?? []

  if (off) return null
  if (run) return run.length ? <Session items={run} /> : null
  if (!items.length) return null

  const start = () => {
    setState('loading')
    prepare(items, lang).then(setRun, () => setState('failed'))
  }
  const later = () => {
    try {
      localStorage.setItem(OFF_KEY, indiaToday())
    } catch {
      /* it stays away for this visit */
    }
    setOff(true)
  }
  const stops = [...new Set(items.map((i) => findPlTopic(i.topic)?.title).filter((t): t is string => !!t))]
  const minutes = minutesFor(items)
  return (
    <section className="pm-card ki" aria-labelledby="ki-h">
      <div className="ki-text">
        <p className="ki-kicker">Keep it</p>
        <h2 id="ki-h" className="ki-title">
          {headline(items)}
        </h2>
        <p className="ki-line">
          From {new Intl.ListFormat('en').format(stops)}, in {plInfo(lang).label}. About {minutes} minute{minutes === 1 ? '' : 's'}.
        </p>
        {state === 'failed' && (
          <p className="ki-line" role="alert">
            They did not load. Check your connection and try again.
          </p>
        )}
      </div>
      <div className="ki-acts">
        <Button variant="ghost" size="sm" onClick={later}>
          Not today
        </Button>
        <Button variant="secondary" onClick={start} disabled={state === 'loading'}>
          {state === 'loading' ? 'Opening…' : state === 'failed' ? 'Try again' : 'Bring them back'}
        </Button>
      </div>
    </section>
  )
}

function Session({ items }: { items: Ready[] }) {
  const [at, setAt] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const head = useRef<HTMLHeadingElement>(null)
  // Each step replaces the one before it, so the keyboard and a screen reader go to its heading.
  useEffect(() => {
    head.current?.focus({ preventScroll: true })
    const top = head.current?.getBoundingClientRect().top ?? 0
    if (top < 80 || top > window.innerHeight * 0.6) head.current?.scrollIntoView({ block: 'start' })
  }, [at])

  const item = items[at]
  if (!item) return <Finished results={results} skipped={items.length - results.length} head={head} />
  const answered = results.some((r) => r.item === item)
  const kept = (ok: boolean, saved: Promise<Saved | null>) => {
    // The first answer is the one that counts; the reader may still try again.
    if (answered) return
    setResults((all) => (all.some((r) => r.item === item) ? all : [...all, { item, ok, saved: null }]))
    void saved.then((s) => setResults((all) => all.map((r) => (r.item === item ? { ...r, saved: s } : r))))
  }
  return (
    <section className="ki-run" aria-label="Keep it">
      <header className="ki-bar">
        <h2 ref={head} tabIndex={-1} className="ki-title">
          Keep it <span className="ki-count t-num">{`${at + 1} of ${items.length}`}</span>
        </h2>
        <p className="ki-line">
          {item.missed ? 'You missed this in' : 'A while ago, from'} <Link to={`/learn/languages/${item.topic}/${item.page}`}>{item.stop === item.pageTitle ? item.stop : `${item.stop}: ${item.pageTitle}`}</Link>
        </p>
        <span className="ki-steps" aria-hidden="true">
          {items.map((x, i) => (
            <span key={i} data-state={results.find((r) => r.item === x) ? 'done' : i === at ? 'now' : undefined} />
          ))}
        </span>
      </header>
      <div key={at} className="ki-item">
        <PackProvider topic={item.topic} page={item.page} onKept={kept}>
          {item.found.t === 'question' ? <LocalQuestion q={item.found.q} titleAs="h3" /> : <PlBlockView b={item.found.b} render={() => null} />}
        </PackProvider>
      </div>
      <div className="ki-acts">
        <Button variant={answered ? 'secondary' : 'ghost'} size={answered ? undefined : 'sm'} onClick={() => setAt(at + 1)}>
          {answered ? (at + 1 < items.length ? 'Next' : 'Finish') : 'Skip'}
        </Button>
      </div>
    </section>
  )
}

function Finished({ results, skipped, head }: { results: Result[]; skipped: number; head: React.RefObject<HTMLHeadingElement | null> }) {
  const right = results.filter((r) => r.ok).length
  return (
    <section className="pm-card ki-done" aria-labelledby="ki-done-h">
      <h2 id="ki-done-h" ref={head} tabIndex={-1} className="ki-title">
        {results.length ? `${right} of ${results.length} right` : 'Skipped for now'}
      </h2>
      {results.length > 0 && (
        <ul className="ki-list">
          {results.map(({ item, ok, saved }) => (
            <li key={`${item.topic}/${item.kind}/${item.item}`}>
              <span className="ki-mark" data-ok={ok || undefined}>
                <Icon icon={ok ? Check : X} size={16} />
                <span className="sr-only">{ok ? 'Right:' : 'Not yet:'}</span>
              </span>
              <Link to={`/learn/languages/${item.topic}/${item.page}`}>{item.found.title}</Link>
              <span className="ki-back">{saved ? backIn(saved.today, saved.due) : ''}</span>
            </li>
          ))}
        </ul>
      )}
      {skipped > 0 && <p className="ki-line">{skipped === 1 ? 'The one you skipped waits' : `The ${skipped} you skipped wait`} here for another day.</p>}
    </section>
  )
}
