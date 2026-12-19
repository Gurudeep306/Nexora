/*
  The daily incident, /engineering/daily (phase P33; VALUE.md V2,
  CONTRACTS.md C6 and C7): one short case a day, the same for everyone, the
  day being the date in India. Its numbers are seeded by the day and its
  answer is worked out by running the shop in the Sandbox, on the server.
  Anyone may read it; answering needs an account, once a day; a right answer
  adds XP, and answering on consecutive days keeps a streak.
*/
import { useEffect, useId, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BookOpen, CalendarCheck, Flame } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { BackButton, LoadingBlock } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { api, ApiError } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { DailyIncident } from '@/engineering/contracts'
import { parseBlocks } from '@/engineering/lesson/blocks'
import { fillBlocks } from '@/engineering/variants/variants'
import { course } from './player/courseContent'
import { Md, Why } from './player/parts'
import { line } from './player/text'
import { engineeringHref } from './href'
import { useCourse } from './hub/useCourse'
import './ep.css'
import './player/player.css'

/** Every case's English text (a small file each; the page loads only today's). */
const TEXTS = import.meta.glob<string>('../../../../content/engineering/daily/*/en.md', { query: '?raw', import: 'default' })
const caseText = (id: string) => TEXTS[`../../../../content/engineering/daily/${id}/en.md`]

const OPTIONS = ['a', 'b', 'c', 'd'] as const

export default function Daily() {
  const { t } = useCourse()
  const { user } = useAuth()
  const [daily, setDaily] = useState<DailyIncident | null>(null)
  const [blocks, setBlocks] = useState<Record<string, string> | null>(null)
  const [failed, setFailed] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [sendFailed, setSendFailed] = useState(false)
  const name = useId()
  const location = useLocation()

  useEffect(() => {
    let live = true
    api
      .get<DailyIncident>('/api/engineering/daily')
      .then(async (d) => {
        const load = caseText(d.case)
        if (!load) throw new Error('no text for this case')
        const text = await load()
        if (!live) return
        setDaily(d)
        setBlocks(fillBlocks(parseBlocks(text).blocks, d.values, 'en'))
      })
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [user])

  const lesson = useMemo(() => (daily ? (course.lessons().find((l) => l.id === daily.lesson) ?? null) : null), [daily])
  const answered = daily?.answered ?? null
  // the reasons as Why reads them ("answer.<option>.why")
  const whys = useMemo(() => Object.fromEntries(OPTIONS.map((o) => [`answer.${o}.why`, blocks?.[`${o}.why`] ?? ''])), [blocks])

  const send = async () => {
    if (!daily || !picked) return
    setBusy(true)
    setSendFailed(false)
    try {
      const r = await api.post<{ correct: boolean; answer: string; streak: NonNullable<DailyIncident['streak']> }>('/api/engineering/daily', { day: daily.day, option: picked })
      setDaily({ ...daily, answered: { option: picked, correct: r.correct, answer: r.answer }, streak: r.streak })
    } catch (e) {
      // answered on another device or tab: show what the server has
      if (e instanceof ApiError && e.status === 409) {
        const d = await api.get<DailyIncident>('/api/engineering/daily').catch(() => null)
        if (d) setDaily(d)
      } else setSendFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ep mx-auto w-full max-w-3xl px-4 pt-6">
      <div>
        <BackButton />
      </div>
      <header className="grid gap-2">
        <p className="ep-kicker">{t('eng.ui.home.title')}</p>
        <h1 className="ep-title">{t('eng.ui.daily.title')}</h1>
        <p className="ep-lead">{t('eng.ui.daily.lead')}</p>
      </header>

      {failed ? (
        <p className="ep-box" role="alert">
          {t('eng.ui.daily.failed')}
        </p>
      ) : !daily || !blocks ? (
        <div className="ep-box" aria-busy="true">
          <span className="sr-only">{t('eng.ui.player.loading')}</span>
          <LoadingBlock rows={5} />
        </div>
      ) : (
        <section className="ep-box el-prose" aria-labelledby="ep-daily-case">
          <p className="ep-row-sub flex items-center gap-1.5">
            <CalendarCheck className="size-4" aria-hidden="true" />
            {t('eng.ui.daily.when', { day: daily.day, minutes: daily.minutes })}
          </p>
          <h2 id="ep-daily-case" className="ep-h2">
            {line(blocks.title)}
          </h2>
          <Md text={blocks.case} />
          <fieldset className="el-q" disabled={!!answered || !user}>
            <legend className="sr-only">{t('eng.ui.daily.options')}</legend>
            <div className="el-q-options">
              {OPTIONS.filter((o) => blocks[o]).map((o) => (
                <label key={o} className={cn('el-radio', answered && o === answered.answer && 'is-answer', answered && o === answered.option && !answered.correct && 'is-wrong')}>
                  <input type="radio" name={name} value={o} checked={(answered?.option ?? picked) === o} onChange={() => setPicked(o)} />
                  <span>{line(blocks[o])}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {answered ? (
            <div className="grid gap-3">
              <Why t={t} blocks={whys} id="answer" option={answered.option} right={answered.correct} />
              {!answered.correct && <Why t={t} blocks={whys} id="answer" option={answered.answer} right />}
              <div>
                <p className="el-box-h">{t('eng.ui.daily.explain')}</p>
                <Md text={blocks.explain} />
              </div>
              {daily.streak && (
                <p className="ep-row-sub flex items-center gap-1.5" role="status">
                  <Flame className="size-4" aria-hidden="true" />
                  {t('eng.ui.daily.streak', { current: daily.streak.current, best: daily.streak.best })}
                  {answered.correct ? ` · ${t('eng.ui.daily.xp', { xp: 10 })}` : ''}
                </p>
              )}
              <p className="ep-row-sub">{t('eng.ui.daily.tomorrow')}</p>
            </div>
          ) : user ? (
            <div className="el-actions">
              <Button type="button" className="el-touch" disabled={!picked || busy} onClick={() => void send()}>
                {t('eng.ui.daily.answer')}
              </Button>
              <span className="el-status" role="status">
                {sendFailed ? t('eng.ui.daily.send-failed') : !picked ? t('eng.ui.check.pick-one') : null}
              </span>
            </div>
          ) : (
            <div className="el-actions">
              <Button className="el-touch" render={<Link to="/auth" state={{ from: location }} />}>
                {t('eng.ui.daily.sign-in')}
              </Button>
            </div>
          )}

          {lesson && (
            <Link to={engineeringHref({ lesson })} className="ep-row ep-row-link">
              <span className="ep-state" aria-hidden="true">
                <BookOpen className="size-4" />
              </span>
              <span className="ep-row-q">{t('eng.ui.daily.learn')}</span>
            </Link>
          )}
        </section>
      )}
    </div>
  )
}
