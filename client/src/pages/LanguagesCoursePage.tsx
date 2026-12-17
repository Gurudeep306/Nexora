import { Suspense, lazy, useState } from 'react'
import { useInk } from '@/lib/ink'
import { Link } from 'react-router-dom'
import { BackButton, PageHeader, SearchInput } from '@/components/ui'
import { PL_CURRICULUM } from '@/learn/content/languages/curriculum'
import { findPlTopic } from '@/learn/content/languages/registry'
import { plInfo, usePlLang, usePlLangChoice, type PlLang } from '@/learn/content/languages/langs'
import { PlLangCards } from '@/learn/ui/PlLangPicker'

/*
  The Programming Languages course (docs/languages/README.md): pick a language
  once, then every topic in teaching order. The core ideas are shared; topics
  that belong to some languages only (Rust ownership, Go channels…) say so.
*/

const forLang = (langs: PlLang[] | undefined, l: PlLang) => !langs?.length || langs.includes(l)

function matches(t: { title: string; blurb: string }, q: string) {
  if (!q) return true
  const hay = `${t.title} ${t.blurb}`.toLowerCase()
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w))
}

function ClassicLanguagesCoursePage() {
  const choice = usePlLangChoice()
  const lang = usePlLang()
  const [q, setQ] = useState('')
  const [all, setAll] = useState(false)
  const topics = PL_CURRICULUM.flatMap((u) => u.topics)
  const written = topics.filter((t) => findPlTopic(t.id)?.load).length
  const units = PL_CURRICULUM.map((u, i) => ({
    u,
    n: i + 1,
    topics: u.topics.map((t, k) => ({ t, n: `${i + 1}.${k + 1}` })).filter(({ t }) => (all || forLang(t.langs, lang)) && matches(t, q)),
  })).filter((x) => x.topics.length)
  const hits = units.reduce((n, x) => n + x.topics.length, 0)
  const elsewhere = topics.filter((t) => !forLang(t.langs, lang)).length

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-16">
      <BackButton />
      <PageHeader
        eyebrow="Programming languages"
        title="One course, every language"
        subtitle={`The ideas are the same everywhere; only the syntax changes. Pick your language and every page, example and editor speaks it. ${topics.length} topics, ${written} written so far.`}
      />

      <section aria-labelledby="pl-pick" className="space-y-2">
        <h2 id="pl-pick" className="m-0 text-[15px] font-semibold text-text-primary">
          {choice ? `Your language: ${plInfo(choice).label}` : 'Pick your language'}
        </h2>
        <PlLangCards covers={(l) => topics.filter((t) => forLang(t.langs, l)).length} />
      </section>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Find a topic" aria-label="Find a topic" containerClassName="max-w-md flex-1" />
        {elsewhere > 0 && (
          <label className="inline-flex items-center gap-2 text-[13px] text-text-secondary">
            <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} />
            Show the {elsewhere} topics for other languages
          </label>
        )}
      </div>
      {q && (
        <p className="m-0 text-[13px] text-text-muted" role="status">
          {hits} topic{hits === 1 ? '' : 's'} match.
        </p>
      )}

      {units.map(({ u, n, topics: list }) => (
        <section key={u.id} aria-labelledby={`u-${u.id}`} className="space-y-2 border-t border-border pt-5">
          <h2 id={`u-${u.id}`} className="m-0 text-[17px] font-semibold text-text-primary">
            <span className="mr-2 font-mono text-[12px] text-text-muted">{n}</span>
            {u.title}
          </h2>
          {u.summary && <p className="m-0 max-w-3xl text-[14px] text-text-secondary">{u.summary}</p>}
          <ol className="ai-topics">
            {list.map(({ t, n: no }) => {
              const entry = findPlTopic(t.id)
              const ready = !!entry?.load
              return (
                <li key={t.id} id={`t-${t.id}`} className="ai-topic">
                  <span className="ai-topic-n" aria-hidden="true">
                    {no}
                  </span>
                  <div className="min-w-0">
                    <p className="m-0 text-[15.5px] leading-snug">
                      {ready ? (
                        <Link to={`/learn/languages/${t.id}`} className="font-semibold text-text-primary">
                          {t.title}
                        </Link>
                      ) : (
                        <span className="font-semibold text-text-primary">{t.title}</span>
                      )}
                      <span className="ml-2 text-[12px] text-text-muted">{ready ? `${entry?.pages} pages` : 'being written'}</span>
                    </p>
                    <p className="m-0 mt-0.5 text-[13.5px] text-text-secondary">{t.blurb}</p>
                    {t.langs?.length ? <p className="pl-topic-only m-0 mt-1">For {t.langs.map((l) => plInfo(l).label).join(', ')}</p> : null}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}

const Ink = lazy(() => import('./learn-ink/InkLanguages'))

export default function LanguagesCoursePage() {
  const ink = useInk()
  if (ink)
    return (
      <Suspense fallback={null}>
        <Ink />
      </Suspense>
    )
  return <ClassicLanguagesCoursePage />
}
