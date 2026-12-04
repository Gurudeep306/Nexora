/*
  Theme packs — the art themes (owner's choice, 2026-12: real paintings and
  patterns, not plain colours, and easy to add more).

  A pack is plain data:
    art      a wide band from a painting (the top of each page), a pattern
             tile from a print or textile (card caps, tab ribbons, the
             theme card), and the credit for each. Files live in
             client/public/theme-art/<id>/. Only public-domain or CC0 art.
    colours  a few hex colours for light and dark, taken from the art. The
             full palette (surfaces, text, status, code colours) is derived
             by fitMode() below, which also nudges lightness until every
             pair passes the contrast rules in audit.ts.
    type     interface font, heading face and reading face (fonts.ts).
    shape    how boxes, tabs, buttons and page titles are drawn: generic
             styles in theme/packs.css, so any pack can use any of them.

  To add a theme: put its three images in public/theme-art/<id>/, add one
  entry to PACKS, run the tests. docs/ui/theme-packs.md walks through it.

  Keep this module dependency-free and type-strippable (node runs it).
*/
import { contrast, formatOklch, hexToOklch, mixOklab, parseOklch, type Oklch } from './color.ts'
import type { ModeTokens } from './palettes.ts'

/** Card and panel treatments (packs.css [data-box]). */
export const BOXES = [
  { id: 'plain', label: 'Hairline', hint: 'A quiet surface with one fine edge.' },
  { id: 'cap', label: 'Pattern cap', hint: 'A strip of the theme’s pattern along the top.' },
  { id: 'mount', label: 'Mount', hint: 'A double rule, like a print in its mount.' },
  { id: 'frame', label: 'Gilt frame', hint: 'An inner frame in the accent colour.' },
  { id: 'tile', label: 'Glazed tile', hint: 'A thick accent edge on top, softly lifted.' },
  { id: 'ticket', label: 'Ticket', hint: 'A dashed rule just inside the edge, like a printed ticket.' },
  { id: 'block', label: 'Block print', hint: 'An ink edge and a hard offset shadow.' },
  { id: 'soft', label: 'Soft', hint: 'Generous corners and a gentle shadow.' },
] as const
/** Tab bars (packs.css [data-tabs]). */
export const TAB_STYLES = [
  { id: 'underline', label: 'Underline', hint: 'An ink line under the current tab.' },
  { id: 'ribbon', label: 'Ribbon', hint: 'A ribbon of the pattern under the current tab.' },
  { id: 'pill', label: 'Pill', hint: 'The current tab sits in a tinted pill.' },
  { id: 'folder', label: 'Folder', hint: 'Tabs like the tops of file folders.' },
  { id: 'boxed', label: 'Boxed', hint: 'One framed bar, the current tab inked in.' },
  { id: 'chip', label: 'Chips', hint: 'Each tab its own outlined chip.' },
] as const
/** Buttons (packs.css [data-buttons]). */
export const BUTTON_STYLES = [
  { id: 'cut', label: 'Cut', hint: 'Square on top, rounded below (the journal button).' },
  { id: 'soft', label: 'Soft', hint: 'Gently rounded corners.' },
  { id: 'pill', label: 'Pill', hint: 'Fully rounded ends.' },
  { id: 'square', label: 'Square', hint: 'Crisp, nearly square corners.' },
  { id: 'block', label: 'Block print', hint: 'An ink edge and a hard offset shadow.' },
] as const
/** Page titles (packs.css [data-heading]). */
export const HEADING_STYLES = [
  { id: 'plain', label: 'Plain', hint: 'Just the title.' },
  { id: 'rule', label: 'Rule', hint: 'A short accent rule under the title.' },
  { id: 'ornament', label: 'Ornament', hint: 'A swatch of the pattern under the title.' },
] as const

export type BoxId = (typeof BOXES)[number]['id']
export type TabStyleId = (typeof TAB_STYLES)[number]['id']
export type ButtonStyleId = (typeof BUTTON_STYLES)[number]['id']
export type HeadingStyleId = (typeof HEADING_STYLES)[number]['id']

export interface ArtCredit {
  title: string
  artist: string
  date: string
  /** Where it came from (the museum or Commons page). */
  source: string
  licence: 'CC0' | 'Public domain'
}

/** The few colours a pack chooses; everything else is derived (fitMode). */
export interface PackColours {
  /** Page background. */
  bg: string
  /** Cards and panels. */
  surface: string
  /** Main text. */
  ink: string
  /** Links, the primary button, the current item. */
  accent: string
  success?: string
  warning?: string
  danger?: string
  info?: string
}

export interface ThemePack {
  id: string
  name: string
  /** A few words under the name. */
  tagline: string
  /** Who it suits, one short line (the theme card). */
  forWho: string
  /** One or two sentences about the art and the look. */
  about: string
  art: {
    /** The band across the top of each page (path under /theme-art/). */
    hero: string
    /** A different band for dark mode (a night scene), if any. */
    heroDark?: string
    /** CSS background-position for the band (what stays in view). */
    heroPos?: string
    /** A small version for the theme card. */
    thumb: string
    /** A pattern tile (card caps, tab ribbons). */
    pattern: string
    /** How big one pattern tile is drawn (CSS length). */
    patternSize?: string
    credits: ArtCredit[]
  }
  light: PackColours
  dark: PackColours
  type: { ui: string; display: string; read?: string; code?: string }
  shape: { radius: 'sharp' | 'rounded' | 'round'; box: BoxId; tabs: TabStyleId; buttons: ButtonStyleId; heading: HeadingStyleId }
}

const MET = (id: number) => `https://www.metmuseum.org/art/collection/search/${id}`
const COMMONS = (file: string) => `https://commons.wikimedia.org/wiki/File:${file.replace(/ /g, '_')}`

export const PACKS: ThemePack[] = [
  {
    id: 'kanagawa',
    name: 'Great Wave',
    tagline: 'Prussian blue on washi',
    forWho: 'Calm, focused study in a crisp printed blue',
    about: 'Hokusai’s Under the Wave off Kanagawa (about 1830): the blue that made the print famous, foam-white paper and a crisp, printed feel.',
    art: {
      hero: 'kanagawa/hero.webp',
      heroPos: '30% 40%',
      thumb: 'kanagawa/hero-sm.webp',
      pattern: 'kanagawa/pattern.webp',
      patternSize: '140px',
      credits: [{ title: 'Under the Wave off Kanagawa', artist: 'Katsushika Hokusai', date: 'ca. 1830–32', source: MET(45434), licence: 'CC0' }],
    },
    light: { bg: '#f3ecd8', surface: '#fbf7ec', ink: '#1b2a3a', accent: '#24476b', danger: '#a4402c', warning: '#8a5a12', success: '#3d6a3a', info: '#2f5f86' },
    dark: { bg: '#0e1824', surface: '#152130', ink: '#efe7d2', accent: '#a9c4e2', danger: '#f0a08e', warning: '#e7c27a', success: '#a9d3a0', info: '#9cc6ea' },
    type: { ui: 'manrope', display: 'fraunces', read: 'literata' },
    shape: { radius: 'sharp', box: 'mount', tabs: 'ribbon', buttons: 'square', heading: 'ornament' },
  },
  {
    id: 'hiroshige',
    name: 'Sudden Shower',
    tagline: 'Rain over the river, ink at night',
    forWho: 'Long evenings: soft rain by day, a night print in dark',
    about: 'Hiroshige’s Sudden Shower over Shin-Ōhashi (1857) by day and Night Rain at Karasaki after dark: grey-green rain, slate and a quiet teal.',
    art: {
      hero: 'hiroshige/hero.webp',
      heroDark: 'hiroshige/herodark.webp',
      heroPos: '50% 30%',
      thumb: 'hiroshige/hero-sm.webp',
      pattern: 'hiroshige/pattern.webp',
      patternSize: '180px',
      credits: [
        { title: 'Sudden Shower over Shin-Ōhashi Bridge and Atake', artist: 'Utagawa Hiroshige', date: '1857', source: MET(55433), licence: 'CC0' },
        { title: 'Night Rain at Karasaki', artist: 'Utagawa Hiroshige', date: 'ca. 1835', source: MET(36531), licence: 'CC0' },
      ],
    },
    light: { bg: '#e8ebe3', surface: '#f6f7f1', ink: '#1e2529', accent: '#2f625c', danger: '#a63d30', warning: '#7e5a14', success: '#3a6a44', info: '#2d5d7a' },
    dark: { bg: '#141819', surface: '#1b2022', ink: '#e4e2d8', accent: '#9fcabd', danger: '#efa092', warning: '#e2c37e', success: '#a5d1aa', info: '#9ec3dc' },
    type: { ui: 'hanken', display: 'cormorant', read: 'literata' },
    shape: { radius: 'rounded', box: 'plain', tabs: 'underline', buttons: 'pill', heading: 'rule' },
  },
  {
    id: 'willow',
    name: 'Willow Bough',
    tagline: 'Morris leaves on cream',
    forWho: 'A green, quiet room for long reading',
    about: 'William Morris’s Willow Bough wallpaper (1887): sage and olive leaves on cream paper, warm and calm, with a friendly serif.',
    art: {
      hero: 'willow/hero.webp',
      thumb: 'willow/hero-sm.webp',
      pattern: 'willow/pattern.webp',
      patternSize: '160px',
      credits: [{ title: 'Willow Bough (wallpaper)', artist: 'William Morris', date: '1887', source: MET(384022), licence: 'CC0' }],
    },
    light: { bg: '#f3ead3', surface: '#fbf6e8', ink: '#262f1d', accent: '#475f2e', danger: '#9c3b2b', warning: '#87591a', success: '#3f6a2c', info: '#33607a' },
    dark: { bg: '#181d14', surface: '#20271b', ink: '#ece5d0', accent: '#b2c995', danger: '#eea08e', warning: '#e2c07c', success: '#aed29a', info: '#9fc5db' },
    type: { ui: 'onest', display: 'young-serif', read: 'literata' },
    shape: { radius: 'rounded', box: 'cap', tabs: 'pill', buttons: 'soft', heading: 'ornament' },
  },
  {
    id: 'marigold',
    name: 'Marigold',
    tagline: 'Indigo block print',
    forWho: 'Orderly people who like a firm, bookish page',
    about: 'William Morris’s Marigold (1875) printed in indigo: blue line work on unbleached paper, sharp and bookish.',
    art: {
      hero: 'marigold/hero.webp',
      thumb: 'marigold/hero-sm.webp',
      pattern: 'marigold/pattern.webp',
      patternSize: '150px',
      credits: [{ title: 'Marigold (wallpaper)', artist: 'William Morris', date: '1875', source: MET(384018), licence: 'CC0' }],
    },
    light: { bg: '#eee8d6', surface: '#f9f6ec', ink: '#13304a', accent: '#24607f', danger: '#a23d2d', warning: '#835a14', success: '#33693d', info: '#24607f' },
    dark: { bg: '#0c1b27', surface: '#122637', ink: '#e8e2ce', accent: '#93c7de', danger: '#efa092', warning: '#e4c27c', success: '#a7d3a8', info: '#93c7de' },
    type: { ui: 'schibsted', display: 'literata', read: 'literata' },
    shape: { radius: 'sharp', box: 'cap', tabs: 'folder', buttons: 'square', heading: 'rule' },
  },
  {
    id: 'iznik',
    name: 'Iznik',
    tagline: 'Cobalt, turquoise and tomato red',
    forWho: 'Bright and cheerful, glazed-tile colour',
    about: 'Ottoman Iznik tiles (16th century): white glaze, cobalt, turquoise and the famous raised tomato red, set out like glazed tiles.',
    art: {
      hero: 'iznik/hero.webp',
      thumb: 'iznik/hero-sm.webp',
      pattern: 'iznik/pattern.webp',
      patternSize: '170px',
      credits: [{ title: 'Tile Panel', artist: 'Iznik, Turkey', date: 'second half 16th century', source: MET(447013), licence: 'CC0' }],
    },
    light: { bg: '#f1f4f4', surface: '#ffffff', ink: '#10223e', accent: '#1d3f8f', danger: '#b0372a', warning: '#86560f', success: '#1f6e5e', info: '#1d6c80' },
    dark: { bg: '#0b1430', surface: '#121d3d', ink: '#e8eef4', accent: '#9cbcff', danger: '#f4a194', warning: '#e8c37d', success: '#8fd6c4', info: '#90d0e0' },
    type: { ui: 'plex', display: 'bricolage', read: 'plex' },
    shape: { radius: 'rounded', box: 'tile', tabs: 'pill', buttons: 'pill', heading: 'ornament' },
  },
  {
    id: 'coromandel',
    name: 'Coromandel',
    tagline: 'A tree of life on painted cotton',
    forWho: 'Warm reds and gold, a little ceremonial',
    about: 'A palampore painted on the Coromandel Coast of India (18th century): madder reds and indigo flowers on sand-coloured cotton.',
    art: {
      hero: 'coromandel/hero.webp',
      thumb: 'coromandel/hero-sm.webp',
      pattern: 'coromandel/pattern.webp',
      patternSize: '170px',
      credits: [{ title: 'Bed Cover (Palampore)', artist: 'Coromandel Coast, India', date: 'early 18th century', source: MET(446817), licence: 'CC0' }],
    },
    light: { bg: '#f1dfc4', surface: '#fbf0de', ink: '#371e13', accent: '#8f3920', danger: '#9e2f22', warning: '#7f5512', success: '#4f6a28', info: '#2f5b78' },
    dark: { bg: '#21130c', surface: '#2c1a11', ink: '#f2dfc6', accent: '#eaa07a', danger: '#f3a08f', warning: '#e8c17c', success: '#b9d28f', info: '#9fc3dc' },
    type: { ui: 'red-hat', display: 'rozha', read: 'literata' },
    shape: { radius: 'rounded', box: 'mount', tabs: 'folder', buttons: 'cut', heading: 'ornament' },
  },
  {
    id: 'kalamkari',
    name: 'Kalamkari',
    tagline: 'Madder red on white cotton',
    forWho: 'Hand-printed cloth: earthy, warm and gentle',
    about: 'An Indian painted and dyed cotton (late 18th century), drawn with the kalam pen: alizarin red trees on white cotton.',
    art: {
      hero: 'kalamkari/hero.webp',
      thumb: 'kalamkari/hero-sm.webp',
      pattern: 'kalamkari/pattern.webp',
      patternSize: '160px',
      credits: [{ title: 'Palampore', artist: 'India, for the European market', date: 'late 18th century', source: MET(448178), licence: 'CC0' }],
    },
    light: { bg: '#f2ede4', surface: '#fcf9f3', ink: '#2b1919', accent: '#86292a', danger: '#9e2a22', warning: '#7d5612', success: '#3f6a33', info: '#2e5a78' },
    dark: { bg: '#1a1010', surface: '#241717', ink: '#f0e4dd', accent: '#eb9a93', danger: '#f2a091', warning: '#e5c27e', success: '#a8d19c', info: '#a0c4dc' },
    type: { ui: 'jakarta', display: 'cormorant', read: 'literata' },
    shape: { radius: 'rounded', box: 'ticket', tabs: 'underline', buttons: 'soft', heading: 'rule' },
  },
  {
    id: 'mughal',
    name: 'Shah Jahan',
    tagline: 'Lapis and gold illumination',
    forWho: 'Deep blue and gold, rich and formal',
    about: 'An illuminated page from the Shah Jahan Album (about 1630–40): lapis blue, burnished gold and vellum, framed like a manuscript.',
    art: {
      hero: 'mughal/hero.webp',
      heroPos: '50% 50%',
      thumb: 'mughal/hero-sm.webp',
      pattern: 'mughal/pattern.webp',
      patternSize: 'auto 100%',
      credits: [
        { title: '’Unwan from the Shah Jahan Album', artist: 'Mir ’Ali Haravi (calligrapher)', date: 'ca. 1630–40', source: MET(451285), licence: 'CC0' },
        { title: '“Great Hornbill”, folio from the Shah Jahan Album (border)', artist: 'Ustad Mansur', date: 'ca. 1615–20', source: MET(451262), licence: 'CC0' },
      ],
    },
    light: { bg: '#f3e7cf', surface: '#fbf5e6', ink: '#221b38', accent: '#2a3c86', danger: '#9e2f2a', warning: '#835610', success: '#3c6a35', info: '#2a5f80' },
    dark: { bg: '#121229', surface: '#1a1b35', ink: '#f1e4c7', accent: '#e2b562', danger: '#f2a196', warning: '#e8c27a', success: '#a9d29f', info: '#a1c0e8' },
    type: { ui: 'instrument', display: 'cormorant', read: 'newsreader' },
    shape: { radius: 'sharp', box: 'frame', tabs: 'boxed', buttons: 'square', heading: 'ornament' },
  },
  {
    id: 'cypresses',
    name: 'Cypresses',
    tagline: 'Cobalt sky, wheat gold',
    forWho: 'Bold, painterly and full of energy',
    about: 'Van Gogh’s Wheat Field with Cypresses (1889): cobalt and turquoise sky, wheat gold and the dark green flame of the cypress, thick as paint.',
    art: {
      hero: 'cypresses/hero.webp',
      heroPos: '60% 40%',
      thumb: 'cypresses/hero-sm.webp',
      pattern: 'cypresses/pattern.webp',
      patternSize: '200px',
      credits: [{ title: 'Wheat Field with Cypresses', artist: 'Vincent van Gogh', date: '1889', source: MET(436535), licence: 'CC0' }],
    },
    light: { bg: '#eef0e8', surface: '#fbfbf6', ink: '#1c292b', accent: '#24548a', danger: '#a63a2c', warning: '#7d5c0f', success: '#2f6a3c', info: '#245f7a' },
    dark: { bg: '#111a21', surface: '#18242c', ink: '#ece8d7', accent: '#ecc95f', danger: '#f2a08f', warning: '#ecc95f', success: '#a6d4a0', info: '#9cc7e2' },
    type: { ui: 'sora', display: 'bricolage', read: 'literata' },
    shape: { radius: 'rounded', box: 'block', tabs: 'chip', buttons: 'block', heading: 'rule' },
  },
  {
    id: 'lilies',
    name: 'Water Lilies',
    tagline: 'Pond blue and lily pink',
    forWho: 'Soft, round and restful on the eyes',
    about: 'Monet’s Water Lilies (1906): soft pond blues, lily-pad greens and a touch of pink, rounded and gentle.',
    art: {
      hero: 'lilies/hero.webp',
      thumb: 'lilies/hero-sm.webp',
      pattern: 'lilies/pattern.webp',
      patternSize: '200px',
      credits: [{ title: 'Water Lilies', artist: 'Claude Monet', date: '1906', source: COMMONS('Claude Monet - Water Lilies - 1906, Ryerson.jpg'), licence: 'Public domain' }],
    },
    light: { bg: '#e8eef0', surface: '#f7fafa', ink: '#1a2b37', accent: '#335f78', danger: '#a63a52', warning: '#7d5a14', success: '#3c6b42', info: '#2c607e' },
    dark: { bg: '#0e1b24', surface: '#15242e', ink: '#e3ecef', accent: '#a3cbe0', danger: '#f2a2b4', warning: '#e5c47e', success: '#a8d6a8', info: '#a3cbe0' },
    type: { ui: 'nunito', display: 'fraunces', read: 'literata' },
    shape: { radius: 'round', box: 'soft', tabs: 'pill', buttons: 'pill', heading: 'plain' },
  },
  {
    id: 'klimt',
    name: 'Tree of Life',
    tagline: 'Gold spirals of the Secession',
    forWho: 'Gold and black, dramatic and elegant',
    about: 'Klimt’s cartoon for the Tree of Life in the Stoclet Frieze (1910–11): gold spirals on warm card, geometric and rich.',
    art: {
      hero: 'klimt/hero.webp',
      thumb: 'klimt/hero-sm.webp',
      pattern: 'klimt/pattern.webp',
      patternSize: '170px',
      credits: [{ title: 'Cartoon for the Stoclet Frieze: the Tree of Life', artist: 'Gustav Klimt', date: '1910–11', source: COMMONS('Klimt - Nine Cartoons for the Stoclet Frieze- Part 4, Part of the tree of life (1910-11).jpg'), licence: 'Public domain' }],
    },
    light: { bg: '#efe6d2', surface: '#f9f3e5', ink: '#2a2116', accent: '#7c5818', danger: '#9e3226', warning: '#7c5818', success: '#4a6526', info: '#334f70' },
    dark: { bg: '#14120f', surface: '#1d1a15', ink: '#f0e4c8', accent: '#dcb96d', danger: '#f0a090', warning: '#dcb96d', success: '#b5d18f', info: '#a7c2df' },
    type: { ui: 'outfit', display: 'unbounded', read: 'literata' },
    shape: { radius: 'sharp', box: 'frame', tabs: 'boxed', buttons: 'square', heading: 'ornament' },
  },
  {
    id: 'sekka',
    name: 'Rinpa',
    tagline: 'Silver, bronze and snow',
    forWho: 'Light, modern Japanese design',
    about: 'Kamisaka Sekka’s Momoyogusa (1909–10), the last great Rinpa book: chrysanthemums and falling snow in silver, bronze and ink.',
    art: {
      hero: 'sekka/hero.webp',
      heroPos: '60% 50%',
      thumb: 'sekka/hero-sm.webp',
      pattern: 'sekka/pattern.webp',
      patternSize: '180px',
      credits: [
        { title: 'Chrysanthemums, from Momoyogusa', artist: 'Kamisaka Sekka', date: '1909–10', source: COMMONS('Chrysanten Momoyogusa Bloemen van honderd werelden (serietitel) Momoyogusa, dl. 1 (serietitel), RP-P-1992-89.jpg'), licence: 'CC0' },
        { title: 'Whirling Snow, from Momoyogusa', artist: 'Kamisaka Sekka', date: '1909–10', source: COMMONS('Dwarrelende sneeuw Tomoe no yuki Bloemen van honderd werelden (serietitel) Momoyogusa, dl. 1 (serietitel), RP-P-1992-105.jpg'), licence: 'CC0' },
      ],
    },
    light: { bg: '#ece7d6', surface: '#f8f5ea', ink: '#23201a', accent: '#6e5223', danger: '#9b3428', warning: '#7a5814', success: '#43652f', info: '#365a74' },
    dark: { bg: '#161512', surface: '#1f1d19', ink: '#ede7d5', accent: '#d6bb8c', danger: '#f0a192', warning: '#e1c37f', success: '#b0d09a', info: '#a6c3db' },
    type: { ui: 'figtree', display: 'newsreader', read: 'newsreader' },
    shape: { radius: 'rounded', box: 'plain', tabs: 'underline', buttons: 'cut', heading: 'plain' },
  },
  {
    id: 'katagami',
    name: 'Katagami',
    tagline: 'A cut-paper dyeing stencil',
    forWho: 'Clean stencil patterns, plain and friendly',
    about: 'A Japanese katagami stencil (19th century), cut by hand from persimmon-tanned paper to dye kimono cloth: brown lacework on washi.',
    art: {
      hero: 'katagami/hero.webp',
      thumb: 'katagami/hero-sm.webp',
      pattern: 'katagami/pattern.webp',
      patternSize: '150px',
      credits: [{ title: 'Stencil (katagami)', artist: 'Japan', date: '19th century', source: MET(69935), licence: 'CC0' }],
    },
    light: { bg: '#ebe6dd', surface: '#f8f5ef', ink: '#2a1c11', accent: '#6b4424', danger: '#9c3326', warning: '#7a5612', success: '#43652f', info: '#365a74' },
    dark: { bg: '#19120c', surface: '#231a12', ink: '#efe5d6', accent: '#d9a676', danger: '#f0a090', warning: '#e3c27e', success: '#b0d09a', info: '#a6c3db' },
    type: { ui: 'lexend', display: 'literata', read: 'literata' },
    shape: { radius: 'rounded', box: 'ticket', tabs: 'chip', buttons: 'soft', heading: 'rule' },
  },
]

export const PACK_BY_ID = new Map(PACKS.map((p) => [p.id, p]))
/** Where the art files are served from. */
export const ART_BASE = '/theme-art/'

/* ── Deriving a full palette from a pack's few colours ─────────────────── */

const fmt = (c: Oklch) => formatOklch([Math.round(c[0] * 1000) / 1000, Math.round(c[1] * 1000) / 1000, Math.round(c[2] * 10) / 10])
const hx = (h: string) => fmt(hexToOklch(h))
/** a moved towards b by t (0 = a, 1 = b) */
const mix = (a: string, b: string, t: number) => fmt(mixOklab(b, a, t))

/** Move a colour's lightness away from `bg` (darker in light mode) until it reaches `min`. */
function push(col: string, bgs: string[], min: number, dark: boolean): string {
  let [l, c, h] = parseOklch(col)
  for (let n = 0; n < 240 && bgs.some((b) => contrast(fmt([l, c, h]), b) < min); n++) {
    l = Math.max(0, Math.min(1, l + (dark ? 0.004 : -0.004)))
  }
  return fmt([l, c, h])
}

/** A pack's colours for one mode as the full set of theme tokens, every pair checked. */
export function fitMode(p: PackColours, mode: 'light' | 'dark'): ModeTokens {
  const dark = mode === 'dark'
  const bg0 = hx(p.bg)
  const bg1 = hx(p.surface)
  const ink = hx(p.ink)
  const bg = [bg0, bg1, mix(bg0, ink, dark ? 0.06 : 0.045), mix(bg0, ink, dark ? 0.1 : 0.085), mix(bg0, ink, dark ? 0.15 : 0.13)] as ModeTokens['bg']
  const text4 = bg.slice(0, 4)
  const text3 = bg.slice(0, 3)
  const fg0 = push(ink, text4, 4.6, dark)
  const fg1 = push(mix(ink, bg0, 0.24), text3, 4.6, dark)
  const fg2 = push(mix(ink, bg0, 0.4), text3, 4.6, dark)
  const status = (h: string | undefined, fallback: string) => push(hx(h ?? fallback), bg.slice(0, 3), 4.6, dark)
  let accent = push(hx(p.accent), text3, 4.6, dark)
  // the label on a filled accent: the surface colour or the ink, whichever reads
  const onAccent = contrast(bg1, accent) >= contrast(fg0, accent) ? bg1 : fg0
  const lighter = parseOklch(onAccent)[0] < parseOklch(accent)[0]
  accent = push(accent, [onAccent], 4.6, lighter)
  const accent2 = push(push(mix(accent, lighter ? '1 0 0' : '0 0 0', 0.1), [bg1], 3.2, dark), [onAccent], 4.6, lighter)
  const success = status(p.success, dark ? '#a5d6a7' : '#2e6b3a')
  const warning = status(p.warning, dark ? '#e6c27a' : '#7c5a12')
  const danger = status(p.danger, dark ? '#f2a091' : '#a33a2c')
  const info = status(p.info, dark ? '#9cc6e4' : '#2c5f80')
  const border = push(mix(bg0, ink, dark ? 0.2 : 0.16), [bg1], 1.6, dark)
  const code = (c: string, min = 4.6) => push(c, [bg[2]], min, dark)
  return {
    bg,
    fg: [fg0, fg1, fg2],
    border,
    accent,
    accent2,
    onAccent,
    success,
    warning,
    danger,
    info,
    syntax: { keyword: code(accent), string: code(success), number: code(warning), function: code(info), type: code(danger), comment: code(fg2, 3.2) },
  }
}

/** CSS custom properties for a pack's art (themeCss.ts writes them per [data-style]). */
/** The phone-sized copy of a band: hero.webp → hero-sm.webp. */
export const small = (f: string) => f.replace(/\.webp$/, '-sm.webp')

export function packArtVars(p: ThemePack): string {
  const u = (f: string) => `url("${ART_BASE}${f}")`
  const v = [
    `--pack-hero:${u(p.art.hero)}`,
    `--pack-hero-dark:${u(p.art.heroDark ?? p.art.hero)}`,
    // phones load the small copies (name-sm.webp beside each band)
    `--pack-hero-sm:${u(small(p.art.hero))}`,
    `--pack-hero-dark-sm:${u(small(p.art.heroDark ?? p.art.hero))}`,
    `--pack-hero-pos:${p.art.heroPos ?? '50% 50%'}`,
    `--pack-pattern:${u(p.art.pattern)}`,
    `--pack-pattern-size:${p.art.patternSize ?? '160px'}`,
  ]
  return v.join(';')
}
