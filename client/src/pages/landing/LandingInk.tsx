/*
  The landing in Nexora Ink (docs/redesign/06 Part C, concept "One line").
  Neutral paper, Newsreader for display only, Inter for the rest, one ink
  button per view ("Start free"), a numbered sequence instead of cards, and
  real stills of the product captioned like a textbook. One thing moves: the
  stroke under the hero, drawn once when it first comes into view (none under
  reduced motion). Every number comes from lib/siteCounts.
*/
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LogoMark } from '@/components/brand/Logo'
import { Icon } from '@/components/icon/Icon'
import { ChevronDown, Menu, X } from '@/components/icon/lucide'
import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion'
import { FAQ } from '@/components/landing/faq'
import { useTheme } from '@/context/ThemeContext'
import { DESKTOP_DOWNLOADS, detectDesktopOs, inDesktopApp } from '@/lib/desktopApp'
import { gateQuestions, SITE_COUNTS, subjects } from '@/lib/siteCounts'
import '@/components/landing/ink/landing-ink.css'

const SIGNUP = '/auth?mode=register'
// Nexora Engineering's published pilot lesson opens without an account.
const SAMPLE_LESSON = '/engineering/02-01-refresh-warning'
const G = SITE_COUNTS.gate.all
const gateFact = `${gateQuestions} questions · ${G.papers} papers · ${G.from}–${G.to}`
const judgeFact = `${Math.floor(SITE_COUNTS.judge.languages / 10) * 10}+ languages`

const NAV = [
  { href: '#courses', label: 'Courses' },
  { href: '#gate', label: 'GATE' },
  { href: '#practice', label: 'Practice' },
  { href: '#live', label: 'Live' },
]

const ROWS = [
  {
    n: '01',
    id: 'courses',
    title: 'Courses',
    line: 'Every subject as chapters and lessons, each idea animated step by step.',
    fact: subjects,
  },
  {
    n: '02',
    id: 'gate',
    title: 'GATE CSE',
    line: 'Past papers with checked solutions and figures, timed tests in an exam console, and review that brings back what you missed.',
    fact: gateFact,
  },
  {
    n: '03',
    id: 'practice',
    title: 'Practice',
    line: 'Problems from Codeforces, CodeChef, AtCoder, LeetCode, SPOJ and Project Euler, judged here.',
    fact: judgeFact,
  },
  {
    n: '04',
    id: 'live',
    title: 'Live',
    line: 'Study rooms and lectures, with a tablet board and a shared code pad.',
    fact: '',
  },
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

/** A still of the real product in the new look (scripts/landing/capture.cjs --ink), swapped by the site's mode (not the OS's). Fails to its caption only. */
function Still({ name, n, caption, alt, eager = false }: { name: string; n: number; caption: string; alt: string; eager?: boolean }) {
  const { mode } = useTheme()
  const [failed, setFailed] = useState(false)
  return (
    <figure className="li-fig">
      {!failed && (
        <img
          src={`/landing/${name}-ink-${mode === 'dark' ? 'dark' : 'light'}.webp`}
          width={2400}
          height={1500}
          alt={alt}
          decoding="async"
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : undefined}
          onError={() => setFailed(true)}
        />
      )}
      <figcaption>
        <span className="li-fig-n">Fig. {n}</span> — {caption}
      </figcaption>
    </figure>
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
        <div className="li-wrap li-nav-row">
          <Link to="/" className="li-wordmark" aria-label="NexoraGuru home">
            <LogoMark size={20} />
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
            <Link to="/auth" className="li-nav-signin">
              Sign in
            </Link>
            <Link to={SIGNUP} className="li-btn li-btn-nav">
              Start free
            </Link>
            <span className="li-nav-mode">
              <ModeSwitch />
            </span>
            <button ref={menuBtn} type="button" className="li-menu" aria-expanded={open} aria-controls="li-menu" aria-label={open ? 'Close menu' : 'Menu'} onClick={() => setOpen((o) => !o)}>
              <Icon icon={open ? X : Menu} size={20} />
            </button>
          </div>
        </div>
        {open && (
          <div id="li-menu" className="li-drawer">
            <nav aria-label="Menu" className="li-wrap">
              {NAV.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              ))}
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
  const ref = useRef<HTMLSpanElement>(null)
  const [drawn, setDrawn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return setDrawn(true)
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setDrawn(true)
        io.disconnect()
      }
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <section className="li-hero li-wrap" aria-labelledby="li-h1">
      <div className="li-hero-text">
        <h1 id="li-h1" className="li-display">
          Computer science, drawn one line at a time
          <Stop />
        </h1>
        <p className="li-deck">Animated lessons that explain every step, GATE past papers with checked solutions, and a judge for your code. Free, made in India.</p>
        <div className="li-actions">
          <Link to={SIGNUP} className="li-btn li-btn-lg">
            Start free
          </Link>
          <Link to={SAMPLE_LESSON} className="li-more">
            See a lesson <span aria-hidden="true">→</span>
          </Link>
        </div>
        <p className="li-note">No card. Works on a phone.</p>
        <span ref={ref} className="li-stroke" data-drawn={drawn || undefined} aria-hidden="true" />
      </div>
      <Still
        eager
        name="reader"
        n={1}
        caption="A lesson: process states, the PCB and context switching."
        alt="A NexoraGuru lesson page: the chapter list on the left, the lesson text in the middle and 'On this page' on the right."
      />
    </section>
  )
}

function Inside() {
  return (
    <section className="li-wrap li-section" aria-labelledby="li-inside">
      <h2 id="li-inside" className="li-h2">
        What&apos;s inside
      </h2>
      <ol className="li-rows">
        {ROWS.map((r) => (
          <li key={r.n}>
            <a href={`#${r.id}`} className="li-row">
              <span className="li-row-n">{r.n}</span>
              <span className="li-row-title">{r.title}</span>
              <span className="li-row-line">{r.line}</span>
              <span className="li-row-fact">{r.fact}</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Spread({
  id,
  title,
  lines,
  link,
  still,
  band = false,
}: {
  id: string
  title: string
  lines: string[]
  link?: [string, string]
  still?: { name: string; n: number; caption: string; alt: string }
  band?: boolean
}) {
  return (
    <section id={id} className={band ? 'li-band' : undefined} aria-labelledby={`${id}-h`}>
      <div className="li-wrap li-section li-spread" data-still={still ? '' : undefined}>
        <div>
          <h2 id={`${id}-h`} className="li-h2">
            {title}
          </h2>
          {lines.map((l) => (
            <p key={l} className="li-body">
              {l}
            </p>
          ))}
          {link && (
            <Link to={link[1]} className="li-more">
              {link[0]} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
        {still && <Still {...still} />}
      </div>
    </section>
  )
}

function Column({ id, title, lines, link }: { id: string; title: string; lines: string[]; link?: [string, string] }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="li-h2">
        {title}
      </h2>
      {lines.map((l) => (
        <p key={l} className="li-body">
          {l}
        </p>
      ))}
      {link && (
        <Link to={link[1]} className="li-more">
          {link[0]} <span aria-hidden="true">→</span>
        </Link>
      )}
    </section>
  )
}

function Questions() {
  return (
    <section className="li-wrap li-section li-faq" aria-labelledby="li-faq">
      <h2 id="li-faq" className="li-h2">
        Questions
      </h2>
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
  return (
    <section className="li-wrap li-section li-close" aria-labelledby="li-close">
      <h2 id="li-close" className="li-h1">
        The first idea takes ten minutes
        <Stop />
      </h2>
      <p className="li-body">Pick any subject. Read one lesson. Solve one problem.</p>
      <div className="li-actions li-actions-center">
        <Link to={SIGNUP} className="li-btn li-btn-lg">
          Start free
        </Link>
        <Link to="/auth" className="li-more">
          I have an account
        </Link>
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
      <div className="li-wrap li-foot-cols">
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
          <nav aria-label="App" className="li-foot-app">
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
      <div className="li-wrap li-foot-base">
        <LogoMark size={24} />
        <span>Made in India</span>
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
        <Inside />
        <Spread
          id="courses"
          title="Every subject, mapped."
          lines={[`${subjects}, each as chapters and lessons, linked by what each one needs first.`, 'Every idea is drawn step by step by our own animation engine, and every step says what changed.']}
          link={['Open Courses', '/courses']}
          still={{
            name: 'map',
            n: 2,
            caption: 'The Courses map: subjects linked by what each needs first.',
            alt: 'The Courses map: subject boxes such as Discrete Mathematics, Linear Algebra and Statistics joined by lines.',
          }}
        />
        <Spread
          id="gate"
          band
          title="GATE, paper by paper."
          lines={[
            `${gateQuestions} questions from ${G.papers} papers, ${G.from} to ${G.to}, each with a checked solution.`,
            'Timed tests in a console that behaves like exam day.',
            'Missed questions come back for review.',
          ]}
          link={['Open GATE', '/gate/pyqs']}
          still={{
            name: 'gate',
            n: 3,
            caption: 'A GATE CSE 2023 question with its solution.',
            alt: 'GATE practice: a 2023 question on CPU scheduling with its marked answers and solution, and the question numbers on the right.',
          }}
        />
        <div className="li-wrap li-section li-pair">
          <Column
            id="practice"
            title="Practice"
            lines={['Problems from six judges, run here in your language.', `The judge runs ${judgeFact}. Course solutions come in C++, Java, Python, JavaScript and C.`]}
            link={['Open Practice', '/problems']}
          />
          <Column id="live" title="Live" lines={['Study rooms and lectures with video or voice, a whiteboard, a tablet board, chat and a shared code pad.']} />
        </div>
        <Questions />
        <Closing />
      </main>
      <Footer />
    </div>
  )
}
