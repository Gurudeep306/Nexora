import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Brain, Calendar, ClipboardCheck, Compass, FileText, GraduationCap, Layers, Sparkles, Timer } from 'lucide-react'
import { LessonFinder } from '@/components/learn/LessonFinder'
import { TutorialsPanel } from '@/components/learn/TutorialsPanel'
import { PathsPanel } from '@/components/learn/PathsPanel'
import { LearnHome } from '@/components/learn/LearnHome'
import { GATE_ROUTES } from '@/gate/api'
import { cn } from '@/lib/utils'
import '@/components/learn/learn-home.css'

type LearnTab = 'subjects' | 'gate' | 'tutorials' | 'paths'

const TABS: { id: LearnTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'subjects', label: 'Subjects & Lessons', icon: BookOpen },
  { id: 'gate', label: 'GATE Prep', icon: GraduationCap },
  { id: 'tutorials', label: 'Tutorials', icon: Layers },
  { id: 'paths', label: 'Guided Paths', icon: Compass },
]

const GATE_MODULES = [
  {
    title: 'GATE Exam Desk',
    desc: 'Countdown, daily study plan, syllabus mastery tracker, and weak-topic diagnostics.',
    to: GATE_ROUTES.home,
    cta: 'Open Exam Desk',
    icon: GraduationCap,
  },
  {
    title: 'GATE Notes Library',
    desc: 'Structured, exam-focused CS & DA notes with worked derivations, theorems, and inline PYQs.',
    to: GATE_ROUTES.notes,
    cta: 'Browse Notes',
    icon: FileText,
  },
  {
    title: 'PYQ Question Bank',
    desc: 'Filter past-year GATE questions by subject, year, marks, difficulty, and question type.',
    to: GATE_ROUTES.practice,
    cta: 'Practice PYQs',
    icon: ClipboardCheck,
  },
  {
    title: 'Full-Length CBT Mocks',
    desc: 'Timed exam simulator with virtual calculator, question palette, and percentile analytics.',
    to: GATE_ROUTES.cbt,
    cta: 'Launch CBT',
    icon: Timer,
  },
  {
    title: 'Daily Challenge & Review',
    desc: 'Spaced-repetition review queue and daily curated GATE question to keep your streak sharp.',
    to: GATE_ROUTES.daily,
    cta: 'Daily Question',
    icon: Brain,
  },
  {
    title: 'Study Planner',
    desc: 'Set your target GATE exam date and daily hours for an adaptive week-by-week schedule.',
    to: GATE_ROUTES.planner,
    cta: 'Open Planner',
    icon: Calendar,
  },
]

export default function LearnPage() {
  const [params, setParams] = useSearchParams()
  const rawTab = params.get('tab') ?? ''
  if (rawTab === 'dsa') return <Navigate to="/learn/dsa" replace />

  const active: LearnTab =
    rawTab === 'gate' || rawTab === 'tutorials' || rawTab === 'paths' ? rawTab : 'subjects'

  const selectTab = (id: LearnTab) => {
    const next = new URLSearchParams(params)
    if (id === 'subjects') next.delete('tab')
    else next.set('tab', id)
    setParams(next, { replace: true })
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="rounded-xl border border-border bg-bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="m-0 font-mono text-[11px] font-semibold tracking-wider text-text-muted uppercase">
              Learning Library
            </p>
            <h1 className="mt-1.5 mb-0 font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Lessons &amp; GATE Prep
            </h1>
            <p className="mt-1.5 mb-0 max-w-[62ch] text-sm leading-relaxed text-text-secondary">
              Every computer science subject, interactive lesson, guided path, and GATE exam module unified in one workspace.
            </p>
          </div>
          <Link
            to="/learn/ai-courses"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-bg-surface-2 px-3 py-1.5 text-xs font-semibold text-text-primary no-underline transition-colors hover:border-border-strong"
          >
            <Sparkles className="size-3.5 text-accent-brand" />
            AI Courses
            <ArrowRight className="size-3" />
          </Link>
        </div>

        <LessonFinder className="mt-5 max-w-2xl" />

        <div
          role="tablist"
          aria-label="Lesson sections"
          className="mt-5 inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-bg-app p-1"
        >
          {TABS.map((t) => {
            const IconComp = t.icon
            const on = active === t.id
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => selectTab(t.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors cursor-pointer',
                  on
                    ? 'bg-bg-surface text-text-primary shadow-xs ring-1 ring-inset ring-border font-semibold'
                    : 'text-text-secondary hover:text-text-primary',
                )}
              >
                <IconComp className="size-3.5" />
                {t.label}
              </button>
            )
          })}
        </div>
      </header>

      {active === 'subjects' && (
        <div className="space-y-6">
          {/* Compact GATE Integration Callout */}
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-bg-surface p-4 sm:px-5">
            <div className="flex items-center gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-bg-surface-2 text-accent-brand">
                <GraduationCap className="size-5" />
              </span>
              <div>
                <p className="m-0 font-display text-sm font-semibold text-text-primary">GATE CS &amp; DA Preparation</p>
                <p className="m-0 mt-0.5 text-xs text-text-secondary">
                  Exam Desk, subject notes, past-year question bank, spaced review, and full-length CBT mocks.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => selectTab('gate')}
                className="inline-flex items-center gap-1.5 rounded-md bg-accent-brand px-3 py-1.5 text-xs font-semibold text-on-accent-brand transition-colors hover:bg-accent-brand-hover cursor-pointer"
              >
                Open GATE Prep
                <ArrowRight className="size-3.5" />
              </button>
              <Link
                to={GATE_ROUTES.notes}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-bg-surface-2 px-3 py-1.5 text-xs font-medium text-text-primary no-underline transition-colors hover:border-border-strong"
              >
                GATE Notes
              </Link>
            </div>
          </section>

          <LearnHome />
        </div>
      )}

      {active === 'gate' && (
        <section aria-label="GATE Exam Preparation" className="space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {GATE_MODULES.map((m) => {
              const IconComp = m.icon
              return (
                <Link
                  key={m.title}
                  to={m.to}
                  className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-bg-surface p-5 no-underline transition-colors hover:border-accent-brand"
                >
                  <div>
                    <span className="inline-grid size-9 place-items-center rounded-lg border border-border bg-bg-surface-2 text-text-primary group-hover:border-accent-brand/40 group-hover:text-accent-brand">
                      <IconComp className="size-4" />
                    </span>
                    <h2 className="mt-3.5 mb-0 font-display text-base font-semibold tracking-tight text-text-primary">
                      {m.title}
                    </h2>
                    <p className="mt-1.5 mb-0 text-[13px] leading-relaxed text-text-secondary">{m.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-brand">
                    {m.cta}
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {active === 'tutorials' && <TutorialsPanel />}
      {active === 'paths' && <PathsPanel />}
    </div>
  )
}
