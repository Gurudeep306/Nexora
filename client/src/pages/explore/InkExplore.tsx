/*
  Explore under Nexora Ink: find any feature in one place, with one plain line
  and a link straight there (the owner's premium brief, 2026-12-18; research in
  docs/redesign/polish/research/explore.md).

  Search (`?q=`, `/` to focus) matches names, lines, places, tags and
  synonyms. Category chips (`?in=gate`) show one group; about a third of
  people browse by category rather than search (Baymard). "Most used" comes
  first as large cards; each group is a grid of cards in its area's colour,
  with the place it lives and a "New" mark for 30 days.
*/
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Icon } from '@/components/icon/Icon'
import type { IconOrBrand } from '@/components/icon/names'
import { SearchInput } from '@/components/ui'
import { openAssistantEvent } from '@/context/AgentContext'
import { useAuth } from '@/context/AuthContext'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { Button } from '@/components/sc/button'
import type { AreaHue } from '@/components/ink/areas'
import { FEATURE_GROUPS, MOST_USED, type Feature } from './features'
import { countLine, filterGroups, GROUP_AREA, highlight, inGroup, isNew, mostUsed, terms, whereLine } from './exploreData'
import './explore-ink.css'

const openMic = () => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM', key: 'm', altKey: true }))

function Marked({ text, words }: { text: string; words: string[] }) {
  return (
    <>
      {highlight(text, words).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
    </>
  )
}

const groupOf = new Map(FEATURE_GROUPS.flatMap((g) => g.items.map((f) => [f.id, g.id] as const)))
const areaOf = (f: Feature): AreaHue => (GROUP_AREA[groupOf.get(f.id) ?? ''] ?? 'home') as AreaHue

/** One feature as a card in its group's colour; the whole card is the link. */
function FeatureCard({ f, words, signedIn, now, big = false }: { f: Feature; words: string[]; signedIn: boolean; now: Date; big?: boolean }) {
  const locked = f.account && !signedIn
  const body = (
    <>
      <span className="xpk-card-top">
        <span className="pm-tile" data-size={big ? undefined : 'sm'} aria-hidden="true">
          <Icon name={f.icon as IconOrBrand} size={big ? 20 : 16} />
        </span>
        {isNew(f.added, now) && <span className="xpk-new">New</span>}
      </span>
      <span className="xpk-card-name">
        <Marked text={f.name} words={words} />
      </span>
      <span className="xpk-card-what">
        <Marked text={f.what} words={words} />
      </span>
      <span className="xpk-card-where">{locked ? 'Sign in to use it' : whereLine(f.where)}</span>
    </>
  )
  const cls = big ? 'pm-card xpk-card xpk-card-big' : 'pm-card xpk-card'
  const area = areaOf(f)
  if (locked)
    return (
      <Link to={`/auth?next=${encodeURIComponent(f.to || '/explore')}`} className={cls} data-area={area}>
        {body}
      </Link>
    )
  if (f.action === 'voice' || !f.to)
    return (
      <button type="button" className={cls} data-area={area} onClick={f.action === 'voice' ? openMic : () => openAssistantEvent()}>
        {body}
      </button>
    )
  return (
    <Link to={f.to} className={cls} data-area={area}>
      {body}
    </Link>
  )
}

export default function InkExplore() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const { user } = useAuth()
  const [now] = useState(() => new Date())
  const search = useRef<HTMLInputElement>(null)

  const only = params.get('in')
  const words = useMemo(() => terms(q), [q])
  const groups = useMemo(() => inGroup(filterGroups(FEATURE_GROUPS, q), only), [q, only])
  const total = FEATURE_GROUPS.reduce((n, g) => n + g.items.length, 0)
  const shown = groups.reduce((n, g) => n + g.items.length, 0)
  const top = useMemo(() => mostUsed(FEATURE_GROUPS, MOST_USED), [])

  const setParam = (k: string, v: string | null) =>
    setParams(
      (p) => {
        if (v) p.set(k, v)
        else p.delete(k)
        return p
      },
      { replace: true },
    )
  const setQ = (v: string) => setParam('q', v || null)

  // `/` focuses the search.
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
  const grid = (items: Feature[]) => (
    <ul className="pm-grid xpk-grid" data-cols="3">
      {items.map((f) => (
        <li key={f.id}>
          <FeatureCard f={f} words={words} signedIn={signedIn} now={now} />
        </li>
      ))}
    </ul>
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
          {q || only ? countLine(shown) : countLine(total)}
        </p>
      </div>

      <div className="xpk-chips" role="group" aria-label="Show one kind of feature">
        <button type="button" className="xpk-chip" aria-pressed={!only} onClick={() => setParam('in', null)}>
          All <span className="xpk-chip-n t-num">{total}</span>
        </button>
        {FEATURE_GROUPS.map((g) => (
          <button key={g.id} type="button" className="xpk-chip" data-area={GROUP_AREA[g.id]} aria-pressed={only === g.id} onClick={() => setParam('in', only === g.id ? null : g.id)}>
            <span className="xpk-chip-dot" aria-hidden="true" />
            {g.title} <span className="xpk-chip-n t-num">{g.items.length}</span>
          </button>
        ))}
      </div>

      <div className="xpk-body">
        {(q || only) && groups.length === 0 && (
          <div className="xpk-empty">
            <p>No feature called “{q}”. Try “voice” or “notes”.</p>
            <Button variant="secondary" size="sm" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
              Show everything
            </Button>
          </div>
        )}

        {!q && !only && (
          <section aria-labelledby="xpk-most" className="xpk-group">
            <div className="xpk-group-head">
              <h2 id="xpk-most" className="xpk-h2">
                Most used
              </h2>
              <p className="xpk-group-line">Where most people go first.</p>
            </div>
            <ul className="pm-grid xpk-grid" data-cols="3">
              {top.map((f) => (
                <li key={f.id}>
                  <FeatureCard f={f} words={words} signedIn={signedIn} now={now} big />
                </li>
              ))}
            </ul>
          </section>
        )}

        {groups.map((g) => (
          <section key={g.id} id={g.id} aria-labelledby={`xpk-${g.id}`} className="xpk-group" data-area={GROUP_AREA[g.id]}>
            <div className="xpk-group-head">
              <h2 id={`xpk-${g.id}`} className="xpk-h2">
                <span className="xpk-group-dot" aria-hidden="true" />
                {g.title}
                <span className="xpk-group-n t-num">{g.items.length}</span>
              </h2>
              {'line' in g && typeof g.line === 'string' && <p className="xpk-group-line">{g.line}</p>}
            </div>
            {grid(g.items)}
          </section>
        ))}
      </div>
    </IndexTemplate>
  )
}
