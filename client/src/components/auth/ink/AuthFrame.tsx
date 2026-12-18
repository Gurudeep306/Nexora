/*
  Nexora Ink: the bare frame of every sign-in screen (docs/redesign/06 B0).
  The wordmark top left, Light · Dark top right, the form column, empty paper
  on the right with a small colophon, and one footer line. Nothing else:
  no sidebar, top bar, ⌘K, Ask or mic.
*/
import { gateQuestions, SITE_COUNTS } from '@/lib/siteCounts'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '@/context/ThemeContext'
import { MARK_DOT, MARK_G, MARK_N } from '@/components/brand/traversal'
import { DESKTOP_DOWNLOADS, detectDesktopOs, inDesktopApp, type DesktopOs } from '@/lib/desktopApp'
import { Icon } from '@/components/icon/Icon'
import { CircleAlert, Info } from '@/components/icon/lucide'
import './auth-ink.css'

const SIGNED_KEY = 'nexora:signed'

/** True the first time this browser session shows the signature; later screens show it drawn. */
function firstSignature(): boolean {
  try {
    if (sessionStorage.getItem(SIGNED_KEY)) return false
    sessionStorage.setItem(SIGNED_KEY, '1')
    return true
  } catch {
    return false
  }
}

function ModeSwitch() {
  const { mode, setAppearance } = useTheme()
  return (
    <div className="ai-modes" role="radiogroup" aria-label="Appearance">
      {(['light', 'dark'] as const).map((m) => (
        <button key={m} type="button" role="radio" aria-checked={mode === m} className="ai-mode" onClick={() => setAppearance(m)}>
          {m === 'light' ? 'Light' : 'Dark'}
        </button>
      ))}
    </div>
  )
}

/** "Get the app for Mac · Windows": the visitor's own computer first; hidden on phones and inside the app. */
function AppLinks() {
  if (inDesktopApp()) return null
  const first = detectDesktopOs() ?? 'mac'
  const order: DesktopOs[] = first === 'windows' ? ['windows', 'mac'] : ['mac', 'windows']
  return (
    <p>
      Get the app for{' '}
      {order.map((os, i) => (
        <span key={os}>
          {i > 0 && ' · '}
          <a href={DESKTOP_DOWNLOADS[os]}>{os === 'mac' ? 'Mac' : 'Windows'}</a>
        </span>
      ))}
    </p>
  )
}

export function AuthFrame({ children, colophon = true }: { children: ReactNode; colophon?: boolean }) {
  return (
    <div className="ai-page">
      <a className="ai-skip" href="#ai-form">
        Skip to sign-in
      </a>
      <header className="ai-top">
        <Link to="/" className="ai-wordmark" aria-label="NexoraGuru home">
          NexoraGuru
        </Link>
        <ModeSwitch />
      </header>
      <main className="ai-body">
        <div className="ai-col" id="ai-form">
          {children}
        </div>
        {colophon && (
          <aside className="ai-aside" aria-label="About NexoraGuru">
            {/* The real product, still (nothing moves on sign-in): GATE practice, in the page's mode. */}
            <figure className="ai-show">
              <img className="ai-show-img" data-for="dark" src="/landing/gate-ink-dark.webp" width={2400} height={1500} alt="" loading="lazy" decoding="async" />
              <img className="ai-show-img" data-for="light" src="/landing/gate-ink-light.webp" width={2400} height={1500} alt="" loading="lazy" decoding="async" />
              <figcaption className="sr-only">A GATE past question in NexoraGuru, with its answer checked and the solution open.</figcaption>
            </figure>
            <p className="ai-show-line">Computer science, drawn one line at a time.</p>
            <ul className="ai-facts">
              <li>
                <span className="ai-fact-n">{gateQuestions}</span>
                <span className="ai-fact-l">GATE questions with solutions</span>
              </li>
              <li>
                <span className="ai-fact-n">{SITE_COUNTS.gate.all.papers}</span>
                <span className="ai-fact-l">
                  papers, {SITE_COUNTS.gate.all.from}–{SITE_COUNTS.gate.all.to}
                </span>
              </li>
              <li>
                <span className="ai-fact-n">{SITE_COUNTS.courses.subjects}</span>
                <span className="ai-fact-l">subjects, every idea animated</span>
              </li>
            </ul>
            <AppLinks />
          </aside>
        )}
      </main>
      <footer className="ai-foot">
        <p>Passwords are stored hashed. Reset links work once and expire in 30 minutes.</p>
      </footer>
    </div>
  )
}

/**
 * The mark, written once per browser session (owner's yes, OWNER-REVIEW 27), and a hairline that
 * runs from the G's bar to the end of the first field. Everything is still afterwards; under
 * reduced motion it is drawn at first paint. The form is usable from the start (the drawing sits
 * behind it and takes no pointer events).
 */
export function Signature({ to }: { to?: RefObject<HTMLElement | null> }) {
  const [draw] = useState(firstSignature)
  const markRef = useRef<HTMLSpanElement>(null)
  const [path, setPath] = useState<string | null>(null)

  useLayoutEffect(() => {
    const mark = markRef.current
    const col = mark?.closest('.ai-col') as HTMLElement | null
    if (!mark || !col || !to) return
    const measure = () => {
      const field = to.current
      if (!field) return setPath(null)
      const c = col.getBoundingClientRect()
      const m = mark.getBoundingClientRect()
      const f = field.getBoundingClientRect()
      const phone = window.matchMedia('(max-width: 639px)').matches
      if (phone) {
        // A straight line down the gutter, from under the mark to the field's line.
        const x = -10
        setPath(`M ${x} ${m.bottom - c.top + 6} V ${f.bottom - c.top}`)
        return
      }
      // From the G's bar (its right edge, two thirds down), right past the column, then down to the field's end.
      const startX = m.right - c.left + 6
      const startY = m.top - c.top + m.height * (MARK_DOT[1] / 32)
      const edge = c.width + 24
      const endY = f.bottom - c.top
      setPath(`M ${startX} ${startY} H ${edge} V ${endY} H ${f.right - c.left}`)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(col)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [to])

  return (
    <>
      {path && (
        <svg className="ai-connector" aria-hidden="true" data-draw={draw || undefined}>
          <path d={path} pathLength={1} style={{ ['--draw-at' as string]: '820ms', ['--draw-d' as string]: '280ms' }} />
        </svg>
      )}
      <span ref={markRef} className="ai-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width={48} height={48} className={draw ? 'ai-sign' : undefined} style={{ overflow: 'visible' }}>
          <path d={MARK_N} pathLength={1} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" style={{ ['--draw-at' as string]: '0ms', ['--draw-d' as string]: '380ms' }} />
          <path d={MARK_G} pathLength={1} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" style={{ ['--draw-at' as string]: '380ms', ['--draw-d' as string]: '440ms' }} />
          <circle cx={MARK_DOT[0]} cy={MARK_DOT[1]} r={1.5} fill="var(--stop)" />
        </svg>
      </span>
    </>
  )
}

/** The title with the vermilion stop as its full stop. `placed` plays the stop once (success). */
export function AuthTitle({ children, placed, id }: { children: ReactNode; placed?: boolean; id?: string }) {
  return (
    <h1 className="ai-title" id={id}>
      {children}
      <span className="ai-stop" aria-hidden="true" data-placed={placed || undefined} />
    </h1>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <div className="ai-note" role="status">
      <Icon icon={Info} size={16} />
      <span>{children}</span>
    </div>
  )
}

export function FormError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p className="ai-error" id={id} role="alert">
      <Icon icon={CircleAlert} size={16} />
      <span>{children}</span>
    </p>
  )
}

/** The one primary button; while busy it keeps its width and shows a spinner after the label. */
export function PrimaryButton({ busy, children, disabled, type = 'submit', onClick }: { busy?: boolean; children: ReactNode; disabled?: boolean; type?: 'submit' | 'button'; onClick?: () => void }) {
  return (
    <button type={type} className="ai-primary" disabled={disabled} aria-busy={busy || undefined} onClick={onClick}>
      {children}
      {busy && <span className="ai-spin" aria-hidden="true" />}
    </button>
  )
}

/** Seconds left until `until` (ms), ticking each second; 0 when it has passed. */
export function useSecondsLeft(until: number | null): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!until) return
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [until])
  return until ? Math.max(0, Math.ceil((until - now) / 1000)) : 0
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** A countdown read out politely every 15 seconds (the visible number ticks every second). */
export function Countdown({ seconds }: { seconds: number }) {
  return (
    <>
      <span className="ai-tnum" aria-hidden="true">
        {clock(seconds)}
      </span>
      <span className="sr-only" aria-live="polite">
        {seconds % 15 === 0 || seconds <= 0 ? clock(seconds) : ''}
      </span>
    </>
  )
}
