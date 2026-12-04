/*
  Theme palettes — the single source of truth for every colour theme.

  Eight high-craft, zero-lag OKLCH palettes (plus Midnight kept for internal
  fallback). Every surface step, hairline border, text hierarchy, status
  badge, and syntax token is calibrated for WCAG 2.x contrast in both light
  and dark modes (verified by tests/theme-contrast.test.js).

  Keep this module dependency-free and type-strippable (node runs it).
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
  /** Hover / secondary brand colour (gradients, keyword colour). */
  accent2: string
  /** Text and icons drawn on an accent fill. */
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
  { id: 'signature', label: 'Studio', hint: 'Precision engineering & editorial themes' },
  { id: 'minimal', label: 'Minimal', hint: 'Monochrome, ink and paper' },
  { id: 'editor', label: 'IDE & Code', hint: 'Focused coding & reading environments' },
  { id: 'accessible', label: 'Accessible', hint: 'High contrast and colour-blind safe' },
]

export const DEFAULT_PALETTE = 'obsidian'

export const PALETTES: Palette[] = [
  {
    id: 'obsidian',
    name: 'Obsidian',
    category: 'signature',
    blurb: 'Precision studio surfaces with hairline borders and indigo-violet focus.',
    dark: {
      bg: ['0.145 0.006 265', '0.175 0.007 265', '0.205 0.008 265', '0.24 0.009 265', '0.28 0.01 265'],
      fg: ['0.96 0.004 265', '0.82 0.006 265', '0.68 0.008 265'],
      border: '0.32 0.009 265',
      accent: '0.75 0.14 275', accent2: '0.8 0.12 275', onAccent: '0.15 0.02 275',
      success: '0.77 0.14 152', warning: '0.81 0.13 78', danger: '0.75 0.16 25', info: '0.77 0.12 245',
      syntax: { keyword: '0.78 0.15 285', string: '0.78 0.13 152', number: '0.81 0.13 70', function: '0.79 0.13 245', type: '0.78 0.11 205', comment: '0.68 0.008 265' },
    },
    light: {
      bg: ['0.985 0.002 265', '1 0 0', '0.96 0.004 265', '0.93 0.005 265', '0.895 0.006 265'],
      fg: ['0.17 0.006 265', '0.36 0.008 265', '0.47 0.008 265'],
      border: '0.86 0.006 265',
      accent: '0.48 0.16 272', accent2: '0.42 0.16 272', onAccent: '1 0 0',
      success: '0.47 0.14 152', warning: '0.49 0.13 72', danger: '0.5 0.18 25', info: '0.48 0.13 245',
      syntax: { keyword: '0.48 0.16 285', string: '0.46 0.13 152', number: '0.49 0.13 60', function: '0.47 0.15 245', type: '0.46 0.11 205', comment: '0.48 0.008 265' },
    },
  },
  {
    id: 'alabaster',
    name: 'Alabaster',
    category: 'signature',
    blurb: 'Crisp editorial clarity with warm paper surfaces and deep ink.',
    light: {
      bg: ['0.972 0.006 90', '0.996 0.002 90', '0.948 0.008 88', '0.916 0.01 85', '0.88 0.012 85'],
      fg: ['0.18 0.004 90', '0.36 0.006 90', '0.47 0.008 90'],
      border: '0.855 0.007 88',
      accent: '0.47 0.13 245', accent2: '0.41 0.13 245', onAccent: '1 0 0',
      success: '0.47 0.12 150', warning: '0.5 0.12 74', danger: '0.5 0.17 26', info: '0.47 0.12 245',
      syntax: { keyword: '0.47 0.14 25', string: '0.46 0.12 150', number: '0.49 0.12 65', function: '0.18 0.004 90', type: '0.47 0.12 245', comment: '0.48 0.008 90' },
    },
    dark: {
      bg: ['0.17 0.004 85', '0.205 0.005 88', '0.235 0.006 88', '0.268 0.007 88', '0.305 0.008 88'],
      fg: ['0.955 0.008 90', '0.84 0.01 90', '0.70 0.01 90'],
      border: '0.345 0.007 88',
      accent: '0.77 0.13 245', accent2: '0.82 0.13 245', onAccent: '0.17 0.02 245',
      success: '0.76 0.12 150', warning: '0.81 0.12 78', danger: '0.75 0.15 26', info: '0.77 0.11 245',
      syntax: { keyword: '0.78 0.13 32', string: '0.76 0.12 150', number: '0.81 0.12 75', function: '0.955 0.008 90', type: '0.77 0.11 245', comment: '0.70 0.01 90' },
    },
  },
  {
    id: 'nordic',
    name: 'Nordic',
    category: 'editor',
    blurb: 'Cool arctic slate and frost surfaces built for long coding sessions.',
    dark: {
      bg: ['0.16 0.015 245', '0.195 0.017 245', '0.228 0.019 245', '0.262 0.021 245', '0.30 0.022 245'],
      fg: ['0.955 0.008 240', '0.83 0.012 240', '0.70 0.014 240'],
      border: '0.34 0.02 245',
      accent: '0.77 0.11 215', accent2: '0.82 0.10 215', onAccent: '0.16 0.02 225',
      success: '0.78 0.12 155', warning: '0.82 0.12 82', danger: '0.76 0.14 22', info: '0.78 0.10 230',
      syntax: { keyword: '0.77 0.11 235', string: '0.78 0.12 150', number: '0.8 0.12 310', function: '0.82 0.10 205', type: '0.82 0.11 80', comment: '0.70 0.014 240' },
    },
    light: {
      bg: ['0.965 0.009 240', '0.992 0.004 240', '0.94 0.011 240', '0.908 0.014 240', '0.872 0.016 240'],
      fg: ['0.20 0.018 245', '0.36 0.018 245', '0.47 0.016 245'],
      border: '0.84 0.014 240',
      accent: '0.47 0.12 230', accent2: '0.41 0.12 230', onAccent: '1 0 0',
      success: '0.47 0.12 155', warning: '0.49 0.12 75', danger: '0.50 0.16 22', info: '0.47 0.11 235',
      syntax: { keyword: '0.47 0.13 235', string: '0.46 0.12 150', number: '0.48 0.12 310', function: '0.46 0.11 205', type: '0.48 0.11 75', comment: '0.48 0.016 240' },
    },
  },
  {
    id: 'ivory',
    name: 'Ivory',
    category: 'editor',
    blurb: 'Low-glare warm stone tuned for GATE notes, proofs and long reading.',
    light: {
      bg: ['0.956 0.013 85', '0.986 0.007 85', '0.932 0.015 82', '0.90 0.018 80', '0.865 0.02 80'],
      fg: ['0.21 0.012 65', '0.36 0.014 65', '0.47 0.014 65'],
      border: '0.84 0.014 82',
      accent: '0.48 0.13 42', accent2: '0.42 0.13 42', onAccent: '1 0 0',
      success: '0.47 0.11 148', warning: '0.49 0.12 74', danger: '0.50 0.16 26', info: '0.47 0.10 245',
      syntax: { keyword: '0.48 0.13 42', string: '0.46 0.11 148', number: '0.49 0.12 74', function: '0.21 0.012 65', type: '0.47 0.10 245', comment: '0.48 0.014 65' },
    },
    dark: {
      bg: ['0.185 0.01 75', '0.22 0.012 75', '0.25 0.013 75', '0.285 0.015 75', '0.32 0.016 75'],
      fg: ['0.945 0.014 85', '0.84 0.016 82', '0.71 0.015 80'],
      border: '0.355 0.014 75',
      accent: '0.78 0.13 45', accent2: '0.83 0.12 45', onAccent: '0.19 0.03 45',
      success: '0.76 0.12 148', warning: '0.81 0.12 80', danger: '0.75 0.15 26', info: '0.77 0.10 245',
      syntax: { keyword: '0.78 0.13 45', string: '0.76 0.12 148', number: '0.81 0.12 80', function: '0.945 0.014 85', type: '0.77 0.10 245', comment: '0.71 0.015 80' },
    },
  },
  {
    id: 'graphite',
    name: 'Graphite',
    category: 'minimal',
    blurb: 'Pure Swiss monochrome — neutral greys, sharp corners, zero distraction.',
    dark: {
      bg: ['0.15 0 0', '0.185 0 0', '0.218 0 0', '0.255 0 0', '0.295 0 0'],
      fg: ['0.96 0 0', '0.83 0 0', '0.69 0 0'],
      border: '0.335 0 0',
      accent: '0.80 0.01 260', accent2: '0.86 0.01 260', onAccent: '0.16 0 0',
      success: '0.78 0.13 150', warning: '0.82 0.12 78', danger: '0.76 0.15 25', info: '0.78 0.11 245',
      syntax: { keyword: '0.94 0 0', string: '0.78 0.11 150', number: '0.82 0.11 78', function: '0.88 0 0', type: '0.78 0.10 245', comment: '0.69 0 0' },
    },
    light: {
      bg: ['0.975 0 0', '1 0 0', '0.95 0 0', '0.92 0 0', '0.885 0 0'],
      fg: ['0.16 0 0', '0.35 0 0', '0.46 0 0'],
      border: '0.85 0 0',
      accent: '0.35 0.01 260', accent2: '0.27 0.01 260', onAccent: '1 0 0',
      success: '0.46 0.13 150', warning: '0.48 0.12 74', danger: '0.49 0.17 25', info: '0.47 0.12 245',
      syntax: { keyword: '0.20 0 0', string: '0.45 0.12 150', number: '0.48 0.12 70', function: '0.32 0 0', type: '0.46 0.11 245', comment: '0.48 0 0' },
    },
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    category: 'editor',
    blurb: 'Deep midnight navy and crisp electric blue for focused engineering.',
    dark: {
      bg: ['0.145 0.022 258', '0.18 0.024 258', '0.215 0.026 258', '0.25 0.028 258', '0.29 0.03 258'],
      fg: ['0.96 0.006 255', '0.83 0.012 255', '0.70 0.016 255'],
      border: '0.335 0.028 258',
      accent: '0.76 0.14 252', accent2: '0.81 0.13 252', onAccent: '0.15 0.03 255',
      success: '0.78 0.13 152', warning: '0.82 0.13 78', danger: '0.76 0.15 24', info: '0.78 0.12 230',
      syntax: { keyword: '0.78 0.14 255', string: '0.78 0.13 152', number: '0.82 0.13 75', function: '0.81 0.12 215', type: '0.79 0.13 295', comment: '0.70 0.016 255' },
    },
    light: {
      bg: ['0.968 0.008 255', '0.996 0.002 255', '0.945 0.011 255', '0.915 0.014 255', '0.88 0.016 255'],
      fg: ['0.18 0.02 258', '0.35 0.02 258', '0.46 0.018 258'],
      border: '0.845 0.014 255',
      accent: '0.47 0.16 255', accent2: '0.41 0.16 255', onAccent: '1 0 0',
      success: '0.46 0.13 152', warning: '0.49 0.13 72', danger: '0.50 0.17 24', info: '0.47 0.13 230',
      syntax: { keyword: '0.47 0.16 255', string: '0.45 0.13 152', number: '0.48 0.13 70', function: '0.46 0.13 215', type: '0.48 0.14 295', comment: '0.47 0.018 258' },
    },
  },
  {
    id: 'emerald',
    name: 'Emerald',
    category: 'signature',
    blurb: 'Deep forest charcoal paired with crisp emerald highlights.',
    dark: {
      bg: ['0.145 0.012 165', '0.18 0.014 165', '0.212 0.016 165', '0.248 0.018 165', '0.285 0.019 165'],
      fg: ['0.96 0.006 160', '0.83 0.01 160', '0.69 0.012 160'],
      border: '0.33 0.018 165',
      accent: '0.77 0.14 155', accent2: '0.82 0.13 155', onAccent: '0.15 0.03 160',
      success: '0.78 0.14 150', warning: '0.82 0.13 80', danger: '0.76 0.15 24', info: '0.78 0.11 235',
      syntax: { keyword: '0.78 0.14 155', string: '0.81 0.12 125', number: '0.82 0.13 78', function: '0.78 0.11 205', type: '0.79 0.12 260', comment: '0.69 0.012 160' },
    },
    light: {
      bg: ['0.97 0.006 160', '0.996 0.002 160', '0.946 0.009 160', '0.916 0.012 160', '0.88 0.014 160'],
      fg: ['0.18 0.016 165', '0.35 0.016 165', '0.46 0.014 165'],
      border: '0.845 0.012 160',
      accent: '0.45 0.13 155', accent2: '0.39 0.13 155', onAccent: '1 0 0',
      success: '0.45 0.13 150', warning: '0.49 0.13 74', danger: '0.50 0.17 24', info: '0.47 0.12 235',
      syntax: { keyword: '0.45 0.13 155', string: '0.46 0.12 125', number: '0.48 0.13 72', function: '0.46 0.11 205', type: '0.47 0.13 260', comment: '0.47 0.014 165' },
    },
  },
  {
    id: 'carbon',
    name: 'Carbon',
    category: 'accessible',
    blurb: 'Ultra-crisp OLED contrast with stark ink and razor-sharp borders.',
    dark: {
      bg: ['0.105 0 0', '0.145 0 0', '0.182 0 0', '0.22 0 0', '0.265 0 0'],
      fg: ['0.99 0 0', '0.89 0 0', '0.77 0 0'],
      border: '0.32 0 0',
      accent: '0.80 0.13 245', accent2: '0.85 0.12 245', onAccent: '0.12 0.02 245',
      success: '0.80 0.14 150', warning: '0.84 0.13 80', danger: '0.78 0.16 25', info: '0.80 0.12 235',
      syntax: { keyword: '0.82 0.14 275', string: '0.80 0.14 150', number: '0.84 0.13 75', function: '0.81 0.13 235', type: '0.82 0.12 195', comment: '0.77 0 0' },
    },
    light: {
      bg: ['0.99 0 0', '1 0 0', '0.96 0 0', '0.928 0 0', '0.89 0 0'],
      fg: ['0.11 0 0', '0.28 0 0', '0.40 0 0'],
      border: '0.82 0 0',
      accent: '0.44 0.15 248', accent2: '0.38 0.15 248', onAccent: '1 0 0',
      success: '0.44 0.14 150', warning: '0.46 0.13 72', danger: '0.47 0.18 25', info: '0.45 0.13 235',
      syntax: { keyword: '0.44 0.16 275', string: '0.43 0.14 150', number: '0.46 0.13 70', function: '0.44 0.14 235', type: '0.43 0.12 195', comment: '0.42 0 0' },
    },
  },
  {
    id: 'midnight',
    name: 'Midnight',
    category: 'signature',
    blurb: 'Blue-black ink with one calm cobalt accent. Kept for internal fallback.',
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
  { id: 'clay', label: 'Clay', light: { accent: '0.48 0.14 40', accent2: '0.42 0.14 40', onAccent: '1 0 0' }, dark: { accent: '0.78 0.14 40', accent2: '0.83 0.14 40', onAccent: '0.2 0.04 40' } },
  { id: 'crimson', label: 'Crimson', light: { accent: '0.49 0.17 25', accent2: '0.43 0.17 25', onAccent: '1 0 0' }, dark: { accent: '0.79 0.14 25', accent2: '0.84 0.14 25', onAccent: '0.2 0.04 25' } },
  { id: 'rose', label: 'Rose', light: { accent: '0.49 0.15 355', accent2: '0.43 0.15 355', onAccent: '1 0 0' }, dark: { accent: '0.79 0.14 355', accent2: '0.84 0.14 355', onAccent: '0.2 0.04 355' } },
  { id: 'plum', label: 'Plum', light: { accent: '0.49 0.14 330', accent2: '0.43 0.14 330', onAccent: '1 0 0' }, dark: { accent: '0.79 0.14 330', accent2: '0.84 0.14 330', onAccent: '0.2 0.04 330' } },
  { id: 'violet', label: 'Violet', light: { accent: '0.48 0.16 295', accent2: '0.42 0.16 295', onAccent: '1 0 0' }, dark: { accent: '0.78 0.14 295', accent2: '0.83 0.14 295', onAccent: '0.2 0.04 295' } },
  { id: 'indigo', label: 'Indigo', light: { accent: '0.48 0.15 270', accent2: '0.42 0.15 270', onAccent: '1 0 0' }, dark: { accent: '0.77 0.14 270', accent2: '0.82 0.14 270', onAccent: '0.2 0.04 270' } },
  { id: 'ocean', label: 'Ocean', light: { accent: '0.47 0.13 245', accent2: '0.41 0.13 245', onAccent: '1 0 0' }, dark: { accent: '0.77 0.13 245', accent2: '0.82 0.13 245', onAccent: '0.2 0.04 245' } },
  { id: 'teal', label: 'Teal', light: { accent: '0.46 0.1 195', accent2: '0.4 0.1 195', onAccent: '1 0 0' }, dark: { accent: '0.76 0.1 195', accent2: '0.81 0.1 195', onAccent: '0.2 0.04 195' } },
  { id: 'forest', label: 'Forest', light: { accent: '0.45 0.13 150', accent2: '0.39 0.13 150', onAccent: '1 0 0' }, dark: { accent: '0.76 0.13 150', accent2: '0.81 0.13 150', onAccent: '0.2 0.04 150' } },
  { id: 'amber', label: 'Amber', light: { accent: '0.48 0.13 65', accent2: '0.42 0.13 65', onAccent: '1 0 0' }, dark: { accent: '0.78 0.13 65', accent2: '0.83 0.13 65', onAccent: '0.2 0.04 65' } },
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
  { id: 'neutral', label: 'Graphite', note: 'Plain grey ink', light: ['0.22 0 0', '0.38 0 0', '0.46 0 0'], dark: ['0.95 0 0', '0.86 0 0', '0.77 0 0'] },
  { id: 'warm', label: 'Sepia', note: 'Warm brown ink, easy on the eyes', light: ['0.24 0.03 60', '0.38 0.03 60', '0.46 0.03 60'], dark: ['0.95 0.018 80', '0.86 0.03 75', '0.77 0.03 70'] },
  { id: 'cool', label: 'Slate', note: 'Cool blue-grey ink', light: ['0.22 0.03 250', '0.38 0.03 250', '0.45 0.03 250'], dark: ['0.95 0.018 250', '0.86 0.03 250', '0.77 0.03 250'] },
  { id: 'deep', label: 'High contrast', note: 'The darkest ink in light, the brightest in dark', light: ['0.12 0 0', '0.28 0 0', '0.4 0 0'], dark: ['0.99 0 0', '0.92 0 0', '0.84 0 0'] },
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
