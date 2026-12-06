import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, BookOpenText, CalendarCheck, Check, Code2, Layers, Moon, Network, RotateCcw, Sun, Timer, TrendingUp, X } from 'lucide-react'
import { LogoMark } from '@/components/brand/Logo'
import { LessonPreview } from '@/components/landing/LessonPreview'
import { SchedulerPreview } from '@/components/landing/SchedulerPreview'
import { GraphPreview } from '@/components/landing/GraphPreview'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/sc/accordion'
import { BlurFade } from '@/components/sc/blur-fade'
import { FeatureFx } from '@/components/effects/FeatureFx'
import { OAUTH_KEY, useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { cn } from '@/lib/utils'
import '@fontsource-variable/jetbrains-mono/wght.css'
import '@/components/landing/landing.css'
import '@/components/landing/home.css'

/*
 * The public landing page (owner's brief, 2026-12: simple, premium, true).
 *
 * Built from Tailark's "Dusk" marketing blocks (github.com/tailark/blocks,
 * MIT, © 2025 Irung): the hero header, hero section one (a short line, a
 * headline, two actions and the product in a framed window), features one
 * (bento cards with a lead phrase), stats one, FAQs one, call-to-action one
 * and footer one, adapted to the site's tokens and solid boxes. The FAQ is
 * shadcn/ui's Accordion and the reveal is Magic UI's BlurFade (both MIT,
 * components/sc). The window plays the site's own lesson animations.
 *
 * Every word and number is true to the site: 3,987 GATE questions from 54
 * papers (1991-2026, src/gate/questions.json), 69 subject maps
 * (content/nexus), a judge in 30+ languages. No testimonials or logos of
 * partners until real ones exist.
 */

const CTA = 'Start learning free'
const YEAR = new Date().getFullYear()
const SIGNUP = '/auth?mode=register'

const NAV = [
  { href: '#see', label: 'See it move' },
  { href: '#features', label: 'Features' },
  { href: '#gate', label: 'GATE CSE' },
  { href: '#faq', label: 'FAQ' },
]

const SPECIMENS = [
  { id: 'search', title: 'Binary search', subject: 'Algorithms', Comp: LessonPreview },
  { id: 'sched', title: 'Round-robin', subject: 'Operating systems', Comp: SchedulerPreview },
  { id: 'bfs', title: 'Breadth-first search', subject: 'Graph theory', Comp: GraphPreview },
]

const SOURCES = ['Codeforces', 'CodeChef', 'AtCoder', 'LeetCode', 'SPOJ', 'Project Euler']

const POINTS: { icon: ReactNode; lead: string; text: string }[] = [
  { icon: <RotateCcw />, lead: 'Spaced review.', text: 'Questions you missed come back until they stick.' },
  { icon: <Timer />, lead: 'Timed tests.', text: 'A console that behaves like exam day.' },
  { icon: <CalendarCheck />, lead: 'A question a day.', text: 'One GATE question daily, with a leaderboard.' },
  { icon: <TrendingUp />, lead: 'Eleven levels.', text: 'XP and streaks, from Bit to ∞ Overflow.' },
]

const FAQ: { q: string; a: string }[] = [
  { q: 'Is NexoraGuru free?', a: 'Yes. Lessons, problems, the judge and the GATE papers cost nothing, and signing up needs no card.' },
  { q: 'Who is it for?', a: 'Anyone learning computer science in India: first-years meeting pointers for the first time, final-years preparing for placements, GATE aspirants, and contest regulars who want to understand what they already use.' },
  { q: 'How much of GATE CSE is here?', a: '3,987 questions from 54 papers, 1991 to 2026, each with a checked solution and its figures, plus notes, practice, timed tests and spaced review.' },
  { q: 'Which languages can I code in?', a: 'The judge runs more than 30. Course solutions come in C++, Java, Python, JavaScript and C.' },
  { q: 'Does it work on a phone?', a: 'Yes. Nothing to install; everything runs in the browser. Lessons, practice and GATE work on a phone. Longer code is kinder on a laptop.' },
]

const EASE = [0.16, 1, 0.3, 1] as const

/* ───────────────────────── header (Tailark hero header) ───────────────────────── */

function ModeSwitch({ className }: { className?: string }) {
  const { preferredMode, setAppearance } = useTheme()
  return (
    <div role="radiogroup" aria-label="Appearance" className={cn('lh-mode', className)}>
      {(['light', 'dark'] as const).map((m) => (
        <button key={m} type="button" role="radio" aria-checked={preferredMode === m} aria-label={m === 'light' ? 'Light' : 'Dark'} title={m === 'light' ? 'Light' : 'Dark'} onClick={() => setAppearance(m)} className="lh-mode-opt">
          {m === 'light' ? <Sun className="size-3.5" aria-hidden="true" /> : <Moon className="size-3.5" aria-hidden="true" />}
        </button>
      ))}
    </div>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    let raf = 0
    const on = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        setScrolled(window.scrollY > 8)
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      window.removeEventListener('scroll', on)
      cancelAnimationFrame(raf)
    }
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.documentElement.classList.add('overflow-hidden')
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.classList.remove('overflow-hidden')
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header>
      <nav aria-label="Main" data-state={open ? 'open' : undefined} className={cn('lh-nav fixed inset-x-0 top-0 z-50', (scrolled || open) && 'is-scrolled')}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
          <Link to="/" aria-label="NexoraGuru home" className="flex items-center gap-2.5 !no-underline">
            <LogoMark size={22} interactive />
            <span className="text-[15px] font-semibold tracking-tight text-text-primary">NexoraGuru</span>
          </Link>

          <ul className="absolute inset-x-0 mx-auto hidden w-fit gap-8 text-sm lg:flex">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="lh-link">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-3 lg:flex">
            <ModeSwitch />
            <Link to="/auth" className="lh-btn lh-btn-ghost">
              Sign in
            </Link>
            <Link to={SIGNUP} className="lh-btn lh-btn-ink">
              Start learning
            </Link>
          </div>

          <button type="button" className="relative grid size-10 place-items-center text-text-primary lg:hidden" aria-expanded={open} aria-controls="lh-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
            {open ? <X className="size-5" aria-hidden="true" /> : <span aria-hidden="true" className="flex w-[18px] flex-col gap-[6px]"><span className="h-0.5 rounded-full bg-current" /><span className="h-0.5 rounded-full bg-current" /></span>}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div id="lh-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="lh-menu flex flex-col px-6 pt-4 pb-8 lg:hidden">
              <ul className="flex flex-col">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <a href={n.href} onClick={() => setOpen(false)} className="block py-3 text-2xl font-medium tracking-tight text-text-primary">
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-text-secondary">Appearance</span>
                  <ModeSwitch />
                </div>
                <Link to="/auth" className="lh-btn lh-btn-ghost lh-btn-lg w-full" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
                <Link to={SIGNUP} className="lh-btn lh-btn-ink lh-btn-lg w-full" onClick={() => setOpen(false)}>
                  {CTA}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}

/* ───────────────────────── hero (Tailark hero section one) ───────────────────────── */

function Specimens() {
  const [tab, setTab] = useState(0)
  const { Comp } = SPECIMENS[tab]
  return (
    <div>
      <div className="lh-tabs" role="tablist" aria-label="Choose a lesson">
        {SPECIMENS.map((sp, k) => (
          <button key={sp.id} type="button" role="tab" id={`lh-tab-${sp.id}`} aria-selected={tab === k} aria-controls="lh-panel" className="lh-tab" onClick={() => setTab(k)}>
            <span className="block text-[13.5px] font-medium">{sp.title}</span>
            <span className="block text-[12px] text-text-muted">{sp.subject}</span>
          </button>
        ))}
      </div>
      <div id="lh-panel" role="tabpanel" aria-labelledby={`lh-tab-${SPECIMENS[tab].id}`} className="mt-6 md:mt-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3, ease: EASE }}>
            <Comp />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function Hero() {
  const still = useReducedMotion()
  const rise = (delay: number) => (still ? {} : { initial: { opacity: 0, y: 14, filter: 'blur(6px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, transition: { duration: 0.7, delay, ease: EASE } })
  return (
    <section className="relative pt-28 md:pt-40">
      <div aria-hidden="true" className="lh-hero-grid" />
      <div className="relative mx-auto max-w-6xl px-6 text-center">
        <motion.div {...rise(0)}>
          <a href="#see" className="lh-pill group">
            <span className="text-[13px] font-medium text-text-primary">Free</span>
            <span className="lh-pill-rule" aria-hidden="true" />
            <span className="text-[13px] text-text-secondary">Made in India, for every CS student</span>
            <span className="lh-pill-arrow" aria-hidden="true">
              <span className="flex w-12 -translate-x-1/2 transition-transform duration-500 ease-out group-hover:translate-x-0">
                <span className="flex size-6"><ArrowRight className="m-auto size-3" /></span>
                <span className="flex size-6"><ArrowRight className="m-auto size-3" /></span>
              </span>
            </span>
          </a>
        </motion.div>

        <motion.h1 {...rise(0.08)} className="mx-auto mt-8 max-w-4xl text-[2.6rem] leading-[1.04] font-medium tracking-[-0.035em] text-balance text-text-primary sm:text-6xl lg:mt-10 xl:text-7xl">
          Every idea in computer science, set in motion
        </motion.h1>
        <motion.p {...rise(0.16)} className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-balance text-text-secondary md:text-lg">
          Watch each idea unfold step by step until it clicks. Then build it, test it against a real judge, and carry it into GATE, interviews and contests.
        </motion.p>

        <motion.div {...rise(0.24)} className="mt-8 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          <Link to={SIGNUP} className="lh-btn lh-btn-ink lh-btn-lg lh-btn-wide">
            {CTA}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <a href="#see" className="lh-btn lh-btn-ghost lh-btn-lg lh-btn-wide">
            See it move
          </a>
        </motion.div>
        <motion.p {...rise(0.3)} className="mt-4 text-[12.5px] text-text-muted">
          No card. No install. Works on a phone.
        </motion.p>
      </div>

      {/* The product, framed (Tailark's masked frame and inner ring). */}
      <motion.div {...(still ? {} : { initial: { opacity: 0, y: 40 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, delay: 0.36, ease: EASE } })} id="see" className="relative mx-auto mt-14 max-w-6xl scroll-mt-24 px-3 sm:mt-20 sm:px-6">
        <div className="relative p-2 sm:p-4">
          <div aria-hidden="true" className="lh-frame" />
          <div className="lh-window ed-specimen ui-solid relative overflow-hidden rounded-2xl bg-bg-surface">
            <FeatureFx meteors={3} specks={36} />
            <div className="relative flex items-center gap-1.5 px-4 py-3 sm:px-5" aria-hidden="true">
              <span className="lh-dot" />
              <span className="lh-dot" />
              <span className="lh-dot" />
              <span className="ml-3 truncate text-[12px] text-text-muted">nexoraguru.in/learn</span>
            </div>
            <div className="relative px-4 pt-2 pb-6 sm:px-8 sm:pb-8 md:px-12 md:pb-10">
              <Specimens />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Logo cloud, as words: where the practice problems come from. */}
      <div className="mx-auto mt-16 max-w-5xl px-6 pb-8 md:mt-20">
        <p className="text-center text-[13px] text-text-muted">Practice problems from</p>
        <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {SOURCES.map((s) => (
            <li key={s} className="lh-source">
              {s}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ───────────────────────── features (Tailark features one) ───────────────────────── */

function Lead({ lead, children }: { lead: string; children: ReactNode }) {
  return (
    <p className="max-w-sm text-[17px] leading-snug font-medium text-text-secondary">
      <span className="text-text-primary">{lead}</span> {children}
    </p>
  )
}

/** A sorted row with the pointer walking to the middle: what a lesson looks like. */
function LessonArt() {
  const cells = [3, 8, 12, 19, 23, 31, 40]
  return (
    <div aria-hidden="true" className="lh-art-lesson">
      <div className="flex justify-center gap-1.5">
        {cells.map((n, k) => (
          <span key={n} className={cn('lh-cell', k === 3 && 'is-mid', k > 3 && 'is-out')}>
            {n}
          </span>
        ))}
      </div>
      <div className="lh-ptrs">
        <span>lo</span>
        <span className="is-mid">mid</span>
        <span>hi</span>
      </div>
      <p className="mt-5 text-center text-[13px] text-text-secondary">19 is too small. Everything left of it goes too.</p>
    </div>
  )
}

/** The judge: a real kind of run, tests passing one by one. */
function JudgeArt() {
  const tests = [
    ['Sample 1', '3 ms'],
    ['Sample 2', '4 ms'],
    ['Hidden 1', '11 ms'],
    ['Hidden 2', '18 ms'],
  ]
  return (
    <div aria-hidden="true" className="lh-art-judge">
      <div className="lh-code">
        <div className="lh-code-bar">
          <span className="lh-chip is-on">C++</span>
          <span className="lh-chip">Python</span>
          <span className="lh-chip">Java</span>
          <span className="lh-chip">Rust</span>
          <span className="lh-chip">Go</span>
          <span className="ml-auto text-[11px] text-text-muted">30+ languages</span>
        </div>
        <pre className="lh-pre">
          <code>
            <span className="t-k">int</span> lo = <span className="t-n">0</span>, hi = n - <span className="t-n">1</span>;{'\n'}
            <span className="t-k">while</span> (lo &lt;= hi) {'{'}
            {'\n'}
            {'  '}
            <span className="t-k">int</span> mid = lo + (hi - lo) / <span className="t-n">2</span>;{'\n'}
            {'  '}
            <span className="t-k">if</span> (a[mid] == x) <span className="t-k">return</span> mid;{'\n'}
            {'  '}a[mid] &lt; x ? lo = mid + <span className="t-n">1</span> : hi = mid - <span className="t-n">1</span>;{'\n'}
            {'}'}
          </code>
        </pre>
      </div>
      <ul className="lh-tests">
        {tests.map(([name, ms], k) => (
          <li key={name} style={{ ['--k' as string]: k }}>
            <Check className="size-3.5 text-state-success" />
            <span className="flex-1">{name}</span>
            <span className="tabular-nums text-text-muted">{ms}</span>
          </li>
        ))}
        <li className="lh-verdict" style={{ ['--k' as string]: 4 }}>
          Accepted
        </li>
      </ul>
    </div>
  )
}

/** A real GATE question (GATE CSE 2016, set 1, Q22), answered. */
function GateArt() {
  const opts = [
    ['A', 'Atomicity'],
    ['B', 'Consistency'],
    ['C', 'Isolation'],
    ['D', 'Deadlock-freedom'],
  ]
  return (
    <div aria-hidden="true" className="lh-art-gate">
      <p className="text-[11.5px] text-text-muted">GATE CSE 2016 · Set 1 · Q22 · 1 mark</p>
      <p className="mt-2 text-[13.5px] leading-snug text-text-primary">Which one of the following is NOT a part of the ACID properties of database transactions?</p>
      <ul className="mt-3 grid gap-1.5">
        {opts.map(([l, t]) => (
          <li key={l} className={cn('lh-opt', l === 'D' && 'is-right')}>
            <span className="lh-opt-l">{l}</span>
            {t}
            {l === 'D' && <Check className="ml-auto size-3.5" />}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** A subject as a radial tree: mastery lights the branches you finished. */
function NexusArt() {
  const R = [
    { x: 50, y: 50, r: 7, on: 2 },
    { x: 22, y: 30, r: 4.5, on: 2 },
    { x: 78, y: 28, r: 4.5, on: 1 },
    { x: 80, y: 72, r: 4.5, on: 0 },
    { x: 24, y: 74, r: 4.5, on: 2 },
    { x: 8, y: 16, r: 2.6, on: 2 },
    { x: 30, y: 10, r: 2.6, on: 1 },
    { x: 94, y: 14, r: 2.6, on: 0 },
    { x: 96, y: 44, r: 2.6, on: 1 },
    { x: 95, y: 88, r: 2.6, on: 0 },
    { x: 64, y: 94, r: 2.6, on: 0 },
    { x: 8, y: 90, r: 2.6, on: 2 },
    { x: 6, y: 56, r: 2.6, on: 1 },
  ]
  const E = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [2, 7], [2, 8], [3, 9], [3, 10], [4, 11], [4, 12]]
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="lh-art-nexus">
      {E.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={R[a].x} y1={R[a].y} x2={R[b].x} y2={R[b].y} className={cn('lh-edge', R[b].on === 2 && 'is-on')} />
      ))}
      {R.map((n, k) => (
        <circle key={k} cx={n.x} cy={n.y} r={n.r} className={cn('lh-node', n.on === 2 && 'is-on', n.on === 1 && 'is-half')} />
      ))}
    </svg>
  )
}

function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <BlurFade inView>
          <h2 className="max-w-3xl text-4xl leading-[1.08] font-medium tracking-[-0.03em] text-balance text-text-secondary lg:text-5xl">
            <span className="text-text-primary">Watch it, then build it.</span> One place from the first lesson to the exam hall.
          </h2>
        </BlurFade>

        <div className="mt-10 grid grid-cols-1 gap-3 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
          <BlurFade inView delay={0.05} className="lh-card ui-solid">
            <div className="p-7 md:p-8">
              <Lead lead="Lessons that move.">Every step animated, with the derivation, the proof and code in five languages.</Lead>
            </div>
            <div className="px-7 pb-8 md:px-8">
              <LessonArt />
            </div>
            <Link to="/courses" className="lh-card-link">
              <BookOpenText className="size-4" aria-hidden="true" /> Courses
            </Link>
          </BlurFade>

          <BlurFade inView delay={0.1} className="lh-card ui-solid lg:col-span-2">
            <div className="p-7 md:p-8">
              <Lead lead="A real judge.">Problems from six sites, run on real tests in more than thirty languages.</Lead>
            </div>
            <div className="px-4 pb-8 sm:px-7 md:px-8">
              <JudgeArt />
            </div>
            <Link to="/problems" className="lh-card-link">
              <Code2 className="size-4" aria-hidden="true" /> Practice
            </Link>
          </BlurFade>

          <BlurFade inView delay={0.05} className="lh-card ui-solid lg:col-span-2">
            <div className="grid h-full gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <div className="p-7 md:p-8">
                <Lead lead="Sixty-nine subjects, one map.">Each subject is a tree of ideas. Mastery is worked out from the lessons you finish and the questions you solve.</Lead>
                <ul className="lh-legend" aria-label="Map key">
                  <li><span className="lh-key is-on" aria-hidden="true" /> Mastered</li>
                  <li><span className="lh-key is-half" aria-hidden="true" /> Learning</li>
                  <li><span className="lh-key" aria-hidden="true" /> Not yet</li>
                </ul>
              </div>
              <div className="flex items-center justify-center px-7 pb-8 md:py-8 md:pr-10">
                <NexusArt />
              </div>
            </div>
            <Link to="/nexus" className="lh-card-link">
              <Network className="size-4" aria-hidden="true" /> Nexus
            </Link>
          </BlurFade>

          <BlurFade inView delay={0.1} className="lh-card ui-solid">
            <div className="p-7 md:p-8">
              <Lead lead="GATE, paper by paper.">Real questions with checked solutions.</Lead>
            </div>
            <div className="px-7 pb-8 md:px-8">
              <GateArt />
            </div>
            <Link to="/gate" className="lh-card-link">
              <Layers className="size-4" aria-hidden="true" /> GATE CSE
            </Link>
          </BlurFade>
        </div>

        <ul className="mt-12 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 md:mt-16 lg:mt-20 lg:grid-cols-4">
          {POINTS.map((p) => (
            <li key={p.lead} className="max-w-xs text-[15px] leading-relaxed text-balance text-text-secondary">
              <span className="font-medium text-text-primary">
                <span className="lh-point-icon" aria-hidden="true">
                  {p.icon}
                </span>{' '}
                {p.lead}
              </span>{' '}
              {p.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ───────────────────────── stats (Tailark stats one) ───────────────────────── */

function Stats() {
  const items = [
    ['3,987', 'past GATE questions, each with a checked solution'],
    ['54', 'papers, from 1991 to 2026'],
    ['30+', 'languages on the judge'],
  ]
  return (
    <section id="gate" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <BlurFade inView>
          <h2 className="max-w-3xl text-4xl leading-[1.08] font-medium tracking-[-0.03em] text-balance text-text-secondary lg:text-5xl">
            <span className="text-text-primary">GATE CSE, complete.</span> Thirty-five years of papers, every answer checked against the official key.
          </h2>
        </BlurFade>
        <dl className="mt-16 grid grid-cols-1 gap-10 md:mt-24 md:grid-cols-3 md:gap-12">
          {items.map(([n, t], k) => (
            <BlurFade key={n} inView delay={0.06 * k} className="lh-stat">
              <dt className="sr-only">{t}</dt>
              <dd className="m-0">
                <span className="block text-5xl font-semibold tracking-[-0.04em] text-text-primary tabular-nums md:text-6xl">{n}</span>
                <span className="mt-3 block text-[15px] text-text-secondary">{t}</span>
              </dd>
            </BlurFade>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* ───────────────────────── FAQ (Tailark FAQs one) ───────────────────────── */

function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 md:grid-cols-2 md:gap-6">
        <BlurFade inView>
          <h2 className="max-w-sm text-4xl leading-[1.08] font-medium tracking-[-0.03em] text-balance text-text-primary">Questions, answered plainly</h2>
        </BlurFade>
        <BlurFade inView delay={0.06}>
          <Accordion className="lh-faq">
            {FAQ.map((f, k) => (
              <AccordionItem key={f.q} value={`q${k}`} className="lh-faq-item">
                <AccordionTrigger className="cursor-pointer py-4 text-[15.5px] text-text-primary hover:no-underline">{f.q}</AccordionTrigger>
                <AccordionContent>
                  <p className="pb-2 text-[15px] leading-relaxed text-text-secondary">{f.a}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </BlurFade>
      </div>
    </section>
  )
}

/* ───────────────────────── call to action (Tailark CTA one) ───────────────────────── */

function CallToAction() {
  return (
    <section className="py-20 md:py-28">
      <BlurFade inView className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-4xl leading-[1.05] font-medium tracking-[-0.035em] text-balance text-text-primary lg:text-5xl xl:text-6xl">The first idea takes ten minutes</h2>
          <p className="mx-auto mt-5 max-w-xl text-[17px] text-balance text-text-secondary">Pick any subject. Watch one thing move. Solve one problem. By then you will know whether this is for you.</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            <Link to={SIGNUP} className="lh-btn lh-btn-ink lh-btn-lg">
              {CTA}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link to="/auth" className="lh-btn lh-btn-ghost lh-btn-lg lh-btn-wide">
              I have an account
            </Link>
          </div>
        </div>
      </BlurFade>
    </section>
  )
}

/* ───────────────────────── footer (Tailark footer one) ───────────────────────── */

function Footer() {
  const cols: { title: string; links: [string, string][] }[] = [
    { title: 'Learn', links: [['Courses', '/courses'], ['Nexus', '/nexus'], ['Practice', '/problems']] },
    { title: 'GATE CSE', links: [['Past papers', '/gate'], ['Notes', '/courses'], ['Tests', '/gate']] },
    { title: 'Account', links: [['Sign in', '/auth'], ['Create an account', SIGNUP]] },
  ]
  return (
    <footer className="lh-footer">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-16 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
        <div>
          <Link to="/" aria-label="NexoraGuru home" className="flex w-fit items-center gap-2.5 !no-underline">
            <LogoMark size={20} />
            <span className="text-[15px] font-semibold tracking-tight text-text-primary">NexoraGuru</span>
          </Link>
          <p className="mt-4 max-w-[30ch] text-[14px] leading-relaxed text-text-secondary">Computer science, set in motion. Made in India, for students everywhere.</p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="text-[13px] font-medium text-text-primary">{c.title}</p>
            <ul className="mt-4 grid gap-2.5">
              {c.links.map(([label, to]) => (
                <li key={label}>
                  <Link to={to} className="lh-link text-[14px]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="lh-footer-rule mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6">
        <p className="text-[12.5px] text-text-muted">© {YEAR} NexoraGuru</p>
        <ModeSwitch />
      </div>
    </footer>
  )
}

export default function LandingPage() {
  const { user, loading, oauthPending } = useAuth()
  // Signed-in people normally go straight to the app; "/?preview" shows them the public page.
  const [params] = useSearchParams()
  const preview = params.has('preview')

  if (!loading && user && !preview) return <Navigate to="/hub" replace />
  // GitHub/Google callbacks land on "/": send them on to finish sign-in.
  let oauthReturn = false
  try {
    oauthReturn = !!sessionStorage.getItem(OAUTH_KEY)
  } catch {
    /* storage blocked */
  }
  if (!preview && (oauthPending || oauthReturn)) return <Navigate to="/auth" replace />

  return (
    <div className="lh min-h-dvh bg-bg-app text-text-primary">
      <a href="#main" className="lh-btn lh-btn-ink sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60]">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Features />
        <Stats />
        <Faq />
        <CallToAction />
      </main>
      <Footer />
    </div>
  )
}
