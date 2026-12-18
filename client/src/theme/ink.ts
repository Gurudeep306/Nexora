/*
  Nexora Ink colour tokens (docs/redesign/00-decisions.md §3, approved by the
  owner 2026-12-17). One source: the generated CSS, the first-paint
  theme-color, the contrast test and (later) the code themes and charts read
  these numbers.

  The hex values are the approved ones and are checked against the decision
  file by tests/theme-contrast.test.js. The CSS is written in OKLCH computed
  exactly from them (research/08 §2.6 lists the same colours rounded).
  Do not add or change a colour without the owner's yes in 00-decisions.md.
*/
import { formatOklch, hexToOklch } from './color.ts'
import fallbacks from './inkFallbacks.json' with { type: 'json' }

export type InkMode = 'dark' | 'light'

export interface InkColours {
  bg: string
  surface1: string
  surface2: string
  surface3: string
  hair: string
  edge: string
  text: string
  text2: string
  text3: string
  link: string
  /** Text on a link-coloured fill (a count badge, a danger confirm). */
  onLink: string
  /** The vermilion full stop: dot only. */
  stop: string
  ok: string
  warn: string
  err: string
  /** Text on an error fill (the danger button inside a confirm dialog). */
  onErr: string
  primary: string
  onPrimary: string
  selection: string
  /** The live stage and the video player, dark in both modes (D32). */
  stage: string
  /** Monogram tiles (01 §11.30): three neutral steps chosen by a hash. */
  avatar1: string
  avatar2: string
  avatar3: string
}

export const INK: Record<InkMode, InkColours> = {
  dark: {
    bg: '#0D0E12', surface1: '#14161A', surface2: '#1B1D22', surface3: '#23262B',
    hair: '#2B2E34', edge: '#6B6F76',
    text: '#E8E9EC', text2: '#B3B6BB', text3: '#95989F',
    link: '#87B3F4', onLink: '#0D0E12', stop: '#F75F4C',
    ok: '#5ECA91', warn: '#EBB75B', err: '#F16F7E', onErr: '#0D0E12',
    primary: '#E8E9EC', onPrimary: '#0D0E12',
    selection: '#152235', stage: '#0B0C0F',
    avatar1: '#1B1D22', avatar2: '#23262B', avatar3: '#2B2E34',
  },
  light: {
    bg: '#F9FAFB', surface1: '#FFFFFF', surface2: '#F0F1F3', surface3: '#FFFFFF',
    hair: '#E0E1E4', edge: '#82858A',
    text: '#151922', text2: '#494D56', text3: '#636870',
    link: '#2855AD', onLink: '#FFFFFF', stop: '#CE2C1D',
    ok: '#14764A', warn: '#976213', err: '#BA2840', onErr: '#FFFFFF',
    primary: '#151922', onPrimary: '#F9FAFB',
    selection: '#DDE8FD', stage: '#0B0C0F',
    avatar1: '#F0F1F3', avatar2: '#E6E7EA', avatar3: '#DCDEE2',
  },
}

/** CSS custom property for each token. */
export const INK_VAR: Record<keyof InkColours, string> = {
  bg: '--bg', surface1: '--surface-1', surface2: '--surface-2', surface3: '--surface-3',
  hair: '--hair', edge: '--edge',
  text: '--text', text2: '--text-2', text3: '--text-3',
  link: '--link', onLink: '--on-link', stop: '--stop',
  ok: '--ok', warn: '--warn', err: '--err', onErr: '--on-err',
  primary: '--primary', onPrimary: '--on-primary',
  selection: '--selection', stage: '--stage',
  avatar1: '--avatar-1', avatar2: '--avatar-2', avatar3: '--avatar-3',
}

/** The token as an `oklch(...)` CSS colour, exact to its hex. */
export function inkOklch(hex: string): string {
  if (hex.toUpperCase() === '#FFFFFF') return 'oklch(1 0 0)'
  return `oklch(${formatOklch(hexToOklch(hex))})`
}

/** Derived per-mode values that are not colours of their own (01 §3.2). */
export const INK_DERIVED: Record<InkMode, Record<string, string>> = {
  dark: {
    '--hover': 'color-mix(in oklab, var(--text) 6%, transparent)',
    '--press': 'color-mix(in oklab, var(--text) 10%, transparent)',
    '--scrim': 'rgb(5 6 8 / 0.6)',
    '--shadow-1': 'none',
    '--shadow-float': 'inset 0 1px 0 rgb(255 255 255 / 0.04)',
    '--shadow-modal': 'inset 0 1px 0 rgb(255 255 255 / 0.04)',
  },
  light: {
    '--hover': 'color-mix(in oklab, var(--text) 5%, transparent)',
    '--press': 'color-mix(in oklab, var(--text) 9%, transparent)',
    '--scrim': 'rgb(21 25 34 / 0.32)',
    '--shadow-1': '0 1px 2px rgb(21 25 34 / .06), 0 4px 16px rgb(21 25 34 / .06)',
    '--shadow-float': '0 8px 24px rgb(21 25 34 / .10), 0 2px 6px rgb(21 25 34 / .06)',
    '--shadow-modal': '0 16px 48px rgb(21 25 34 / .14), 0 2px 6px rgb(21 25 34 / .06)',
  },
}

/**
 * The code theme "Nexora Ink" (01 §12.1, D30): four token colours per mode
 * (text, keyword grey, quiet grey, one constant colour), definitions bold,
 * comments italic, red only for invalid code. Shiki, Monaco, CodeMirror and
 * xterm all read this one table (`scripts/theme/build-code-themes.mjs`).
 * Values follow Alabaster (MIT, Nikita Prokopov) and Vesper (MIT, Rauno Freiberg).
 */
export interface InkCode {
  text: string
  keyword: string
  quiet: string
  constant: string
  invalid: string
  /** Editor chrome (01 §12.1 second table). */
  background: string
  currentLine: string
  selection: string
  lineNumber: string
  lineNumberActive: string
  indent: string
  indentActive: string
  bracket: string
  findMatch: string
  findCurrent: string
  warn: string
  info: string
  stepBar: string
}

export const INK_CODE: Record<InkMode, InkCode> = {
  dark: {
    text: INK.dark.text, keyword: INK.dark.text2, quiet: INK.dark.text3, constant: '#A9CC9B', invalid: INK.dark.err,
    background: INK.dark.surface1, currentLine: '#1E2024', selection: INK.dark.selection,
    lineNumber: INK.dark.text3, lineNumberActive: INK.dark.text,
    indent: INK.dark.hair, indentActive: INK.dark.edge, bracket: INK.dark.edge,
    findMatch: '#87B3F438', findCurrent: '#87B3F466',
    warn: INK.dark.warn, info: INK.dark.link, stepBar: INK.dark.link,
  },
  light: {
    text: INK.light.text, keyword: INK.light.text2, quiet: INK.light.text3, constant: '#2E6B33', invalid: INK.light.err,
    background: INK.light.surface1, currentLine: '#F4F5F6', selection: INK.light.selection,
    lineNumber: INK.light.text3, lineNumberActive: INK.light.text,
    indent: INK.light.hair, indentActive: INK.light.edge, bracket: INK.light.edge,
    findMatch: '#2855AD24', findCurrent: '#2855AD48',
    warn: INK.light.warn, info: INK.light.link, stepBar: INK.light.link,
  },
}

export interface InkFallback { family: string; local: string[]; size: number; ascent: number; descent: number; lineGap: number }
/** Metric-matched local fallbacks for the Ink faces (scripts/theme/ink-fallbacks.mjs). */
export const INK_FALLBACKS: InkFallback[] = fallbacks

/** The `:root[data-ui='ink'][data-mode=…]` colour blocks and the fallback faces, written into the generated theme CSS. */
export function buildInkCss(): string {
  const out: string[] = []
  for (const f of INK_FALLBACKS) {
    out.push(`@font-face{font-family:'${f.family}';src:${f.local.map((l) => `local('${l}')`).join(',')};size-adjust:${f.size}%;ascent-override:${f.ascent}%;descent-override:${f.descent}%;line-gap-override:${f.lineGap}%}`)
  }
  for (const mode of ['dark', 'light'] as const) {
    const c = INK[mode]
    const vars = (Object.keys(INK_VAR) as (keyof InkColours)[]).map((k) => `${INK_VAR[k]}:${inkOklch(c[k])}`)
    for (const [k, v] of Object.entries(INK_DERIVED[mode])) vars.push(`${k}:${v}`)
    out.push(`:root[data-ui='ink'][data-mode='${mode}']{color-scheme:${mode};${vars.join(';')}}`)
  }
  return out.join('\n')
}
