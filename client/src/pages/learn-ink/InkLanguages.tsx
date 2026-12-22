/*
  The home of the programming languages course, /learn/languages
  (docs/languages/PLAN.md §7; research:
  docs/redesign/polish/research/languages-home.md). One column: the language,
  the next stop, the path as one line of stages, the chosen language's own
  tracks, "Know one already?" and every language. The language is the course's one
  choice (setPlLang), and `?lang=go` opens on it.
*/
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { Section } from '@/components/ink/premium'
import { Icon } from '@/components/icon/Icon'
import { ChevronRight } from '@/components/icon/lucide'
import { Segmented } from '@/components/sc/segmented'
import { Dropdown } from '@/components/sc/dropdown'
import { SearchInput } from '@/components/ui'
import { useViewport } from '@/components/shell/useViewport'
import { PL_LANGS, PL_NEXT, isPlLang, plInfo, setPlLang, usePlLang, type PlLang } from '@/learn/content/languages/langs'
import { matchesAll } from './topicProgress'
import { ATLAS_IDS } from './languages/atlas'
import { written } from './languages/course'
import { KeepSlot } from './languages/KeepSlot'
import { NextLanguage } from './languages/NextLanguage'
import { NextStopCard } from './languages/NextStopCard'
import { PathLine, StopList } from './languages/PathLine'
import { ATLAS_LANGS, languageHref } from './languages/slugs'
import { useCourse } from './languages/useCourse'
import './languages/languages.css'

export default function InkLanguages() {
  const lang = usePlLang()
  const vp = useViewport()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const { path, tracks, next, done, total, started } = useCourse(lang)
  const info = plInfo(lang)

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

  const everything = [...path, ...tracks].flatMap((s) => s.stops)
  const hits = q.trim() ? everything.filter((s) => matchesAll(`${s.title} ${s.blurb}`, q)) : null
  const atlas = ATLAS_IDS.filter((id) => ATLAS_LANGS[id])
  const stops = path.reduce((n, s) => n + s.stops.length, 0)
  const ready = path.reduce((n, s) => n + written(s.stops).length, 0)

  return (
    <IndexTemplate variant="narrow" header={<PageHeader title="Programming languages" fact="One course. The ideas are shared; you see them in your language." />}>
      <div className="lh">
        <div className="lh-lang">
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
          <p className="lh-lang-line">{info.blurb}</p>
        </div>

        <NextStopCard lang={lang} next={next} done={done} total={total} started={started} />
        <KeepSlot lang={lang} />

        <Section
          id="path"
          title="The path"
          line={`${stops} stops, the same for every language${ready < stops ? `. ${ready} are ready.` : '.'}`}
          action={
            <div className="lh-search">
              <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Find a stop" aria-label="Find a stop" />
            </div>
          }
        >
          {hits ? (
            <>
              <p className="lh-count" role="status">
                {hits.length ? `${hits.length} ${hits.length === 1 ? 'match' : 'matches'}` : `Nothing matches "${q}".`}
              </p>
              {hits.length > 0 && (
                <div className="lh-hits">
                  <StopList stops={hits} next={next} />
                </div>
              )}
            </>
          ) : (
            <PathLine key={lang} stages={path} next={next} />
          )}
        </Section>

        {tracks.length > 0 && (
          <Section id="tracks" title={`Then, ${info.label} in depth`} line={`Chapters written for ${info.label} alone.`}>
            <div className="lh-tracks">
              {tracks.map((t) => {
                const ready = written(t.stops).length
                return (
                  <Link key={t.id} to={`${languageHref(lang)}#${t.id}`} className="pm-card lh-track">
                    <span className="lh-track-title">
                      {t.title}
                      <Icon icon={ChevronRight} size={16} className="lh-track-go" />
                    </span>
                    <span className="lh-track-list">{t.stops.slice(0, 4).map((s) => s.title).join(' · ')}</span>
                    <span className="lh-track-count t-num">
                      {t.stops.length} chapters, {ready ? `${ready} ready` : 'being written'}
                    </span>
                  </Link>
                )
              })}
            </div>
          </Section>
        )}

        <Section id="sheet" title={`${info.label} on one page`} line="Every piece of syntax so far, on one sheet of paper.">
          <Link to={`${languageHref(lang)}?view=sheet`} className="pm-card lh-all-tile">
            Open the sheet
            <Icon icon={ChevronRight} size={16} className="lh-track-go" />
          </Link>
        </Section>

        <Section id="switch" title="Know a language already?" line="See only what changes in the next one.">
          <NextLanguage key={lang} lang={lang} />
        </Section>

        <Section id="all" title="Every language">
          <ul className="lh-all">
            {[...PL_LANGS.map((l) => ({ id: l.id as string, label: l.label })), ...atlas.map((id) => ({ id, label: ATLAS_LANGS[id] }))].map((l) => (
              <li key={l.id}>
                <Link to={languageHref(l.id)} className="pm-card lh-all-tile">
                  {l.label}
                  <Icon icon={ChevronRight} size={16} className="lh-track-go" />
                </Link>
              </li>
            ))}
          </ul>
          {PL_NEXT.length > 0 && <p className="lh-count">Being written: {new Intl.ListFormat('en').format(PL_NEXT.map((l) => l.label))}.</p>}
        </Section>
      </div>
    </IndexTemplate>
  )
}
