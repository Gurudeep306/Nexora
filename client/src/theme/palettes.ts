/*
  Theme palettes — the single source of truth for every colour theme.

  Eight colourful, tactile OKLCH palettes (plus Midnight kept for internal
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
  { id: 'signature', label: 'Silk & Glass', hint: 'Luminous meshes and tactile finishes' },
  { id: 'vivid', label: 'Prism & Noir', hint: 'Rich colour worlds with depth' },
  { id: 'editor', label: 'Reading & Stone', hint: 'Warm clay, satin and celadon' },
  { id: 'minimal', label: 'Studio', hint: 'Clean neutral surfaces' },
]

export const DEFAULT_PALETTE = 'aurora-silk'

export const PALETTES: Palette[] = [
  {
    id: 'aurora-silk',
    name: 'Aurora Silk',
    category: 'signature',
    blurb: 'Flowing twilight indigo, emerald-cyan & violet silk folds with matte grain.',
    dark: {
      bg: ['0.155 0.024 265', '0.19 0.026 265', '0.225 0.028 265', '0.26 0.03 265', '0.30 0.032 265'],
      fg: ['0.96 0.008 240', '0.84 0.014 240', '0.70 0.018 240'],
      border: '0.34 0.026 260',
      accent: '0.78 0.14 168', accent2: '0.82 0.12 195', onAccent: '0.16 0.03 175',
      success: '0.78 0.14 158', warning: '0.82 0.13 80', danger: '0.76 0.16 25', info: '0.78 0.12 225',
      syntax: { keyword: '0.79 0.16 295', string: '0.79 0.14 162', number: '0.82 0.13 78', function: '0.80 0.13 225', type: '0.79 0.12 190', comment: '0.70 0.018 240' },
    },
    light: {
      bg: ['0.965 0.014 205', '0.994 0.004 205', '0.938 0.018 205', '0.905 0.022 205', '0.87 0.024 205'],
      fg: ['0.18 0.02 250', '0.35 0.02 245', '0.47 0.018 240'],
      border: '0.84 0.018 205',
      accent: '0.46 0.12 182', accent2: '0.41 0.13 205', onAccent: '1 0 0',
      success: '0.46 0.13 158', warning: '0.49 0.13 74', danger: '0.50 0.17 25', info: '0.47 0.13 230',
      syntax: { keyword: '0.47 0.16 290', string: '0.45 0.13 162', number: '0.49 0.13 70', function: '0.46 0.13 225', type: '0.46 0.12 190', comment: '0.48 0.018 240' },
    },
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    category: 'editor',
    blurb: 'Sun-baked saffron, terracotta clay & espresso warmth with organic matte texture.',
    dark: {
      bg: ['0.165 0.024 38', '0.20 0.026 38', '0.235 0.028 38', '0.27 0.03 38', '0.31 0.032 38'],
      fg: ['0.955 0.016 75', '0.85 0.02 65', '0.71 0.02 58'],
      border: '0.35 0.028 40',
      accent: '0.78 0.14 48', accent2: '0.82 0.13 62', onAccent: '0.17 0.03 40',
      success: '0.77 0.13 148', warning: '0.82 0.13 82', danger: '0.76 0.16 26', info: '0.78 0.11 240',
      syntax: { keyword: '0.78 0.15 42', string: '0.77 0.13 148', number: '0.82 0.13 76', function: '0.83 0.12 85', type: '0.78 0.11 240', comment: '0.71 0.02 58' },
    },
    light: {
      bg: ['0.96 0.018 72', '0.992 0.006 72', '0.935 0.022 68', '0.90 0.025 65', '0.865 0.028 62'],
      fg: ['0.21 0.025 40', '0.36 0.025 42', '0.47 0.022 45'],
      border: '0.835 0.022 65',
      accent: '0.48 0.15 40', accent2: '0.43 0.14 55', onAccent: '1 0 0',
      success: '0.46 0.13 148', warning: '0.49 0.13 72', danger: '0.50 0.17 26', info: '0.47 0.11 240',
      syntax: { keyword: '0.48 0.15 40', string: '0.45 0.13 148', number: '0.49 0.13 70', function: '0.47 0.13 60', type: '0.47 0.11 240', comment: '0.48 0.022 45' },
    },
  },
  {
    id: 'cyber-velvet',
    name: 'Cyber Velvet',
    category: 'vivid',
    blurb: 'Royal plum with iridescent magenta-cyan dichroic glass reflections.',
    dark: {
      bg: ['0.155 0.034 300', '0.19 0.038 300', '0.225 0.04 300', '0.26 0.042 300', '0.30 0.044 300'],
      fg: ['0.965 0.01 305', '0.84 0.02 305', '0.71 0.025 305'],
      border: '0.345 0.04 305',
      accent: '0.78 0.16 328', accent2: '0.80 0.14 230', onAccent: '0.16 0.03 310',
      success: '0.78 0.14 158', warning: '0.82 0.13 80', danger: '0.76 0.16 22', info: '0.79 0.13 225',
      syntax: { keyword: '0.78 0.17 335', string: '0.78 0.14 158', number: '0.82 0.13 78', function: '0.80 0.14 225', type: '0.79 0.15 285', comment: '0.71 0.025 305' },
    },
    light: {
      bg: ['0.962 0.016 300', '0.994 0.005 300', '0.935 0.022 300', '0.902 0.026 300', '0.868 0.028 300'],
      fg: ['0.20 0.035 300', '0.36 0.032 300', '0.47 0.028 300'],
      border: '0.835 0.024 300',
      accent: '0.48 0.17 305', accent2: '0.44 0.16 268', onAccent: '1 0 0',
      success: '0.46 0.13 158', warning: '0.49 0.13 74', danger: '0.50 0.17 24', info: '0.47 0.13 235',
      syntax: { keyword: '0.48 0.18 325', string: '0.45 0.13 158', number: '0.49 0.13 70', function: '0.46 0.15 260', type: '0.47 0.16 290', comment: '0.48 0.028 300' },
    },
  },
  {
    id: 'jade-porcelain',
    name: 'Jade Porcelain',
    category: 'editor',
    blurb: 'Botanical jade & warm gold accents with smooth celadon porcelain glaze.',
    dark: {
      bg: ['0.15 0.022 162', '0.185 0.024 162', '0.22 0.026 162', '0.255 0.028 162', '0.295 0.03 162'],
      fg: ['0.96 0.01 158', '0.84 0.016 158', '0.70 0.02 158'],
      border: '0.335 0.026 162',
      accent: '0.81 0.14 82', accent2: '0.78 0.14 158', onAccent: '0.16 0.03 82',
      success: '0.78 0.14 155', warning: '0.82 0.13 82', danger: '0.76 0.16 25', info: '0.78 0.11 225',
      syntax: { keyword: '0.78 0.14 158', string: '0.81 0.14 85', number: '0.82 0.13 72', function: '0.79 0.12 200', type: '0.78 0.12 245', comment: '0.70 0.02 158' },
    },
    light: {
      bg: ['0.962 0.014 158', '0.994 0.004 158', '0.935 0.018 158', '0.902 0.022 158', '0.868 0.024 158'],
      fg: ['0.19 0.026 162', '0.35 0.024 162', '0.46 0.02 162'],
      border: '0.835 0.02 158',
      accent: '0.45 0.13 160', accent2: '0.42 0.13 175', onAccent: '1 0 0',
      success: '0.45 0.13 155', warning: '0.49 0.13 74', danger: '0.50 0.17 25', info: '0.47 0.12 230',
      syntax: { keyword: '0.45 0.13 160', string: '0.47 0.13 80', number: '0.49 0.13 70', function: '0.46 0.12 205', type: '0.47 0.12 245', comment: '0.47 0.02 162' },
    },
  },
  {
    id: 'solaris',
    name: 'Solaris Amber',
    category: 'editor',
    blurb: 'Burnished gold, copper satin sheen & deep espresso-bronze surfaces.',
    dark: {
      bg: ['0.155 0.018 78', '0.19 0.02 78', '0.225 0.022 78', '0.26 0.024 78', '0.30 0.026 78'],
      fg: ['0.96 0.014 88', '0.85 0.018 84', '0.71 0.02 80'],
      border: '0.34 0.024 78',
      accent: '0.82 0.14 82', accent2: '0.78 0.14 55', onAccent: '0.16 0.03 75',
      success: '0.78 0.13 148', warning: '0.82 0.13 82', danger: '0.76 0.16 25', info: '0.78 0.11 235',
      syntax: { keyword: '0.82 0.14 82', string: '0.78 0.13 148', number: '0.79 0.14 52', function: '0.96 0.014 88', type: '0.78 0.11 235', comment: '0.71 0.02 80' },
    },
    light: {
      bg: ['0.964 0.018 88', '0.994 0.006 88', '0.938 0.022 86', '0.904 0.026 84', '0.87 0.028 82'],
      fg: ['0.20 0.022 72', '0.35 0.022 72', '0.47 0.02 72'],
      border: '0.838 0.022 84',
      accent: '0.48 0.13 62', accent2: '0.43 0.14 48', onAccent: '1 0 0',
      success: '0.46 0.13 148', warning: '0.49 0.13 72', danger: '0.50 0.17 25', info: '0.47 0.12 235',
      syntax: { keyword: '0.48 0.13 62', string: '0.45 0.13 148', number: '0.48 0.14 48', function: '0.20 0.022 72', type: '0.47 0.12 235', comment: '0.48 0.02 72' },
    },
  },
  {
    id: 'oceanic',
    name: 'Oceanic Abyss',
    category: 'signature',
    blurb: 'Deep marine sapphire with bioluminescent cyan-sky caustic light waves.',
    dark: {
      bg: ['0.15 0.028 248', '0.185 0.032 248', '0.22 0.034 248', '0.255 0.036 248', '0.295 0.038 248'],
      fg: ['0.96 0.008 232', '0.84 0.016 232', '0.70 0.02 232'],
      border: '0.34 0.034 248',
      accent: '0.79 0.13 222', accent2: '0.82 0.12 200', onAccent: '0.15 0.03 235',
      success: '0.78 0.14 156', warning: '0.82 0.13 80', danger: '0.76 0.16 24', info: '0.79 0.13 222',
      syntax: { keyword: '0.79 0.13 222', string: '0.78 0.14 156', number: '0.82 0.13 78', function: '0.82 0.12 198', type: '0.79 0.14 275', comment: '0.70 0.02 232' },
    },
    light: {
      bg: ['0.962 0.014 235', '0.994 0.004 235', '0.936 0.018 235', '0.902 0.022 235', '0.868 0.024 235'],
      fg: ['0.18 0.026 248', '0.35 0.024 248', '0.46 0.022 248'],
      border: '0.835 0.02 235',
      accent: '0.46 0.14 240', accent2: '0.41 0.14 222', onAccent: '1 0 0',
      success: '0.46 0.13 156', warning: '0.49 0.13 74', danger: '0.50 0.17 24', info: '0.46 0.14 230',
      syntax: { keyword: '0.46 0.14 240', string: '0.45 0.13 156', number: '0.49 0.13 70', function: '0.45 0.13 210', type: '0.48 0.15 275', comment: '0.47 0.022 248' },
    },
  },
  {
    id: 'crimson',
    name: 'Crimson Noir',
    category: 'vivid',
    blurb: 'Deep garnet & coral-rose highlights with soft smoked velvet depth.',
    dark: {
      bg: ['0.155 0.028 8', '0.19 0.032 8', '0.225 0.034 8', '0.26 0.036 8', '0.30 0.038 8'],
      fg: ['0.96 0.01 12', '0.85 0.018 12', '0.71 0.022 12'],
      border: '0.345 0.034 10',
      accent: '0.77 0.15 14', accent2: '0.81 0.13 32', onAccent: '0.16 0.03 12',
      success: '0.78 0.14 155', warning: '0.82 0.13 80', danger: '0.76 0.16 20', info: '0.78 0.12 235',
      syntax: { keyword: '0.77 0.15 14', string: '0.78 0.14 155', number: '0.82 0.13 75', function: '0.81 0.13 36', type: '0.78 0.12 235', comment: '0.71 0.022 12' },
    },
    light: {
      bg: ['0.965 0.014 12', '0.995 0.004 12', '0.94 0.018 12', '0.908 0.022 12', '0.872 0.024 12'],
      fg: ['0.20 0.032 10', '0.36 0.028 10', '0.47 0.024 10'],
      border: '0.84 0.02 12',
      accent: '0.48 0.17 14', accent2: '0.43 0.17 14', onAccent: '1 0 0',
      success: '0.46 0.13 155', warning: '0.49 0.13 74', danger: '0.50 0.18 20', info: '0.47 0.12 235',
      syntax: { keyword: '0.48 0.17 14', string: '0.45 0.13 155', number: '0.49 0.13 70', function: '0.48 0.15 36', type: '0.47 0.12 235', comment: '0.48 0.024 10' },
    },
  },
  {
    id: 'prism',
    name: 'Prism Studio',
    category: 'vivid',
    blurb: 'Vibrant multi-hue corner aura (sky, peach, mint & iris) with frosted depth.',
    dark: {
      bg: ['0.15 0.014 275', '0.185 0.016 275', '0.22 0.018 275', '0.255 0.02 275', '0.295 0.022 275'],
      fg: ['0.96 0.006 270', '0.84 0.01 270', '0.70 0.014 270'],
      border: '0.335 0.02 275',
      accent: '0.77 0.15 288', accent2: '0.79 0.15 340', onAccent: '0.16 0.03 288',
      success: '0.78 0.14 155', warning: '0.82 0.13 80', danger: '0.76 0.16 24', info: '0.78 0.12 225',
      syntax: { keyword: '0.78 0.16 288', string: '0.78 0.14 155', number: '0.82 0.13 75', function: '0.79 0.14 225', type: '0.79 0.15 340', comment: '0.70 0.014 270' },
    },
    light: {
      bg: ['0.966 0.01 280', '0.995 0.003 280', '0.942 0.014 280', '0.908 0.016 280', '0.874 0.018 280'],
      fg: ['0.18 0.018 275', '0.35 0.018 275', '0.47 0.016 275'],
      border: '0.842 0.016 280',
      accent: '0.48 0.17 288', accent2: '0.48 0.16 340', onAccent: '1 0 0',
      success: '0.46 0.13 155', warning: '0.49 0.13 74', danger: '0.50 0.17 24', info: '0.47 0.13 225',
      syntax: { keyword: '0.48 0.17 288', string: '0.45 0.13 155', number: '0.49 0.13 70', function: '0.46 0.14 225', type: '0.48 0.16 340', comment: '0.48 0.016 275' },
    },
  },
  {
    id: 'midnight',
    name: 'Midnight',
    category: 'minimal',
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
