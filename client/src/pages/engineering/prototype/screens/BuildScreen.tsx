/*
  The Build page (PRESENTATION.md §5, CURRICULUM.md Module 14): one real
  project from idea to live, step by step, by hand or with AI. One primary
  action: Continue building.
*/
import { ArrowRight, GitBranch } from 'lucide-react'
import { Button } from '@/components/sc/button'
import { Progress } from '@/components/sc/progress'
import { BUILD_STEPS } from '../data'
import { StateIcon } from './ModuleScreen'

export function BuildScreen() {
  const done = BUILD_STEPS.filter((s) => s.state === 'done').length
  const next = BUILD_STEPS.find((s) => s.state !== 'done')!
  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <p className="ep-kicker">Module 14 · Build</p>
        <h2 className="ep-title">Build one real thing, end to end</h2>
        <p className="ep-lead">From an idea to a spec, a server, pages, tests and a free deploy, using everything from the path.</p>
      </header>

      <div className="ep-module-cols">
        <section className="ep-box" aria-labelledby="ep-build">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 id="ep-build" className="ep-h2">
              Your project
            </h3>
            <span className="ep-sample">
              Sample progress: {done} of {BUILD_STEPS.length} steps
            </span>
          </div>
          <Progress value={(done / BUILD_STEPS.length) * 100} className="mt-3" aria-label="Project progress" />
          <div className="mt-4">
            <Button size="lg" className="ep-touch">
              Continue building: {next.id}
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
          <ol className="ep-rows mt-3">
            {BUILD_STEPS.map((s) => (
              <li key={s.id}>
                <a href="?screen=lesson" className="ep-row">
                  <StateIcon state={s.state} />
                  <span className="min-w-0">
                    <span className="ep-row-q block">
                      <span className="ep-row-id mr-2">{s.id}</span>
                      {s.question}
                    </span>
                    <span className="ep-row-sub block">Interview: {s.interview}</span>
                  </span>
                  <ArrowRight className="size-4 text-text-muted" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </section>

        <aside className="ep-box" aria-labelledby="ep-repo">
          <div className="flex items-center gap-3">
            <span className="ep-hop-icon" aria-hidden="true">
              <GitBranch className="size-4.5" />
            </span>
            <h3 id="ep-repo" className="ep-h2">
              Your repository
            </h3>
          </div>
          <p className="mt-2 text-[14px] leading-relaxed text-text-secondary">Each step ends with a commit in your own repository, so the finished project is yours to show.</p>
          <p className="ep-sample mt-3">Not connected yet in this prototype.</p>
        </aside>
      </div>
    </div>
  )
}
