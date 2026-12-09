/*
  CodeMirror 6 (MIT; TECH.md: the course's Code pane, for reading lesson code
  and editing your own). The course sees only `codeEditor()`: a small
  interface of our own, so the editor can be replaced by editing this file.
*/
import { minimalSetup } from 'codemirror'
import { Decoration, EditorView, keymap, lineNumbers, type DecorationSet } from '@codemirror/view'
import { Compartment, EditorState, RangeSetBuilder, StateEffect, StateField } from '@codemirror/state'
import { syntaxHighlighting } from '@codemirror/language'
import { javascript } from '@codemirror/lang-javascript'
import { classHighlighter } from '@lezer/highlight'

export interface CodeEditorOptions {
  doc: string
  /** lesson code is read only; the learner's own is editable */
  readOnly: boolean
  /** the accessible name of the editing area ("server.js") */
  label: string
  /** a line was clicked, or Enter was pressed on it (1-based) */
  onLine?: (line: number) => void
  onChange?: (doc: string) => void
}

export interface CodeEditor {
  /** lines the current step ran (dimly lit) and the one line to light now */
  mark(ran: readonly number[], now: number | null): void
  setDoc(doc: string): void
  setReadOnly(readOnly: boolean): void
  destroy(): void
}

const setMarks = StateEffect.define<{ ran: readonly number[]; now: number | null }>()

const marks = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, tr) {
    let out = value.map(tr.changes)
    for (const e of tr.effects) {
      if (!e.is(setMarks)) continue
      const b = new RangeSetBuilder<Decoration>()
      const lines = tr.state.doc.lines
      const all = [...new Set([...e.value.ran, ...(e.value.now ? [e.value.now] : [])])].filter((n) => n >= 1 && n <= lines).sort((a, c) => a - c)
      for (const n of all) {
        const line = tr.state.doc.line(n)
        b.add(line.from, line.from, Decoration.line({ class: n === e.value.now ? 'ev-line-now' : 'ev-line-ran' }))
      }
      out = b.finish()
    }
    return out
  },
  provide: (f) => EditorView.decorations.from(f),
})

export function codeEditor(parent: HTMLElement, o: CodeEditorOptions): CodeEditor {
  const ro = new Compartment()
  const lineAt = (view: EditorView, pos: number) => view.state.doc.lineAt(pos).number
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: o.doc,
      extensions: [
        lineNumbers(),
        minimalSetup,
        javascript(),
        syntaxHighlighting(classHighlighter),
        marks,
        ro.of([EditorState.readOnly.of(o.readOnly), EditorView.editable.of(true)]),
        EditorView.contentAttributes.of({ 'aria-label': o.label, tabindex: '0' }),
        keymap.of([
          {
            key: 'Enter',
            run: (v) => {
              if (!v.state.readOnly || !o.onLine) return false
              o.onLine(lineAt(v, v.state.selection.main.head))
              return true
            },
          },
        ]),
        EditorView.domEventHandlers({
          click: (e, v) => {
            const pos = v.posAtCoords({ x: e.clientX, y: e.clientY })
            if (pos !== null && o.onLine) o.onLine(lineAt(v, pos))
            return false
          },
        }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) o.onChange?.(u.state.doc.toString())
        }),
      ],
    }),
  })
  return {
    mark: (ran, now) => view.dispatch({ effects: setMarks.of({ ran, now }) }),
    setDoc: (doc) => {
      if (doc !== view.state.doc.toString()) view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: doc } })
    },
    setReadOnly: (readOnly) => view.dispatch({ effects: ro.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(true)]) }),
    destroy: () => view.destroy(),
  }
}
