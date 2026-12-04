/*
  Theme palettes — single master Nexora design system with two definitive
  modes: Nexora Light and Nexora Dark (plus Midnight kept for legacy fallback).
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

export const PALETTES: Palette[] = [
  {
    id: 'nexora',
    name: 'Nexora',
    category: 'signature',
    blurb: 'Unified precision UI — crisp pearl surfaces in Light, deep obsidian with specular hairlines in Dark.',
    light: {
      bg: ['0.972 0.002 260', '1 0 0', '0.952 0.003 260', '0.922 0.005 260', '0.888 0.006 260'],
      fg: ['0.16 0.006 260', '0.36 0.008 260', '0.47 0.008 260'],
      border: '0.862 0.005 260',
      accent: '0.48 0.16 265', accent2: '0.42 0.16 265', onAccent: '1 0 0',
      success: '0.46 0.14 152', warning: '0.49 0.13 74', danger: '0.50 0.18 25', info: '0.47 0.14 242',
      syntax: { keyword: '0.48 0.16 280', string: '0.46 0.14 152', number: '0.49 0.13 60', function: '0.47 0.15 248', type: '0.46 0.12 205', comment: '0.48 0.008 260' },
    },
    dark: {
      bg: ['0.138 0.006 265', '0.172 0.008 265', '0.205 0.009 265', '0.242 0.01 265', '0.282 0.011 265'],
      fg: ['0.962 0.004 265', '0.83 0.006 265', '0.69 0.008 265'],
      border: '0.32 0.01 265',
      accent: '0.75 0.14 268', accent2: '0.80 0.12 268', onAccent: '0.15 0.02 268',
      success: '0.77 0.14 152', warning: '0.82 0.13 80', danger: '0.76 0.16 25', info: '0.78 0.13 240',
      syntax: { keyword: '0.78 0.15 285', string: '0.78 0.13 152', number: '0.82 0.13 72', function: '0.79 0.13 245', type: '0.78 0.12 205', comment: '0.69 0.008 265' },
    },
  },
  {
    id: 'midnight',
    name: 'Midnight',
    category: 'signature',
    blurb: 'Legacy internal fallback.',
    dark: {
      bg: ['0.165 0.007 265', '0.2 0.008 265', '0.235 0.009 265', '0.27 0.009 265', '0.31 0.01 265'],
      fg: ['0.965 0.003 265', '0.8 0.003 265', '0.68 0.003 265'],
      border: '0.349 0.01 265',
      accent: '0.72 0.15 258', accent2: '0.78 0.13 258', onAccent: '0.17 0.03 258',
      success: '0.78 0.15 150', warning: '0.78 0.14 72', danger: '0.78 0.18 25', info: '0.78 0.12 235',
      syntax: { keyword: '0.8 0.17 292', string: '0.8 0.13 145', number: '0.8 0.14 55', function: '0.8 0.17 258', type: '0.8 0.11 200', comment: '0.68 0.003 265' },
    },
    light: {
      bg: ['0.968 0.006 265', '0.997 0.004 265', '0.982 0.006 265', '0.95 0.006 265', '0.905 0.007 265'],
      fg: ['0.22 0.003 265', '0.42 0.003 265', '0.52 0.003 265'],
      border: '0.846 0.007 265',
      accent: '0.54 0.17 258', accent2: '0.47 0.17 258', onAccent: '1 0 0',
      success: '0.5 0.15 150', warning: '0.5 0.14 72', danger: '0.5 0.18 25', info: '0.5 0.12 235',
      syntax: { keyword: '0.5 0.17 292', string: '0.5 0.13 145', number: '0.5 0.14 55', function: '0.5 0.17 258', type: '0.5 0.11 200', comment: '0.55 0.003 265' },
    },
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
