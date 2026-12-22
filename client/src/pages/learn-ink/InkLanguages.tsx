/*
  The programming languages course under Nexora Ink (docs/redesign/03-learn.md §I1).
  One language control (a segmented radio group; a select on phones), one
  line about the language with how many topics apply, the reading line, a
  search, then the units with their topics in teaching order. Topics the
  language doesn't have say "Not in Python" (no checkbox); topics being
  written say so, with no link. The choice is the course's one store
  (setPlLang), and `?lang=go` opens on that language.
*/
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { Segmented } from '@/components/sc/segmented'
import { Dropdown } from '@/components/sc/dropdown'
import { SearchInput } from '@/components/ui'
import { IndexRow, ReadingLine } from '@/components/learn-kit'
import { useViewport } from '@/components/shell/useViewport'
import { useAuth } from '@/context/AuthContext'
import { PL_PATH, PL_TRACKS, type PlUnit } from '@/learn/content/languages/curriculum'
import { findPlTopic } from '@/learn/content/languages/registry'
import { PL_LANGS, isPlLang, plInfo, setPlLang, usePlLang, type PlLang } from '@/learn/content/languages/langs'
import { isDone, useProgress } from '@/learn/progress'
import { courseLine, matchesAll, pagesRead, topicState, two } from './topicProgress'
import './courses-ink.css'

const forLang = (langs: PlLang[] | undefined, l: PlLang) => !langs?.length || langs.includes(l)

/**
 * What a reader of `l` walks: the shared path, then their language's own
 * track. A chapter kept in another track that also covers `l` (pointers, in
 * the C track, for C++) closes theirs.
 */
function unitsFor(l: PlLang): PlUnit[] {
  const extra = PL_TRACKS.filter((u) => u.lang !== l).flatMap((u) => u.topics.filter((t) => t.langs?.includes(l)))
  return [...PL_PATH, ...PL_TRACKS.filter((u) => u.lang === l).map((u) => ({ ...u, topics: [...u.topics, ...extra] }))]
}

export default function InkLanguages() {
  const lang = usePlLang()
  const vp = useViewport()
  const { user } = useAuth()
  const { items } = useProgress()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')

  // ?lang=go opens the course in that language (and remembers it).
  const asked = params.get('lang')
  useEffect(() => {
    if (isPlLang(asked) && asked !== lang) setPlLang(asked)
  }, [asked, lang])

  const choose = (l: PlLang) => {
    setPlLang(l)
    if (params.has('lang')) {
      params.delete('lang')
      setParams(params, { replace: true })
    }
  }

  const done = useMemo(() => Object.keys(items).filter((k) => isDone(items[k])), [items])
  const read = (id: string) => pagesRead(done, id)

  // Every topic with whether it applies in this language and is written.
  let no = 0
  const units = unitsFor(lang).map((u, at) => ({
    u,
    label: u.lang ? 'Track' : `Stage ${at + 1}`,
    topics: u.topics.map((t) => {
      const entry = findPlTopic(t.id)
      return { ...t, no: two(++no), pages: entry?.load ? entry.pages : undefined, applies: forLang(t.langs, lang) }
    }),
  }))
  const all = units.flatMap((x) => x.topics)
  const applies = all.filter((t) => t.applies).length
  const line = courseLine(all, read)
  const info = plInfo(lang)
  const shownUnits = units.map((x) => ({ ...x, topics: x.topics.filter((t) => !q || matchesAll(`${t.title} ${t.blurb}`, q)) })).filter((x) => x.topics.length)
  const hits = shownUnits.reduce((n, x) => n + x.topics.length, 0)

  return (
    <IndexTemplate
      variant="narrow"
      header={<PageHeader title="Programming languages" fact="One course for C, C++, Java, Python, JavaScript, Go and Rust." />}
    >
      <div className="lc-lang">
        {vp === 'phone' ? (
          <Dropdown aria-label="Language" value={lang} onChange={(e) => isPlLang(e.target.value) && choose(e.target.value)}>
            {PL_LANGS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </Dropdown>
        ) : (
          <Segmented label="Language" value={lang} onValueChange={choose} options={PL_LANGS.map((l) => ({ value: l.id, label: l.label, content: l.label }))} />
        )}
        <p className="lc-lang-line">
          {info.label}: {info.blurb.charAt(0).toLowerCase() + info.blurb.slice(1)}. {applies} topics.
        </p>
      </div>

      <ReadingLine
        className="lc-rl"
        done={line.done}
        total={line.total}
        next={line.next?.title}
        unit="topics"
        to={line.next ? `/learn/languages/${line.next.id}` : undefined}
        signedOut={!user}
      />

      <div className="lc-search">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Find a topic" aria-label="Find a topic" />
        {q && (
          <p className="lc-count" role="status">
            {hits} topic{hits === 1 ? '' : 's'} match
          </p>
        )}
      </div>

      {shownUnits.map(({ u, label, topics }) => (
        <section key={u.id} className="lc-unit" aria-labelledby={`u-${u.id}`}>
          <h2 id={`u-${u.id}`} className="lc-unit-h">
            <span className="lc-unit-n t-num">{label}</span> {u.title}
          </h2>
          <p className="lc-unit-sum">{u.summary}</p>
          <ol className="lk-index lc-rows">
            {topics.map((t) => {
              const r = read(t.id)
              const state = topicState(r, t.pages)
              const muted = !t.applies || !t.pages
              return (
                  <IndexRow
                    key={t.id}
                    id={`t-${t.id}`}
                    n={t.no}
                    title={t.title}
                    to={muted ? undefined : `/learn/languages/${t.id}`}
                    line={!t.applies ? `Not in ${info.label}` : t.blurb}
                    facts={!t.pages ? 'Being written' : `${t.pages} pages`}
                    state={muted ? 'none' : state}
                    stateFact={t.pages ? `${Math.min(r, t.pages)} of ${t.pages} pages read` : undefined}
                    muted={muted}
                  />
              )
            })}
          </ol>
        </section>
      ))}
      {!hits && <p className="lc-count">No topic matches "{q}".</p>}
    </IndexTemplate>
  )
}
