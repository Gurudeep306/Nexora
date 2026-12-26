/*
  The SQL editor: CodeMirror 6 (MIT) with its PostgreSQL grammar (@codemirror/lang-sql,
  MIT), the site's code colours, and names from the open tables while typing. Mod+Enter
  runs what is selected, or everything; Tab leaves the editor for people who use the
  keyboard to move (CodeMirror's own rule), so indenting is Mod+].
*/
import { useEffect, useRef } from 'react'
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete'
import { defaultKeymap, history, historyKeymap, toggleComment } from '@codemirror/commands'
import { PostgreSQL, sql, SQLDialect } from '@codemirror/lang-sql'
import { bracketMatching, HighlightStyle, indentOnInput, syntaxHighlighting } from '@codemirror/language'
import { Compartment, EditorState, Prec, StateEffect, StateField } from '@codemirror/state'
import { tags } from '@lezer/highlight'
import { Decoration, drawSelection, EditorView, keymap, lineNumbers, placeholder, type DecorationSet } from '@codemirror/view'
import { useTheme } from '@/context/ThemeContext'
import { codemirrorInk } from '@/theme/codemirrorInk'
import type { TableInfo } from '../lab.ts'
import { KEYWORDS } from '../lens/keywords.ts'

const dialect = SQLDialect.define({ ...PostgreSQL.spec, keywords: [...KEYWORDS].join(' ') })

/** The colours of the statements in the lessons and drawings (.sq-code). */
const COLOURS = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--text)', fontWeight: '700' },
  { tag: [tags.string, tags.number, tags.bool, tags.null], color: 'var(--hue-jade-11)' },
])

const setBad = StateEffect.define<[from: number, to: number] | null>()
const bad = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(v, tr) {
    let out = tr.docChanged ? Decoration.none : v
    for (const e of tr.effects) if (e.is(setBad)) out = e.value ? Decoration.set([Decoration.mark({ class: 'sp-bad' }).range(...e.value)]) : Decoration.none
    return out
  },
  provide: (f) => EditorView.decorations.from(f),
})

export interface SqlEditorHandle {
  /** What is selected, or the whole text, and where it begins. */
  chosen: () => { sql: string; from: number }
  /** Everything, whatever is selected. */
  all: () => string
  set: (text: string) => void
  /** Underlines the word at this place and goes there. */
  wrongAt: (at: number) => void
  focus: () => void
}

interface Props {
  start: string
  label: string
  tables?: TableInfo[]
  onChange?: (text: string) => void
  onRun: () => void
  onFocus?: () => void
  handle: { current: SqlEditorHandle | null }
}

export function SqlEditor({ start, label, tables, onChange, onRun, onFocus, handle }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const parts = useRef({ theme: new Compartment(), lang: new Compartment() })
  const { mode } = useTheme()
  const live = useRef({ onChange, onRun, onFocus })
  useEffect(() => {
    live.current = { onChange, onRun, onFocus }
  })

  useEffect(() => {
    const { theme, lang } = parts.current
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: start,
        extensions: [
          Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => (live.current.onRun(), true) }, { key: 'Mod-/', run: toggleComment }])),
          lineNumbers(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          Prec.highest(syntaxHighlighting(COLOURS)),
          closeBrackets(),
          autocompletion({ activateOnTyping: true, icons: false }),
          keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, ...completionKeymap]),
          EditorView.lineWrapping,
          placeholder('SELECT …'),
          theme.of([]),
          lang.of(sql({ dialect, upperCaseKeywords: true })),
          bad,
          EditorView.contentAttributes.of({ 'aria-label': label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) live.current.onChange?.(u.state.doc.toString())
            if (u.focusChanged && u.view.hasFocus) live.current.onFocus?.()
          }),
        ],
      }),
    })
    view.current = v
    handle.current = {
      chosen: () => {
        const { from, to, empty } = v.state.selection.main
        const part = empty ? '' : v.state.sliceDoc(from, to)
        return part.trim() ? { sql: part, from } : { sql: v.state.doc.toString(), from: 0 }
      },
      all: () => v.state.doc.toString(),
      set: (text) => v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: text }, selection: { anchor: text.length } }),
      wrongAt: (at) => {
        const from = Math.min(at, v.state.doc.length)
        const word = /^(?:[\w"']+|[^\s\w])/.exec(v.state.sliceDoc(from, from + 60))?.[0] ?? ''
        // Nothing stands there when the statement ends too early: mark the last letter.
        const range: [number, number] = word ? [from, from + word.length] : [Math.max(0, from - 1), from]
        if (range[1] > range[0]) v.dispatch({ effects: setBad.of(range) })
      },
      focus: () => v.focus(),
    }
    document.fonts?.ready.then(() => v.requestMeasure())
    return () => {
      v.destroy()
      view.current = handle.current = null
    }
    // One editor for the life of the pad; `start` is only its first text.
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    view.current?.dispatch({ effects: parts.current.theme.reconfigure(codemirrorInk(mode)) })
  }, [mode])
  useEffect(() => {
    const schema = Object.fromEntries((tables ?? []).map((t) => [t.name, t.columns.map((c) => c.name)]))
    view.current?.dispatch({ effects: parts.current.lang.reconfigure(sql({ dialect, upperCaseKeywords: true, schema })) })
  }, [tables])
  return <div ref={host} className="sp-editor" />
}
