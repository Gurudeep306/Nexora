/*
  The frame of the sign-in and password pages, after Tailark's "Veil" login
  block (github.com/tailark/blocks, MIT): the site's mark and the light/dark
  choice on top, one solid card in the middle, a quiet line at the foot. On a
  wide screen a still panel sits beside the card: three true lines about the
  site, a small "Get the app" capsule (Mac and Windows downloads) and a real
  screen of it (on a phone the form stands alone). It wears
  the same faint grid as the landing page, and nothing on it moves (owner's
  call, 2026-12).
*/
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { ArrowDown, Check, Moon, ShieldCheck, Sun } from 'lucide-react'
import { LogoMark } from '@/components/brand/Logo'
import { useTheme } from '@/context/ThemeContext'
import { DESKTOP_DOWNLOADS, detectDesktopOs, inDesktopApp, type DesktopOs } from '@/lib/desktopApp'
import { gateQuestions, lessonsLine } from '@/lib/siteCounts'
import './auth.css'

/** True of the site today: the numbers come from lib/siteCounts, like the landing page's. */
const POINTS = [`${gateQuestions} past GATE questions with checked solutions`, lessonsLine, 'A judge that runs more than 30 languages']

const YEAR = new Date().getFullYear()

/** Light or dark: the only two choices (owner's choice, 2026-12). */
export function ModeChoice() {
  const { preferredMode, setAppearance } = useTheme()
  return (
    <div className="au-mode" role="radiogroup" aria-label="Appearance">
      {(['light', 'dark'] as const).map((m) => (
        <button key={m} type="button" role="radio" aria-checked={preferredMode === m} onClick={() => setAppearance(m)} className="au-mode-opt">
          {m === 'light' ? <Sun className="size-3.5" aria-hidden="true" /> : <Moon className="size-3.5" aria-hidden="true" />}
          {m === 'light' ? 'Light' : 'Dark'}
        </button>
      ))}
    </div>
  )
}

const APPS: { os: DesktopOs; name: string; tip: string }[] = [
  { os: 'mac', name: 'Mac', tip: 'NexoraGuru.dmg · macOS 11 or later, Apple chip or Intel. First open: System Settings → Privacy & Security → Open Anyway.' },
  { os: 'windows', name: 'Windows', tip: 'NexoraGuru-setup.exe · Windows 10 or 11. If Windows warns: More info → Run anyway.' },
]

/**
  "Get the app": one small capsule, the visitor's own computer first. Quiet on
  purpose: the page's one main button stays Sign in. Not shown inside the app.
*/
function GetTheApp() {
  const mine = useMemo(() => detectDesktopOs(), [])
  const apps = useMemo(() => [...APPS].sort((a, b) => Number(b.os === mine) - Number(a.os === mine)), [mine])
  if (inDesktopApp()) return null
  return (
    <div className="au-app">
      <span className="au-app-label">Get the app</span>
      <span className="au-app-pill ui-solid">
        {apps.map((a, i) => (
          <a key={a.os} href={DESKTOP_DOWNLOADS[a.os]} className="au-app-seg" data-mine={a.os === mine || undefined} title={a.tip} aria-label={`Download NexoraGuru for ${a.name}`}>
            {i === 0 && <ArrowDown className="size-3.5" aria-hidden="true" />}
            {a.name}
          </a>
        ))}
      </span>
      <span className="au-app-note">Free · updates itself</span>
    </div>
  )
}

export function AuthShell({ children, below }: { children: ReactNode; below?: ReactNode }) {
  return (
    <div className="au-root">
      <div className="au-grid" aria-hidden="true" />
      <header className="au-top">
        <Link to="/" className="flex items-center gap-2.5 !no-underline" aria-label="NexoraGuru home">
          <LogoMark size={22} interactive />
          <span className="text-[15px] font-semibold tracking-tight text-text-primary">NexoraGuru</span>
        </Link>
        <ModeChoice />
      </header>

      <main className="au-main">
        <div className="au-split">
        <div className="w-full max-w-[408px]">
          <div className="au-card ui-solid">
            <div className="relative">{children}</div>
          </div>
          {below && <div className="mt-6 text-center text-[13.5px] text-text-secondary">{below}</div>}
        </div>
        <aside className="au-show" aria-label="About NexoraGuru">
          <p className="au-show-title">Computer science, taught the way it should be</p>
          <ul className="au-show-points">
            {POINTS.map((p) => (
              <li key={p}>
                <Check className="size-4 shrink-0 text-state-success" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
          <GetTheApp />
          <div className="au-show-shot ui-solid" aria-hidden="true">
            <img src="/landing/gate-light.webp" alt="" width={2400} height={1500} loading="lazy" decoding="async" data-only="light" />
            <img src="/landing/gate-dark.webp" alt="" width={2400} height={1500} loading="lazy" decoding="async" data-only="dark" />
          </div>
        </aside>
        </div>
      </main>

      <footer className="au-foot">
        <span>© {YEAR} NexoraGuru</span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3.5" aria-hidden="true" /> Passwords are hashed; links work once
        </span>
      </footer>
    </div>
  )
}

/** Mark, title and one line under it: the head of every card. */
export function CardHead({ title, lead }: { title: string; lead?: ReactNode }) {
  return (
    <div>
      <span className="au-mark" aria-hidden="true">
        <LogoMark size={26} />
      </span>
      <h1 className="au-title">{title}</h1>
      {lead && <p className="au-lead">{lead}</p>}
    </div>
  )
}
