/*
  The subject page's hero (premium polish; research and sources in
  docs/redesign/polish/research/subject-pages.md). Two solid cards above the
  chapters:

    ┌ Your progress ─────────────────────────────┐  ┌ In GATE CSE ──────────┐
    │ (33%)  12 of 36 lessons                    │  │ 7 marks a paper       │
    │        2 of 7 chapters · about 41 h left   │  │ ╱╲╱‾ 2022–2026        │
    │ Next · 1.2 Kernel, modes …  85 min  [Continue] │ Your accuracy 62% … │
    └────────────────────────────────────────────┘  ├ Skills ───────────────┤
      the chapters as cards …                         │ 4 of 24 mastered      │

  The left card is Coursera's "Resume" plus Khan Academy's course progress
  (one ring, one next step, one primary); the right one is what GATE
  coaching sites print as "weightage", worked out from our own bank of past
  papers (GET /api/gate/trends) and the member's own answers (GET
  /api/gate/me/summary). The GATE and Skills cards sit in the book template's rail (sticky on wide
  screens; under the progress card on phones and tablets).
*/
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { ArrowRight } from '@/components/icon/lucide'
import { ProgressRing } from '@/components/learn-kit'
import { Sparkline } from '@/components/ink/premium'
import { useApi } from '@/hooks/useApi'
import { gateApi } from '@/gate/api'
import { useGateTrends } from '@/gate/shell/useGateData'
import type { GateExam } from '@/gate/shell/examStore'
import { gateWeight, heroNumbers, marksText, nextPlace, percentText, type BookChapter } from './subjectData'

/** The progress card: the ring, the counts and the next lesson with the page's one primary. */
export function SubjectHero({ chapters, signedIn }: { chapters: BookChapter[]; signedIn: boolean }) {
  return (
    <section className="sj-hero" aria-label="Your progress">
      <ProgressCard chapters={chapters} signedIn={signedIn} />
    </section>
  )
}

/** The rail beside the chapters: the subject's weight in GATE (when it has past questions) and its skills. */
export function SubjectRail({ signedIn, pyq, exam, skills, skillsTo }: { signedIn: boolean; pyq: string | null; exam: GateExam; skills: { mastered: number; total: number }; skillsTo: string }) {
  return (
    <div className="sj-rail">
      {pyq && <GateCard pyq={pyq} exam={exam} signedIn={signedIn} />}
      {skills.total > 0 && <SkillsCard {...skills} to={skillsTo} />}
    </div>
  )
}

function ProgressCard({ chapters, signedIn }: { chapters: BookChapter[]; signedIn: boolean }) {
  const h = heroNumbers(chapters)
  const next = nextPlace(chapters)
  const finished = h.total > 0 && h.done >= h.total
  const started = h.done > 0 || chapters.some((c) => c.lessons.some((l) => l.started))
  const action = finished ? null : started && signedIn ? 'Continue' : 'Start'
  const big = signedIn ? `${h.done} of ${h.total} lessons` : `${h.total} lessons`
  const chaptersLine = h.chapters > 1 ? (signedIn ? `${h.chaptersDone} of ${h.chapters} chapters` : `${h.chapters} chapters`) : null
  const time = h.hoursLeft == null ? null : finished ? null : `about ${h.hoursLeft}\u00a0h ${signedIn && h.done ? 'left' : 'in all'}`
  const note = finished ? 'Every lesson done' : [chaptersLine, time].filter(Boolean).join(' · ')
  return (
    <div className="pm-card sj-progress" data-area="learn">
      <div className="sj-progress-top">
        <ProgressRing value={signedIn ? h.share : 0} label={signedIn ? `${h.done} of ${h.total} lessons done` : `${h.total} lessons`}>
          {signedIn ? percentText(h.done, h.total) : h.total}
        </ProgressRing>
        <div className="sj-progress-text">
          <p className="pm-stat-label">{signedIn ? 'Your progress' : 'The course'}</p>
          <p className="sj-progress-big t-num">{big}</p>
          {note && <p className="sj-progress-note t-num">{note}</p>}
        </div>
      </div>
      {next && action ? (
        <div className="sj-next">
          <div className="sj-next-text">
            <p className="sj-next-kicker">
              {action === 'Continue' ? 'Next' : 'Start here'}
              <span aria-hidden="true"> · </span>
              <span className="sj-next-chapter">{next.chapter.title}</span>
            </p>
            <p className="sj-next-title">
              <span className="sj-next-n t-num">{next.n}</span> {next.lesson.title}
            </p>
            {(next.lesson.minutes || (next.lesson.pages && next.lesson.read)) ? (
              <p className="sj-next-facts t-num">
                {next.lesson.pages && next.lesson.read ? `${next.lesson.read} of ${next.lesson.pages} pages read` : `${next.lesson.minutes} min`}
              </p>
            ) : null}
          </div>
          <Button variant="primary" nativeButton={false} render={<Link to={next.lesson.href!} />} aria-label={`${action}: ${next.lesson.title}`}>
            {action}
            <Icon icon={ArrowRight} size={16} />
          </Button>
        </div>
      ) : finished ? (
        <p className="sj-next-done">You have finished every lesson here. The Questions tab keeps your answers for review.</p>
      ) : null}
    </div>
  )
}

function GateCard({ pyq, exam, signedIn }: { pyq: string; exam: GateExam; signedIn: boolean }) {
  const trends = useGateTrends(exam)
  const summary = useApi(() => gateApi.summary().then((r) => r.summary), [], { cacheKey: 'gate:me:summary', skip: !signedIn })
  const w = trends.data ? gateWeight(trends.data.marksBySubjectYear[pyq], trends.data.years) : null
  const mine = summary.data?.bySubject.find((s) => s.subject === pyq) ?? null
  const practise = `/gate/practice?subject=${encodeURIComponent(pyq)}`
  if (trends.loading && !trends.data) {
    return (
      <div className="pm-card sj-gate" data-area="gate" aria-busy="true">
        <p className="pm-stat-label">In GATE {exam}</p>
        <span className="lk-sk" style={{ inlineSize: '60%', blockSize: 28 }} />
        <span className="lk-sk" style={{ inlineSize: '80%', blockSize: 14 }} />
      </div>
    )
  }
  return (
    <div className="pm-card sj-gate" data-area="gate">
      <p className="pm-stat-label">In GATE {exam}</p>
      {w ? (
        <>
          <p className="sj-gate-big">
            <span className="t-num">{marksText(w.avg)}</span> <span className="sj-gate-unit">a paper</span>
          </p>
          <div className="sj-gate-trend">
            <Sparkline values={w.series} width={120} height={36} label={`Marks a paper, ${w.seriesFrom} to ${w.to}: ${w.series.join(', ')}`} />
            <span className="sj-gate-note">
              Average over the {w.from}–{w.to} papers (out of 100)
            </span>
          </div>
        </>
      ) : (
        <p className="sj-gate-note">{trends.error ? "Couldn't load the past papers' numbers." : 'Not asked in recent papers.'}</p>
      )}
      <div className="sj-gate-foot">
        <p className="sj-gate-mine t-num">
          {!signedIn
            ? 'Sign in to see your accuracy.'
            : summary.loading && !summary.data
              ? 'Your accuracy…'
              : mine && mine.attempted > 0
                ? `Your accuracy ${Math.round(mine.accuracy)}% · ${mine.attempted} answered`
                : 'You have not tried its past questions yet.'}
        </p>
        <Link className="sj-gate-link" to={practise}>
          Past questions
          <Icon icon={ArrowRight} size={16} />
        </Link>
      </div>
    </div>
  )
}

function SkillsCard({ mastered, total, to }: { mastered: number; total: number; to: string }) {
  return (
    <Link className="pm-card sj-gate sj-skills" data-area="learn" to={to}>
      <p className="pm-stat-label">Skills</p>
      <p className="sj-gate-big">
        <span className="t-num">
          {mastered} of {total}
        </span>{' '}
        <span className="sj-gate-unit">mastered</span>
      </p>
      <p className="sj-gate-note">Skills move as you finish lessons and solve problems.</p>
      <span className="sj-gate-link" aria-hidden="true">
        See the skills
        <Icon icon={ArrowRight} size={16} />
      </span>
    </Link>
  )
}
