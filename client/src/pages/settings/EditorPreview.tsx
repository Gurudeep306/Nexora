/*
  A live six-line preview for Settings → Editor (docs/redesign/06 E9): the
  Nexora Ink code theme in the page's mode, at the chosen font size, tab size
  and word wrap. CodeMirror 6 (MIT) with the site's Ink theme
  (theme/codemirrorInk.ts, the same colour table Monaco and Shiki use);
  this file is loaded only by the Editor page.
*/
import { useEffect, useRef } from 'react'
import { EditorState, Prec } from '@codemirror/state'
import { EditorView, lineNumbers } from '@codemirror/view'
import { indentUnit } from '@codemirror/language'
import { cpp } from '@codemirror/lang-cpp'
import { codemirrorInk } from '@/theme/codemirrorInk'

const SAMPLE = [
  '// Binary search: the first index with a[i] >= x',
  'int lowerBound(const vector<int>& a, int x) {',
  '\tint lo = 0, hi = a.size();',
  '\twhile (lo < hi) { int mid = lo + (hi - lo) / 2; if (a[mid] < x) lo = mid + 1; else hi = mid; }',
  '\treturn lo;',
  '}',
].join('\n')

export default function EditorPreview({ mode, fontSize, tabSize, wrap }: { mode: 'dark' | 'light'; fontSize: number; tabSize: number; wrap: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!host.current) return
    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: SAMPLE,
        extensions: [
          lineNumbers(),
          cpp(),
          codemirrorInk(mode),
          EditorState.tabSize.of(tabSize),
          indentUnit.of(' '.repeat(tabSize)),
          // Over the Ink theme's 14px: the text and the line numbers follow the chosen size.
          Prec.highest(EditorView.theme({ '&': { fontSize: `${fontSize}px` }, '.cm-content, .cm-gutters': { fontSize: `${fontSize}px` } })),
          wrap ? EditorView.lineWrapping : [],
          EditorState.readOnly.of(true),
          EditorView.contentAttributes.of({ 'aria-label': 'Code preview, C++, read only' }),
        ],
      }),
    })
    // The scroll area is reachable by keyboard (axe scrollable-region-focusable).
    view.scrollDOM.tabIndex = 0
    view.scrollDOM.setAttribute('aria-label', 'Code preview')
    // The code font can arrive after the first measure; measure again so line numbers stay beside their lines.
    document.fonts?.ready.then(() => view.requestMeasure())
    return () => view.destroy()
  }, [mode, fontSize, tabSize, wrap])
  return <div ref={host} className="st-code-preview" />
}
