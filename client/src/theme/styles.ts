/*
  Design styles — a whole design language in one choice, not just a colour.

  A style is two things:
    1. A bundle: the palette, typefaces, corners, card treatment and page
       pattern it was designed with. Choosing a style in the Theme Centre
       applies the bundle; every part can still be fine-tuned afterwards.
    2. Its own rules in styles.css, keyed by [data-style="id"]: heading face
       and weight, rules and borders, label treatment — the parts a palette
       can't express.

  Page patterns are a separate look field (data-pattern) so any style can
  wear any pattern.

  Keep this module dependency-free and type-strippable (node reads it).
*/
import { PACKS, type BoxId, type ButtonStyleId, type HeadingStyleId, type TabStyleId, type ThemePack } from './packs.ts'

export interface StyleBundle {
  theme: string
  font: string
  codeFont: string
  radius: string
  cardStyle: string
  pattern: string
  iconSet: string
  iconStyle: string
  iconContainer: string
  iconShape: string
}

export interface DesignStyle {
  id: string
  name: string
  /** A few words, shown under the name. */
  tagline: string
  /** One sentence on what makes it different. */
  about: string
  /** Who it is made for, in a few words (shown on the theme card). */
  forWho?: string
  bundle: StyleBundle
  /** Extra font the style's CSS uses for headings (loaded with the style). */
  displayFont?: string
  /** Extra font the style's CSS uses for long reading (lessons, notes). */
  readFont?: string
  /**
   * The page kit the style dresses. 'journal' = the editorial kit (ed-*
   * classes and data-ui hooks in styles.css under [data-kit='journal']); every
   * NexoraGuru theme builds on it and adds its own type, shapes and drawings.
   */
  kit?: 'journal'
  /** Internal styles (Hive's own look) are never offered or stored. */
  hidden?: boolean
  /** How boxes, tabs, buttons and page titles are drawn (theme/packs.css). */
  shape?: { box: BoxId; tabs: TabStyleId; buttons: ButtonStyleId; heading: HeadingStyleId }
  /** The art theme it comes from (theme/packs.ts). */
  pack?: string
}

/** A theme pack as a style: its palette has the pack's id. */
function packStyle(p: ThemePack): DesignStyle {
  return {
    id: p.id,
    name: p.name,
    tagline: p.tagline,
    forWho: p.forWho,
    about: p.about,
    bundle: { theme: p.id, font: p.type.ui, codeFont: p.type.code ?? 'jetbrains', radius: p.shape.radius, cardStyle: 'flat', pattern: 'none', iconSet: 'phosphor', iconStyle: 'regular', iconContainer: 'quiet', iconShape: 'squircle' },
    displayFont: p.type.display,
    readFont: p.type.read,
    kit: 'journal',
    shape: { box: p.shape.box, tabs: p.shape.tabs, buttons: p.shape.buttons, heading: p.shape.heading },
    pack: p.id,
  }
}

/*
  The NexoraGuru themes (owner's choice, 2026-12): Paper, our own field
  journal, and the art themes, each built on a real public-domain painting,
  print or textile (theme/packs.ts, credits there). An art theme brings its
  colours, type, a band of the painting across the top of each page, a
  pattern, and its own boxes, tabs and buttons. All of them dress the same
  page kit; the shared rules are in theme/packs.css.
*/
export const STYLES: DesignStyle[] = [
  {
    id: 'paper',
    name: 'Paper',
    tagline: 'Ink on warm paper',
    about: 'Ivory paper, near-black ink and one clay pencil, with a newspaper serif for headings and reading. The NexoraGuru look, from the front page in.',
    forWho: 'Everyone: the NexoraGuru default',
    bundle: { theme: 'parchment', font: 'geist', codeFont: 'geist-mono', radius: 'rounded', cardStyle: 'flat', pattern: 'none', iconSet: 'phosphor', iconStyle: 'regular', iconContainer: 'quiet', iconShape: 'squircle' },
    displayFont: 'newsreader',
    readFont: 'newsreader',
    kit: 'journal',
    shape: { box: 'plain', tabs: 'underline', buttons: 'cut', heading: 'plain' },
  },
  ...PACKS.map(packStyle),
  {
    // Hive's old look (before 2026-11): never offered, never stored. Kept so old saved looks still read.
    id: 'studio',
    name: 'Studio',
    tagline: 'Precise and quiet',
    about: 'Hairline edges, neutral ink and nothing in the way.',
    bundle: { theme: 'midnight', font: 'geist', codeFont: 'jetbrains', radius: 'rounded', cardStyle: 'soft', pattern: 'none', iconSet: 'phosphor', iconStyle: 'regular', iconContainer: 'quiet', iconShape: 'squircle' },
    hidden: true,
  },
]

/** The themes people can choose (Hive's internal look excluded). */
export const THEMES = STYLES.filter((s) => !s.hidden)

export const DEFAULT_STYLE = 'paper'
export const STYLE_BY_ID = new Map(STYLES.map((s) => [s.id, s]))

/** Every style's shapes (a style without its own uses Paper's). */
export const PLAIN_SHAPE = { box: 'plain', tabs: 'underline', buttons: 'cut', heading: 'plain' } as const
export function shapeOf(styleId: string): NonNullable<DesignStyle['shape']> {
  return STYLE_BY_ID.get(styleId)?.shape ?? PLAIN_SHAPE
}

/** True when a style dresses the editorial page kit (see DesignStyle.kit). */
export function isJournalKit(styleId: string | undefined): boolean {
  return !!styleId && STYLE_BY_ID.get(styleId)?.kit === 'journal'
}

/* Drawn scenes were retired with the twelve illustrated themes (2026-12);
   art themes show real paintings instead (theme/packs.ts). */
export const PATTERNS = [
  { id: 'none', label: 'None', hint: 'A plain page.' },
] as const

/** Heading faces only styles use (loaded on demand; see fontLoaders.ts). */
export const DISPLAY_FACES: Record<string, string> = {
  cormorant: "'Cormorant Garamond Variable', ui-serif, Georgia, serif",
  unbounded: "'Unbounded Variable', ui-sans-serif, system-ui, sans-serif",
  outfit: "'Outfit Variable', ui-sans-serif, system-ui, sans-serif",
  newsreader: "'Newsreader Variable', ui-serif, Georgia, serif",
  'space-grotesk': "'Space Grotesk Variable', ui-sans-serif, system-ui, sans-serif",
  fraunces: "'Fraunces Variable', ui-serif, Georgia, serif",
  pixelify: "'Pixelify Sans Variable', ui-monospace, monospace",
  'young-serif': "'Young Serif', ui-serif, Georgia, serif",
  rozha: "'Rozha One', ui-serif, Georgia, serif",
  kalam: "'Kalam', 'Comic Neue', ui-rounded, cursive",
  martian: "'Martian Mono Variable', ui-monospace, monospace",
  bricolage: "'Bricolage Grotesque Variable', ui-sans-serif, system-ui, sans-serif",
  literata: "'Literata Variable', ui-serif, Georgia, serif",
}

export type PatternId = (typeof PATTERNS)[number]['id']
export const DEFAULT_PATTERN: PatternId = 'none'
