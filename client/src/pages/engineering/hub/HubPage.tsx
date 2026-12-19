/*
  The hub, /engineering (phase P30; PRESENTATION.md §3, design/README.md
  "hub"): the visitor's own request first, then the path of every module in
  the order of study, then where to continue and the ways in. One primary
  action: "Follow your request" for someone new (lesson 00-01, once it is
  published), "Continue" for someone returning.
*/
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, CircleCheck, FlaskConical, Hammer, MessagesSquare } from 'lucide-react'
import { Button } from '@/components/sc/button'
import type { Translator } from '@/engineering/i18n/t'
import { engineeringHref } from '../href'
import { LivePanel } from './LivePanel'
import { type NextStep } from './curriculum'
import { primaryOf } from './primary'
import { StationMeta } from './StationMeta'
import { useCourse } from './useCourse'
import '../ep.css'

export default function HubPage() {
  const { t, stations, next, loading } = useCourse()
  const primary = primaryOf(t, next, stations)
  return (
    <div className="ep mx-auto w-full max-w-6xl px-4 pt-6">
      <header className="grid gap-2">
        <p className="ep-kicker">{t('eng.ui.home.title')}</p>
        <h1 className="ep-title">{t('eng.ui.hub.title')}</h1>
      </header>

      <LivePanel
        t={t}
        primary={
          primary && (
            <Button size="lg" className="ep-touch" render={<Link to={primary.href} />}>
              {primary.label}
              <ArrowRight data-icon="inline-end" />
            </Button>
          )
        }
      />

      <div className="ep-hub-cols">
        <section className="ep-box" aria-labelledby="ep-path">
          <h2 id="ep-path" className="ep-h2">
            {t('eng.ui.hub.path.title')}
          </h2>
          <p className="ep-sample mt-1">{t('eng.ui.hub.path.lead')}</p>
          <ol className="ep-path" aria-busy={loading}>
            {stations.map((s) => (
              <li key={s.module.id}>
                <Link to={s.href} className="ep-station" data-state={s.state === 'caught-up' ? 'going' : s.state}>
                  <span className="ep-dot" aria-hidden="true">
                    {s.state === 'done' ? <CircleCheck className="size-4" /> : s.module.n}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-medium">
                      <span className="sr-only">{t('eng.ui.module.kicker', { n: s.module.n })}: </span>
                      {s.module.title}
                    </span>
                    <span className="ep-station-meta block">
                      <StationMeta t={t} s={s} />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <aside className="grid gap-4" aria-label={t('eng.ui.hub.aside')}>
          <ContinueBox t={t} next={next} />
          <nav className="ep-box grid gap-1 !p-2" aria-label={t('eng.ui.hub.more')}>
            {[
              { to: engineeringHref({ module: 'daily' }), icon: CalendarCheck, label: t('eng.ui.daily.title'), sub: t('eng.ui.hub.daily.sub') },
              { to: engineeringHref({ module: 'interview' }), icon: MessagesSquare, label: t('eng.ui.hub.interview'), sub: t('eng.ui.hub.interview.sub') },
              { to: engineeringHref({ module: '14-build' }), icon: Hammer, label: t('eng.ui.hub.build'), sub: t('eng.ui.hub.build.sub') },
              { to: engineeringHref({ module: 'labs' }), icon: FlaskConical, label: t('eng.ui.hub.labs'), sub: t('eng.ui.hub.labs.sub') },
            ].map((l) => (
              <Link key={l.to} to={l.to} className="ep-way">
                <span className="ep-hop-icon" aria-hidden="true">
                  <l.icon className="size-4.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium text-text-primary">{l.label}</span>
                  <span className="block text-[13px] text-text-muted">{l.sub}</span>
                </span>
              </Link>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  )
}

function ContinueBox({ t, next }: { t: Translator; next: NextStep }) {
  if (next.kind === 'none')
    return (
      <div className="ep-box">
        <p className="ep-kicker">{t('eng.ui.hub.next.title')}</p>
        <p className="mt-1 text-[15px] text-text-secondary">{t('eng.ui.hub.next.none')}</p>
      </div>
    )
  if (next.kind === 'caught-up')
    return (
      <div className="ep-box">
        <p className="ep-kicker">{t('eng.ui.hub.next.title')}</p>
        <p className="mt-1 text-[15px] text-text-secondary">{t('eng.ui.hub.next.caught-up', { coming: next.coming })}</p>
      </div>
    )
  return (
    <Link to={next.lesson.href!} className="ep-box block">
      <p className="ep-kicker">{t(next.kind === 'continue' ? 'eng.ui.hub.next.continue' : 'eng.ui.hub.next.title')}</p>
      <p className="mt-1 text-[16px] font-semibold text-text-primary">
        <span className="ep-row-id mr-2">{next.lesson.id}</span>
        {next.lesson.question}
      </p>
      <p className="ep-row-sub">{next.station.module.title}</p>
    </Link>
  )
}
