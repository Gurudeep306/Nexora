/*
  The GATE paper menu (04 §3.0.2): "GATE CSE ▾" in the section row. One menu
  for the paper the member prepares for; every GATE page then shows that
  paper. The choice is kept on the server (the plan's `exam`) and in this
  browser (examStore, which keeps other tabs in step).

  "Both papers" is for members who sit CSE and DA. The lists still show one
  paper at a time, so the menu then also asks which one to show (examStore
  keeps only CSE or DA, as every list reads it).
*/
import { useState } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/sc/dropdown-menu'
import { Icon } from '@/components/icon/Icon'
import { ChevronDown } from '@/components/icon/lucide'
import { useAuth } from '@/context/AuthContext'
import { gateApi } from '@/gate/api'
import { formatIndianDate, formatTime, sessionsFor } from '@/gate/examSchedule'
import { useGateExam, type GateExam } from '@/gate/shell/examStore'
import { useGatePlan } from '@/gate/shell/useGateData'
import { DEFAULT_PLAN, readLocalPlan } from '@/gate/insights/planInputs'

type Choice = 'CSE' | 'DA' | 'BOTH'

const PAPERS: { id: Choice; name: string; short: string }[] = [
  { id: 'CSE', name: 'Computer Science and IT (CS)', short: 'GATE CSE' },
  { id: 'DA', name: 'Data Science and AI (DA)', short: 'GATE DA' },
  { id: 'BOTH', name: 'Both papers', short: 'GATE CSE and DA' },
]

function Sittings({ paper }: { paper: 'CSE' | 'DA' }) {
  return (
    <span className="gfi-menu-sub tnum">
      {sessionsFor(paper).map((s) => (
        <span key={s.id} className="block">
          {s.id} {formatIndianDate(s.date)}, {formatTime(s.start)}–{formatTime(s.end)}
        </span>
      ))}
    </span>
  )
}

export function PaperMenu({ open, onOpenChange }: { open?: boolean; onOpenChange?: (open: boolean) => void }) {
  const { user } = useAuth()
  const [exam, setExam] = useGateExam()
  const q = useGatePlan()
  const [failed, setFailed] = useState(false)
  const plan = q.data ?? readLocalPlan()
  const choice: Choice = plan?.exam === 'BOTH' ? 'BOTH' : exam
  const current = PAPERS.find((p) => p.id === choice)!

  const choose = async (value: Choice) => {
    if (value !== 'BOTH') setExam(value)
    if (!user) return
    setFailed(false)
    try {
      const base = plan ?? DEFAULT_PLAN
      // A sitting of the other paper can't stay: the server refuses a CS sitting on a DA plan.
      const keepSitting = value === 'BOTH' || !base.examSession || base.examSession === 'other' || base.examSession.startsWith(value === 'DA' ? 'DA' : 'CS')
      const r = await gateApi.savePlan({ ...base, exam: value, ...(keepSitting ? {} : { examSession: null }) })
      q.setData(r.plan)
    } catch {
      setFailed(true)
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger render={<button type="button" className="gfi-paper" aria-label={`Paper: ${current.short}. Change paper`} />}>
        {current.short}
        <Icon icon={ChevronDown} size={16} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="gfi-menu">
        <DropdownMenuGroup>
          <DropdownMenuLabel>I'm preparing for</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={choice} onValueChange={(v) => void choose(v as Choice)}>
            {PAPERS.map((p) => (
              <DropdownMenuRadioItem key={p.id} value={p.id} className="gfi-menu-item">
                <span className="grid gap-0.5">
                  <span>{p.name}</span>
                  {p.id !== 'BOTH' && <Sittings paper={p.id} />}
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        {choice === 'BOTH' && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Show questions for</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={exam} onValueChange={(v) => setExam(v as GateExam)}>
                <DropdownMenuRadioItem value="CSE">CSE and IT</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="DA">DA</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </>
        )}
        {failed && (
          <p className="gfi-menu-err" role="alert">
            Your choice is kept in this browser; it couldn't be saved to your account.
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
