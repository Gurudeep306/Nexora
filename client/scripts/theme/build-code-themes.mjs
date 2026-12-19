#!/usr/bin/env node
/*
  The code theme "Nexora Ink" (docs/redesign/01 §12.2): writes the TextMate /
  VS Code theme JSON for both modes from INK_CODE in src/theme/ink.ts. Shiki
  reads these files; Monaco, CodeMirror and xterm read INK_CODE directly.
    node scripts/theme/build-code-themes.mjs           write
    node scripts/theme/build-code-themes.mjs --check   fail when stale
  One source; never hand-edit the JSON.
*/
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const THEME = join(HERE, '../../src/theme')

export function codeTheme(mode, c) {
  const tok = (scope, foreground, fontStyle) => ({ scope, settings: fontStyle === undefined ? { foreground } : { foreground, fontStyle } })
  return {
    name: `nexora-ink-${mode}`,
    displayName: `Nexora Ink ${mode === 'dark' ? 'night' : 'paper'}`,
    type: mode,
    colors: {
      'editor.background': c.background,
      'editor.foreground': c.text,
      'editor.lineHighlightBackground': c.currentLine,
      'editor.selectionBackground': c.selection,
      'editorCursor.foreground': c.text,
      'editorLineNumber.foreground': c.lineNumber,
      'editorLineNumber.activeForeground': c.lineNumberActive,
      'editorIndentGuide.background1': c.indent,
      'editorIndentGuide.activeBackground1': c.indentActive,
      'editorBracketMatch.border': c.bracket,
      'editor.findMatchBackground': c.findCurrent,
      'editor.findMatchHighlightBackground': c.findMatch,
      'editorError.foreground': c.invalid,
      'editorWarning.foreground': c.warn,
      'editorInfo.foreground': c.info,
    },
    tokenColors: [
      { settings: { foreground: c.text } },
      tok(['variable', 'entity.name.variable', 'support.type', 'entity.name.type.parameter', 'variable.other.property', 'meta.type'], c.text, ''),
      tok(['entity.name.function', 'entity.name.type', 'entity.name.class', 'entity.name.struct', 'entity.name.enum', 'entity.name.interface', 'entity.name.namespace', 'meta.definition.function entity.name', 'meta.definition.variable'], c.text, 'bold'),
      tok(['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.operator.new', 'keyword.operator.expression', 'keyword.operator.word', 'variable.language', 'support.type.primitive', 'support.type.builtin'], c.keyword, ''),
      tok(['punctuation', 'meta.brace', 'keyword.operator', 'delimiter', 'meta.delimiter', 'punctuation.separator', 'punctuation.terminator'], c.quiet, ''),
      tok(['comment', 'punctuation.definition.comment', 'comment.block.documentation'], c.quiet, 'italic'),
      tok(['string', 'string.quoted', 'string.template', 'string.regexp', 'constant.numeric', 'constant.language', 'constant.character', 'constant.other', 'punctuation.definition.string'], c.constant, ''),
      tok(['invalid', 'invalid.illegal', 'invalid.deprecated'], c.invalid, 'underline'),
    ],
  }
}

export async function buildAll() {
  const { INK_CODE } = await import(pathToFileURL(join(THEME, 'ink.ts')).href)
  return Object.fromEntries(['dark', 'light'].map((m) => [m, JSON.stringify(codeTheme(m, INK_CODE[m]), null, 2) + '\n']))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = await buildAll()
  let stale = false
  for (const [m, text] of Object.entries(out)) {
    const file = join(THEME, 'code', `nexora-ink-${m}.json`)
    if (process.argv.includes('--check')) {
      let old = ''
      try { old = readFileSync(file, 'utf8') } catch {}
      if (old !== text) { console.error(`${file} is stale: run node scripts/theme/build-code-themes.mjs`); stale = true }
    } else writeFileSync(file, text)
  }
  if (stale) process.exit(1)
  console.log(process.argv.includes('--check') ? 'Nexora Ink code themes: up to date' : 'wrote the Nexora Ink code themes')
}
