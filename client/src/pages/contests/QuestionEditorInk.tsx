/*
  A GATE-style question of your own, edited in the builder's side sheet under
  Nexora Ink (docs/redesign/04-practice-gate.md §2.5.2). The same data and
  API as today's components/contests/hosted/QuestionEditor.tsx: one answer
  (MCQ), one or more (MSQ) or a number range (NAT), marks and the negative,
  figures, a live preview and a solution. Saves 800 ms after each change and
  once more when it closes.
*/
import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/sc/button'
import { Checkbox } from '@/components/sc/checkbox'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { RadioGroup, RadioGroupItem } from '@/components/sc/radio-group'
import { Input } from '@/components/sc/input'
import { TextField } from '@/components/sc/text-field'
import { Icon } from '@/components/icon/Icon'
import { ImagePlus, Plus, Trash2, X } from '@/components/icon/lucide'
import { Markdown } from '@/learn/md'
import { ApiError, api } from '@/lib/api'
import { TYPE_LABEL, type OwnQuestion, type QType } from '@/components/contests/hosted/api'

const LETTERS = 'ABCDEFGH'

export function QuestionEditorInk({
  contestId,
  qid,
  initial,
  disabled,
  onSaved,
}: {
  contestId: number
  qid: string
  initial: OwnQuestion
  disabled?: boolean
  onSaved: () => void
}) {
  const [q, setQ] = useState<OwnQuestion>(initial)
  const [state, setState] = useState<'saved' | 'saving' | 'unsaved' | 'failed'>('saved')
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latest = useRef(q)
  const file = useRef<HTMLInputElement>(null)
  const uid = useId()
  const url = `/api/hosted/${contestId}/questions/${qid}`

  const save = async () => {
    setState('saving')
    try {
      await api.put(url, { data: latest.current })
      setState('saved')
      setError(null)
      onSaved()
    } catch (e) {
      setState('failed')
      setError(e instanceof ApiError ? e.message : 'Could not save the question')
    }
  }
  const change = (patch: Partial<OwnQuestion>) => {
    const next = { ...latest.current, ...patch }
    latest.current = next
    setQ(next)
    setState('unsaved')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => void save(), 800)
  }
  // Save what is left when the sheet closes.
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current)
        void api.put(url, { data: latest.current }).catch(() => {})
      }
    },
    [url],
  )

  const setType = (type: QType) => {
    if (type === q.type) return
    change({
      type,
      answer: type === 'NAT' ? { min: 0, max: 0 } : type === 'MSQ' ? [] : null,
      options: type === 'NAT' ? [] : q.options.length >= 2 ? q.options : ['', '', '', ''],
      negative: type === 'MCQ' ? Math.round((q.marks / 3) * 100) / 100 : 0,
    })
  }
  const nat = q.type === 'NAT' && q.answer && typeof q.answer === 'object' && !Array.isArray(q.answer) ? q.answer : { min: 0, max: 0 }
  const msq = Array.isArray(q.answer) ? q.answer : []
  const toggle = (l: string) => change({ answer: msq.includes(l) ? msq.filter((x) => x !== l) : [...msq, l].sort() })
  const removeOption = (i: number) => {
    const l = LETTERS[i]
    const options = q.options.filter((_, j) => j !== i)
    // Answers after the removed option move up one letter.
    const shift = (x: string) => (LETTERS.indexOf(x) > i ? LETTERS[LETTERS.indexOf(x) - 1] : x)
    const answer = Array.isArray(q.answer) ? q.answer.filter((x) => x !== l).map(shift) : q.answer === l ? null : typeof q.answer === 'string' ? shift(q.answer) : q.answer
    change({ options, answer })
  }

  const upload = async (f: File) => {
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', f)
      const r = await api.post<{ url: string }>(`/api/hosted/${contestId}/image`, fd, { timeoutMs: 60000 })
      change({ figures: [...q.figures, { url: r.url, alt: f.name.replace(/\.[a-z]+$/i, '') }] })
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not upload the picture')
    } finally {
      setUploading(false)
      if (file.current) file.current.value = ''
    }
  }

  const option = (o: string, i: number) => {
    const l = LETTERS[i]
    return (
      <div key={i} className="ibd-opt">
        {q.type === 'MSQ' ? <Checkbox checked={msq.includes(l)} onCheckedChange={() => toggle(l)} aria-label={`Option ${l} is right`} /> : <RadioGroupItem value={l} aria-label={`Option ${l} is right`} />}
        <span className="ibd-opt-letter" aria-hidden="true">
          {l}
        </span>
        <Input value={o} onChange={(e) => change({ options: q.options.map((x, j) => (j === i ? e.target.value : x)) })} aria-label={`Option ${l}`} placeholder={`Option ${l}`} />
        <Button variant="ghost" size="icon-sm" aria-label={`Remove option ${l}`} disabled={q.options.length <= 2} onClick={() => removeOption(i)}>
          <Icon icon={Trash2} size={16} />
        </Button>
      </div>
    )
  }

  return (
    <fieldset className="ibd-q" disabled={disabled}>
      <legend className="sr-only">Edit the question</legend>
      <p className="ibd-q-state" role="status">
        {state === 'saving' ? 'Saving…' : state === 'unsaved' ? 'Not saved yet' : state === 'failed' ? <span className="ibd-err">Not saved: {(error ?? '').replace(/[.!?]+$/, '')}</span> : 'Saved'}
      </p>
      <div className="ibd-q-row">
        <label className="ibd-field">
          <span className="ibd-label">Kind of answer</span>
          <NativeSelect value={q.type} onChange={(e) => setType(e.target.value as QType)}>
            {(Object.keys(TYPE_LABEL) as QType[]).map((t) => (
              <NativeSelectOption key={t} value={t}>
                {t} · {TYPE_LABEL[t]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <TextField label="Marks" type="number" inputMode="decimal" value={String(q.marks)} onValueChange={(v) => change({ marks: Math.max(0.25, Math.min(100, Number(v) || 1)) })} />
        <TextField label="Wrong answer loses" type="number" inputMode="decimal" value={String(q.negative)} onValueChange={(v) => change({ negative: Math.max(0, Math.min(q.marks, Number(v) || 0)) })} />
      </div>

      <TextField label="Question" multiline rows={6} description="Markdown, with $maths$ like $x^2$." value={q.text} onValueChange={(v) => change({ text: v })} placeholder="Write the question" />
      <div className="ibd-preview" aria-label="Preview" role="group">
        <p className="ibd-label">Preview</p>
        {q.text.trim() ? <Markdown md={q.text} /> : <p className="ibd-quiet">The question shows here as people will see it.</p>}
      </div>

      <div className="ibd-field">
        <span className="ibd-label" id={`${uid}-figs`}>
          Figures
        </span>
        <div className="ibd-figs" role="group" aria-labelledby={`${uid}-figs`}>
          {q.figures.map((f, i) => (
            <figure key={f.url} className="ibd-fig">
              <img src={f.url} alt={f.alt || `Figure ${i + 1}`} />
              <Button variant="ghost" size="icon-sm" aria-label={`Remove figure ${i + 1}`} onClick={() => change({ figures: q.figures.filter((_, j) => j !== i) })}>
                <Icon icon={X} size={16} />
              </Button>
            </figure>
          ))}
          {q.figures.length < 6 && (
            <>
              <input ref={file} type="file" accept="image/png,image/jpeg,image/gif,image/webp" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} />
              <Button variant="secondary" size="sm" onClick={() => file.current?.click()} disabled={uploading}>
                <Icon icon={ImagePlus} size={16} /> {uploading ? 'Uploading…' : 'Add a figure'}
              </Button>
            </>
          )}
        </div>
        <span className="ibd-hint">PNG, JPEG, GIF or WebP, up to 2 MB. Shown under the question.</span>
      </div>

      {q.type === 'NAT' ? (
        <div className="ibd-q-row">
          <TextField label="Correct answer" type="number" inputMode="decimal" value={String(nat.min)} onValueChange={(v) => change({ answer: { min: Number(v), max: Math.max(Number(v), nat.max) } })} />
          <TextField label="Up to (for a range)" type="number" inputMode="decimal" value={String(nat.max)} onValueChange={(v) => change({ answer: { min: nat.min, max: Number(v) } })} description="Any answer from the first number to the second is right." />
        </div>
      ) : (
        <fieldset className="ibd-opts">
          <legend className="ibd-label">Options · mark the {q.type === 'MSQ' ? 'right ones' : 'right one'}</legend>
          {q.type === 'MSQ' ? (
            q.options.map(option)
          ) : (
            <RadioGroup value={typeof q.answer === 'string' ? q.answer : ''} onValueChange={(v) => change({ answer: String(v) })} aria-label="The right option" className="ibd-opts-list">
              {q.options.map(option)}
            </RadioGroup>
          )}
          {q.options.length < LETTERS.length && (
            <Button variant="ghost" size="sm" className="ibd-start" onClick={() => change({ options: [...q.options, ''] })}>
              <Icon icon={Plus} size={16} /> Add an option
            </Button>
          )}
        </fieldset>
      )}

      <TextField label="Solution" multiline rows={4} description="Shown with the answer when people may review." value={q.solution} onValueChange={(v) => change({ solution: v })} placeholder="Explain the steps" />
    </fieldset>
  )
}
