/*
  The hub's live panel (phase P30; PRESENTATION.md §3, FEATURES.md B13): the
  learner's own request, hop by hop, measured by their own browser, with what
  was negotiated, their browser's TLS hello when the lab can read it, a fresh
  connection on request, and "What if…" beside it. Every number is real and
  labelled Live; "What if…" is the one model, labelled Model.

  Each part says plainly when it cannot run (the lab resting, the hello
  reader not set up yet): the panel never shows a number it did not measure.
*/
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AppWindow, Globe, Lock, Paintbrush, RefreshCw, Search, User } from 'lucide-react'
import { Button } from '@/components/sc/button'
import type { EngineEvent } from '@/engineering/contracts'
import type { Translator } from '@/engineering/i18n/t'
import { phasesOf, type NetTiming, type TimingEntry } from '@/engineering/engines/wire/core/timing'
import { SCENARIOS, whatIf } from '@/engineering/engines/wire/core/whatif'
import { lookup, measure, panel as readPanel, readHello, type HelloData, type Panel } from '@/engineering/engines/wire/live'
import { inDesktopApp } from '@/lib/desktopApp'
import { visitOf, type Hop, type HopId, type Visit } from './visit'
import { inkOn, useInk } from '@/lib/ink'
import { Dropdown } from '@/components/sc/dropdown'

/* Nexora Ink: text takes the ep-i-* classes (ep.css, under :root[data-ui='ink']); the old look keeps its own.
   Each panel subscribes with useInk(), so it re-renders when the switch flips. */
const tx = (ink: string, old: string) => (inkOn() ? ink : old)

const ICONS: Record<HopId, typeof User> = { you: User, dns: Search, connect: Lock, http: AppWindow, drawn: Paintbrush }

/** This page's own load, as the browser measured it (null when the browser gives no entry). */
function pageVisit(tlsVersion: string | null): Visit | null {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (!nav) return null
  const timing = phasesOf(nav as unknown as TimingEntry, 'browser')
  if (!timing) return null
  const fcp = performance.getEntriesByName('first-contentful-paint')[0]
  return visitOf(timing, { firstPaint: fcp ? fcp.startTime : null, responseEnd: nav.responseEnd, tlsVersion, what: 'page' })
}

/** Milliseconds as people read them: one decimal under 10 ms (a local hop is 0.4 ms, not 0). */
const fmt = (ms: number | null | undefined) => (ms == null ? '' : ms < 10 ? `${ms.toFixed(1)} ms` : `${Math.round(ms)} ms`)

export function LivePanel({ t, primary }: { t: Translator; primary: ReactNode }) {
  useInk()
  const [info, setInfo] = useState<Panel | null>(null)
  const [visit, setVisit] = useState<{ v: Visit; timing: NetTiming | null; fresh: boolean } | null>(null)
  const [failed, setFailed] = useState(false)
  const [picked, setPicked] = useState<HopId>('connect')
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState<'whatif' | 'hello' | 'dns' | null>(null)
  const app = inDesktopApp()

  useEffect(() => {
    const ac = new AbortController()
    let live = true
    ;(async () => {
      const p = await readPanel(ac.signal).catch(() => null)
      if (!live) return
      setInfo(p)
      const tlsVersion = p?.connection.tlsVersion ?? null
      if (!app) {
        // the page itself: the browser measured it as it loaded
        const v = pageVisit(tlsVersion)
        const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
        if (v) return setVisit({ v, timing: nav ? phasesOf(nav as unknown as TimingEntry, 'browser') : null, fresh: false })
      }
      // the desktop app (R34), or a browser without Navigation Timing: a direct request to the lab
      try {
        const timing = await measure({ signal: ac.signal })
        if (live) setVisit({ v: visitOf(timing, { tlsVersion, what: 'lab' }), timing, fresh: false })
      } catch {
        if (live) setFailed(true)
      }
    })()
    return () => {
      live = false
      ac.abort()
    }
  }, [app])

  const freshConnection = async () => {
    setBusy(true)
    try {
      const timing = await measure({ fresh: true })
      setVisit({ v: visitOf(timing, { tlsVersion: info?.connection.tlsVersion ?? null, what: 'lab' }), timing, fresh: true })
      setPicked('dns')
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  const v = visit?.v
  const hop = v?.hops.find((h) => h.id === picked) ?? v?.hops[2]
  const source = !v ? '' : visit!.fresh ? t('eng.ui.hub.live.fresh-measured') : v.what === 'lab' ? (app ? t('eng.ui.hub.live.app-measured') : t('eng.ui.hub.live.lab-measured')) : t('eng.ui.hub.live.page-measured')

  return (
    <section className="ep-box" aria-labelledby="ep-live">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="ep-live" className="ep-h2">
          {t('eng.ui.hub.live.title')}
        </h2>
        <span className="ep-label">
          <i aria-hidden="true" />
          {t('eng.ui.label.live')}
        </span>
      </div>
      <p className="ep-sample mt-1">{source || t('eng.ui.hub.live.measuring')}</p>

      {failed && !v ? (
        <p className={tx('ep-i-note mt-3', 'mt-3 text-[14px] text-text-secondary')} role="status">
          {t('eng.ui.hub.live.failed')}
        </p>
      ) : !v ? (
        <ol className="ep-hops m-0 list-none p-0" aria-busy="true" aria-label={t('eng.ui.hub.live.measuring')}>
          {[0, 1, 2, 3, 4].map((i) => (
            <li key={i} className="ep-hop ep-skeleton" aria-hidden="true" />
          ))}
        </ol>
      ) : (
        <>
          <ol className="ep-hops m-0 list-none p-0">
            {v.hops.map((h) => {
              const Icon = ICONS[h.id]
              return (
                <li key={h.id} className="contents">
                  <button type="button" className="ep-hop" aria-pressed={h.id === hop?.id} onClick={() => setPicked(h.id)}>
                    <span className="ep-hop-icon" aria-hidden="true">
                      <Icon className="size-4.5" />
                    </span>
                    <span className="min-w-0">
                      <span className={tx('ep-i-hop-name block', 'block text-[15px] font-semibold text-text-primary')}>{hopName(t, h)}</span>
                      <span className="ep-hop-detail block">{t(`eng.ui.hub.hop.${h.id}.line`)}</span>
                    </span>
                    <span className="ep-hop-ms">{fmt(h.ms)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          {hop && (
            <div className="ep-hop-why" aria-live="polite">
              <strong className={tx('ep-i-strong', 'text-text-primary')}>{hopName(t, hop)}.</strong> {hopWhy(t, hop, v)}
            </div>
          )}
          {v.reused && <p className="ep-hop-why">{t('eng.ui.hub.live.reused')}</p>}
        </>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {primary}
        {info?.probes.fresh === 'live' && (
          <Button size="lg" variant="ghost" className="ep-touch" onClick={freshConnection} disabled={busy}>
            <RefreshCw data-icon="inline-start" />
            {t('eng.ui.hub.live.fresh')}
          </Button>
        )}
        {visit?.timing && (
          <Button size="lg" variant="ghost" className="ep-touch" aria-expanded={open === 'whatif'} onClick={() => setOpen(open === 'whatif' ? null : 'whatif')}>
            {t('eng.ui.hub.whatif.open')}
          </Button>
        )}
        {info && info.probes.hello !== 'model' && (
          <Button size="lg" variant="ghost" className="ep-touch" aria-expanded={open === 'hello'} onClick={() => setOpen(open === 'hello' ? null : 'hello')}>
            {t('eng.ui.hub.hello.open')}
          </Button>
        )}
        {info?.probes.dns === 'live' && (
          <Button size="lg" variant="ghost" className="ep-touch" aria-expanded={open === 'dns'} onClick={() => setOpen(open === 'dns' ? null : 'dns')}>
            <Globe data-icon="inline-start" />
            {t('eng.ui.hub.dns.open')}
          </Button>
        )}
      </div>

      {open === 'whatif' && visit?.timing && <WhatIfPanel t={t} timing={visit.timing} tlsVersion={info?.connection.tlsVersion ?? null} />}
      {open === 'hello' && info && <HelloPanel t={t} info={info} />}
      {open === 'dns' && <DnsLookup t={t} defaultName="nexoraguru.in" />}
    </section>
  )
}

function hopName(t: Translator, h: Hop): string {
  if (h.id === 'connect' && h.version) return h.version
  if (h.id === 'http' && h.version) return h.version
  return t(`eng.ui.hub.hop.${h.id}.name`)
}

/** The same precision as the tiles: one decimal under 10 ms. */
const ms1 = (x: number | null | undefined) => (x == null ? 0 : x < 10 ? Math.round(x * 10) / 10 : Math.round(x))

function hopWhy(t: Translator, h: Hop, v: Visit): string {
  const share = { ms: ms1(h.ms), total: ms1(v.total) }
  switch (h.id) {
    case 'you':
      return t('eng.ui.hub.hop.you.why')
    case 'dns':
      return h.ms ? t('eng.ui.hub.hop.dns.why', share) : t('eng.ui.hub.hop.dns.cached')
    case 'connect':
      return h.ms ? t('eng.ui.hub.hop.connect.why', { ...share, tcp: ms1(h.tcp), tls: ms1(h.tls) }) : t('eng.ui.hub.hop.connect.reused')
    case 'http':
      return t('eng.ui.hub.hop.http.why', { ...share, wait: ms1(h.wait), download: ms1(h.download) })
    case 'drawn':
      return t('eng.ui.hub.hop.drawn.why', share)
  }
}

/* ---------------------------------------------------------------- What if… */

function WhatIfPanel({ t, timing, tlsVersion }: { t: Translator; timing: NetTiming; tlsVersion: string | null }) {
  useInk()
  const [lookupMs, setLookupMs] = useState<number | undefined>(undefined)
  const [lookingUp, setLookingUp] = useState(false)
  const worlds = useMemo(() => SCENARIOS.map((s) => whatIf(s, { a: timing, tlsVersion, lookupMs })), [timing, tlsVersion, lookupMs])
  const host = (() => {
    try {
      return new URL(timing.url).hostname
    } catch {
      return 'nexoraguru.in'
    }
  })()
  const runLookup = async () => {
    setLookingUp(true)
    try {
      const events = await lookup(host, 'A', () => {})
      const done = events.find((e) => e.kind === 'dns.done')
      if (done) setLookupMs(Number((done.data as { ms: number }).ms))
    } catch {
      /* the lookup said why in the DNS panel; here it simply stays unavailable */
    } finally {
      setLookingUp(false)
    }
  }
  return (
    <div className="ep-sub mt-4" aria-label={t('eng.ui.hub.whatif.title')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className={tx('ep-i-h3', 'text-[15px] font-semibold text-text-primary')}>{t('eng.ui.hub.whatif.title')}</h3>
        <span className="ep-label" data-kind="model">
          <i aria-hidden="true" />
          {t('eng.ui.label.model')}
        </span>
      </div>
      <p className="ep-sample mt-1">{t('eng.ui.hub.whatif.lead')}</p>
      <ul className="ep-rows mt-2">
        {worlds.map((w) => (
          <li key={w.scenario}>
            <div className="ep-world">
              <span className="min-w-0">
                <span className="ep-row-q block">{t(`eng.ui.hub.whatif.${w.scenario}`, w.assumptions)}</span>
                <span className="ep-row-sub block">{w.available ? t(`eng.ui.hub.whatif.${w.scenario}.how`, w.assumptions) : t('eng.ui.hub.whatif.cold-dns.need')}</span>
                <span className="ep-row-sub block">{w.rules.map((r) => t(`eng.rule.${r}`)).join(' ')}</span>
              </span>
              {w.available ? (
                <span className="ep-world-ms" aria-label={t('eng.ui.hub.whatif.pair', { a: Math.round(w.a.total), b: Math.round(w.b.total) })}>
                  <span>{fmt(w.a.total)}</span>
                  <span aria-hidden="true">→</span>
                  <strong>{fmt(w.b.total)}</strong>
                </span>
              ) : (
                <Button variant="outline" className="ep-touch" onClick={runLookup} disabled={lookingUp}>
                  {t('eng.ui.hub.whatif.cold-dns.run')}
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------ the TLS hello */

function HelloPanel({ t, info }: { t: Translator; info: Panel }) {
  useInk()
  const [hello, setHello] = useState<HelloData | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (info.probes.hello !== 'live' || !info.helloUrl) return
    const ac = new AbortController()
    readHello(info.helloUrl, ac.signal).then(
      (h) => setHello(h.data),
      () => setFailed(true),
    )
    return () => ac.abort()
  }, [info])
  const c = info.connection
  return (
    <div className="ep-sub mt-4" aria-label={t('eng.ui.hub.hello.title')}>
      <h3 className={tx('ep-i-h3', 'text-[15px] font-semibold text-text-primary')}>{t('eng.ui.hub.hello.title')}</h3>
      {info.probes.hello === 'caddy' ? (
        <>
          <p className="ep-sample mt-1">{t('eng.ui.hub.hello.caddy')}</p>
          <dl className="ep-facts mt-2">
            <Fact k={t('eng.ui.hub.hello.tls')} v={c.tlsVersion} />
            <Fact k={t('eng.ui.hub.hello.cipher')} v={c.cipher} />
            <Fact k={t('eng.ui.hub.hello.alpn')} v={c.alpn} />
          </dl>
        </>
      ) : failed ? (
        <p className={tx('ep-i-note mt-2', 'mt-2 text-[14px] text-text-secondary')}>{t('eng.ui.hub.hello.failed')}</p>
      ) : !hello ? (
        <p className="ep-sample mt-1" aria-busy="true">
          {t('eng.ui.hub.hello.reading')}
        </p>
      ) : (
        <>
          <p className="ep-sample mt-1">{t('eng.ui.hub.hello.lead', { bytes: hello.bytes })}</p>
          <dl className="ep-facts mt-2">
            <Fact k={t('eng.ui.hub.hello.versions')} v={hello.versions.join(', ')} />
            <Fact k={t('eng.ui.hub.hello.suites')} v={hello.cipherSuites.join(', ')} />
            <Fact k={t('eng.ui.hub.hello.groups')} v={hello.groups.join(', ')} />
            <Fact k={t('eng.ui.hub.hello.shares')} v={hello.keyShares.join(', ')} />
            <Fact k={t('eng.ui.hub.hello.alpn')} v={hello.alpn.join(', ')} />
            <Fact k={t('eng.ui.hub.hello.sni')} v={hello.serverName ?? null} />
            <Fact k={t('eng.ui.hub.hello.agreed')} v={[hello.tlsVersion, hello.cipher, hello.negotiatedAlpn].filter(Boolean).join(' · ') || null} />
          </dl>
        </>
      )}
    </div>
  )
}

function Fact({ k, v }: { k: string; v: string | null | undefined }) {
  if (!v) return null
  return (
    <div className="ep-fact">
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  )
}

/* -------------------------------------------------------- DNS, step by step */

/** The live lookup as a list of what happened, line by line (each line is its event's step-list sentence). */
export function DnsLookup({ t, defaultName, level = 3 }: { t: Translator; defaultName: string; level?: 2 | 3 }) {
  useInk()
  const H = level === 2 ? 'h2' : 'h3'
  const [name, setName] = useState(defaultName)
  const [type, setType] = useState('A')
  const [events, setEvents] = useState<EngineEvent[]>([])
  const [error, setError] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const ac = useRef<AbortController | null>(null)
  useEffect(() => () => ac.current?.abort(), [])
  const run = async () => {
    ac.current?.abort()
    ac.current = new AbortController()
    setEvents([])
    setError(null)
    setRunning(true)
    try {
      await lookup(name.trim(), type, (e) => setEvents((list) => [...list, e]), ac.current.signal)
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError((e as Error).message)
    } finally {
      setRunning(false)
    }
  }
  const done = events.find((e) => e.kind === 'dns.done')
  return (
    <div className="ep-sub mt-4" aria-label={t('eng.ui.hub.dns.title')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <H className={level === 2 ? 'ep-h2' : tx('ep-i-h3', 'text-[15px] font-semibold text-text-primary')}>{t('eng.ui.hub.dns.title')}</H>
        <span className="ep-label">
          <i aria-hidden="true" />
          {t('eng.ui.label.live')}
        </span>
      </div>
      <p className="ep-sample mt-1">{t('eng.ui.hub.dns.lead')}</p>
      <form
        className="ep-dns-form mt-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (!running) void run()
        }}
      >
        <label className="grid min-w-0 gap-1">
          <span className={tx('ep-i-label', 'text-[13px] text-text-muted')}>{t('eng.ui.hub.dns.name')}</span>
          <input className="ep-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" spellCheck={false} inputMode="url" maxLength={253} />
        </label>
        <label className="grid gap-1">
          <span className={tx('ep-i-label', 'text-[13px] text-text-muted')}>{t('eng.ui.hub.dns.type')}</span>
          <Dropdown value={type} onChange={(e) => setType(e.target.value)}>
            {['A', 'AAAA', 'NS', 'CNAME', 'MX', 'TXT', 'SOA', 'CAA', 'HTTPS'].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </Dropdown>
        </label>
        <Button type="submit" variant="outline" className="ep-touch self-end" disabled={running || !name.trim()}>
          {running ? t('eng.ui.hub.dns.running') : t('eng.ui.hub.dns.run')}
        </Button>
      </form>
      {error && (
        <p className={tx('ep-i-note mt-3', 'mt-3 text-[14px] text-text-secondary')} role="alert">
          {error}
        </p>
      )}
      {events.length > 0 && (
        <ol className="ep-steps-list mt-3" aria-live="polite">
          {events.map((e) => (
            <li key={e.seq} data-kind={e.kind} data-depth={(e.data as { depth?: number }).depth ?? 0}>
              <span className="ep-row-id">{(e.t / 1000).toFixed(0)} ms</span>
              <span>{t(`eng.event.${e.kind}`, e.data as Record<string, unknown>)}</span>
            </li>
          ))}
        </ol>
      )}
      {done && (done.data as { ok: boolean }).ok && (
        <p className="ep-hop-why">
          {(done.data as { records: { type: string; data: Record<string, unknown> }[] }).records
            .map((r) => `${r.type} ${String(r.data.address ?? r.data.target ?? r.data.exchange ?? (r.data.strings as string[] | undefined)?.join(' ') ?? JSON.stringify(r.data))}`)
            .join(' · ')}
        </p>
      )}
    </div>
  )
}
