/*
  Nexora Ink: the bare frame of every sign-in screen (docs/redesign/06 B0).
  In the landing's look (owner's pick 2026-12-18, Brilliant's style; research in
  docs/redesign/polish/research/landing-signin.md): warm paper, the wordmark top
  left, Light · Dark top right, one centred white card. Either side, on wide
  screens, a lesson card floats and keeps changing: five real lessons in turn, each
  writing its working line by line (owner's ask 2026-12-19: never static, minimal,
  the equations dynamic; LiveLesson.tsx). Narrow screens get one slim strip with
  the newest line under the card. The page is one screen tall and never scrolls
  (docs/redesign/polish/research/signin-motion.md). One footer line. Nothing
  else: no sidebar, top bar, ⌘K, Ask or mic.
*/
import { useEffect, useState, type ReactNode, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '@/context/ThemeContext'
import { MARK_DOT, MARK_G, MARK_N } from '@/components/brand/traversal'
import { LogoMark } from '@/components/brand/Logo'
import { DESKTOP_DOWNLOADS, detectDesktopOs, inDesktopApp, type DesktopOs } from '@/lib/desktopApp'
import { Icon } from '@/components/icon/Icon'
import { CircleAlert, Info } from '@/components/icon/lucide'
import { Backdrop } from '@/pages/landing/Backdrop'
import { LessonStrip, LessonsPause, LiveLesson, LESSON_NAMES } from './LiveLesson'
import './auth-ink.css'
import './live-lesson.css'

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
    <p className="ai-app">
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

/** Two lesson cards floating either side of the form on wide screens, each always playing. */
function Decor({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  return (
    <div className="ai-decor">
      <p className="sr-only">Short lessons play beside the form: {LESSON_NAMES.join(', ')}, each with its working.</p>
      <div className="ai-decor-l">
        <LiveLesson start={0} paused={paused} side="l" />
      </div>
      <div className="ai-decor-r">
        <LiveLesson start={2} paused={paused} side="r" />
        <LessonsPause paused={paused} onToggle={onToggle} />
      </div>
    </div>
  )
}

export function AuthFrame({ children, colophon = true }: { children: ReactNode; colophon?: boolean }) {
  const [paused, setPaused] = useState(false)
  const toggle = () => setPaused((p) => !p)
  return (
    <div className="ai-page">
      <Backdrop />
      <a className="ai-skip" href="#ai-form">
        Skip to sign-in
      </a>
      <header className="ai-top">
        <Link to="/" className="ai-wordmark" aria-label="NexoraGuru home">
          <LogoMark size={22} />
          <span>NexoraGuru</span>
        </Link>
        <ModeSwitch />
      </header>
      <main className="ai-body">
        {colophon && <Decor paused={paused} onToggle={toggle} />}
        <div className="ai-col" id="ai-form">
          {children}
        </div>
        {colophon && (
          <div className="ai-strip">
            <LessonStrip paused={paused} />
            <LessonsPause paused={paused} onToggle={toggle} />
          </div>
        )}
      </main>
      <footer className="ai-foot">
        <p>Passwords are stored hashed. Reset links work once and expire in 30 minutes.</p>
        {colophon && <AppLinks />}
      </footer>
    </div>
  )
}

/**
 * The mark, written once per browser session (owner's yes, OWNER-REVIEW 27); drawn at first paint
 * under reduced motion. The form is usable from the start. (The hairline that once ran from the
 * mark to the first field read as a broken box and is gone, 2026-12-18.)
 */
export function Signature(_props: { to?: RefObject<HTMLElement | null> }) {
  const [draw] = useState(firstSignature)
  return (
    <span className="ai-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" width={44} height={44} className={draw ? 'ai-sign' : undefined} style={{ overflow: 'visible' }}>
        <path d={MARK_N} pathLength={1} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" style={{ ['--draw-at' as string]: '0ms', ['--draw-d' as string]: '380ms' }} />
        <path d={MARK_G} pathLength={1} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" style={{ ['--draw-at' as string]: '380ms', ['--draw-d' as string]: '440ms' }} />
        <circle cx={MARK_DOT[0]} cy={MARK_DOT[1]} r={1.5} fill="var(--stop)" />
      </svg>
    </span>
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
