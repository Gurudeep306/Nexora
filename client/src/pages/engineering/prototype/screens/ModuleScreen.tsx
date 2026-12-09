/*
  A module page, /engineering/<nn>-<slug> (PRESENTATION.md §5): the module's
  purpose, a placement check at its start, its lessons with their state, and
  the module check and detective case at its end (CURRICULUM.md). One primary
  action: continue where the learner is (or Start, for a new module).
*/
import { ArrowRight, Circle, CircleCheck, CircleDot, Search, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/sc/button'
import { Progress } from '@/components/sc/progress'
import { MODULE_2, type LessonState } from '../data'

export function StateIcon({ state }: { state: LessonState }) {
  const Icon = state === 'done' ? CircleCheck : state === 'going' ? CircleDot : Circle
  const word = state === 'done' ? 'Done' : state === 'going' ? 'In progress' : 'Not started'
  return (
    <span className="ep-state" data-state={state} title={word}>
      <Icon className="size-5" aria-hidden="true" />
      <span className="sr-only">{word}</span>
    </span>
  )
}

export function ModuleScreen() {
  const done = MODULE_2.filter((l) => l.state === 'done').length
  const next = MODULE_2.find((l) => l.state !== 'done')!
  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <p className="ep-kicker">Module 2 · on the path after Networks</p>
        <h2 className="ep-title">HTTP in depth</h2>
        <p className="ep-lead">The language every web request speaks, exactly as the standard defines it (RFC 9110, 9111, 6265 and the Fetch standard).</p>
      </header>

      <div className="ep-module-cols">
        <section className="ep-box" aria-labelledby="ep-lessons">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 id="ep-lessons" className="ep-h2">
              Lessons
            </h3>
            <span className="ep-sample">
              Sample progress: {done} of {MODULE_2.length} done
            </span>
          </div>
          <Progress value={(done / MODULE_2.length) * 100} className="mt-3" aria-label="Module progress" />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="lg" className="ep-touch">
              Continue: {next.id}
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button size="lg" variant="ghost" className="ep-touch">
              Check what I know
            </Button>
          </div>
          <ol className="ep-rows mt-3">
            {MODULE_2.map((l) => (
              <li key={l.id}>
                <a href="?screen=lesson" className="ep-row">
                  <StateIcon state={l.state} />
                  <span className="min-w-0">
                    <span className="ep-row-q block">
                      <span className="ep-row-id mr-2">{l.id}</span>
                      {l.question}
                    </span>
                    <span className="ep-row-sub block">Interview: {l.interview}</span>
                  </span>
                  <ArrowRight className="size-4 text-text-muted" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </section>

        <aside className="grid gap-4" aria-label="At the end of the module">
          <section className="ep-box">
            <div className="flex items-center gap-3">
              <span className="ep-hop-icon" aria-hidden="true">
                <ShieldCheck className="size-4.5" />
              </span>
              <h3 className="ep-h2">Module check</h3>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-text-secondary">Opens when every lesson is done. Questions from the whole module, explained after you answer.</p>
          </section>
          <section className="ep-box">
            <div className="flex items-center gap-3">
              <span className="ep-hop-icon" aria-hidden="true">
                <Search className="size-4.5" />
              </span>
              <h3 className="ep-h2">Detective case</h3>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-text-secondary">After the module check: something is broken, and you find out why with what this module taught.</p>
          </section>
        </aside>
      </div>
    </div>
  )
}
