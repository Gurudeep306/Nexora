/* Keep it, opened: the things to bring back, one at a time, in the lesson's own blocks. */
import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { Check, X } from '@/components/icon/lucide'
import { api } from '@/lib/api'
import type { Saved } from '../../../answers'
import { LocalQuestion } from '../../../ui/pl/LocalQuestion'
import { PackProvider, getPack } from '../../../ui/pl/packs'
import PlBlockView from '../../../ui/pl'
import type { PlLang } from '../langs'
import { findPlTopic, packLangs } from '../registry'
import { backIn, findKept, type Found, type KeptItem } from './keep'

type Ready = KeptItem & { found: Found; stop: string; pageTitle: string }
interface Result {
  item: Ready
  ok: boolean
  saved: Saved | null
}

/** The items with their blocks. What a lesson no longer has is taken off the list, here and on the server. */
export async function prepare(items: KeptItem[], lang: PlLang): Promise<Ready[]> {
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

export function Session({ items }: { items: Ready[] }) {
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

function Finished({ results, skipped, head }: { results: Result[]; skipped: number; head: RefObject<HTMLHeadingElement | null> }) {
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
