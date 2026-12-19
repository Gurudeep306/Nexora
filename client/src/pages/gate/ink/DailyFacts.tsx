/*
  After the question of the day under Nexora Ink (04 §3.14): the verdict,
  how members did, your own record and this month, and a spoiler-free line
  to share. Wordle-style facts; "longest run" is a fact, never a headline.
*/
import { useState } from 'react'
import { Icon } from '@/components/icon/Icon'
import { CircleCheck, CircleX } from '@/components/icon/lucide'
import type { CommunityStats } from '@/gate/api'
import { dailyRecord, lastThirty, type DailyLog } from '@/gate/ink/daily'
import { fmtDuration } from '@/gate/useQuestionTimer'
import './gate-home-ink.css'


const share = (s: number) => `${Math.round(s * 100)}%`
const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`

export function DailyFacts({ date, today, stats, log, run }: { date: string; today?: { outcome: string; timeMs: number }; stats?: CommunityStats; log: DailyLog; run: ReturnType<typeof dailyRecord> }) {
  const [copied, setCopied] = useState(false)
  const right = today?.outcome === 'correct'
  const month = lastThirty(log, date)
  const day = new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })
  const text = `NexoraGuru question of the day, ${day}: ${right ? 'correct' : 'answered'}${today?.timeMs ? ` in ${fmtDuration(today.timeMs)}` : ''}`
  const doShare = async () => {
    try {
      if (navigator.share) await navigator.share({ text, url: `${location.origin}/gate/daily` })
      else {
        await navigator.clipboard.writeText(`${text}\n${location.origin}/gate/daily`)
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
      }
    } catch {
      /* cancelled */
    }
  }
  return (
    <section className="gdi-facts" aria-label="How today went">
      {today && (
        <p className="gdi-verdict" data-right={right || undefined}>
          <Icon icon={right ? CircleCheck : CircleX} size={16} />
          <span>
            {right ? 'Correct' : 'Not right this time'}
            {today.timeMs ? ` · ${fmtDuration(today.timeMs)}` : ''}
          </span>
        </p>
      )}
      {stats && stats.rightShare != null && stats.members > 0 && (
        <p className="ghi-quiet tnum">
          {share(stats.rightShare)} of {stats.members.toLocaleString('en-IN')} members got this right
          {stats.medianSeconds != null ? ` · median ${mmss(stats.medianSeconds)}` : ''}
        </p>
      )}
      <p className="ghi-quiet tnum">
        Answered {run.answered} · right {run.answered ? share(run.right / run.answered) : '0%'} · longest run {run.longest} {run.longest === 1 ? 'day' : 'days'}
      </p>
      <div>
        <p className="ghi-h4">This month</p>
        <ol className="gdi-month" aria-label="The last 30 days">
          {month.map((d) => (
            <li key={d.date} className="gdi-sq" data-state={d.state} title={`${d.date}: ${d.state}`}>
              <span className="sr-only">
                {d.date}: {d.state}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <button type="button" className="ghi-daily-go gdi-share" onClick={() => void doShare()}>
        {copied ? 'Copied' : 'Share result'}
      </button>
    </section>
  )
}
