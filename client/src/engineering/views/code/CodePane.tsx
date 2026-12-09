/*
  The Code pane (C5; VISUALS.md §7.1): the file the run's code came from, on
  CodeMirror 6 (through adapters/codemirror.ts). The lines the current step
  ran are dimly lit and the selected event's line is lit in the accent; a
  click on a line, or Enter on it, selects the event that line stands for,
  and every view lights it (code and picture linked both ways). Lesson code
  is read only; the learner's own is editable.
*/
import { useEffect, useMemo, useRef } from '../../adapters/react.ts'
import type { ViewProps } from '../run.ts'
import { translator } from '../../i18n/index.ts'
import { codeEditor, type CodeEditor } from '../../adapters/codemirror.ts'
import { eventAtLine, lineOf, linesRun } from './lines.ts'

export interface CodePaneProps extends ViewProps {
  files: Readonly<Record<string, string>>
  file?: string
  readOnly?: boolean
  onChange?(file: string, source: string): void
}

export function CodePane({ events, steps, step, selected, onSelect, lang, files, file, readOnly = true, onChange }: CodePaneProps) {
  const t = useMemo(() => translator(lang), [lang])
  const name = file ?? Object.keys(files)[0] ?? ''
  const host = useRef<HTMLDivElement>(null)
  const edRef = useRef<CodeEditor | null>(null)
  const liveRef = useRef({ events, steps, step, onSelect, onChange, name })
  useEffect(() => {
    liveRef.current = { events, steps, step, onSelect, onChange, name }
  })

  useEffect(() => {
    if (!host.current) return
    const editor = codeEditor(host.current, {
      doc: files[name] ?? '',
      readOnly,
      label: t('eng.ui.code.file', { file: name }),
      onLine: (line) => {
        const c = liveRef.current
        const seq = eventAtLine(c.events, c.steps, c.step, c.name, line)
        if (seq !== null) c.onSelect(seq)
      },
      onChange: (doc) => liveRef.current.onChange?.(liveRef.current.name, doc),
    })
    edRef.current = editor
    return () => {
      editor.destroy()
      edRef.current = null
    }
    // The editor is made once per file; its text and marks are updated below.
  }, [name]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    edRef.current?.setDoc(files[name] ?? '')
  }, [files, name])
  useEffect(() => {
    edRef.current?.setReadOnly(readOnly)
  }, [readOnly])
  useEffect(() => {
    edRef.current?.mark(linesRun(events, steps, step, name), lineOf(events, selected, name))
  }, [events, steps, step, selected, name])

  return (
    <div className="ev-code">
      <div className="ev-code-head">
        <span>{name}</span>
        {readOnly && <span>{t('eng.ui.code.read-only')}</span>}
      </div>
      <div ref={host} />
    </div>
  )
}
