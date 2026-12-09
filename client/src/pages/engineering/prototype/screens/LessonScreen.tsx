/*
  A lesson (UX.md §1–3), drawn with the pilot lesson 02-01. Laptop: lessons on
  the left, the question, stage and text in the middle, "On this page" and
  progress on the right. Phone: a slim bar, the question, the stage (one view
  at a time), the text; the Code pane and the Why chain open as sheets from
  the bottom. One primary action: the next step.
*/
import { useMemo, useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Code2, HelpCircle, MoreHorizontal, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/sc/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { useIsMobile } from '@/components/sc/use-mobile'
import { MotionStage } from '@/motion/MotionStage'
import { MODULE_2, PREDICT_1, SERVER_JS, WHY_CHAIN } from '../data'
import { STEPS, stageFrames } from '../scenes'
import { StateIcon } from './ModuleScreen'

type View = 'browser' | 'wire' | 'code'
const VIEWS: { id: View; label: string }[] = [
  { id: 'browser', label: 'Browser' },
  { id: 'wire', label: 'Wire and server' },
  { id: 'code', label: 'Code' },
]

function BrowserView({ step }: { step: number }) {
  const b = STEPS[step].browser
  return (
    <div className="ep-browser" aria-label="The small browser">
      <div className="ep-browser-bar">
        <span aria-hidden="true">●</span>
        <span className="truncate">shop.lab{b.url}</span>
      </div>
      <div className="ep-browser-body">
        {b.page === 'cart' && (
          <>
            <p className="text-[15px] font-semibold text-text-primary">Your cart</p>
            <p className="text-[14px] text-text-secondary">1 × book, ₹499</p>
            <span className="inline-flex w-fit rounded-lg bg-[color-mix(in_oklch,var(--color-text-primary)_8%,transparent)] px-3 py-2 text-[14px] font-medium text-text-primary">Pay ₹499</span>
          </>
        )}
        {b.page === 'thanks' && (
          <>
            <p className="text-[15px] font-semibold text-text-primary">Thank you</p>
            <p className="text-[14px] text-text-secondary">Your order for a book is placed.</p>
          </>
        )}
        {b.page === 'confirm' && (
          <div role="alertdialog" aria-label="The browser asks first" className="grid gap-2 rounded-xl bg-bg-surface p-3 shadow-[var(--ui-solid)]">
            <p className="flex items-center gap-2 text-[14px] font-semibold text-text-primary">
              <TriangleAlert className="size-4 text-state-warning" aria-hidden="true" />
              Resend?
            </p>
            <p className="text-[13px] leading-relaxed text-text-secondary">This page came from a form you sent. Refreshing sends it again.</p>
            <p className="ep-sample">Wording differs by browser; the lesson shows each one.</p>
          </div>
        )}
      </div>
    </div>
  )
}

function CodePane({ line }: { line?: number }) {
  return (
    <pre className="ep-code" aria-label="server.js">
      {SERVER_JS.map((t, i) => (
        <span key={i} data-on={line === i + 1 || undefined}>
          <b>{i + 1}</b>
          {t || ' '}
        </span>
      ))}
    </pre>
  )
}

function WhyChain({ onShow }: { onShow: (s: number) => void }) {
  return (
    <div className="grid gap-3">
      <p className="text-[15px] font-semibold text-text-primary">Why did the browser ask before resending?</p>
      <ol className="ep-chain">
        {WHY_CHAIN.map((w, i) => (
          <li key={w.text}>
            <span className="min-w-0">
              <span className="block text-[14px] text-text-primary">{w.text}</span>
              <span className="block font-mono text-[12px] text-text-muted">{w.where}</span>
            </span>
            {w.show !== 'source' ? (
              <Button variant="ghost" className="ep-touch" onClick={() => onShow(i === 0 ? 4 : 1)}>
                Show
              </Button>
            ) : (
              <span className="w-11" />
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function LessonScreen() {
  const frames = useMemo(() => stageFrames(), [])
  const [step, setStep] = useState(0)
  const [view, setView] = useState<View>('wire')
  const [picked, setPicked] = useState<string | null>(null)
  const [why, setWhy] = useState(false)
  const [code, setCode] = useState(false)
  const phone = useIsMobile()
  const s = STEPS[step]
  const choose = (id: string) => {
    setPicked(id)
    setStep(3) // the stage runs to the moment in question: the refresh
  }

  const stage = (
    <section className="ep-stage" aria-label="The stage">
      <div className="ep-stage-top">
        <div className="ep-views" role="tablist" aria-label="Views">
          {VIEWS.filter((v) => !(phone && v.id === 'code')).map((v) => (
            <button key={v.id} type="button" role="tab" aria-selected={view === v.id} onClick={() => setView(v.id)}>
              {v.label}
            </button>
          ))}
        </div>
        <span className="ep-label">
          <i aria-hidden="true" />
          Live
        </span>
      </div>
      <div className="ep-view" data-split={view === 'wire' && !phone} role="tabpanel" aria-label={VIEWS.find((v) => v.id === view)!.label}>
        {view === 'browser' && <BrowserView step={step} />}
        {view === 'wire' && (
          <>
            <MotionStage frames={frames} index={step} label={`Wire and server, step ${step + 1}: ${s.title}`} />
            {!phone && <BrowserView step={step} />}
          </>
        )}
        {view === 'code' && <CodePane line={s.line} />}
      </div>
      <div className="ep-steps">
        <Button variant="ghost" size="icon" className="ep-touch" aria-label="Previous step" disabled={step === 0} onClick={() => setStep(step - 1)}>
          <ChevronLeft />
        </Button>
        <span className="ep-steps-count" aria-live="polite">
          {step + 1} / {STEPS.length}
        </span>
        <Button size="icon" className="ep-touch" aria-label="Next step" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>
          <ChevronRight />
        </Button>
        <span className="ep-steps-title">{s.title}</span>
        <span className="ml-auto flex items-center gap-1">
          {phone && (
            <Button variant="ghost" className="ep-touch" onClick={() => setCode(true)}>
              <Code2 data-icon="inline-start" />
              Code
            </Button>
          )}
          <Button variant="ghost" className="ep-touch" onClick={() => setWhy(true)}>
            <HelpCircle data-icon="inline-start" />
            Why?
          </Button>
        </span>
      </div>
    </section>
  )

  return (
    <div className="ep-lesson">
      <nav className="ep-side ep-box !p-2" aria-label="Module 2 lessons">
        <p className="ep-kicker px-2 py-1">HTTP in depth</p>
        <ol className="ep-rows">
          {MODULE_2.slice(0, 6).map((l) => (
            <li key={l.id}>
              <a href="?screen=lesson" className="flex min-h-11 items-center gap-2 rounded-[10px] px-1.5 text-[13px] leading-snug hover:bg-[color-mix(in_oklch,var(--color-text-primary)_5%,transparent)]" aria-current={l.id === '02-01' ? 'page' : undefined}>
                <StateIcon state={l.id === '02-01' ? 'going' : l.state} />
                <span className={l.id === '02-01' ? 'font-semibold text-text-primary' : 'text-text-secondary'}>{l.question}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <article className="grid min-w-0 gap-5">
        <div className="ep-phonebar">
          <a href="?screen=module" className="inline-flex min-h-11 items-center gap-1.5 text-[14px] text-text-secondary">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Lessons
          </a>
          <span className="ep-row-id">02-01</span>
          <Button variant="ghost" size="icon" className="ep-touch" aria-label="More">
            <MoreHorizontal />
          </Button>
        </div>
        <header className="grid gap-2">
          <p className="ep-kicker">Lesson 02-01 · about 25 minutes</p>
          <h2 className="ep-title">Why does refreshing a payment page warn you?</h2>
          <p className="ep-lead">
            You pay for something online. The "Thank you" page loads. You press refresh, and the browser stops you. Refresh any ordinary page and nothing like that happens. Why does the browser treat these two pages differently?
          </p>
        </header>

        {stage}

        <section className="grid gap-3" aria-labelledby="ep-explore">
          <h3 id="ep-explore" className="ep-h2">
            Try it
          </h3>
          <p className="ep-lead">A small browser with a shop open in it, and the shop's server beside it. The Wire view shows every request and every response.</p>
          <ol className="ml-5 list-decimal text-[15px] leading-relaxed text-text-secondary">
            <li>Open Cart. Watch the request appear.</li>
            <li>Press Pay ₹499. Watch the second request.</li>
          </ol>
        </section>

        <section className="ep-box" aria-labelledby="ep-predict">
          <h3 id="ep-predict" className="ep-h2">
            Predict
          </h3>
          <p className="mt-1 text-[15px] leading-relaxed text-text-secondary">{PREDICT_1.prompt}</p>
          <div className="ep-options" role="group" aria-label="Your prediction">
            {PREDICT_1.options.map((o) => {
              const mine = picked === o.id
              return (
                <div key={o.id}>
                  <button type="button" className="ep-option w-full" data-picked={mine ? (o.right ? 'right' : 'wrong') : undefined} aria-pressed={mine} onClick={() => choose(o.id)}>
                    {o.text}
                  </button>
                  {mine && <p className="ep-why">{o.why}</p>}
                </div>
              )
            })}
          </div>
        </section>
      </article>

      <aside className="ep-side ep-box" aria-label="On this page">
        <p className="ep-kicker">On this page</p>
        <ul className="mt-2 grid gap-1 text-[13px] text-text-secondary">
          {['Question', 'Try it', 'Predict', 'Two requests, two methods', 'What the browser knows', 'Fix 1: Post/Redirect/Get', 'Fix 2: idempotency keys', 'Check'].map((t, i) => (
            <li key={t} className={i === 2 ? 'font-semibold text-text-primary' : undefined}>
              {t}
            </li>
          ))}
        </ul>
        <p className="ep-kicker mt-5">Progress</p>
        <div className="ep-progress mt-2">
          <div>
            <span>Predictions</span>
            <span>{picked ? 1 : 0} of 3</span>
          </div>
          <div>
            <span>Check</span>
            <span>Not yet</span>
          </div>
          <div>
            <span>Drill</span>
            <span>Not yet</span>
          </div>
        </div>
      </aside>

      <Sheet open={why} onOpenChange={setWhy}>
        <SheetContent side={phone ? 'bottom' : 'right'} className="max-h-[80vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Why?</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-6">
            <WhyChain
              onShow={(n) => {
                setStep(n)
                setWhy(false)
              }}
            />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={code} onOpenChange={setCode}>
        <SheetContent side="bottom" className="max-h-[60vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>server.js</SheetTitle>
          </SheetHeader>
          <div className="pb-4">
            <CodePane line={s.line} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
