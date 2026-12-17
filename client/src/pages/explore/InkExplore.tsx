/*
  Explore under Nexora Ink (docs/redesign/03-learn.md §B3, T1 Index): find any
  feature in one place, with one plain line and a link straight there.
  Rows on hairlines with a quiet glyph (no icon tiles), "Most used" first, a
  sticky in-page index (a "Jump to" select and folding groups on a phone).
  Search matches names, lines, places, tags and synonyms; `?q=` keeps it.

  Members see the old Explore until the flip: ExplorePage picks this with useInk().
*/
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Icon } from '@/components/icon/Icon'
import type { IconOrBrand } from '@/components/icon/names'
import { SearchInput } from '@/components/ui'
import { openAssistantEvent } from '@/context/AgentContext'
import { useAuth } from '@/context/AuthContext'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/sc/accordion'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { Button } from '@/components/sc/button'
import { useViewport } from '@/components/shell/useViewport'
import { IndexRow, useRowKeys } from '@/components/learn-kit'
import { FEATURE_GROUPS, MOST_USED, type Feature } from './features'
import { countLine, filterGroups, highlight, isNew, mostUsed, terms, whereLine } from './exploreData'
import './explore-ink.css'

const openMic = () => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM', key: 'm', altKey: true }))

function Marked({ text, words }: { text: string; words: string[] }) {
  return (
    <>
      {highlight(text, words).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
    </>
  )
}

function Row({ f, words, signedIn, now }: { f: Feature; words: string[]; signedIn: boolean; now: Date }) {
  const locked = f.account && !signedIn
  const facts: ReactNode = locked ? (
    'Sign in'
  ) : (
    <>
      {isNew(f.added, now) && <span className="xpk-new">New · </span>}
      {whereLine(f.where)}
    </>
  )
  const common = { title: <Marked text={f.name} words={words} />, line: <Marked text={f.what} words={words} />, facts, glyph: <Icon name={f.icon as IconOrBrand} size={16} /> }
  if (locked) return <IndexRow {...common} to={`/auth?next=${encodeURIComponent(f.to || '/explore')}`} />
  if (f.action === 'voice') return <IndexRow {...common} onSelect={openMic} />
  if (!f.to) return <IndexRow {...common} onSelect={() => openAssistantEvent()} />
  return <IndexRow {...common} to={f.to} />
}

export default function InkExplore() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const q = params.get('q') ?? ''
  const { user } = useAuth()
  const phone = useViewport() === 'phone'
  const [now] = useState(() => new Date())
  const search = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  useRowKeys(list)

  const words = useMemo(() => terms(q), [q])
  const groups = useMemo(() => filterGroups(FEATURE_GROUPS, q), [q])
  const total = FEATURE_GROUPS.reduce((n, g) => n + g.items.length, 0)
  const shown = groups.reduce((n, g) => n + g.items.length, 0)
  const top = useMemo(() => mostUsed(FEATURE_GROUPS, MOST_USED), [])

  const setQ = (v: string) =>
    setParams(
      (p) => {
        if (v) p.set('q', v)
        else p.delete('q')
        return p
      },
      { replace: true },
    )

  // `/` focuses the search; #group in the address scrolls to that group.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))) return
      e.preventDefault()
      search.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const signedIn = !!user
  const rows = (items: Feature[]) => (
    <ol className="lk-index">
      {items.map((f) => (
        <Row key={f.id} f={f} words={words} signedIn={signedIn} now={now} />
      ))}
    </ol>
  )

  return (
    <IndexTemplate className="xpk" header={<PageHeader title="Explore" fact="Everything NexoraGuru does, in one place." />}>
      <div className="xpk-search">
        <SearchInput
          ref={search}
          role="searchbox"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onClear={() => setQ('')}
          shortcut="/"
          placeholder="Find a feature: voice, dry run, lecture, notes…"
          aria-label="Find a feature"
          aria-describedby="xpk-count"
          containerClassName="xpk-search-field"
        />
        <p id="xpk-count" className="xpk-count t-num" aria-live="polite">
          {q ? countLine(shown) : countLine(total)}
        </p>
      </div>

      {!q &&
        (phone ? (
          <div className="xpk-jump-phone">
            <label htmlFor="xpk-jump" className="sr-only">
              Jump to
            </label>
            <NativeSelect id="xpk-jump" value="" onChange={(e) => e.target.value && navigate({ hash: e.target.value, search: params.toString() })}>
              <NativeSelectOption value="">Jump to…</NativeSelectOption>
              {FEATURE_GROUPS.map((g) => (
                <NativeSelectOption key={g.id} value={g.id}>
                  {g.title}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        ) : (
          <nav className="xpk-index" aria-label="Groups">
            {FEATURE_GROUPS.map((g) => (
              <a key={g.id} href={`#${g.id}`}>
                {g.title}
              </a>
            ))}
          </nav>
        ))}

      <div ref={list} className="xpk-body">
        {q && groups.length === 0 && (
          <div className="xpk-empty">
            <p>
              No feature called “{q}”. Try “voice” or “notes”.
            </p>
            <Button variant="secondary" size="sm" onClick={() => setQ('')}>
              Clear
            </Button>
          </div>
        )}

        {!q && (
          <section aria-labelledby="xpk-most" className="xpk-group">
            <h2 id="xpk-most" className="xpk-h2">
              Most used
            </h2>
            {rows(top)}
          </section>
        )}

        {phone && !q ? (
          <Accordion className="xpk-accordion">
            {groups.map((g) => (
              <AccordionItem key={g.id} value={g.id} id={g.id}>
                <AccordionTrigger className="xpk-acc-trigger">
                  <span className="xpk-acc-title">{g.title}</span>
                  <span className="xpk-acc-n t-num">{g.items.length}</span>
                </AccordionTrigger>
                <AccordionContent>{rows(g.items)}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          groups.map((g) => (
            <section key={g.id} id={g.id} aria-labelledby={`xpk-${g.id}`} className="xpk-group">
              <h2 id={`xpk-${g.id}`} className="xpk-h2">
                {g.title}
              </h2>
              {rows(g.items)}
            </section>
          ))
        )}
      </div>
    </IndexTemplate>
  )
}
