/*
  The lesson studio (phase P10; docs/engineering/phases/P10-quality-rig.md).
  Staff only. Every lesson of the course and of the fixture course, each
  with:

    Play        the real player on the lesson, answers kept in this browser
    Text        the English text as written, edited here with a preview and
                the parser's findings (saved by downloading en.md: lessons
                live in the repository, reviewed in a pull request)
    Checks      the checker's findings (the same as npm run engineering:check)
    Key events  every scene played now with the real engines, compared with
                the copy stored when the lesson was verified (RISKS.md R22)

  and, on the first page, the weekly health job's latest report and the
  failures learners' devices reported (anonymous counts). The view gallery
  (/engineering-gallery) is linked from the top.
*/
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { BackButton, PageHeader } from '@/components/ui'
import { Badge } from '@/components/sc/badge'
import { Button } from '@/components/sc/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/sc/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/sc/table'
import { Textarea } from '@/components/sc/textarea'
import { api } from '@/lib/api'
import { translator } from '@/engineering/i18n'
import type { Translator } from '@/engineering/i18n/t'
import type { HealthReport } from '@/engineering/contracts'
import type { Lesson } from '@/engineering/lesson/rules'
import type { CourseSource } from '@/engineering/lesson/content'
import { parseBlocksDetailed } from '@/engineering/lesson/blocks'
import { cachedPlayer, playInPage, sceneRecord } from '@/engineering/lesson/scene'
import { compareScenes, describeDifference, keyEvent, staleEngines, type KeyEvent, type KeyEvents, type SceneVerdict } from '@/engineering/rig/keyEvents'
import { SANDBOX_VERSION } from '@/engineering/engines/sandbox/engine'
import { BROWSER_VERSION } from '@/engineering/engines/browser/core/browser'
import { LessonPlayer } from './player/LessonPlayer'
import { browserStorage, deviceStore } from './player/store'
import { SOURCES, SOURCE_IDS, isSource, rawText, storedKeyEvents, studioHref, verifyDue, type SourceId } from './studio/studioContent'
import './studio/studio.css'
import { inkOn, useInk } from '@/lib/ink'
/* Nexora Ink: the boxes are flat blocks (studio.css rules under :root[data-ui='ink']); the old look keeps its ui-solid material.
   The page root subscribes with useInk(), so every box re-renders when the switch flips. */
const solid = (cls: string) => (inkOn() ? cls : `${cls} ui-solid`)


/** Engine versions the studio can name without loading every engine (the lesson engines played in the page). */
const VERSIONS: Record<string, string> = { sandbox: SANDBOX_VERSION, browser: BROWSER_VERSION }
const play = cachedPlayer(playInPage)
const day = (d: Date) => d.toISOString().slice(0, 10)

export default function EngineeringStudioPage() {
  useInk()
  const { source, lesson } = useParams()
  const t = useMemo(() => translator('en'), [])
  if (isSource(source) && lesson) return <StudioLesson t={t} sourceId={source} path={lesson} />
  return <StudioHome t={t} />
}

// ---------------------------------------------------------------- the first page

function StudioHome({ t }: { t: Translator }) {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'health' ? 'health' : 'lessons'
  return (
    <div className="es">
      <PageHeader
        title={t('eng.ui.studio.title')}
        subtitle={t('eng.ui.studio.subtitle')}
        actions={
          <div className="es-links">
            <Link to="/engineering-gallery" className="es-link">
              {t('eng.ui.studio.gallery')}
            </Link>
            <Link to="/engineering-preview" className="es-link">
              {t('eng.ui.studio.preview')}
            </Link>
          </div>
        }
      />
      <Tabs value={tab} onValueChange={(v) => setParams(v === 'lessons' ? {} : { tab: String(v) }, { replace: true })}>
        <TabsList aria-label={t('eng.ui.studio.title')}>
          <TabsTrigger value="lessons" className="es-tab">
            {t('eng.ui.studio.tab.lessons')}
          </TabsTrigger>
          <TabsTrigger value="health" className="es-tab">
            {t('eng.ui.studio.tab.health')}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="lessons">
          <LessonTable t={t} />
        </TabsContent>
        <TabsContent value="health">
          <Health t={t} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function LessonTable({ t }: { t: Translator }) {
  const [titles, setTitles] = useState<Record<string, string>>({})
  useEffect(() => {
    let live = true
    Promise.all(
      SOURCE_IDS.flatMap((s) => {
        const mods = [...new Set(SOURCES[s].lessons().map((l) => l.module))]
        return mods.map((m) => SOURCES[s].titles(m, 'en').then((r) => Object.fromEntries(Object.entries(r).map(([id, v]) => [`${s}:${id}`, v]))))
      }),
    ).then((all) => live && setTitles(Object.assign({}, ...all)))
    return () => {
      live = false
    }
  }, [])
  const today = new Date()
  return (
    <div className={solid('es-box')}>
      <Table scrollX>
        <TableHeader>
          <TableRow>
            <TableHead>{t('eng.ui.studio.col.lesson')}</TableHead>
            <TableHead>{t('eng.ui.studio.col.verified')}</TableHead>
            <TableHead className="es-hide-phone">{t('eng.ui.studio.col.engines')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {SOURCE_IDS.map((s) => {
            const list = SOURCES[s].lessons()
            return [
              <TableRow key={`${s}-h`} className="es-group">
                <TableCell colSpan={3}>{t(`eng.ui.studio.source.${s}`, { n: list.length })}</TableCell>
              </TableRow>,
              ...(list.length
                ? list.map((l) => {
                    const due = verifyDue(l)
                    const late = due ? due <= today : false
                    return (
                      <TableRow key={`${s}:${l.id}`}>
                        <TableCell>
                          <Link to={studioHref(s, l)} className="es-lesson">
                            <span className="es-id">{l.id}</span> {titles[`${s}:${l.id}`] ?? l.slug}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <span className="es-when">{l.verified}</span>
                          {late && <Badge variant="destructive">{t('eng.ui.studio.due')}</Badge>}
                        </TableCell>
                        <TableCell className="es-hide-phone">
                          {Object.entries(l.engines ?? {})
                            .map(([k, v]) => `${k} ${v}`)
                            .join(', ')}
                        </TableCell>
                      </TableRow>
                    )
                  })
                : [
                    <TableRow key={`${s}-none`}>
                      <TableCell colSpan={3} className="es-muted">
                        {t('eng.ui.studio.none')}
                      </TableCell>
                    </TableRow>,
                  ]),
            ]
          })}
        </TableBody>
      </Table>
    </div>
  )
}

interface DeviceErrorRow {
  lesson: string
  step: string
  engine: string
  version: string
  name: string
  frames: string[]
  n: number
  last: string
}

function Health({ t }: { t: Translator }) {
  const [state, setState] = useState<{ report: HealthReport | null; errors: DeviceErrorRow[] } | 'loading' | 'failed'>('loading')
  useEffect(() => {
    let live = true
    api.get<{ report: HealthReport | null; errors: DeviceErrorRow[] }>('/api/engineering/studio/health').then(
      (r) => live && setState(r),
      () => live && setState('failed'),
    )
    return () => {
      live = false
    }
  }, [])
  if (state === 'loading') return <p className="es-muted" role="status">{t('eng.ui.studio.loading')}</p>
  if (state === 'failed') return <p role="alert">{t('eng.ui.studio.health.failed')}</p>
  const { report, errors } = state
  return (
    <div className="es-stack">
      <section className={solid('es-box')} aria-labelledby="es-health-h">
        <h2 id="es-health-h" className="es-h">
          {t('eng.ui.studio.health.title')}
        </h2>
        {report ? (
          <>
            <p className="es-status">
              <Badge variant={report.ok ? 'secondary' : 'destructive'}>{report.ok ? t('eng.ui.studio.passed') : t('eng.ui.studio.failed')}</Badge>
              <span>{t('eng.ui.studio.health.when', { when: day(new Date(report.at)) })}</span>
              <a href={report.run} target="_blank" rel="noreferrer" className="es-link-inline">
                {t('eng.ui.studio.health.run')}
              </a>
            </p>
            <ul className="es-rows">
              {report.checks.map((c) => (
                <li key={c.name} className="es-row">
                  <span className={c.ok ? 'es-ok' : 'es-bad'}>{c.ok ? t('eng.ui.studio.passed') : t('eng.ui.studio.failed')}</span>
                  <span className="es-row-name">{c.name}</span>
                  {c.detail && <pre className="es-pre">{c.detail}</pre>}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="es-muted">{t('eng.ui.studio.health.none')}</p>
        )}
      </section>
      <section className={solid('es-box')} aria-labelledby="es-errors-h">
        <h2 id="es-errors-h" className="es-h">
          {t('eng.ui.studio.errors.title')}
        </h2>
        <p className="es-muted">{t('eng.ui.studio.errors.about')}</p>
        {errors.length ? (
          <Table scrollX>
            <TableHeader>
              <TableRow>
                <TableHead>{t('eng.ui.studio.col.where')}</TableHead>
                <TableHead>{t('eng.ui.studio.col.error')}</TableHead>
                <TableHead>{t('eng.ui.studio.col.count')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {errors.map((e) => (
                <TableRow key={`${e.lesson}:${e.step}:${e.engine}:${e.version}:${e.name}:${e.frames.join('<')}`}>
                  <TableCell>
                    {e.lesson} · {e.step}
                    <div className="es-muted">
                      {e.engine} {e.version}
                    </div>
                  </TableCell>
                  <TableCell>
                    <code>{e.name}</code>
                    {e.frames.length > 0 && <div className="es-muted es-frames">{e.frames.join(' ‹ ')}</div>}
                  </TableCell>
                  <TableCell>
                    {e.n}
                    <div className="es-muted">{e.last}</div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p>{t('eng.ui.studio.errors.none')}</p>
        )}
      </section>
    </div>
  )
}

// ---------------------------------------------------------------- one lesson

const TABS = ['play', 'text', 'checks', 'events'] as const
type Tab = (typeof TABS)[number]

function StudioLesson({ t, sourceId, path }: { t: Translator; sourceId: SourceId; path: string }) {
  const source = SOURCES[sourceId]
  const lesson = source.find(path)
  const [params, setParams] = useSearchParams()
  const tab: Tab = (TABS as readonly string[]).includes(params.get('tab') ?? '') ? (params.get('tab') as Tab) : 'play'
  const [title, setTitle] = useState<string | null>(null)
  useEffect(() => {
    if (!lesson) return
    let live = true
    source.titles(lesson.module, 'en').then((r) => live && setTitle(r[lesson.id] ?? null))
    return () => {
      live = false
    }
  }, [source, lesson])
  if (!lesson) {
    return (
      <div className="es">
        <BackButton />
        <p role="alert">{t('eng.ui.player.unknown-lesson')}</p>
      </div>
    )
  }
  return (
    <div className="es es-lesson-page">
      <div className="es-head">
        <BackButton />
        <h1 className="es-title">
          <span className="es-id">{lesson.id}</span> {title ?? lesson.slug}
          <span className="es-source">{t(`eng.ui.studio.source-name.${sourceId}`)}</span>
        </h1>
      </div>
      <Tabs value={tab} onValueChange={(v) => setParams(v === 'play' ? {} : { tab: String(v) }, { replace: true })}>
        <TabsList aria-label={t('eng.ui.studio.lesson-tabs')} className="es-tabs">
          {TABS.map((k) => (
            <TabsTrigger key={k} value={k} className="es-tab">
              {t(`eng.ui.studio.tab.${k}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="play">
          <PlayTab sourceId={sourceId} source={source} lesson={lesson} />
        </TabsContent>
        <TabsContent value="text">
          <TextTab t={t} sourceId={sourceId} source={source} lesson={lesson} />
        </TabsContent>
        <TabsContent value="checks">
          <ChecksTab t={t} sourceId={sourceId} lesson={lesson} />
        </TabsContent>
        <TabsContent value="events">
          <EventsTab t={t} sourceId={sourceId} source={source} lesson={lesson} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function PlayTab({ sourceId, source, lesson }: { sourceId: SourceId; source: CourseSource; lesson: Lesson }) {
  // The studio's answers stay in this browser, apart from the preview's and a learner's.
  const store = useMemo(() => deviceStore(browserStorage(), `eng.studio.${sourceId}`), [sourceId])
  // ?step=<id> keeps that step's scene on the stage (the lesson runner photographs each one this way).
  const [params] = useSearchParams()
  return <LessonPlayer source={source} lesson={lesson} lang="en" store={store} hrefOf={(l) => studioHref(sourceId, l)} canChoose={false} preview pinStep={params.get('step') ?? undefined} />
}

function TextTab({ t, sourceId, source, lesson }: { t: Translator; sourceId: SourceId; source: CourseSource; lesson: Lesson }) {
  const [original, setOriginal] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [shown, setShown] = useState<{ text: string; n: number } | null>(null)
  useEffect(() => {
    let live = true
    rawText(sourceId, lesson).then((r) => {
      if (!live) return
      setOriginal(r ?? '')
      setText(r ?? '')
    })
    return () => {
      live = false
    }
  }, [sourceId, lesson])
  const parsed = useMemo(() => parseBlocksDetailed(text), [text])
  // The preview plays the edited text with everything else from the lesson.
  const previewSource = useMemo<CourseSource | null>(
    () => (shown ? { ...source, load: async (l, lang) => ({ ...(await source.load(l, lang)), blocks: parseBlocksDetailed(shown.text).blocks }) } : null),
    [shown, source],
  )
  const store = useMemo(() => deviceStore(null, 'eng.studio.text'), [])
  if (original === null) return <p className="es-muted" role="status">{t('eng.ui.studio.loading')}</p>
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'en.md'
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="es-stack">
      <section className={solid('es-box')} aria-labelledby="es-text-h">
        <h2 id="es-text-h" className="es-h">
          {t('eng.ui.studio.text.title')}
        </h2>
        <p className="es-muted">{t('eng.ui.studio.text.about')}</p>
        <label htmlFor="es-text" className="sr-only">
          {t('eng.ui.studio.text.title')}
        </label>
        <Textarea id="es-text" className="es-editor" value={text} onChange={(e) => setText(e.target.value)} spellCheck rows={18} />
        <div className="es-actions">
          <Button className="el-touch" onClick={() => setShown((s) => ({ text, n: (s?.n ?? 0) + 1 }))}>
            {t('eng.ui.studio.text.preview')}
          </Button>
          <Button variant="outline" className="el-touch" onClick={download}>
            {t('eng.ui.studio.text.download')}
          </Button>
          <Button variant="ghost" className="el-touch" disabled={text === original} onClick={() => setText(original)}>
            {t('eng.ui.studio.text.reset')}
          </Button>
        </div>
        <h3 className="es-h3">{t('eng.ui.studio.text.findings')}</h3>
        {parsed.problems.length ? (
          <ul className="es-rows">
            {parsed.problems.map((p) => (
              <li key={`${p.at}:${p.message}`} className="es-row">
                <span className="es-bad">{t('eng.ui.studio.line', { n: p.at })}</span>
                <span>{p.message}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>{t('eng.ui.studio.text.clean', { n: Object.keys(parsed.blocks).length })}</p>
        )}
      </section>
      {previewSource && shown && (
        <section aria-label={t('eng.ui.studio.text.preview')} className="es-preview">
          <LessonPlayer key={shown.n} source={previewSource} lesson={lesson} lang="en" store={store} hrefOf={(l) => studioHref(sourceId, l, 'text')} canChoose={false} preview />
        </section>
      )}
    </div>
  )
}

interface Finding {
  rule: number | string
  file: string
  line?: number
  message: string
}

function ChecksTab({ t, sourceId, lesson }: { t: Translator; sourceId: SourceId; lesson: Lesson }) {
  const [n, setN] = useState(0)
  const [state, setState] = useState<{ key: string; findings: Finding[] | null }>({ key: '', findings: null })
  const key = `${sourceId}:${lesson.id}:${n}`
  useEffect(() => {
    let live = true
    api.get<{ findings: Finding[] }>(`/api/engineering/studio/check/${sourceId}/${lesson.id}`).then(
      (r) => live && setState({ key, findings: r.findings }),
      () => live && setState({ key, findings: null }),
    )
    return () => {
      live = false
    }
  }, [key, sourceId, lesson.id])
  const ready = state.key === key
  return (
    <section className={solid('es-box')} aria-labelledby="es-checks-h">
      <div className="es-bar">
        <h2 id="es-checks-h" className="es-h">
          {t('eng.ui.studio.checks.title')}
        </h2>
        <Button variant="outline" className="el-touch" onClick={() => setN((x) => x + 1)}>
          {t('eng.ui.studio.again')}
        </Button>
      </div>
      {!ready ? (
        <p className="es-muted" role="status">
          {t('eng.ui.studio.loading')}
        </p>
      ) : state.findings === null ? (
        <p role="alert">{t('eng.ui.studio.checks.failed')}</p>
      ) : state.findings.length ? (
        <ul className="es-rows" aria-live="polite">
          {state.findings.map((f, i) => (
            <li key={i} className="es-row">
              <span className="es-bad">{t('eng.ui.studio.rule', { n: String(f.rule) })}</span>
              <span className="es-row-name">
                {f.file}
                {f.line ? `:${f.line}` : ''}
              </span>
              <span>{f.message}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p aria-live="polite">{t('eng.ui.studio.checks.clean')}</p>
      )}
    </section>
  )
}

function EventsTab({ t, sourceId, source, lesson }: { t: Translator; sourceId: SourceId; source: CourseSource; lesson: Lesson }) {
  const [state, setState] = useState<{ now: Record<string, KeyEvent[]>; stored: KeyEvents | null } | 'loading' | 'failed'>('loading')
  useEffect(() => {
    let live = true
    ;(async () => {
      const bundle = await source.load(lesson, 'en')
      const now: Record<string, KeyEvent[]> = {}
      for (const name of Object.keys(bundle.scenes).sort()) {
        const scene = bundle.scenes[name]!
        now[name] = scene.actions?.length ? (await play(sceneRecord(bundle, scene))).events.map(keyEvent) : []
      }
      return { now, stored: await storedKeyEvents(sourceId, lesson) }
    })().then(
      (r) => live && setState(r),
      () => live && setState('failed'),
    )
    return () => {
      live = false
    }
  }, [source, sourceId, lesson])
  if (state === 'loading') return <p className="es-muted" role="status">{t('eng.ui.studio.events.playing')}</p>
  if (state === 'failed') return <p role="alert">{t('eng.ui.stage.failed')}</p>
  const stale = staleEngines(lesson.engines ?? {}, VERSIONS)
  const verdicts: SceneVerdict[] = state.stored ? compareScenes(state.stored.scenes, state.now) : []
  return (
    <div className="es-stack">
      <section className={solid('es-box')} aria-labelledby="es-events-h">
        <h2 id="es-events-h" className="es-h">
          {t('eng.ui.studio.events.title')}
        </h2>
        <p className="es-muted">{t('eng.ui.studio.events.about')}</p>
        {stale.length > 0 && (
          <ul className="es-rows">
            {stale.map((s) => (
              <li key={s.engine} className="es-row">
                <span className="es-bad">{t('eng.ui.studio.failed')}</span>
                <span>{t('eng.ui.studio.events.stale', { engine: s.engine, verified: s.verified, now: s.now ?? '—' })}</span>
              </li>
            ))}
          </ul>
        )}
        {!state.stored ? (
          <p role="alert">{t('eng.ui.studio.events.none')}</p>
        ) : (
          <ul className="es-rows">
            {verdicts.map((v) => (
              <li key={v.scene} className="es-row">
                <span className={v.state === 'same' ? 'es-ok' : 'es-bad'}>{t(`eng.ui.studio.events.${v.state}`)}</span>
                <span className="es-row-name">{t('eng.ui.studio.events.scene', { scene: v.scene, n: state.now[v.scene]?.length ?? 0 })}</span>
                {v.state === 'differs' && <pre className="es-pre">{describeDifference(v.difference)}</pre>}
              </li>
            ))}
          </ul>
        )}
      </section>
      {Object.entries(state.now).map(([name, events]) => (
        <details key={name} className={solid('es-box es-fold')}>
          <summary>
            <ChevronRight className="es-chev size-4" aria-hidden="true" />
            {t('eng.ui.studio.events.scene', { scene: name, n: events.length })}
          </summary>
          <ol className="es-events">
            {events.map((e) => (
              <li key={e.seq}>
                <span className="es-id">#{e.seq}</span> <code>{e.kind}</code>
                {e.cause?.event !== undefined && <span className="es-muted"> ← #{e.cause.event}</span>}
                {e.cause?.rule && <span className="es-muted"> · {e.cause.rule}</span>}
              </li>
            ))}
          </ol>
        </details>
      ))}
    </div>
  )
}
