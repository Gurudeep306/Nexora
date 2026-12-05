/*
  Theme palettes — one look, Nexora Blue, in two modes: Light and Dark.
  ('midnight' is an alias kept so old saved settings still resolve.)
  Every surface step, hairline border, text hierarchy, status badge, and
  syntax token is calibrated for WCAG 2.x contrast in both modes.
*/

export type ThemeMode = 'light' | 'dark'
export type ThemeCategory = 'signature' | 'editor' | 'vivid' | 'minimal' | 'accessible'

export interface SyntaxTokens {
  keyword: string
  string: string
  number: string
  function: string
  type: string
  comment: string
}

export interface ModeTokens {
  /** App background, surface (cards), raised surface, hover, fill. */
  bg: [string, string, string, string, string]
  /** Primary, secondary and muted text. */
  fg: [string, string, string]
  border: string
  accent: string
  accent2: string
  onAccent: string
  success: string
  warning: string
  danger: string
  info: string
  syntax: SyntaxTokens
}

export interface Palette {
  id: string
  name: string
  category: ThemeCategory
  blurb: string
  credit?: string
  dark?: ModeTokens
  light?: ModeTokens
}

export interface AccentOverride {
  id: string
  label: string
  dark: Pick<ModeTokens, 'accent' | 'accent2' | 'onAccent'>
  light: Pick<ModeTokens, 'accent' | 'accent2' | 'onAccent'>
}

export const CATEGORIES: { id: ThemeCategory; label: string; hint: string }[] = [
  { id: 'signature', label: 'Nexora', hint: 'Unified Light & Dark design system' },
]

export const DEFAULT_PALETTE = 'nexora'

/*
  Nexora "calm" — the one look, in two modes (2026-12).
  Mostly neutral surfaces with a faint blue tint; colour is kept for the
  main action, the current item and state. Dark: near-black blue-grey.
  Light: cool paper white. Reference: docs/ui/reference/calm.html.
  Every pair is checked by tests/theme-contrast.test.js.
*/
const NEXORA_DARK: ModeTokens = {
  bg: ['0.165 0.010 265', '0.200 0.011 265', '0.232 0.012 265', '0.268 0.013 265', '0.305 0.014 265'],
  fg: ['0.955 0.004 265', '0.800 0.010 265', '0.700 0.012 265'],
  border: '0.345 0.014 265',
  accent: '0.700 0.130 262', accent2: '0.760 0.110 262', onAccent: '0.170 0.020 262',
  success: '0.770 0.120 160', warning: '0.820 0.110 80', danger: '0.730 0.130 25', info: '0.780 0.100 240',
  syntax: { keyword: '0.78 0.11 290', string: '0.79 0.11 160', number: '0.83 0.10 75', function: '0.79 0.10 245', type: '0.80 0.08 205', comment: '0.70 0.012 265' },
}

const NEXORA_LIGHT: ModeTokens = {
  bg: ['0.982 0.003 265', '1.000 0.000 90', '0.968 0.004 265', '0.942 0.006 265', '0.912 0.008 265'],
  fg: ['0.205 0.012 265', '0.400 0.014 265', '0.490 0.014 265'],
  border: '0.865 0.008 265',
  accent: '0.520 0.170 262', accent2: '0.460 0.170 262', onAccent: '1.000 0.000 90',
  success: '0.480 0.110 160', warning: '0.500 0.110 65', danger: '0.510 0.170 28', info: '0.490 0.140 250',
  syntax: { keyword: '0.48 0.15 290', string: '0.47 0.11 160', number: '0.50 0.11 60', function: '0.48 0.14 255', type: '0.47 0.09 205', comment: '0.50 0.014 265' },
}

export const PALETTES: Palette[] = [
  {
    id: 'nexora',
    name: 'Nexora',
    category: 'signature',
    blurb: 'Calm: quiet blue-grey in Dark, cool paper white in Light.',
    light: NEXORA_LIGHT,
    dark: NEXORA_DARK,
  },
  {
    // Kept only so saved looks and the Hive desk resolve; same colours as Nexora.
    id: 'midnight',
    name: 'Midnight',
    category: 'signature',
    blurb: 'Same as Nexora (kept for saved settings).',
    light: NEXORA_LIGHT,
    dark: NEXORA_DARK,
  },
]

export const ACCENTS: AccentOverride[] = [
  { id: 'indigo', label: 'Indigo', light: { accent: '0.48 0.15 270', accent2: '0.42 0.15 270', onAccent: '1 0 0' }, dark: { accent: '0.77 0.14 270', accent2: '0.82 0.14 270', onAccent: '0.2 0.04 270' } },
  { id: 'ocean', label: 'Ocean', light: { accent: '0.47 0.13 245', accent2: '0.41 0.13 245', onAccent: '1 0 0' }, dark: { accent: '0.77 0.13 245', accent2: '0.82 0.13 245', onAccent: '0.2 0.04 245' } },
  { id: 'violet', label: 'Violet', light: { accent: '0.48 0.16 295', accent2: '0.42 0.16 295', onAccent: '1 0 0' }, dark: { accent: '0.78 0.14 295', accent2: '0.83 0.14 295', onAccent: '0.2 0.04 295' } },
  { id: 'teal', label: 'Teal', light: { accent: '0.46 0.1 195', accent2: '0.4 0.1 195', onAccent: '1 0 0' }, dark: { accent: '0.76 0.1 195', accent2: '0.81 0.1 195', onAccent: '0.2 0.04 195' } },
  { id: 'forest', label: 'Emerald', light: { accent: '0.45 0.13 150', accent2: '0.39 0.13 150', onAccent: '1 0 0' }, dark: { accent: '0.76 0.13 150', accent2: '0.81 0.13 150', onAccent: '0.2 0.04 150' } },
  { id: 'amber', label: 'Amber', light: { accent: '0.48 0.13 65', accent2: '0.42 0.13 65', onAccent: '1 0 0' }, dark: { accent: '0.78 0.13 65', accent2: '0.83 0.13 65', onAccent: '0.2 0.04 65' } },
  { id: 'clay', label: 'Clay', light: { accent: '0.48 0.14 40', accent2: '0.42 0.14 40', onAccent: '1 0 0' }, dark: { accent: '0.78 0.14 40', accent2: '0.83 0.14 40', onAccent: '0.2 0.04 40' } },
  { id: 'crimson', label: 'Crimson', light: { accent: '0.49 0.17 25', accent2: '0.43 0.17 25', onAccent: '1 0 0' }, dark: { accent: '0.79 0.14 25', accent2: '0.84 0.14 25', onAccent: '0.2 0.04 25' } },
  { id: 'rose', label: 'Rose', light: { accent: '0.49 0.15 355', accent2: '0.43 0.15 355', onAccent: '1 0 0' }, dark: { accent: '0.79 0.14 355', accent2: '0.84 0.14 355', onAccent: '0.2 0.04 355' } },
  { id: 'graphite', label: 'Graphite', light: { accent: '0.47 0.015 260', accent2: '0.41 0.015 260', onAccent: '1 0 0' }, dark: { accent: '0.77 0.015 260', accent2: '0.82 0.015 260', onAccent: '0.2 0.015 260' } },
]

export interface Ink {
  id: string
  label: string
  note: string
  light: [string, string, string]
  dark: [string, string, string]
}

export const INKS: Ink[] = [
  { id: 'neutral', label: 'Graphite', note: 'Crisp neutral ink', light: ['0.20 0 0', '0.36 0 0', '0.46 0 0'], dark: ['0.96 0 0', '0.85 0 0', '0.75 0 0'] },
  { id: 'cool', label: 'Slate', note: 'Cool studio ink', light: ['0.18 0.02 255', '0.36 0.02 255', '0.46 0.02 255'], dark: ['0.96 0.012 255', '0.85 0.02 255', '0.75 0.02 255'] },
  { id: 'warm', label: 'Sepia', note: 'Warm reading ink', light: ['0.22 0.025 60', '0.37 0.025 60', '0.46 0.025 60'], dark: ['0.95 0.016 80', '0.85 0.025 75', '0.75 0.025 70'] },
  { id: 'deep', label: 'High contrast', note: 'Maximum contrast', light: ['0.12 0 0', '0.28 0 0', '0.4 0 0'], dark: ['0.99 0 0', '0.92 0 0', '0.84 0 0'] },
]
export const INK_BY_ID = new Map(INKS.map((i) => [i.id, i]))
export const PALETTE_BY_ID = new Map(PALETTES.map((p) => [p.id, p]))
export const ACCENT_BY_ID = new Map(ACCENTS.map((a) => [a.id, a]))

export function paletteModes(p: Palette): ThemeMode[] {
  return [p.dark && 'dark', p.light && 'light'].filter(Boolean) as ThemeMode[]
}

export function resolveMode(p: Palette, preferred: ThemeMode): ThemeMode {
  return p[preferred] ? preferred : p.dark ? 'dark' : 'light'
}

export function modeTokens(p: Palette, mode: ThemeMode, accent?: string): ModeTokens {
  const t = p[resolveMode(p, mode)]!
  const o = accent ? ACCENT_BY_ID.get(accent) : undefined
  return o ? { ...t, ...o[resolveMode(p, mode)] } : t
}
