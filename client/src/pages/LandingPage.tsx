import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, CalendarCheck, Check, Moon, RotateCcw, Sun, Timer, TrendingUp, X } from 'lucide-react'
import { LogoMark } from '@/components/brand/Logo'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/sc/accordion'
import { OAUTH_KEY, useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { cn } from '@/lib/utils'
import '@fontsource-variable/jetbrains-mono/wght.css'
import '@/components/landing/landing.css'
import '@/components/landing/home.css'
import { cseItLine, cseItShort, daLine, gateQuestions, lessons, lessonsChapters, subjects } from '@/lib/siteCounts'

/*
 * The public landing page (owner's brief, 2026-12: simple, premium, true).
 *
 * Built from Tailark's "Dusk" marketing blocks (github.com/tailark/blocks,
 * MIT, © 2025 Irung): the hero header, hero section one (a short line, a
 * headline, two actions and the product in a framed window), features one
 * (bento cards with a lead phrase), stats one, FAQs one, call-to-action one
 * and footer one, adapted to the site's tokens and solid boxes. The FAQ is
 * shadcn/ui's Accordion (MIT, components/sc).
 *
 * Owner's call (2026-12): no animation on the first page. The hero frames a
 * still picture of the real product, as Tailark's hero does, and the tour
 * below shows three real screens (public/landing/*.webp, light and dark,
 * captured from the running site with scripts/landing/capture.cjs). Nothing
 * moves on this page.
 *
 * Every word and number is true to the site: the counts come from
 * lib/siteCounts (written by scripts/site/counts.mjs from the question bank,
 * the Courses tree and the judge), each naming its scope. No testimonials or logos of
 * partners until real ones exist.
 */

const CTA = 'Start learning free'
const YEAR = new Date().getFullYear()
const SIGNUP = '/auth?mode=register'

const NAV = [
  { href: '#tour', label: 'Inside' },
  { href: '#more', label: 'Features' },
  { href: '#gate', label: 'GATE CSE' },
  { href: '#faq', label: 'FAQ' },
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
  { q: 'How much of GATE CSE is here?', a: `${cseItLine}, each with a checked solution and its figures, plus notes, practice, timed tests and spaced review. GATE DA has ${daLine} too.` },
  { q: 'Which languages can I code in?', a: 'The judge runs more than 30. Course solutions come in C++, Java, Python, JavaScript and C.' },
  { q: 'Does it work on a phone?', a: 'Yes. Nothing to install; everything runs in the browser. Lessons, practice and GATE work on a phone. Longer code is kinder on a laptop.' },
]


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

/** A real screen of the site, in the mode the visitor is looking at (both are loaded lazily but the hero). */
function Shot({ name, alt, eager }: { name: 'reader' | 'gate' | 'map' | 'engineering'; alt: string; eager?: boolean }) {
  const common = { width: 2400, height: 1500, decoding: 'async' as const, loading: eager ? ('eager' as const) : ('lazy' as const), className: 'lh-shot-img' }
  return (
    <>
      <img {...common} src={`/landing/${name}-light.webp`} alt={alt} data-only="light" fetchPriority={eager ? 'high' : undefined} />
      <img {...common} src={`/landing/${name}-dark.webp`} alt="" aria-hidden="true" data-only="dark" />
    </>
  )
}

/** The picture in a browser frame: three dots and the address it was taken at. */
function Frame({ url, children, className }: { url: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('lh-window ui-solid relative overflow-hidden rounded-2xl bg-bg-surface', className)}>
      <div className="lh-window-bar" aria-hidden="true">
        <span className="lh-dot" />
        <span className="lh-dot" />
        <span className="lh-dot" />
        <span className="lh-url">{url}</span>
      </div>
      <div className="lh-shot">{children}</div>
    </div>
  )
}

function Hero() {
  return (
    <section className="relative pt-28 md:pt-40">
      <div aria-hidden="true" className="lh-hero-grid" />
      <div className="relative mx-auto max-w-6xl px-6 text-center">
        <a href="#tour" className="lh-pill group">
          <span className="text-[13px] font-medium text-text-primary">Free</span>
          <span className="lh-pill-rule" aria-hidden="true" />
          <span className="text-[13px] text-text-secondary">Made in India, for every CS student</span>
          <span className="lh-pill-arrow" aria-hidden="true">
            <span className="flex size-6"><ArrowRight className="m-auto size-3" /></span>
          </span>
        </a>

        <h1 className="mx-auto mt-8 max-w-4xl text-[2.6rem] leading-[1.04] font-medium tracking-[-0.035em] text-balance text-text-primary sm:text-6xl lg:mt-10 xl:text-7xl">
          Computer science, taught the way it should be
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-balance text-text-secondary md:text-lg">
          Lessons that explain every step, past GATE papers with checked solutions, and a real judge for your code. One calm place from your first lesson to the exam hall.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          <Link to={SIGNUP} className="lh-btn lh-btn-ink lh-btn-lg lh-btn-wide">
            {CTA}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <a href="#tour" className="lh-btn lh-btn-ghost lh-btn-lg lh-btn-wide">
            Look inside
          </a>
        </div>
        <p className="mt-4 text-[12.5px] text-text-muted">No card. No install. Works on a phone.</p>
      </div>

      {/* The product, framed (Tailark's masked frame and inner ring), as a still picture. */}
      <div className="relative mx-auto mt-14 max-w-6xl px-3 sm:mt-20 sm:px-6">
        <div className="relative p-2 sm:p-4">
          <div aria-hidden="true" className="lh-frame" />
          <Frame url="nexoraguru.in/courses/os/process-states">
            <Shot name="reader" eager alt="A lesson on process states in the NexoraGuru reader: the chapter list on the left, the lesson in the middle, and its outline on the right." />
          </Frame>
        </div>
      </div>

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

/* ───────────────────────── tour (Tailark content sections, image beside text) ───────────────────────── */

const TOUR: { id: string; kicker: string; title: string; text: string; points: string[]; shot: 'reader' | 'gate' | 'map' | 'engineering'; url: string; alt: string; link: [string, string] }[] = [
  {
    id: 'gate',
    kicker: 'GATE CSE',
    title: 'Every past paper, every answer checked',
    text: 'Practise real questions by subject and topic, see the official key, and read a solution that shows the working.',
    points: [cseItShort, 'Timed tests in an exam-style console', 'Missed questions come back for review'],
    shot: 'gate',
    url: 'nexoraguru.in/gate/practice',
    alt: 'GATE practice: a 2023 question on CPU scheduling and starvation, with the three correct options marked and the solution below.',
    link: ['Open GATE practice', '/gate'],
  },
  {
    id: 'map',
    kicker: 'Courses',
    title: 'One map of the whole subject',
    text: 'Every subject, chapter and lesson on one map, linked by what each needs first. Nothing is locked; your progress lights it up.',
    points: [lessonsChapters, 'Written lessons with checks you answer as you read', 'Pick up where you stopped, on any device'],
    shot: 'map',
    url: 'nexoraguru.in/courses',
    alt: 'The Courses map: subjects such as Data Structures, Discrete Mathematics and Linear Algebra, joined by arrows to what they need first.',
    link: ['See all courses', '/courses'],
  },
  {
    id: 'engineering',
    kicker: 'Nexora Engineering',
    title: 'How software works, shown live',
    text: 'Follow one request from your browser to a server and back. The first page times your own visit, and the lessons run real engines you drive, not videos.',
    points: ['Your own connection, timed as the page opens', 'Send, break and fix it yourself in every lesson', 'Try the first lessons without an account'],
    shot: 'engineering',
    url: 'nexoraguru.in/engineering',
    alt: 'Nexora Engineering: the visit to the page timed live, step by step: the name looked up, the secure connection, the page asked for and drawn, then the path of modules.',
    link: ['Open Nexora Engineering', '/engineering'],
  },
]

function Tour() {
  return (
    <section id="tour" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="max-w-3xl text-4xl leading-[1.08] font-medium tracking-[-0.03em] text-balance text-text-secondary lg:text-5xl">
          <span className="text-text-primary">Built for how you actually study.</span> Read, practise, test yourself, and come back to what you missed.
        </h2>

        <div className="mt-16 grid gap-20 md:mt-24 md:gap-28">
          {TOUR.map((t, k) => (
            <article key={t.id} id={t.id} className={cn('lh-row scroll-mt-24', k % 2 === 1 && 'is-flip')}>
              <div className="lh-row-text">
                <p className="text-[13px] font-medium text-accent-brand">{t.kicker}</p>
                <h3 className="mt-2 text-[28px] leading-tight font-medium tracking-[-0.025em] text-balance text-text-primary md:text-[32px]">{t.title}</h3>
                <p className="mt-4 text-[16px] leading-relaxed text-text-secondary">{t.text}</p>
                <ul className="mt-6 grid gap-2.5">
                  {t.points.map((p) => (
                    <li key={p} className="flex gap-2.5 text-[15px] text-text-secondary">
                      <Check className="mt-1 size-4 shrink-0 text-state-success" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
                <Link to={t.link[1]} className="lh-more">
                  {t.link[0]}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="lh-row-shot">
                <Frame url={t.url}>
                  <Shot name={t.shot} alt={t.alt} />
                </Frame>
              </div>
            </article>
          ))}
        </div>

        <ul id="more" className="mt-24 grid scroll-mt-24 grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 md:mt-32 lg:grid-cols-4">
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
    [gateQuestions, 'past GATE questions (CSE, IT and DA), each with a checked solution'],
    [lessons, `lessons across ${subjects}`],
    ['30+', 'languages on the judge'],
  ]
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="max-w-3xl text-4xl leading-[1.08] font-medium tracking-[-0.03em] text-balance text-text-secondary lg:text-5xl">
          <span className="text-text-primary">Honest numbers.</span> Everything here is on the site today.
        </h2>
        <dl className="mt-16 grid grid-cols-1 gap-10 md:mt-24 md:grid-cols-3 md:gap-12">
          {items.map(([n, t]) => (
            <div key={n} className="lh-stat">
              <dt className="sr-only">{t}</dt>
              <dd className="m-0">
                <span className="block text-5xl font-semibold tracking-[-0.04em] text-text-primary tabular-nums md:text-6xl">{n}</span>
                <span className="mt-3 block text-[15px] text-text-secondary">{t}</span>
              </dd>
            </div>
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
        <h2 className="max-w-sm text-4xl leading-[1.08] font-medium tracking-[-0.03em] text-balance text-text-primary">Questions, answered plainly</h2>
        <div>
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
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── call to action (Tailark CTA one) ───────────────────────── */

function CallToAction() {
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-4xl leading-[1.05] font-medium tracking-[-0.035em] text-balance text-text-primary lg:text-5xl xl:text-6xl">The first idea takes ten minutes</h2>
          <p className="mx-auto mt-5 max-w-xl text-[17px] text-balance text-text-secondary">Pick any subject. Read one lesson. Solve one problem. By then you will know whether this is for you.</p>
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
      </div>
    </section>
  )
}

/* ───────────────────────── footer (Tailark footer one) ───────────────────────── */

function Footer() {
  const cols: { title: string; links: [string, string][] }[] = [
    { title: 'Learn', links: [['Courses', '/courses'], ['Practice', '/problems'], ['Explore', '/explore']] },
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
          <p className="mt-4 max-w-[30ch] text-[14px] leading-relaxed text-text-secondary">Computer science, taught properly. Made in India, for students everywhere.</p>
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
        <Tour />
        <Stats />
        <Faq />
        <CallToAction />
      </main>
      <Footer />
    </div>
  )
}
