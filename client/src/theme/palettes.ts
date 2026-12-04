/*
  Theme palettes — the single source of truth for every colour theme.

  Each theme offers a dark and/or a light mode. A mode is a small set of
  OKLCH tokens ('L C H'); everything else (materials, shadows, focus ring,
  selection, borders…) is derived from these in CSS, which vite.config.ts
  generates from this file (virtual:nexora-palettes.css). The same data
  feeds the first-paint script in index.html, the Theme Centre previews,
  Monaco's editor theme and tests/theme-contrast.test.js, which holds every
  theme + mode to WCAG contrast (see ./audit.ts).

  Art themes derive their palettes from a few colours (packs.ts fitMode);
  where a published colour misses a contrast rule as text, only its
  lightness has been nudged until it passes.

  Keep this module dependency-free and type-strippable (node runs it).
*/
import { PACKS, fitMode } from './packs.ts'

export type ThemeMode = 'light' | 'dark'
export type ThemeCategory = 'signature' | 'art' | 'editor' | 'vivid' | 'minimal' | 'accessible'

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
  /** Attribution for themes reproduced from a published palette. */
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
  { id: 'signature', label: 'Signature', hint: 'NexoraGuru\'s own paper and ink' },
  { id: 'art', label: 'Art', hint: 'Colours taken from public-domain paintings, prints and textiles' },
  { id: 'editor', label: 'Editor classics', hint: 'Faithful takes on beloved open-source palettes' },
  { id: 'vivid', label: 'Vivid', hint: 'Neon and saturated, still readable' },
  { id: 'minimal', label: 'Minimal', hint: 'Monochrome, ink and paper' },
  { id: 'accessible', label: 'Accessible', hint: 'High contrast and colour-blind safe' },
]

export const DEFAULT_PALETTE = 'parchment'

export const PALETTES: Palette[] = [
  {
    id: 'parchment',
    name: 'Parchment',
    category: 'signature',
    blurb: 'Warm paper, ink and a clay pencil.',
    // The Field Journal palette (see docs/ui/field-journal.md). bg: canvas,
    // ivory card, soft oat (chips, hover, code), oat, fill. The manilla
    // "spread" colour is used once per page, so it lives in journal.css
    // (--ed-manilla) rather than in a slot hundreds of surfaces share.
    // accent is a deeper clay that reads as text; the clay fill of the one
    // primary button is --ed-clay (#d97757) in journal.css.
    light: {
      bg: ['0.948 0.011 95', '0.982 0.005 95', '0.925 0.013 90', '0.892 0.021 79', '0.865 0.017 88'],
      fg: ['0.191 0.002 107', '0.359 0.005 107', '0.5 0.009 99'],
      border: '0.842 0.004 91',
      accent: '0.5 0.13 39', accent2: '0.46 0.13 39', onAccent: '0.99 0.004 95',
      success: '0.52 0.11 145', warning: '0.52 0.11 75', danger: '0.52 0.16 30', info: '0.5 0.08 245',
      syntax: { keyword: '0.5 0.13 39', string: '0.48 0.11 145', number: '0.5 0.11 70', function: '0.191 0.002 107', type: '0.48 0.08 245', comment: '0.5 0.009 99' },
    },
    dark: {
      bg: ['0.214 0.004 85', '0.248 0.006 92', '0.262 0.007 88', '0.292 0.009 85', '0.32 0.01 88'],
      fg: ['0.948 0.011 95', '0.86 0.014 93', '0.712 0.013 92'],
      border: '0.365 0.007 95',
      accent: '0.69 0.127 39', accent2: '0.73 0.11 40', onAccent: '0.191 0.002 107',
      success: '0.74 0.12 145', warning: '0.8 0.12 80', danger: '0.72 0.15 30', info: '0.76 0.08 245',
      syntax: { keyword: '0.717 0.114 40', string: '0.74 0.12 145', number: '0.8 0.12 80', function: '0.948 0.011 95', type: '0.76 0.08 245', comment: '0.712 0.013 92' },
    },
  },

  {
    id: 'midnight',
    name: 'Midnight',
    category: 'signature',
    blurb: 'Blue-black ink with one calm cobalt accent. Kept for Hive, which keeps its own look.',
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
  // The art themes (theme/packs.ts): each palette derived from its pack's
  // colours by fitMode(), which keeps every pair above the contrast rules.
  ...PACKS.map((p): Palette => ({
    id: p.id,
    name: p.name,
    category: 'art',
    blurb: p.tagline,
    credit: p.art.credits.map((c) => `${c.title}, ${c.artist} (${c.licence})`).join('; '),
    light: fitMode(p.light, 'light'),
    dark: fitMode(p.dark, 'dark'),
  })),
]

/**
 * Accent colours people can put on any theme (Appearance → Make it yours).
 * Tuned so every one passes the accent rules in audit.ts on every theme,
 * in light and dark (tests/theme-contrast.test.js checks it).
 */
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
  /** A few words on the card. */
  note: string
  /** Text, secondary text and muted text, as OKLCH. */
  light: [string, string, string]
  dark: [string, string, string]
}

/**
 * Text inks: the colour of the words, on top of any theme. Every level
 * (muted text too) keeps 4.5:1 on the page and card surfaces of all ten
 * themes (tests/theme-contrast.test.js).
 */
export const INKS: Ink[] = [
  { id: 'neutral', label: 'Graphite', note: 'Plain grey ink', light: ['0.22 0 0', '0.38 0 0', '0.46 0 0'], dark: ['0.95 0 0', '0.86 0 0', '0.77 0 0'] },
  { id: 'warm', label: 'Sepia', note: 'Warm brown ink, easy on the eyes', light: ['0.24 0.03 60', '0.38 0.03 60', '0.46 0.03 60'], dark: ['0.95 0.018 80', '0.86 0.03 75', '0.77 0.03 70'] },
  { id: 'cool', label: 'Slate', note: 'Cool blue-grey ink', light: ['0.22 0.03 250', '0.38 0.03 250', '0.45 0.03 250'], dark: ['0.95 0.018 250', '0.86 0.03 250', '0.77 0.03 250'] },
  { id: 'deep', label: 'High contrast', note: 'The darkest ink in light, the brightest in dark', light: ['0.12 0 0', '0.28 0 0', '0.4 0 0'], dark: ['0.99 0 0', '0.92 0 0', '0.84 0 0'] },
]
export const INK_BY_ID = new Map(INKS.map((i) => [i.id, i]))

export const PALETTE_BY_ID = new Map(PALETTES.map((p) => [p.id, p]))
export const ACCENT_BY_ID = new Map(ACCENTS.map((a) => [a.id, a]))

/** The modes a theme offers, dark first. */
export function paletteModes(p: Palette): ThemeMode[] {
  return [p.dark && 'dark', p.light && 'light'].filter(Boolean) as ThemeMode[]
}

/** The mode a theme actually renders in for the user's preference. */
export function resolveMode(p: Palette, preferred: ThemeMode): ThemeMode {
  return p[preferred] ? preferred : p.dark ? 'dark' : 'light'
}

/** Tokens for a theme in a mode, with an optional accent override applied. */
export function modeTokens(p: Palette, mode: ThemeMode, accent?: string): ModeTokens {
  const t = p[resolveMode(p, mode)]!
  const o = accent ? ACCENT_BY_ID.get(accent) : undefined
  return o ? { ...t, ...o[resolveMode(p, mode)] } : t
}
