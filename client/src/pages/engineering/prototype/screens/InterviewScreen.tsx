/*
  Interview practice (PRESENTATION.md §5, UX.md §5): drills grouped by topic,
  each tied to the lesson that teaches it; due repeats first. One primary
  action: Practise. The timer is off by default and turned on by choice.
*/
import { useState } from 'react'
import { ArrowRight, Clock } from 'lucide-react'
import { Button } from '@/components/sc/button'
import { Switch } from '@/components/sc/switch'
import { DRILL_TOPICS } from '../data'

export function InterviewScreen() {
  const [timer, setTimer] = useState(false)
  const due = DRILL_TOPICS.flatMap((t) => t.drills.filter((d) => d.due).map((d) => ({ ...d, topic: t.topic })))
  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <p className="ep-kicker">Interview practice</p>
        <h2 className="ep-title">Say it the way an interviewer wants to hear it</h2>
        <p className="ep-lead">Every drill comes from a lesson you finished. Answer aloud or in writing, then compare with the model answer and the lesson's stage.</p>
      </header>

      <div className="ep-module-cols">
        <section className="ep-box" aria-labelledby="ep-due">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 id="ep-due" className="ep-h2">
              Due today
            </h3>
            <span className="ep-sample">Sample: {due.length} repeats due</span>
          </div>
          <ol className="ep-rows mt-3">
            {due.map((d) => (
              <li key={d.question}>
                <div className="ep-row">
                  <span className="ep-state" data-state="going" aria-hidden="true">
                    <Clock className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="ep-row-q block">{d.question}</span>
                    <span className="ep-row-sub block">
                      {d.topic} · from lesson {d.lesson}
                    </span>
                  </span>
                  <span />
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Button size="lg" className="ep-touch">
              Practise
              <ArrowRight data-icon="inline-end" />
            </Button>
            <label className="inline-flex min-h-11 items-center gap-2 text-[14px] text-text-secondary">
              <Switch checked={timer} onCheckedChange={setTimer} aria-label="Time my answers" />
              Time my answers
            </label>
          </div>
        </section>

        <section className="ep-box" aria-labelledby="ep-topics">
          <h3 id="ep-topics" className="ep-h2">
            By topic
          </h3>
          <ol className="ep-rows mt-2">
            {DRILL_TOPICS.map((t) => (
              <li key={t.topic}>
                <a href="?screen=interview" className="ep-row">
                  <span className="ep-row-id">{t.drills.length}</span>
                  <span className="min-w-0">
                    <span className="ep-row-q block">{t.topic}</span>
                    <span className="ep-row-sub block">Lessons {t.drills.map((d) => d.lesson).join(', ')}</span>
                  </span>
                  <ArrowRight className="size-4 text-text-muted" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
