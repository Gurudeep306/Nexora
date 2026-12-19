/*
  The landing (/), in the style the owner chose on 2026-12-18 from six real premium
  sites: Brilliant's. Warm paper, a floating pill nav, a large serif promise, a chunky
  green button, and a fan of real lesson cards that move; then a "see it work" panel
  with tabs, feature rows on soft tinted panels, topics by tab, a band for India,
  questions, and a closing call to action. Rich motion, all of it CSS or a single
  small state machine, paused off screen and still under reduced motion. Research:
  docs/redesign/polish/research/landing-signin.md. Every number comes from lib/siteCounts.
*/
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LogoMark } from '@/components/brand/Logo'
import { Icon } from '@/components/icon/Icon'
import { ArrowRight, Check, ChevronDown, Code, Languages, Menu, Smartphone, Sparkles, X } from '@/components/icon/lucide'
import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion'
import { FAQ } from '@/components/landing/faq'
import { useTheme } from '@/context/ThemeContext'
import { DESKTOP_DOWNLOADS, detectDesktopOs, inDesktopApp } from '@/lib/desktopApp'
import { gateQuestions, lessons, SITE_COUNTS } from '@/lib/siteCounts'
import { Backdrop } from './Backdrop'
import { ArtBfs, ArtGateQ, ArtRr, ArtStack, CardFan, LessonCard } from './cards'
import { useOnScreen } from './useOnScreen'
import '@/components/landing/ink/landing-ink.css'

const LessonDemo = lazy(() => import('./LessonDemo'))

const SIGNUP = '/auth?mode=register'
// Nexora Engineering's published pilot lesson opens without an account.
const SAMPLE_LESSON = '/engineering/02-01-refresh-warning'
const G = SITE_COUNTS.gate.all
const C = SITE_COUNTS.courses
// Subjects with written lessons; the rest say Soon (owner, 2026-12-18: nothing made up).
const READY = new Set<string>(C.readyIds)
const LANGS = `${Math.floor(SITE_COUNTS.judge.languages / 10) * 10}+`

const NAV = [
  { href: '#see', label: 'How it works' },
  { href: '#gate', label: 'GATE' },
  { href: '#topics', label: 'Topics' },
  { href: '#faq', label: 'Questions' },
]

function Stop() {
  return <span className="li-stop" aria-hidden="true" />
}

function ModeSwitch() {
  const { mode, setAppearance } = useTheme()
  return (
    <div role="radiogroup" aria-label="Appearance" className="li-modes">
      {(['light', 'dark'] as const).map((m) => (
        <button key={m} type="button" role="radio" aria-checked={mode === m} className="li-mode" onClick={() => setAppearance(m)}>
          {m === 'light' ? 'Light' : 'Dark'}
        </button>
      ))}
    </div>
  )
}

function Nav() {
  const sentinel = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const menuBtn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const el = sentinel.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuBtn.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <>
      <div ref={sentinel} className="li-sentinel" aria-hidden="true" />
      <header className="li-nav" data-scrolled={scrolled || undefined}>
        <div className="li-nav-pill">
          <Link to="/" className="li-wordmark" aria-label="NexoraGuru home">
            <LogoMark size={22} />
            <span>NexoraGuru</span>
          </Link>
          <nav aria-label="Main" className="li-nav-links">
            {NAV.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <div className="li-nav-end">
            <span className="li-nav-mode">
              <ModeSwitch />
            </span>
            <Link to="/auth" className="li-nav-signin">
              Sign in
            </Link>
            <Link to={SIGNUP} className="li-btn li-btn-sm">
              Start free
            </Link>
            <button ref={menuBtn} type="button" className="li-menu" aria-expanded={open} aria-controls="li-menu" aria-label={open ? 'Close menu' : 'Menu'} onClick={() => setOpen((o) => !o)}>
              <Icon icon={open ? X : Menu} size={20} />
            </button>
          </div>
        </div>
        {open && (
          <div id="li-menu" className="li-drawer">
            <nav aria-label="Menu">
              {NAV.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              ))}
              <Link to="/courses" onClick={() => setOpen(false)}>
                Courses
              </Link>
              <Link to="/auth" onClick={() => setOpen(false)}>
                Sign in
              </Link>
              <ModeSwitch />
            </nav>
          </div>
        )}
      </header>
    </>
  )
}

function Hero() {
  return (
    <section className="li-hero" aria-labelledby="li-h1">
      <Backdrop className="li-bd" />
      <div className="li-wrap li-hero-text">
        <h1 id="li-h1" className="li-display">
          Computer science, drawn one line at a time
          <Stop />
        </h1>
        <p className="li-deck">Every idea animated step by step, every GATE question solved, and a judge for your code. Free, and made in India.</p>
        <div className="li-actions">
          <Link to={SIGNUP} className="li-btn li-btn-lg">
            Start learning free
          </Link>
          <Link to={SAMPLE_LESSON} className="li-btn2 li-btn-lg">
            Try a lesson first
          </Link>
        </div>
        <ul className="li-badges" aria-label="NexoraGuru in numbers">
          <li>
            <strong>{gateQuestions}</strong> GATE questions solved
          </li>
          <li>
            <strong>{lessons}</strong> lessons
          </li>
          <li>
            <strong>{LANGS}</strong> languages judged
          </li>
        </ul>
      </div>
      <CardFan />
    </section>
  )
}

/** "See it work": three tabs, each a working piece of the product. */
function See() {
  const tabs = ['A lesson', 'A hint', 'A test'] as const
  const [tab, setTab] = useState<(typeof tabs)[number]>('A lesson')
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: React.KeyboardEvent, k: number) => {
    const n = e.key === 'ArrowRight' ? k + 1 : e.key === 'ArrowLeft' ? k - 1 : null
    if (n === null) return
    e.preventDefault()
    const j = (n + tabs.length) % tabs.length
    setTab(tabs[j])
    refs.current[j]?.focus()
  }
  return (
    <section id="see" className="li-section li-wrap" aria-labelledby="li-see">
      <div className="li-head">
        <h2 id="li-see" className="li-h2">
          Don&apos;t just read it. Watch it work
          <Stop />
        </h2>
        <p className="li-sub">Every lesson moves step by step, a tutor gives hints instead of answers, and tests feel like exam day.</p>
      </div>
      <div className="li-tabs" role="tablist" aria-label="See it work">
        {tabs.map((t, k) => (
          <button
            key={t}
            ref={(el) => {
              refs.current[k] = el
            }}
            type="button"
            role="tab"
            id={`li-tab-${k}`}
            aria-selected={tab === t}
            aria-controls={`li-panel-${k}`}
            tabIndex={tab === t ? 0 : -1}
            className="li-tab"
            onClick={() => setTab(t)}
            onKeyDown={(e) => onKey(e, k)}
          >
            {t}
          </button>
        ))}
      </div>
      {tabs.map((t, k) => (
        <div key={t} role="tabpanel" id={`li-panel-${k}`} aria-labelledby={`li-tab-${k}`} hidden={tab !== t} className="li-stage" data-tone={k === 0 ? 'blue' : k === 1 ? 'jade' : 'amber'}>
          {t === 'A lesson' && (
            <div className="li-stage-grid">
              <div className="li-stage-copy">
                <h3 className="li-h3">Step through binary search</h3>
                <p>Press Play, or step with the arrows. Each step says what changed, the way every NexoraGuru lesson does.</p>
                <Link to="/courses/dsa" className="li-link">
                  Open the DSA course <Icon icon={ArrowRight} size={16} />
                </Link>
              </div>
              <Suspense fallback={<div className="ld ld-wait" aria-hidden="true" />}>
                <LessonDemo />
              </Suspense>
            </div>
          )}
          {t === 'A hint' && (
            <div className="li-stage-grid">
              <div className="li-stage-copy">
                <h3 className="li-h3">Guru hints, never tells</h3>
                <p>Stuck on a question? Hints climb a ladder, one rung at a time, and the answer stays hidden until you ask for the verified solution.</p>
                <Link to="/gate/pyqs" className="li-link">
                  Try it on a GATE question <Icon icon={ArrowRight} size={16} />
                </Link>
              </div>
              <HintMock />
            </div>
          )}
          {t === 'A test' && (
            <div className="li-stage-grid">
              <div className="li-stage-copy">
                <h3 className="li-h3">Exam day, rehearsed</h3>
                <p>Full mocks in a console that behaves like GATE: the palette, marking for review, the calculator and the clock.</p>
                <Link to="/gate" className="li-link">
                  See GATE tests <Icon icon={ArrowRight} size={16} />
                </Link>
              </div>
              <PaletteMock />
            </div>
          )}
        </div>
      ))}
    </section>
  )
}

/** Guru's hint ladder, drawn: the rungs are the real ones (src/voice/guru.js). */
function HintMock() {
  const rungs = ['Nudge', 'Question', 'Idea', 'Outline', 'Pseudocode', 'Verified solution']
  const [ref, on] = useOnScreen<HTMLDivElement>()
  return (
    <div ref={ref} className="hm" data-play={on || undefined} aria-hidden="true">
      <div className="hm-q">Which scheduling algorithms can cause starvation?</div>
      <div className="hm-me">I&apos;m stuck. Give me a hint?</div>
      <div className="hm-guru">
        <span className="hm-who">Guru · Nudge</span>
        Think about a job that keeps getting passed over. Which rules let a newer job jump ahead of it?
      </div>
      <div className="hm-ladder">
        {rungs.map((r, k) => (
          <span key={r} data-on={k < 1 || undefined}>
            {k + 1}. {r}
          </span>
        ))}
      </div>
    </div>
  )
}

/** The exam console's palette, drawn larger, with a ticking clock. */
function PaletteMock() {
  const states = ['a', 'a', 'n', 'a', 'm', 'a', 'v', 'a', 'a', 'n', 'm', 'a', 'v', 'v', 'a', 'n', 'v', 'v', 'v', 'v', 'a', 'a', 'v', 'm', 'v']
  const [ref, on] = useOnScreen<HTMLDivElement>()
  return (
    <div ref={ref} className="pm" data-play={on || undefined} aria-hidden="true">
      <div className="pm-top">
        <span>GATE CSE · Full mock</span>
        <span className="pm-clock">
          <span className="pm-dot" />
          02:41:07
        </span>
      </div>
      <div className="pm-grid">
        {states.map((s, k) => (
          <span key={k} data-s={s} style={{ ['--k' as string]: k }}>
            {k + 1}
          </span>
        ))}
      </div>
      <div className="pm-key">
        <span data-s="a">Answered</span>
        <span data-s="n">Not answered</span>
        <span data-s="m">Marked for review</span>
        <span data-s="v">Not visited</span>
      </div>
    </div>
  )
}

function Row({ id, tone, eyebrow, title, line, link, flip, children }: { id?: string; tone: string; eyebrow: string; title: string; line: string; link: [string, string]; flip?: boolean; children: ReactNode }) {
  const hid = `li-row-${eyebrow.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return (
    <section id={id} className="li-row-sec" data-flip={flip || undefined} aria-labelledby={hid}>
      <div className="li-wrap li-row">
        <div className="li-row-copy li-rise">
          <p className="li-eyebrow" data-tone={tone}>
            {eyebrow}
          </p>
          <h2 id={hid} className="li-h2">
            {title}
          </h2>
          <p className="li-sub">{line}</p>
          <Link to={link[1]} className="li-link" data-tone={tone}>
            {link[0]} <Icon icon={ArrowRight} size={16} />
          </Link>
        </div>
        <div className="li-panel li-rise" data-tone={tone}>
          {children}
        </div>
      </div>
    </section>
  )
}

function ReportMock() {
  const rows: [string, number][] = [
    ['Operating Systems', 46],
    ['Algorithms', 72],
    ['Databases', 81],
    ['Computer Networks', 58],
    ['Theory of Computation', 67],
  ]
  const [ref, on] = useOnScreen<HTMLDivElement>()
  return (
    <div ref={ref} className="rm" data-play={on || undefined} aria-hidden="true">
      <div className="rm-head">
        <span>Your report</span>
        <span className="rm-tag">Example</span>
      </div>
      {rows.map(([n, v], k) => (
        <div key={n} className="rm-row" style={{ ['--v' as string]: `${v}%`, ['--k' as string]: k }} data-weak={v < 55 || undefined}>
          <span className="rm-n">{n}</span>
          <span className="rm-bar">
            <span />
          </span>
          <span className="rm-v">{v}%</span>
        </div>
      ))}
      <div className="rm-next">Next marks: Operating Systems → deadlock and scheduling</div>
    </div>
  )
}

function CodeMock() {
  const [ref, on] = useOnScreen<HTMLDivElement>()
  return (
    <div ref={ref} className="cm" data-play={on || undefined} aria-hidden="true">
      <div className="cm-bar">
        <span className="cm-tab">solution.py</span>
        <span className="cm-lang">Python 3</span>
      </div>
      <pre className="cm-code">
        <span>{'def search(a, x):'}</span>
        <span>{'    lo, hi = 0, len(a) - 1'}</span>
        <span>{'    while lo <= hi:'}</span>
        <span>{'        mid = (lo + hi) // 2'}</span>
        <span>{'        if a[mid] == x: return mid'}</span>
        <span>{'        if a[mid] < x: lo = mid + 1'}</span>
        <span>{'        else: hi = mid - 1'}</span>
        <span>{'    return -1'}</span>
      </pre>
      <div className="cm-verdict">
        <span className="cm-run">Running tests…</span>
        <span className="cm-ok">
          <Icon icon={Check} size={16} /> Accepted
        </span>
      </div>
    </div>
  )
}

function GateMock() {
  const [ref, on] = useOnScreen<HTMLDivElement>()
  return (
    <div ref={ref} className="gm" data-play={on || undefined} aria-hidden="true">
      <div className="gm-card gm-back">
        <LessonCard to="/gate/pyqs" tone="sky" subject="Operating Systems" ask="Round robin, quantum 2. Who runs at t = 6?" tabIndex={-1}>
          <ArtRr />
        </LessonCard>
      </div>
      <div className="gm-card gm-mid">
        <LessonCard to="/gate/pyqs" tone="jade" subject="Algorithms" ask="Which nodes does BFS visit second?" tabIndex={-1}>
          <ArtBfs />
        </LessonCard>
      </div>
      <div className="gm-card gm-front">
        <LessonCard to="/gate/pyqs" tone="orange" subject="GATE CSE · Operating Systems" ask="Which can cause starvation?" tabIndex={-1}>
          <ArtGateQ />
        </LessonCard>
      </div>
    </div>
  )
}

const TOPICS: { name: string; tone: string; subjects: [string, string][] }[] = [
  {
    name: 'Core CS',
    tone: 'blue',
    subjects: [
      ['Data Structures & Algorithms', 'dsa'],
      ['Digital Logic', 'dl'],
      ['Computer Organisation', 'coa'],
      ['Operating Systems', 'os'],
      ['Databases', 'dbms'],
      ['Computer Networks', 'cn'],
      ['Theory of Computation', 'toc'],
      ['Compiler Design', 'cd'],
      ['Algorithms', 'algo'],
    ],
  },
  {
    name: 'Mathematics',
    tone: 'violet',
    subjects: [
      ['Discrete Mathematics', 'dm'],
      ['Linear Algebra', 'la'],
      ['Probability & Statistics', 'prob'],
      ['Calculus', 'calc'],
      ['Graph Theory', 'graph-theory'],
      ['Number Theory', 'number-theory'],
      ['Numerical Methods', 'numerical-methods'],
      ['General Aptitude', 'ga'],
    ],
  },
  {
    name: 'AI & Data',
    tone: 'rose',
    subjects: [
      ['Machine Learning', 'ml'],
      ['Deep Learning', 'deep'],
      ['Data Science', 'data-science'],
      ['Natural Language Processing', 'nlp'],
      ['Computer Vision', 'computer-vision'],
      ['Reinforcement Learning', 'reinforcement-learning'],
      ['Generative AI & LLMs', 'genai-llms'],
      ['MLOps', 'mlops'],
    ],
  },
  {
    name: 'Languages',
    tone: 'amber',
    subjects: [
      ['Python', 'python'],
      ['Java', 'java'],
      ['C++', 'cpp'],
      ['JavaScript', 'javascript'],
      ['TypeScript', 'typescript'],
      ['Go', 'go'],
      ['Rust', 'rust'],
      ['SQL', 'sql'],
    ],
  },
  {
    name: 'Systems & cloud',
    tone: 'jade',
    subjects: [
      ['Git', 'git'],
      ['Linux & Shell', 'linux-shell'],
      ['Distributed Systems', 'distributed-systems'],
      ['Cloud Computing', 'cloud'],
      ['DevOps', 'devops'],
      ['Docker & Kubernetes', 'containers'],
      ['Embedded Systems & IoT', 'embedded-iot'],
    ],
  },
]

function Topics() {
  const [k, setK] = useState(0)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const t = TOPICS[k]
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null
    if (n === null) return
    e.preventDefault()
    const j = (n + TOPICS.length) % TOPICS.length
    setK(j)
    refs.current[j]?.focus()
  }
  return (
    <section id="topics" className="li-section li-wrap" aria-labelledby="li-topics">
      <div className="li-head">
        <h2 id="li-topics" className="li-h2">
          From your first program to compilers
          <Stop />
        </h2>
        <p className="li-sub">
          {C.ready} courses written so far, {C.chapters} chapters and every one open. {C.subjects - C.ready} more subjects are on the way.
        </p>
      </div>
      <div className="li-tabs" role="tablist" aria-label="Topics">
        {TOPICS.map((x, i) => (
          <button
            key={x.name}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`li-ttab-${i}`}
            aria-selected={i === k}
            aria-controls="li-tpanel"
            tabIndex={i === k ? 0 : -1}
            className="li-tab"
            onClick={() => setK(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div id="li-tpanel" role="tabpanel" aria-labelledby={`li-ttab-${k}`} className="li-topics" data-tone={t.tone}>
        <ul className="li-topic-list">
          {t.subjects.map(([n, id], i) => (
            <li key={id} style={{ ['--i' as string]: i }}>
              <Link to={`/courses/${id}`} data-soon={READY.has(id) ? undefined : ''}>
                {n}
                {READY.has(id) ? <Icon icon={ArrowRight} size={16} /> : <span className="li-soon">Soon</span>}
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/courses" className="li-btn2">
          See the courses
        </Link>
      </div>
    </section>
  )
}

function India() {
  const items: { icon: typeof Check; title: string; line: string }[] = [
    { icon: Sparkles, title: 'Free', line: 'Lessons, the judge and every GATE paper cost nothing. No card to sign up.' },
    { icon: Smartphone, title: 'Works on a phone', line: 'Nothing to install. Read, practise and take tests in the browser, or get the app.' },
    { icon: Languages, title: 'Speak Hindi or English', line: 'Talk to the site and its animations in English, Hindi or Hinglish.' },
    { icon: Code, title: `${LANGS} languages`, line: 'Solve in the language you know; course solutions come in five.' },
  ]
  return (
    <section className="li-section li-wrap" aria-labelledby="li-india">
      <div className="li-head">
        <h2 id="li-india" className="li-h2">
          Made for students in India
          <Stop />
        </h2>
      </div>
      <ul className="li-india">
        {items.map((it) => (
          <li key={it.title} className="li-rise">
            <span className="li-india-i" aria-hidden="true">
              <Icon icon={it.icon} size={20} />
            </span>
            <h3 className="li-h3">{it.title}</h3>
            <p>{it.line}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Questions() {
  return (
    <section id="faq" className="li-section li-wrap li-faq" aria-labelledby="li-faq">
      <div className="li-head li-head-left">
        <h2 id="li-faq" className="li-h2">
          Questions, answered
          <Stop />
        </h2>
        <p className="li-sub">Anything else? Sign in and ask in Community.</p>
      </div>
      <AccordionPrimitive.Root className="li-acc">
        {FAQ.map((f) => (
          <AccordionPrimitive.Item key={f.q} className="li-acc-item">
            <AccordionPrimitive.Header render={<h3 />} className="li-acc-h">
              <AccordionPrimitive.Trigger className="li-acc-q">
                {f.q}
                <Icon icon={ChevronDown} size={16} className="li-acc-chev" />
              </AccordionPrimitive.Trigger>
            </AccordionPrimitive.Header>
            <AccordionPrimitive.Panel className="li-acc-a">
              <p>{f.a}</p>
            </AccordionPrimitive.Panel>
          </AccordionPrimitive.Item>
        ))}
      </AccordionPrimitive.Root>
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        })}
      </script>
    </section>
  )
}

function Closing() {
  const [ref, on] = useOnScreen<HTMLDivElement>()
  return (
    <section className="li-wrap li-close-wrap" aria-labelledby="li-close">
      <div ref={ref} className="li-close" data-play={on || undefined}>
        <div className="li-close-card li-close-l" aria-hidden="true">
          <LessonCard to="/courses/dsa" tone="amber" subject="Data Structures" ask="Push 4, 9, 2. What does pop() return?" tabIndex={-1}>
            <ArtStack />
          </LessonCard>
        </div>
        <div className="li-close-text">
          <h2 id="li-close" className="li-h1">
            The first idea takes ten minutes
            <Stop />
          </h2>
          <p>Pick any subject. Watch one lesson. Solve one problem.</p>
          <Link to={SIGNUP} className="li-btn li-btn-lg">
            Start learning free
          </Link>
        </div>
        <div className="li-close-card li-close-r" aria-hidden="true">
          <LessonCard to="/courses/algo" tone="jade" subject="Graphs" ask="Which nodes does BFS visit second?" tabIndex={-1}>
            <ArtBfs />
          </LessonCard>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const os = detectDesktopOs()
  const showApp = !inDesktopApp()
  const cols: { title: string; links: [string, string][] }[] = [
    {
      title: 'Learn',
      links: [
        ['Courses', '/courses'],
        ['Practice', '/problems'],
        ['Explore', '/explore'],
      ],
    },
    {
      title: 'GATE CSE',
      links: [
        ['Past papers', '/gate/pyqs'],
        ['Lessons', '/gate/lessons'],
        ['Tests', '/gate'],
      ],
    },
    {
      title: 'Account',
      links: [
        ['Sign in', '/auth'],
        ['Create an account', SIGNUP],
      ],
    },
  ]
  return (
    <footer className="li-foot">
      <div className="li-wrap li-foot-top">
        <div className="li-foot-brand">
          <Link to="/" className="li-wordmark" aria-label="NexoraGuru home">
            <LogoMark size={24} />
            <span>NexoraGuru</span>
          </Link>
          <p>Computer science, drawn one line at a time. Made in India.</p>
        </div>
        <div className="li-foot-cols">
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="li-foot-title">{c.title}</p>
              <ul>
                {c.links.map(([label, to]) => (
                  <li key={label}>
                    <Link to={to}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          {showApp && (
            <nav aria-label="App">
              <p className="li-foot-title">App</p>
              <ul>
                {(os === 'windows' ? (['windows', 'mac'] as const) : (['mac', 'windows'] as const)).map((k) => (
                  <li key={k}>
                    <a href={DESKTOP_DOWNLOADS[k]}>{k === 'mac' ? 'Mac' : 'Windows'}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
      <div className="li-wrap li-foot-base">
        <span>© 2026 NexoraGuru</span>
        <ModeSwitch />
      </div>
    </footer>
  )
}

export default function LandingInk() {
  useEffect(() => {
    const before = document.title
    document.title = 'NexoraGuru — computer science, drawn one line at a time'
    return () => {
      document.title = before
    }
  }, [])
  return (
    <div className="li">
      <a href="#li-main" className="li-skip">
        Skip to content
      </a>
      <Nav />
      <main id="li-main">
        <Hero />
        <See />
        <Row
          id="gate"
          tone="orange"
          eyebrow="GATE CSE and DA"
          title={`${gateQuestions} questions, every one solved`}
          line={`Every paper from ${G.from} to ${G.to}, ${G.papers} in all, with a checked solution and its figures under each question. Missed ones come back for review.`}
          link={['See the past papers', '/gate/pyqs']}
        >
          <GateMock />
        </Row>
        <Row
          tone="violet"
          eyebrow="Your report"
          title="Know exactly what to practise next"
          line="See what is strong and what needs work by subject and topic, and where your next marks are. It updates with every question you answer."
          link={['Open GATE', '/gate']}
          flip
        >
          <ReportMock />
        </Row>
        <Row
          tone="jade"
          eyebrow="Practice"
          title="Your code, judged here"
          line={`Problems from Codeforces, CodeChef, AtCoder, LeetCode, SPOJ and Project Euler, run on our judge in ${LANGS} languages. Watch your own program run step by step in the dry run.`}
          link={['Open Practice', '/problems']}
        >
          <CodeMock />
        </Row>
        <Topics />
        <India />
        <Questions />
        <Closing />
      </main>
      <Footer />
    </div>
  )
}
