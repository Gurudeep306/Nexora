/*
  The frame of the sign-in and password pages, after Tailark's "Veil" login
  block (github.com/tailark/blocks, MIT): the site's mark and the light/dark
  choice on top, one solid card in the middle, a quiet line at the foot. On a
  wide screen a still panel sits beside the card: three true lines about the
  site and a real screen of it (on a phone the form stands alone). It wears
  the same faint grid as the landing page, and nothing on it moves (owner's
  call, 2026-12).
*/
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Moon, ShieldCheck, Sun } from 'lucide-react'
import { LogoMark } from '@/components/brand/Logo'
import { useTheme } from '@/context/ThemeContext'
import './auth.css'

/** True of the site today (the same numbers as the landing page). */
const POINTS = ['3,987 past GATE questions with checked solutions', '1,394 lessons across 65 subjects', 'A judge that runs more than 30 languages']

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
