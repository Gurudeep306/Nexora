/*
  The frame of the sign-in and password pages, after Tailark's "Veil" login
  block (github.com/tailark/blocks, MIT): the site's mark and the light/dark
  choice on top, one solid card in the middle, a quiet line at the foot. On a
  wide screen, real lessons from the animation library play beside the card
  (on a phone the form stands alone). It wears the same faint grid as the
  landing page, and nothing moves with the pointer.
*/
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { Moon, ShieldCheck, Sun } from 'lucide-react'
import { LogoMark } from '@/components/brand/Logo'
import { FeatureFx } from '@/components/effects/FeatureFx'
import { useTheme } from '@/context/ThemeContext'
import { LessonLoop } from '@/motion/LessonLoop'
import { binarySearch, bfs, listInsert } from '@/motion/lessons'
import { halfAdder, roundRobin } from '@/motion/lessons-subjects'
import './auth.css'

const SHOW = [roundRobin, binarySearch, listInsert, bfs, halfAdder]

const EASE = [0.16, 1, 0.3, 1] as const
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
  const still = useReducedMotion()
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
        <motion.div
          className="w-full max-w-[408px]"
          initial={still ? { opacity: 0 } : { opacity: 0, y: 14, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <div className="au-card ui-solid">
            <FeatureFx meteors={0} specks={22} />
            <div className="relative">{children}</div>
          </div>
          {below && <div className="mt-6 text-center text-[13.5px] text-text-secondary">{below}</div>}
        </motion.div>
        <motion.aside
          className="au-show ui-solid"
          aria-label="A lesson playing"
          initial={still ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
        >
          <p className="au-show-kicker">Every idea in computer science, set in motion</p>
          <LessonLoop makers={SHOW} maxWidth={560} />
        </motion.aside>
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
