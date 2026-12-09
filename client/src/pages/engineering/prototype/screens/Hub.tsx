/*
  The hub, /engineering (PRESENTATION.md §3): the visitor's own request first,
  then the path, then where to continue. Phone: hops and stations run down the
  page; laptop: across. One primary action: "Follow your request".
*/
import { useState } from 'react'
import { ArrowRight, CircleCheck, FlaskConical, Hammer, MessagesSquare, RefreshCw, User } from 'lucide-react'
import { Button } from '@/components/sc/button'
import { ACTORS } from '@/engineering/views/grammar'
import { HOPS, PATH } from '../data'

export function Hub() {
  const [picked, setPicked] = useState(2)
  const hop = HOPS[picked]
  const total = HOPS.reduce((s, h) => s + (h.ms ?? 0), 0)
  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <p className="ep-kicker">Nexora Engineering</p>
        <h2 className="ep-title">How software really works, shown live on your own connection.</h2>
      </header>

      {/* The live panel: this page's own request, hop by hop. */}
      <section className="ep-box" aria-labelledby="ep-live">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="ep-live" className="ep-h2">
            Your visit to this page, just now
          </h3>
          <span className="ep-label">
            <i aria-hidden="true" />
            Live
          </span>
        </div>
        <p className="ep-sample mt-1">Sample timings. The real panel measures your own request.</p>
        <ol className="ep-hops list-none p-0 m-0">
          {HOPS.map((h, i) => {
            const Icon = h.from === 'you' ? User : ACTORS[h.from].icon
            return (
              <li key={h.label} className="contents">
              <button type="button" className="ep-hop" aria-pressed={i === picked} onClick={() => setPicked(i)}>
                <span className="ep-hop-icon" aria-hidden="true">
                  <Icon className="size-4.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold text-text-primary">{h.label}</span>
                  <span className="ep-hop-detail block">{h.detail}</span>
                </span>
                <span className="ep-hop-ms">{h.ms === null ? '' : `${h.ms} ms`}</span>
              </button>
              </li>
            )
          })}
        </ol>
        <div className="mt-3 rounded-xl bg-[color-mix(in_oklch,var(--color-text-primary)_4%,transparent)] p-3 text-[14px] leading-relaxed text-text-secondary" aria-live="polite">
          <strong className="text-text-primary">{hop.label}.</strong> {hop.detail}
          {hop.ms !== null && <> took {hop.ms} ms of the {total} ms in all.</>}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button size="lg" className="ep-touch">
            Follow your request
            <ArrowRight data-icon="inline-end" />
          </Button>
          <Button size="lg" variant="ghost" className="ep-touch">
            <RefreshCw data-icon="inline-start" />
            Make a fresh connection
          </Button>
          <Button size="lg" variant="ghost" className="ep-touch">
            What if…
          </Button>
        </div>
      </section>

      <div className="ep-hub-cols">
        {/* The path: the course as one request's journey, each module a station. */}
        <section className="ep-box" aria-labelledby="ep-path">
          <h3 id="ep-path" className="ep-h2">
            The path
          </h3>
          <p className="ep-sample mt-1">One request's journey. Each station is a module. Sample progress.</p>
          <ol className="ep-path">
            {PATH.map((s) => {
              const state = s.done >= 1 ? 'done' : s.done > 0 ? 'going' : 'new'
              return (
                <li key={s.slug}>
                  <a href={`?screen=module`} className="ep-station" data-state={state}>
                    <span className="ep-dot" aria-hidden="true">
                      {state === 'done' ? <CircleCheck className="size-4" /> : s.module}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-medium">{s.title}</span>
                      <span className="ep-station-meta block">
                        {state === 'done' ? 'Done' : state === 'going' ? `${Math.round(s.done * 100)}% done` : (s.note ?? `Module ${s.module}`)}
                      </span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
        </section>

        <aside className="grid gap-4" aria-label="Where to go next">
          <a href="?screen=lesson" className="ep-box block">
            <p className="ep-kicker">Continue</p>
            <p className="mt-1 text-[16px] font-semibold text-text-primary">
              <span className="ep-row-id mr-2">02-03</span>PUT, PATCH or POST?
            </p>
          </a>
          <nav className="ep-box grid gap-1 !p-2" aria-label="More of the course">
            {[
              { href: '?screen=interview', icon: MessagesSquare, label: 'Interview practice', sub: 'Every drill, by topic' },
              { href: '?screen=build', icon: Hammer, label: 'Build', sub: 'Your own product, step by step' },
              { href: '?screen=states', icon: FlaskConical, label: 'Labs', sub: 'The tools on their own' },
            ].map((l) => (
              <a key={l.label} href={l.href} className="flex min-h-12 items-center gap-3 rounded-[10px] px-2 hover:bg-[color-mix(in_oklch,var(--color-text-primary)_5%,transparent)]">
                <span className="ep-hop-icon" aria-hidden="true">
                  <l.icon className="size-4.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium text-text-primary">{l.label}</span>
                  <span className="block text-[13px] text-text-muted">{l.sub}</span>
                </span>
              </a>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  )
}
