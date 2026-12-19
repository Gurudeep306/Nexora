/*
  The exam countdown in the GATE section row (04 §3.0.3): a quiet text button
  ("CS1 · Sat 6 Feb · 52 days") that opens the exam card. With no date yet it
  reads "Set your exam date" and the card offers the official date for the
  chosen paper. The colour never changes as the day comes closer.
*/
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/sc/popover'
import { useAuth } from '@/context/AuthContext'
import { GATE_ROUTES, gateApi } from '@/gate/api'
import { EXAM_SCHEDULE_SOURCE, OFFICIAL_MOCK_URL, formatIndianDate, formatTime, sessionsFor, type SessionSlot } from '@/gate/examSchedule'
import { useGatePlan } from '@/gate/shell/useGateData'
import { DEFAULT_PLAN, readLocalPlan } from '@/gate/insights/planInputs'
import { useGateExam } from '@/gate/shell/examStore'
import { countdownLine } from './countdown'

const shiftWord = (s: SessionSlot) => (s.shift === 'forenoon' ? 'forenoon' : 'afternoon')

export function ExamCountdown() {
  const { user } = useAuth()
  const q = useGatePlan()
  const [exam] = useGateExam()
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const plan = q.data ?? readLocalPlan()
  const line = countdownLine(plan)
  const paper = plan?.exam === 'BOTH' ? 'BOTH' : (plan?.exam ?? exam)
  const choices = sessionsFor(paper)
  const chosen = choices.find((s) => s.id === plan?.examSession)

  const pickSession = async (s: SessionSlot) => {
    setSaving(s.id)
    setFailed(false)
    try {
      const r = await gateApi.savePlan({ ...(plan ?? DEFAULT_PLAN), examDate: s.date, examSession: s.id })
      q.setData(r.plan)
    } catch {
      setFailed(true)
    } finally {
      setSaving(null)
    }
  }

  if (q.loading && !plan) return <span className="gfi-count-skel" aria-hidden="true" />
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<button type="button" className="gfi-count tnum" />}>{line.text}</PopoverTrigger>
      <PopoverContent align="end" className="gfi-card">
        <p className="gfi-card-h">Your exam</p>
        {chosen ? (
          <p className="gfi-card-line tnum">
            {chosen.id} · {formatIndianDate(chosen.date)}, {formatTime(chosen.start)}–{formatTime(chosen.end)}
          </p>
        ) : plan?.examDate ? (
          <p className="gfi-card-line tnum">{formatIndianDate(plan.examDate)}</p>
        ) : (
          <p className="gfi-card-line">No date set yet.</p>
        )}
        {line.kind === 'before' && <p className="gfi-card-fact tnum">{line.days === 1 ? '1 day left' : `${line.days} days left`}</p>}
        {user ? (
          <div className="gfi-card-sessions" role="group" aria-label="Official sittings">
            {choices.map((s) => (
              <Button key={s.id} variant={s.id === chosen?.id ? 'secondary' : 'ghost'} size="sm" disabled={saving !== null} aria-pressed={s.id === chosen?.id} onClick={() => void pickSession(s)}>
                {s.id} · {formatIndianDate(s.date, false)} ({shiftWord(s)})
              </Button>
            ))}
          </div>
        ) : (
          <p className="gfi-card-fact">
            <Link to="/auth" className="gfi-link">
              Sign in
            </Link>{' '}
            to save your exam date.
          </p>
        )}
        {failed && (
          <p className="gfi-card-err" role="alert">
            The date wasn't saved. Try again.
          </p>
        )}
        <p className="gfi-card-note">
          Dates from the{' '}
          <a href={EXAM_SCHEDULE_SOURCE} target="_blank" rel="noopener noreferrer" className="gfi-link">
            GATE 2027 schedule
          </a>{' '}
          (tentative).
        </p>
        <div className="gfi-card-links">
          <Link to={GATE_ROUTES.planner} className="gfi-link" onClick={() => setOpen(false)}>
            Another date or a study plan
          </Link>
          <a href={OFFICIAL_MOCK_URL} target="_blank" rel="noopener noreferrer" className="gfi-link">
            Official GATE 2027 mock ↗
          </a>
        </div>
      </PopoverContent>
    </Popover>
  )
}
