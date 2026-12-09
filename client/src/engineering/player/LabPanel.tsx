/*
  A module's lab (UNIVERSITY.md §4): the task, the learner's files, the
  visible tests (run here in jsrun for quick feedback) and "Submit for
  judging", which the server judges against hidden, seeded variants
  (RISKS.md R46, CONTRACTS.md C7). The result shows the score and, for each
  hidden test that failed, what the learner's own code did; never the hidden
  inputs.

  The lesson player (P08) mounts it on the module's lab page; P06's Code pane
  replaces the plain editor below.
*/
import { useEffect, useRef, useState } from 'react'
import { CircleCheck, CircleX } from 'lucide-react'
import { Button } from '@/components/sc/button'
import { Textarea } from '@/components/sc/textarea'
import type { LabResult } from '../contracts.ts'
import type { Translator } from '../i18n/t.ts'
import { runVisible, type VisibleResult, type VisibleTest } from '../lesson/labRun.ts'

export interface LabPanelProps {
  module: string
  t: Translator
  /** the lab's text in the learner's language: task, test <id> */
  blocks: Readonly<Record<string, string>>
  /** the starter files, path (without starter/) → text */
  starter: Readonly<Record<string, string>>
  /** lab.json's visible test ids, with the functions lab/visible.ts exports for them */
  visible: Readonly<Record<string, VisibleTest>>
  limits: { steps: number; ms: number }
  /** the API (the default uses fetch); tests and the prototype pass their own */
  api?: {
    submit(files: Record<string, string>): Promise<{ status: number; body: { state?: string; error?: string } }>
    result(): Promise<LabResult & { error?: string }>
  }
  renderText?: (text: string) => React.ReactNode
}

const plain = (text: string) =>
  text.split(/\n{2,}/).map((p, i) => (
    <p key={i} className="text-[15px] leading-relaxed text-text-secondary">
      {p}
    </p>
  ))

function fetchApi(module: string): NonNullable<LabPanelProps['api']> {
  const base = `/api/engineering/labs/${encodeURIComponent(module)}`
  return {
    async submit(files) {
      const r = await fetch(`${base}/submit`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ files }) })
      return { status: r.status, body: await r.json().catch(() => ({})) }
    },
    async result() {
      const r = await fetch(`${base}/result`, { credentials: 'same-origin' })
      return r.json()
    },
  }
}

export function LabPanel(props: LabPanelProps) {
  const { t, blocks, starter, module } = props
  const render = props.renderText ?? plain
  const [api] = useState(() => props.api ?? fetchApi(module))
  const [files, setFiles] = useState<Record<string, string>>({ ...starter })
  const [visible, setVisible] = useState<VisibleResult[] | null>(null)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<(LabResult & { error?: string }) | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const entry = Object.keys(starter)[0]
  const poll = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    let live = true
    api.result().then((r) => live && setResult(r)).catch(() => {})
    return () => {
      live = false
      if (poll.current) clearTimeout(poll.current)
    }
  }, [api])

  const watch = () => {
    poll.current = setTimeout(async () => {
      const r = await api.result().catch(() => null)
      if (!r) return watch()
      setResult(r)
      if (r.state === 'queued' || r.state === 'running') watch()
    }, 1500)
  }

  async function runTests() {
    setRunning(true)
    try {
      setVisible(await runVisible(files, entry, props.visible, props.limits))
    } finally {
      setRunning(false)
    }
  }

  async function submit() {
    setMessage(null)
    const r = await api.submit(files).catch(() => ({ status: 0, body: { error: 'eng.ui.lab.unavailable' } }))
    if (r.status === 202) {
      setResult({ state: 'queued' })
      watch()
    } else setMessage(r.body.error && /^eng\.ui\./.test(r.body.error) ? r.body.error : 'eng.ui.lab.unavailable')
  }

  const busy = result?.state === 'queued' || result?.state === 'running'
  return (
    <section className="grid gap-5" data-ui="lab" aria-labelledby={`lab-${module}`}>
      <header className="grid gap-1">
        <h2 id={`lab-${module}`} className="text-[20px] font-semibold text-text-primary">
          {t('eng.ui.lab')}
        </h2>
      </header>
      <div className="ui-solid grid gap-2 rounded-xl bg-bg-surface p-4">
        <h3 className="text-[15px] font-semibold text-text-primary">{t('eng.ui.lab.task')}</h3>
        {render(blocks.task ?? '')}
      </div>
      {Object.keys(files).map((name) => (
        <label key={name} className="grid gap-1 text-[14px] text-text-secondary">
          <span className="font-mono text-[13px] text-text-primary">{name}</span>
          <Textarea value={files[name]} onChange={(e) => setFiles((f) => ({ ...f, [name]: e.target.value }))} rows={12} spellCheck={false} className="font-mono text-[13px]" />
        </label>
      ))}
      <div className="grid gap-3">
        <p className="text-[13px] text-text-muted">{t('eng.ui.lab.visible-note')}</p>
        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="outline" onClick={() => void runTests()} disabled={running}>
            {t('eng.ui.lab.run-visible')}
          </Button>
          <Button type="button" onClick={() => void submit()} disabled={busy}>
            {t('eng.ui.lab.submit')}
          </Button>
        </div>
        {visible && (
          <ul className="grid gap-1.5" aria-label={t('eng.ui.lab.run-visible')}>
            {visible.map((v) => (
              <li key={v.id} className="flex items-start gap-2 text-[14px] text-text-primary">
                {v.pass ? <CircleCheck className="mt-0.5 size-4 text-state-success" aria-hidden="true" /> : <CircleX className="mt-0.5 size-4 text-state-error" aria-hidden="true" />}
                <span>
                  <span className="sr-only">{v.pass ? t('eng.ui.lab.test-passed') : t('eng.ui.lab.test-failed')}: </span>
                  {blocks[`test ${v.id}`] ?? v.id}
                  {v.stop === 'limit' && <span className="block text-text-secondary">{t('eng.ui.lab.fail.limit')}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div role="status" aria-live="polite" className="ui-solid grid gap-2 rounded-xl bg-bg-surface p-4">
        {message ? (
          <p className="text-[14px] text-text-primary">{t(message)}</p>
        ) : (
          <p className="text-[14px] text-text-primary">{t(`eng.ui.lab.state.${result?.state ?? 'none'}`)}</p>
        )}
        {result?.state === 'done' && result.report && (
          <>
            <p className="text-[15px] font-semibold text-text-primary">
              {result.report.failures.length ? t('eng.ui.lab.score', { passed: result.report.passed, total: result.report.total }) : t('eng.ui.lab.passed')}
            </p>
            <ul className="grid gap-1.5">
              {result.report.failures.map((f) => (
                <li key={f.test} className="flex items-start gap-2 text-[14px] text-text-primary">
                  <CircleX className="mt-0.5 size-4 text-state-error" aria-hidden="true" />
                  <span>
                    {blocks[`test ${f.test}`] ?? f.test}
                    <span className="block text-text-secondary">{t(f.message, { got: '', error: '', ...f.values })}</span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}
