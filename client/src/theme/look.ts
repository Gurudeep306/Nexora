/*
  The Look (v6) — unified Nexora design system with Light & Dark modes plus
  personal/admin overrides (accent, ink, typography, corners, tabStyle).
*/
import { CODE_FONTS, DEFAULT_SOLUTION_FONT, DEFAULT_TEXT_SIZE, HEADING_FACES, READ_FACES, SOLUTION_FONTS, TEXT_SIZES, UI_FONTS } from './fonts.ts'
import { ACCENTS, INKS } from './palettes.ts'
import { DEFAULT_STYLE, STYLES, THEMES } from './styles.ts'

export interface Look {
  v: 6
  style: string
  pattern: string
  theme: string
  accent: string
  font: string
  codeFont: string
  solutionFont: string
  textSize: string
  cardStyle: string
  radius: string
  iconSet: string
  iconStyle: string
  iconContainer: string
  iconShape: string
  ink: string
  uiFont: string
  headingFont: string
  readFont: string
  corners: string
  drawings: string
  tabStyle: string
}

type Personal = 'v' | 'style' | 'accent' | 'solutionFont' | 'textSize' | 'ink' | 'uiFont' | 'headingFont' | 'readFont' | 'corners' | 'drawings' | 'tabStyle'
type Bundle = Omit<Look, Personal>

export interface LookTables {
  styles: string[]
  kits: Record<string, string>
  bundles: Record<string, Bundle>
  codeFonts: string[]
  solutionFonts: string[]
  textSizes: string[]
  accents: string[]
  inks: string[]
  uiFonts: string[]
  headingFonts: string[]
  readFonts: string[]
  corners: string[]
  tabStyles: string[]
  defaults: Look
  hive: Bundle & { style: string; accent: string; ink: string; uiFont: string; headingFont: string; readFont: string; corners: string; drawings: string; tabStyle: string }
  v5: { styles: Record<string, string>; accessible: string[]; palettes: Record<string, string> }
  legacyFontSize: Record<string, string>
}

const bundleOf = (id: string): Bundle => {
  const b = (STYLES.find((s) => s.id === id) ?? STYLES[0]).bundle
  return { pattern: b.pattern, theme: b.theme, font: b.font, codeFont: b.codeFont, cardStyle: b.cardStyle, radius: b.radius, iconSet: b.iconSet, iconStyle: b.iconStyle, iconContainer: b.iconContainer, iconShape: b.iconShape }
}

const OWN = { accent: 'theme', ink: 'theme', uiFont: 'theme', headingFont: 'theme', readFont: 'theme', corners: 'theme', drawings: 'off', tabStyle: 'theme' }

export const DEFAULT_LOOK: Look = {
  v: 6,
  style: DEFAULT_STYLE,
  ...bundleOf(DEFAULT_STYLE),
  ...OWN,
  solutionFont: DEFAULT_SOLUTION_FONT,
  textSize: DEFAULT_TEXT_SIZE,
}

export const LOOK_TABLES: LookTables = {
  styles: THEMES.map((s) => s.id),
  kits: Object.fromEntries(STYLES.filter((s) => s.kit).map((s) => [s.id, s.kit as string])),
  bundles: Object.fromEntries(THEMES.map((s) => [s.id, bundleOf(s.id)])),
  codeFonts: CODE_FONTS.map((f) => f.id),
  solutionFonts: SOLUTION_FONTS.map((f) => f.id),
  textSizes: TEXT_SIZES.map((s) => s.id),
  accents: ACCENTS.map((a) => a.id),
  inks: INKS.map((i) => i.id),
  uiFonts: UI_FONTS.map((f) => f.id),
  headingFonts: HEADING_FACES.map((f) => f.id),
  readFonts: READ_FACES.map((f) => f.id),
  corners: ['sharp', 'soft', 'round'],
  tabStyles: ['underline', 'pill', 'segmented'],
  defaults: DEFAULT_LOOK,
  hive: { style: 'studio', ...bundleOf('studio'), ...OWN },
  v5: { styles: {}, accessible: [], palettes: {} },
  legacyFontSize: { normal: 'default', comfortable: 'default', large: 'large', huge: 'xl' },
}

export function sanitizeLookWith(raw: unknown, T: LookTables): Look {
  const r: Record<string, unknown> = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const D = T.defaults
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const own = (map: Record<string, string>, k: string) => (Object.prototype.hasOwnProperty.call(map, k) ? map[k] : '')
  const style = T.styles.indexOf(str(r.style)) >= 0 ? str(r.style) : D.style
  const b = T.bundles[style]
  const before5 = typeof r.v !== 'number' || r.v < 5
  const before3 = typeof r.v !== 'number' || r.v < 3
  const solution = before3 && r.solutionFont === 'shantell' ? '' : str(r.solutionFont)
  const pick = (v: unknown, list: string[]) => (list.indexOf(str(v)) >= 0 ? str(v) : 'theme')
  const uiFont = pick(r.uiFont, T.uiFonts)
  const legacySize = own(T.legacyFontSize, str(r.fontSize))
  const textSize = T.textSizes.indexOf(str(r.textSize)) >= 0 ? str(r.textSize) : legacySize || D.textSize
  const codeFont = T.codeFonts.indexOf(str(r.codeFont)) >= 0 ? str(r.codeFont) : b.codeFont
  const solutionFont = T.solutionFonts.indexOf(solution) >= 0 ? solution : D.solutionFont
  return {
    v: 6,
    style,
    pattern: 'none',
    theme: b.theme,
    accent: before5 ? 'theme' : pick(r.accent, T.accents),
    font: uiFont === 'theme' ? b.font : uiFont,
    codeFont: before5 ? b.codeFont : codeFont,
    solutionFont,
    textSize,
    cardStyle: b.cardStyle,
    radius: b.radius,
    iconSet: b.iconSet,
    iconStyle: b.iconStyle,
    iconContainer: b.iconContainer,
    iconShape: b.iconShape,
    ink: pick(r.ink, T.inks),
    uiFont,
    headingFont: pick(r.headingFont, T.headingFonts),
    readFont: pick(r.readFont, T.readFonts),
    corners: pick(r.corners, T.corners),
    drawings: 'off',
    tabStyle: pick(r.tabStyle, T.tabStyles),
  }
}

export function sanitizeLook(raw: unknown): Look {
  return sanitizeLookWith(raw, LOOK_TABLES)
}

export function lookAttributes(look: Look, mode: 'dark' | 'light'): Record<string, string | undefined> {
  const kit = LOOK_TABLES.kits[look.style]
  return {
    'data-style': look.style,
    'data-kit': kit,
    'data-palette': look.theme,
    'data-mode': mode,
    'data-pattern': look.pattern,
    'data-accent': look.accent === 'theme' ? undefined : look.accent,
    'data-ink': look.ink === 'theme' ? undefined : look.ink,
    'data-font': look.font,
    'data-ui-font': look.uiFont === 'theme' ? undefined : look.uiFont,
    'data-heading-font': look.headingFont === 'theme' ? undefined : look.headingFont,
    'data-read-font': look.readFont === 'theme' ? undefined : look.readFont,
    'data-code-font': look.codeFont,
    'data-solution-font': look.solutionFont,
    'data-text-size': look.textSize,
    'data-card-style': look.cardStyle,
    'data-radius': look.radius,
    'data-corners': look.corners === 'theme' ? undefined : look.corners,
    'data-drawings': 'off',
    'data-tab-style': look.tabStyle === 'theme' ? undefined : look.tabStyle,
  }
}

/* ───────────── Nexora Ink: Look v7 (docs/redesign/01 §4.2, 06 E6, D39) ─────────────
   Under the ui_ink switch Appearance keeps five things: Light / Dark (the
   appearance key, unchanged), text size, reading font, reduce motion and
   underlined links. Everything else of v6 is dropped, never an error. The v6
   look stays stored and in use for the old look until the flip. */

export interface LookV7 {
  v: 7
  /** Small 15px · Default 16px · Large 18px root size (06 E6). */
  textSize: 'sm' | 'md' | 'lg'
  /** Book = Newsreader (default), Plain = Inter (D7). */
  readFont: 'book' | 'plain'
  reduceMotion: 'system' | 'on'
  underlineLinks: boolean
}

export const LOOK_V7_KEY = 'nexora:look-ink'
export const DEFAULT_LOOK_V7: LookV7 = { v: 7, textSize: 'md', readFont: 'book', reduceMotion: 'system', underlineLinks: false }

/**
 * Any saved look (v1–v7, or garbage) → a valid v7. Self-contained (no imports,
 * no outer names), because the first-paint script in index.html runs its source.
 * v6 and older: textSize small → sm, default → md, large and xl → lg (and the
 * v1–v2 fontSize names); a sans reading face → plain, a serif or the theme's → book.
 */
export function sanitizeLookV7(raw: unknown): LookV7 {
  const r: Record<string, unknown> = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}
  const s = (v: unknown) => (typeof v === 'string' ? v : '')
  if (r.v === 7) {
    const t = s(r.textSize)
    return {
      v: 7,
      textSize: t === 'sm' || t === 'lg' ? t : 'md',
      readFont: s(r.readFont) === 'plain' ? 'plain' : 'book',
      reduceMotion: s(r.reduceMotion) === 'on' ? 'on' : 'system',
      underlineLinks: r.underlineLinks === true,
    }
  }
  const size = s(r.textSize) || ({ normal: 'default', comfortable: 'default', large: 'large', huge: 'xl' } as Record<string, string>)[s(r.fontSize)] || ''
  const SANS = ['atkinson', 'lexend', 'plex', 'geist', 'inter-tight', 'manrope', 'figtree', 'jakarta', 'nunito', 'space-grotesk', 'sora', 'outfit', 'onest', 'hanken', 'instrument-sans', 'schibsted', 'red-hat', 'bricolage']
  return {
    v: 7,
    textSize: size === 'small' ? 'sm' : size === 'large' || size === 'xl' ? 'lg' : 'md',
    readFont: SANS.indexOf(s(r.readFont)) >= 0 ? 'plain' : 'book',
    reduceMotion: 'system',
    underlineLinks: false,
  }
}

/** The <html> attributes for a v7 look under Nexora Ink (undefined = remove). */
export function lookAttributesV7(look: LookV7): Record<string, string | undefined> {
  return {
    'data-ink-size': look.textSize === 'md' ? undefined : look.textSize,
    'data-reading-font': look.readFont === 'plain' ? 'plain' : undefined,
    'data-reduce-motion': look.reduceMotion === 'on' ? 'on' : undefined,
    'data-underline-links': look.underlineLinks ? 'on' : undefined,
  }
}

/**
 * The account's `ui_look` value: the v6 look and the appearance, as before,
 * plus Look v7 as `ink`. Both looks live side by side until the flip
 * (docs/redesign/06 E6), so a device on the old look and one on Ink never
 * wipe each other's choices.
 */
export function lookAccountValue(look: object, appearance: string, ink: LookV7): string {
  return JSON.stringify({ ...look, appearance, ink })
}

/**
 * The Ink look to apply from the account's saved `ui_look` (already parsed):
 * its own `ink` field; else this device's v7 (`localRaw`, newer than an
 * account that never had one); else migrated from the account's v6 look.
 */
export function inkLookFromAccount(saved: Record<string, unknown>, localRaw: string | null): LookV7 {
  if (saved.ink && typeof saved.ink === 'object') return sanitizeLookV7(saved.ink)
  if (localRaw) {
    try {
      return sanitizeLookV7(JSON.parse(localRaw))
    } catch {
      /* unreadable: migrate below */
    }
  }
  return sanitizeLookV7(saved)
}
