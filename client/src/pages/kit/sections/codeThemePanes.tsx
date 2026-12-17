/* /kit#code-theme editors (loaded only when that section opens): the same
   sample in Monaco and CodeMirror with the Nexora Ink code theme. */
import { useEffect, useRef } from 'react'
import Editor from '@monaco-editor/react'
import { EditorState } from '@codemirror/state'
import { EditorView, lineNumbers } from '@codemirror/view'
import type { LanguageSupport } from '@codemirror/language'
import { monaco } from '@/lib/monaco'
import { buildMonacoInkTheme } from '@/theme/useMonacoAppTheme'
import { codemirrorInk } from '@/theme/codemirrorInk'
import type { SampleLang } from './codeSamples'

const MONACO_LANG: Record<SampleLang, string> = { cpp: 'cpp', java: 'java', python: 'python', js: 'javascript', c: 'c', go: 'go', rust: 'rust' }

const CM_LANG: Record<SampleLang, () => Promise<LanguageSupport>> = {
  cpp: () => import('@codemirror/lang-cpp').then((m) => m.cpp()),
  c: () => import('@codemirror/lang-cpp').then((m) => m.cpp()),
  java: () => import('@codemirror/lang-java').then((m) => m.java()),
  python: () => import('@codemirror/lang-python').then((m) => m.python()),
  js: () => import('@codemirror/lang-javascript').then((m) => m.javascript()),
  go: () => import('@codemirror/lang-go').then((m) => m.go()),
  rust: () => import('@codemirror/lang-rust').then((m) => m.rust()),
}

const MONO = "'JetBrains Mono Variable', 'JetBrains Mono Variable Ink Fallback', ui-monospace, monospace"

/* The gallery sets its own mode, so this pane names the theme by mode (01 §12.2: nexora-ink-dark / -light). */
export function MonacoPane({ code, lang, mode }: { code: string; lang: SampleLang; mode: 'dark' | 'light' }) {
  const theme = `nexora-ink-${mode}`
  const beforeMount = () => {
    monaco.editor.defineTheme('nexora-ink-dark', buildMonacoInkTheme('dark'))
    monaco.editor.defineTheme('nexora-ink-light', buildMonacoInkTheme('light'))
  }
  const fontFamily = MONO
  return (
    <div className="kit-code-pane" aria-label={`Monaco, ${lang}`}>
      <Editor
        height="880px"
        value={code}
        language={MONACO_LANG[lang]}
        theme={theme}
        beforeMount={beforeMount}
        options={{ readOnly: true, fontFamily, fontSize: 14, lineHeight: 22, fontLigatures: false, minimap: { enabled: false }, scrollBeyondLastLine: false, renderLineHighlight: 'none' }}
      />
    </div>
  )
}

export function CodeMirrorPane({ code, lang, mode }: { code: string; lang: SampleLang; mode: 'dark' | 'light' }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let view: EditorView | null = null
    let live = true
    void CM_LANG[lang]().then((support) => {
      if (!live || !host.current) return
      view = new EditorView({
        parent: host.current,
        state: EditorState.create({
          doc: code,
          extensions: [lineNumbers(), support, codemirrorInk(mode), EditorState.readOnly.of(true), EditorView.contentAttributes.of({ 'aria-label': `Code, ${lang}, read only` })],
        }),
      })
      // The scroll area is reachable by keyboard (axe scrollable-region-focusable).
      view.scrollDOM.tabIndex = 0
      view.scrollDOM.setAttribute('aria-label', `Code, ${lang}`)
    })
    return () => {
      live = false
      view?.destroy()
    }
  }, [code, lang, mode])
  return <div ref={host} className="kit-code-pane" aria-label={`CodeMirror, ${lang}`} />
}
