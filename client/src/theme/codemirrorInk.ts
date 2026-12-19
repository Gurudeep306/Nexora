/*
  CodeMirror 6 in Nexora Ink (docs/redesign/01 §12.2 item 4; the phone editor,
  D31): the same four token colours and chrome as Monaco and Shiki, read from
  INK_CODE. No extra package: @codemirror/view and @codemirror/language.
*/
import { EditorView } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
import type { Extension } from '@codemirror/state'
import { INK_CODE, type InkMode } from './ink'

export function codemirrorInk(mode: InkMode): Extension {
  const c = INK_CODE[mode]
  const dark = mode === 'dark'
  const theme = EditorView.theme(
    {
      '&': { color: c.text, backgroundColor: c.background, fontSize: '14px' },
      '.cm-content': { fontFamily: 'var(--font-code)', lineHeight: '22px', caretColor: c.text },
      '.cm-cursor, .cm-dropCursor': { borderLeft: `1.5px solid ${c.text}` },
      '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': { backgroundColor: c.selection },
      '.cm-activeLine': { backgroundColor: c.currentLine },
      '.cm-gutters': { backgroundColor: c.background, color: c.lineNumber, border: 'none' },
      '.cm-activeLineGutter': { backgroundColor: 'transparent', color: c.lineNumberActive },
      '.cm-matchingBracket, .cm-nonmatchingBracket': { outline: `1px solid ${c.bracket}`, backgroundColor: 'transparent' },
      '.cm-searchMatch': { backgroundColor: c.findMatch },
      '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: c.findCurrent },
    },
    { dark },
  )
  const style = HighlightStyle.define([
    { tag: [t.keyword, t.controlKeyword, t.modifier, t.definitionKeyword, t.moduleKeyword, t.self, t.operatorKeyword], color: c.keyword },
    { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: c.quiet, fontStyle: 'italic' },
    { tag: [t.string, t.special(t.string), t.regexp, t.number, t.bool, t.null, t.character, t.atom], color: c.constant },
    { tag: [t.punctuation, t.operator, t.bracket, t.separator, t.derefOperator], color: c.quiet },
    { tag: [t.definition(t.function(t.variableName)), t.definition(t.typeName), t.definition(t.className)], color: c.text, fontWeight: '600' },
    { tag: [t.typeName, t.variableName, t.propertyName, t.className], color: c.text },
    { tag: t.invalid, color: c.invalid, textDecoration: 'underline wavy' },
  ])
  return [theme, syntaxHighlighting(style)]
}
