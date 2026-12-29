/*
  The lesson page (UX.md §1–2, LESSON-SPEC.md §2, BLUEPRINT.md §5), in the
  site's one reader: the module's lessons on the left, the lesson in the
  middle with its one stage, "On this page" and the learner's progress on the
  right. Each part reads the lesson's text blocks; answers go to the progress
  store (the server, or this device), whose rules decide when the lesson is
  done. The lesson marks itself done the moment the last required part is in.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, CircleCheck, PanelLeftClose, PanelLeftOpen, PanelRightOpen } from 'lucide-react'
import { Button } from '@/components/sc/button'
import { LoadingBlock } from '@/components/ui'
import { cn } from '@/lib/utils'
import { useInk } from '@/lib/ink'
import { useReaderPanels } from '@/components/reader/panels'
import { useScrollSpy, type OutlineItem } from '@/components/reader/outlineSpy'
import { LessonHighlights } from '@/components/reader/LessonHighlights'
import { Outline } from '@/components/reader/Outline'
import { translator } from '@/engineering/i18n'
import type { ProgressAnswer } from '@/engineering/contracts'
import type { CourseSource, LessonBundle, PlacementBundle } from '@/engineering/lesson/content'
import { missingParts, workedSteps, type Lesson, type LessonStep } from '@/engineering/lesson/rules'
import { cachedPlayer, playInPage } from '@/engineering/lesson/scene'
import type { DeeperEngines } from '@/engineering/lesson/deeper'
import { GoDeeper } from './GoDeeper'
import { LessonStage } from './LessonStage'
import { line } from './text'
import { AiCheckBox, CheckBox, CodeSlice, DrillBox, Md, PlacementPanel, PredictBox, PrivacyPanel, ProgressPanel, SourcesList } from './parts'
import type { ProgressStore } from './store'
import { useCheckVariant } from './checkVariant'
import './player.css'

export interface LessonPlayerProps {
  source: CourseSource
  lesson: Lesson
  lang: string
  store: ProgressStore
  /** a lesson's address (engineeringHref, or the preview's own) */
  hrefOf: (lesson: Lesson) => string
  /** the learner may choose where their learning lives (signed-in members) */
  canChoose: boolean
  onChooseDevice?: (on: boolean) => void
  /** the staff preview: a note at the top, nothing sent */
  preview?: boolean
  /** the studio and the lesson runner (P10): show this step's scene on the stage, whatever is scrolled into view */
  pinStep?: string
}

const play = cachedPlayer(playInPage)
const num = (s: string) => Number.parseInt(s, 10)

/** Run checks of Go deeper use the Sandbox, loaded only when one runs. */
const deeperEngines: DeeperEngines = {
  sandbox: async (o) => {
    const { Sandbox } = await import('@/engineering/engines/sandbox/engine')
    return Sandbox.app(o) as unknown as ReturnType<NonNullable<DeeperEngines['sandbox']>>
  },
}

/** The heading of each step: its kind's name, numbered when the kind repeats. */
function headings(steps: readonly LessonStep[], t: ReturnType<typeof translator>): Record<string, string> {
  const total: Record<string, number> = {}
  for (const s of steps) total[s.kind] = (total[s.kind] ?? 0) + 1
  const seen: Record<string, number> = {}
  const out: Record<string, string> = {}
  for (const s of steps) {
    seen[s.kind] = (seen[s.kind] ?? 0) + 1
    const name = t(`eng.ui.step.${s.kind}`)
    out[s.id] = total[s.kind]! > 1 ? t('eng.ui.step.numbered', { name, n: seen[s.kind] }) : name
  }
  return out
}

function download(name: string, data: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function LessonPlayer({ source, lesson, lang, store, hrefOf, canChoose, onChooseDevice, preview, pinStep }: LessonPlayerProps) {
  const t = useMemo(() => translator(lang), [lang])
  // Under Nexora Ink the boxes are flat blocks drawn by player.css; the old material class is left off.
  const ink = useInk()
  const panels = useReaderPanels()
  const prose = useRef<HTMLElement>(null)
  const [loaded, setLoaded] = useState<{ key: string; bundle: LessonBundle | null; titles: Record<string, string>; placement: PlacementBundle | null; failed: boolean } | null>(null)
  const [progress, setProgress] = useState<ProgressAnswer | null>(null)
  const [placementOpen, setPlacementOpen] = useState(false)
  const [showWorked, setShowWorked] = useState(false)
  const [stageOpen, setStageOpen] = useState(true)

  const loadKey = `${lesson.id}:${lang}`
  useEffect(() => {
    let live = true
    Promise.all([source.load(lesson, lang), source.titles(lesson.module, lang), source.placement(lesson.module, lang)]).then(
      ([bundle, titles, placement]) => live && setLoaded({ key: loadKey, bundle, titles, placement, failed: false }),
      () => live && setLoaded({ key: loadKey, bundle: null, titles: {}, placement: null, failed: true }),
    )
    return () => {
      live = false
    }
  }, [source, lesson, lang, loadKey])
  const current = loaded?.key === loadKey ? loaded : null
  const bundle = current?.bundle ?? null
  const checkVariant = useCheckVariant(store, bundle, deeperEngines)
  const titles = current?.titles ?? {}
  const placement = current?.placement ?? null
  const failed = !!current?.failed

  /** Reads progress again; marks the lesson done the moment it is earned (the store's rules decide). */
  const refresh = useCallback(async () => {
    try {
      let p = await store.progress()
      const mine = p.lessons[lesson.id]
      if (mine && mine.state !== 'done' && missingParts(lesson, mine).length === 0) {
        const r = await store.complete(lesson)
        if (r.ok) p = await store.progress()
      }
      setProgress(p)
    } catch {
      setProgress((x) => x ?? { lessons: {}, placement: {} })
    }
  }, [store, lesson])
  useEffect(() => {
    void refresh()
  }, [refresh])

  const steps = lesson.steps
  const ids = useMemo(() => steps.map((s) => s.id), [steps])
  const spied = useScrollSpy(bundle ? ids : [])
  const active = pinStep && ids.includes(pinStep) ? pinStep : spied
  const names = useMemo(() => headings(steps, t), [steps, t])
  const mine = progress?.lessons[lesson.id] ?? null
  const expert = !!progress?.placement[lesson.module]?.passed
  const worked = new Set(workedSteps(lesson))
  const answered = (s: LessonStep) => (s.kind === 'predict' ? !!mine?.predictions.includes(s.id) : s.kind === 'ai-check' ? !!mine?.ai.includes(s.id) : false)

  // The stage shows the scene of the section being read (or the last one above it).
  const sceneStep = useMemo(() => {
    const i = Math.max(0, ids.indexOf(active ?? ids[0]!))
    for (let k = i; k >= 0; k--) if (steps[k]!.scene) return steps[k]!
    return steps.find((s) => s.scene) ?? null
  }, [active, ids, steps])
  const firstScene = steps.findIndex((s) => s.scene)

  const moduleLessons = source.lessons().filter((l) => l.module === lesson.module)
  const at = moduleLessons.findIndex((l) => l.id === lesson.id)
  const prev = at > 0 ? moduleLessons[at - 1] : null
  const next = at >= 0 && at < moduleLessons.length - 1 ? moduleLessons[at + 1] : null
  const titleOf = (l: Lesson) => titles[l.id] ?? l.id
  const title = bundle ? line(bundle.blocks.title) || lesson.id : ''
  const moduleN = num(lesson.module)
  const outline: OutlineItem[] = steps.map((s) => ({ id: s.id, text: names[s.id]!, level: 2 }))

  if (failed)
    return (
      <p className="el-page-msg" role="alert">
        {t('eng.ui.player.unknown-lesson')}
      </p>
    )
  if (!bundle)
    return (
      <div className="el-page-msg" aria-busy="true">
        <span className="sr-only">{t('eng.ui.player.loading')}</span>
        <LoadingBlock rows={6} />
      </div>
    )

  const blocks = bundle.blocks
  const after = async (fn: () => Promise<unknown>) => {
    await fn()
    await refresh()
  }
  const renderStep = (s: LessonStep) => {
    switch (s.kind) {
      case 'predict':
        return <PredictBox t={t} blocks={blocks} step={s} answered={answered(s)} onAnswer={(o) => after(() => store.predict(lesson, s.id, o))} />
      case 'ai-check':
        return <AiCheckBox t={t} blocks={blocks} step={s} answered={answered(s)} onAnswer={(a) => after(() => store.aiCheck(lesson, s.id, a))} />
      case 'check':
        return (
          <>
            <Md text={blocks[s.id]} />
            {checkVariant.varies && !checkVariant.variant ? (
              <div className={ink ? 'el-box' : 'el-box ui-solid'}>
                {checkVariant.failed ? (
                  <p className="el-note" role="alert">
                    {t('eng.ui.check.variant-failed')}{' '}
                    <Button type="button" variant="outline" size="sm" onClick={checkVariant.next}>
                      {t('eng.ui.check.again')}
                    </Button>
                  </p>
                ) : (
                  <p className="el-note" role="status">
                    {t('eng.ui.check.variant-loading')}
                  </p>
                )}
              </div>
            ) : (
              <CheckBox
                t={t}
                blocks={checkVariant.blocks}
                lesson={lesson}
                best={mine?.check ?? null}
                varies={checkVariant.varies}
                onAgain={checkVariant.next}
                onCheck={async (answers) => {
                  const r = await store.check(lesson, answers, checkVariant.variant ?? undefined)
                  await refresh()
                  return r
                }}
              />
            )}
          </>
        )
      case 'drill':
        return (
          <>
            <Md text={blocks[s.id]} />
            {lesson.drill.map((d) => (
              <DrillBox key={d} t={t} blocks={blocks} drill={d} lang={bundle.lang} answered={!!mine?.drills.includes(d)} onAnswer={(a) => after(() => store.drill(lesson, d, a))} />
            ))}
          </>
        )
      case 'sources':
        return (
          <>
            <Md text={blocks[s.id]} />
            <SourcesList blocks={blocks} lesson={lesson} />
          </>
        )
      case 'indepth':
        return (
          <details className="el-fold el-indepth">
            <summary>{names[s.id]}</summary>
            <Md text={blocks[`indepth ${s.id}`]} />
          </details>
        )
      default:
        return (
          <>
            <Md text={blocks[s.id]} />
            <CodeSlice t={t} blocks={blocks} step={s} files={bundle.files} />
          </>
        )
    }
  }

  const lessonList = (
    <ol className="el-tree">
      {moduleLessons.map((l) => {
        const done = progress?.lessons[l.id]?.state === 'done'
        return (
          <li key={l.id}>
            <Link to={hrefOf(l)} aria-current={l.id === lesson.id ? 'page' : undefined} className="el-tree-link">
              <span className="el-tree-n">{num(l.id.slice(3))}</span>
              <span className="min-w-0">{titleOf(l)}</span>
              {done && <CircleCheck className="el-tree-done size-4" aria-label={t('eng.ui.player.done-mark')} />}
            </Link>
          </li>
        )
      })}
    </ol>
  )

  const stage = sceneStep?.scene ? (
    <section className={cn('el-stage', !stageOpen && 'is-folded')} aria-labelledby="el-stage-h">
      <div className="el-stage-bar">
        <h2 id="el-stage-h" className="el-stage-h">
          {t('eng.ui.stage.title')} · {names[sceneStep.id]}
        </h2>
        <Button variant="ghost" size="sm" className="el-touch" aria-expanded={stageOpen} onClick={() => setStageOpen((o) => !o)}>
          {stageOpen ? t('eng.ui.stage.hide') : t('eng.ui.stage.show')}
        </Button>
      </div>
      {stageOpen && <LessonStage t={t} lang={lang} bundle={bundle} stepId={sceneStep.id} sceneName={sceneStep.scene} waiting={sceneStep.kind === 'predict' && !answered(sceneStep)} play={play} label={`${t('eng.ui.stage.title')}: ${names[sceneStep.id]}`} guru={preview ? 'preview' : canChoose ? 'yes' : 'sign-in'} />}
    </section>
  ) : null

  return (
    <div className="nr-page el-page">
      <div className={cn('nr-layout', panels.left && 'is-tree-hidden', panels.right && 'is-toc-hidden')}>
        <nav className="nr-tree" aria-label={t('eng.ui.player.lessons', { n: moduleN })}>
          {panels.left ? (
            <div className="nr-mini">
              <button type="button" className="nr-icon" onClick={panels.toggleLeft} aria-label={t('eng.ui.player.show-lessons')} title={t('eng.ui.player.show-lessons')}>
                <PanelLeftOpen className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <>
              <div className="nr-tree-head">
                <span className="nr-tree-subject">{t('eng.ui.player.module', { n: moduleN })}</span>
                <button type="button" className="nr-icon" onClick={panels.toggleLeft} aria-label={t('eng.ui.player.fold-lessons')} title={t('eng.ui.player.fold-lessons')}>
                  <PanelLeftClose className="size-4" aria-hidden="true" />
                </button>
              </div>
              {lessonList}
            </>
          )}
        </nav>

        <div className="nr-main">
          {preview && (
            <p className="el-preview nr-bar" role="note">
              {t('eng.ui.player.preview')}
            </p>
          )}
          {lesson.draft && !preview && (
            <p className="el-preview nr-bar" role="note">
              {t('eng.ui.player.draft')}
            </p>
          )}
          <header className="nr-head">
            <p className="nr-kicker">{t('eng.ui.player.lesson-of', { module: moduleN, n: num(lesson.id.slice(3)) })}</p>
            <h1 className="nr-title">{title}</h1>
            <div className="nr-meta">
              <span>{t('eng.ui.minutes', { minutes: lesson.minutes })}</span>
              {lesson.labels.map((l) => (
                <span key={l}>{t(`eng.ui.label.${l}`)}</span>
              ))}
              <span>{t('eng.ui.player.checked', { date: lesson.verified })}</span>
              {canChoose && !preview && (
                <span className="nr-meta-actions">
                  <LessonHighlights target={prose} subject="eng" lesson={lesson.id} enabled place={() => ({ courseTitle: 'How Software Works', lessonTitle: title, href: hrefOf(lesson) })} />
                </span>
              )}
            </div>
          </header>

          <div className="el-inline">
            <details className="el-fold el-mobile-tree">
              <summary>{t('eng.ui.player.lessons', { n: moduleN })}</summary>
              {lessonList}
            </details>
            <ProgressPanel t={t} lesson={lesson} progress={mine} />
          </div>

          {placement &&
            (placementOpen ? (
              <div className="nr-prose el-prose">
                <PlacementPanel
                  t={t}
                  blocks={placement.blocks}
                  placement={placement.placement}
                  onSubmit={async (answers) => {
                    const r = await store.placement(placement.placement, answers)
                    await refresh()
                    return r
                  }}
                  onClose={() => setPlacementOpen(false)}
                />
              </div>
            ) : expert ? (
              <div className="nr-prose el-prose">
                <div className={ink ? 'el-banner' : 'el-banner ui-solid'}>
                  <p>{t('eng.ui.placement.expert')}</p>
                  <Button variant="outline" className="el-touch" aria-pressed={showWorked} onClick={() => setShowWorked((v) => !v)}>
                    {showWorked ? t('eng.ui.placement.fold-worked') : t('eng.ui.placement.show-worked')}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="nr-prose el-prose">
                <div className={ink ? 'el-banner' : 'el-banner ui-solid'}>
                  <p>{t('eng.ui.placement.offer')}</p>
                  <Button variant="outline" className="el-touch" onClick={() => setPlacementOpen(true)}>
                    {t('eng.ui.placement.take')}
                  </Button>
                </div>
              </div>
            ))}

          <article ref={prose} className="nr-prose el-prose" aria-label={title} lang={bundle.lang === 'pseudo' ? 'en' : bundle.lang}>
            {steps.map((s, i) => {
              const folded = expert && !showWorked && worked.has(s.id)
              return (
                <div key={s.id} className="el-step-wrap">
                  <section className="el-step" aria-labelledby={s.id} data-kind={s.kind}>
                    {s.kind !== 'indepth' && (
                      <h2 id={s.id} className="el-step-h">
                        {names[s.id]}
                      </h2>
                    )}
                    {s.kind === 'indepth' && <span id={s.id} className="el-anchor" />}
                    {folded ? (
                      <details className="el-fold">
                        <summary>{t('eng.ui.worked.folded', { title: names[s.id] })}</summary>
                        {renderStep(s)}
                      </details>
                    ) : (
                      renderStep(s)
                    )}
                    {s.scene && i !== firstScene && (
                      <button type="button" className="el-see" onClick={() => document.getElementById('el-stage-h')?.scrollIntoView({ block: 'start' })}>
                        {t('eng.ui.stage.see')}
                      </button>
                    )}
                  </section>
                  {i === firstScene && stage}
                </div>
              )
            })}

            {lesson.deeper && (
              <GoDeeper
                lessonId={lesson.id}
                deeper={lesson.deeper}
                blocks={blocks}
                sources={lesson.sources}
                t={t}
                runs={bundle.deeper}
                engines={deeperEngines}
                record={store.where === 'device' ? async () => {} : undefined}
                renderText={(text) => <Md text={text} />}
              />
            )}

            <PrivacyPanel
              t={t}
              where={store.where}
              canChoose={canChoose}
              onChoose={(on) => onChooseDevice?.(on)}
              onExport={async () => download('nexora-engineering.json', await store.exportData())}
              onDelete={async () => {
                await store.wipe()
                await refresh()
              }}
            />

            <nav className="el-pager" aria-label={t('eng.ui.lessons')}>
              {prev ? (
                <Link to={hrefOf(prev)} className="el-pager-link">
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  <span>
                    <span className="el-pager-dir">{t('eng.ui.player.previous')}</span>
                    {titleOf(prev)}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link to={hrefOf(next)} className="el-pager-link is-next">
                  <span>
                    <span className="el-pager-dir">{t('eng.ui.player.next')}</span>
                    {titleOf(next)}
                  </span>
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Link>
              )}
            </nav>
          </article>
        </div>

        <aside className={cn('nr-toc', panels.right && 'is-folded')} aria-label={t('eng.ui.on-this-page')}>
          {panels.right ? (
            <div className="nr-toc-mini">
              <button type="button" className="nr-icon" onClick={panels.toggleRight} aria-label={t('eng.ui.player.show-toc')} title={t('eng.ui.player.show-toc')}>
                <PanelRightOpen className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <>
              <Outline items={outline} active={active} onFold={panels.toggleRight} labels={{ head: t('eng.ui.on-this-page'), fold: t('eng.ui.player.fold-toc') }} />
              <ProgressPanel t={t} lesson={lesson} progress={mine} />
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
