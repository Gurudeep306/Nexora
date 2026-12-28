/*
  One language, /learn/languages/<language> (docs/languages/PLAN.md §7): its own
  chapters (Library, Types and OOP, Only in it), and "From another language"
  (?from=python), which shows only what changes. An atlas language opens its
  one page here too. Opening a language makes it the course's language, so every
  lesson from here speaks it.
*/
import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { PageSkeleton } from '@/components/page/Skeletons'
import { IndexTemplate } from '@/components/page/templates'
import { Section } from '@/components/ink/premium'
import { useCrumbs } from '@/components/shell/crumbsStore'
import { isPlLang, plInfo, setPlLang, usePlLang, type PlLang } from '@/learn/content/languages/langs'
import { ATLAS_IDS, loadAtlas, type AtlasLanguage } from './languages/atlas'
import { AtlasView } from './languages/AtlasView'
import { Changes } from './languages/Changes'
import { canCompare, type CompareLang } from './languages/compare'
import { NextStopCard } from './languages/NextStopCard'
import { StopList } from './languages/PathLine'
import { Sheet } from './languages/Sheet'
import { ATLAS_LANGS, HOME, fullLangOf, languageHref } from './languages/slugs'
import { useCourse } from './languages/useCourse'
import './languages/languages.css'

export default function InkLanguage() {
  const slug = useLocation().pathname.replace(/\/+$/, '').split('/').pop() ?? ''
  const full = fullLangOf(slug)
  if (isPlLang(full)) return <FullLanguage key={full} lang={full} />
  if (ATLAS_LANGS[slug] && ATLAS_IDS.includes(slug)) return <AtlasPage key={slug} id={slug} />
  return <Navigate to={HOME} replace />
}

function FullLanguage({ lang }: { lang: PlLang }) {
  const [params] = useSearchParams()
  const { hash } = useLocation()
  const info = plInfo(lang)
  const { path, tracks, next, done, total, started } = useCourse(lang)
  useCrumbs([{ label: info.label }])
  useEffect(() => setPlLang(lang), [lang])
  // #library lands on its group once the page has drawn.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [hash])

  const asked = params.get('from')
  const comparable = canCompare(lang)
  const from: CompareLang | null = comparable && asked && canCompare(asked) && asked !== lang ? asked : null
  const base = languageHref(lang)
  const sheet = !from && params.get('view') === 'sheet'
  const tabs = comparable
    ? [
        { label: 'Chapters', to: base, current: !from && !sheet },
        { label: 'On one page', to: `${base}?view=sheet`, current: sheet },
        { label: 'From another language', to: `${base}?from=${from ?? (lang === 'python' ? 'c' : 'python')}`, current: !!from },
      ]
    : undefined

  return (
    <IndexTemplate variant="course" header={<PageHeader title={info.label} fact={info.blurb} tabs={tabs} printable={sheet} />}>
      <div className="lh">
        {from && comparable ? (
          <Changes lang={lang} from={from} path={path} />
        ) : sheet ? (
          <Sheet lang={lang} path={path} />
        ) : (
          <>
            <NextStopCard lang={lang} next={next} done={done} total={total} started={started} />
            {tracks.map((t) => (
              <Section key={t.id} id={t.id} title={t.title} line={t.line}>
                <div id={t.id} className="lh-hits lh-anchor">
                  <StopList stops={t.stops} next={next} />
                </div>
              </Section>
            ))}
            <p className="lh-foot">
              <Link to={HOME}>The shared path comes first</Link>
            </p>
          </>
        )}
      </div>
    </IndexTemplate>
  )
}

function AtlasPage({ id }: { id: string }) {
  const lang = usePlLang()
  const [data, setData] = useState<AtlasLanguage | null | undefined>(undefined)
  const [error, setError] = useState(false)
  useCrumbs([{ label: ATLAS_LANGS[id] }])
  useEffect(() => {
    let live = true
    loadAtlas(id).then(
      (d) => live && setData(d.ready ? d : null),
      () => live && setError(true),
    )
    return () => {
      live = false
    }
  }, [id])
  if (error) return <ErrorRow message={`Couldn't open ${ATLAS_LANGS[id]}.`} onRetry={() => window.location.reload()} />
  if (data === null) return <Navigate to={HOME} replace />
  if (!data) return <PageSkeleton rows={8} />
  return <AtlasView id={id} label={ATLAS_LANGS[id]} data={data} lang={lang} />
}
