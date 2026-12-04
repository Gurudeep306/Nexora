/*
  The Look (v6) — what the Appearance page stores in localStorage
  ('nexora:look') and syncs to the account (settings key 'ui_look'): one of
  the eight tactile themes plus personal / admin-controllable overrides.

  sanitizeLookWith() is self-contained (reads nothing but its arguments) so
  vite.config.ts can inject it into the first-paint script in index.html.
*/
import { CODE_FONTS, DEFAULT_SOLUTION_FONT, DEFAULT_TEXT_SIZE, HEADING_FACES, READ_FACES, SOLUTION_FONTS, TEXT_SIZES, UI_FONTS } from './fonts.ts'
import { ACCENTS, INKS } from './palettes.ts'
import { DEFAULT_STYLE, STYLES, THEMES } from './styles.ts'

export interface Look {
  v: 6
  /** Theme id (see styles.ts THEMES). */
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
  /** Material texture layer: 'theme' (on) or 'off'. */
  drawings: string
  /** Tab bar treatment: 'theme' | 'underline' | 'pill' | 'segmented'. */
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

const OWN = { accent: 'theme', ink: 'theme', uiFont: 'theme', headingFont: 'theme', readFont: 'theme', corners: 'theme', drawings: 'theme', tabStyle: 'theme' }

export const DEFAULT_LOOK: Look = {
  v: 6,
  style: DEFAULT_STYLE,
  ...bundleOf(DEFAULT_STYLE),
  ...OWN,
  solutionFont: DEFAULT_SOLUTION_FONT,
  textSize: DEFAULT_TEXT_SIZE,
}

export function hiveLook(look: Look): Look {
  return look
}

export function isHivePath(pathname: string): boolean {
  return pathname === '/hive' || pathname.startsWith('/hive/')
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
  v5: {
    styles: {
      himalaya: 'aurora-silk', aurora: 'aurora-silk',
      sakura: 'prism', thar: 'terracotta', warli: 'terracotta',
      reef: 'oceanic', blueprint: 'oceanic', cosmos: 'cyber-velvet',
      arcade: 'cyber-velvet', bauhaus: 'prism',
      kerala: 'jade-porcelain', ghats: 'solaris',
      journal: 'aurora-silk', studio: 'aurora-silk', editorial: 'terracotta', manuscript: 'terracotta',
      glass: 'prism', washi: 'terracotta',
      luxe: 'solaris', atelier: 'crimson', observatory: 'oceanic',
      signal: 'cyber-velvet', poster: 'crimson', console: 'cyber-velvet', terminal: 'oceanic',
      nordic: 'oceanic', swiss: 'aurora-silk', canvas: 'terracotta', sketchbook: 'terracotta',
      greenhouse: 'jade-porcelain', monsoon: 'jade-porcelain', kintsugi: 'solaris', blockprint: 'crimson',
      clear: 'prism',
    },
    accessible: ['contrast-dark', 'contrast-light', 'colour-safe', 'tritan-safe', 'e-ink'],
    palettes: {
      sakura: 'prism', lavender: 'cyber-velvet', 'rose-pine': 'crimson', 'rose-pine-moon': 'crimson', 'rose-pine-dawn': 'terracotta', 'catppuccin-latte': 'terracotta', 'catppuccin-frappe': 'aurora-silk',
      forest: 'jade-porcelain', mint: 'jade-porcelain', everforest: 'jade-porcelain',
      synthwave: 'cyber-velvet', 'neon-city': 'cyber-velvet', vaporwave: 'cyber-velvet', electric: 'cyber-velvet', dracula: 'cyber-velvet', 'catppuccin-mocha': 'cyber-velvet', 'catppuccin-macchiato': 'aurora-silk',
      phosphor: 'jade-porcelain', carbon: 'aurora-silk', monokai: 'solaris', gruvbox: 'terracotta',
      ocean: 'oceanic', cobalt: 'oceanic', nord: 'oceanic', 'tokyo-night': 'aurora-silk', 'tokyo-storm': 'aurora-silk', kanagawa: 'oceanic', obsidian: 'aurora-silk', noir: 'crimson', aurora: 'aurora-silk',
      ember: 'terracotta', saffron: 'solaris', crimson: 'crimson', citrus: 'solaris',
      glacier: 'aurora-silk', fjord: 'oceanic', swiss: 'aurora-silk', blueprint: 'oceanic', 'tokyo-day': 'oceanic', slate: 'aurora-silk',
      console: 'cyber-velvet', signal: 'crimson', washi: 'terracotta',
    },
  },
  legacyFontSize: { normal: 'default', comfortable: 'default', large: 'large', huge: 'xl' },
}

export function sanitizeLookWith(raw: unknown, T: LookTables): Look {
  const r: Record<string, unknown> = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const D = T.defaults
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const own = (map: Record<string, string>, k: string) => (Object.prototype.hasOwnProperty.call(map, k) ? map[k] : '')
  const ok = (v: string) => (T.styles.indexOf(v) >= 0 ? v : '')
  const before5 = typeof r.v !== 'number' || r.v < 5
  const oldStyle = str(r.style)
  const oldPalette = str(r.theme)
  let style = before5 && T.v5.accessible.indexOf(oldPalette) >= 0 ? ok(own(T.v5.styles, 'clear')) : ok(oldStyle)
  if (!style) {
    if (!oldStyle || oldStyle === 'studio') style = ok(own(T.v5.palettes, oldPalette)) || ok(own(T.v5.styles, oldStyle))
    else style = ok(own(T.v5.styles, oldStyle)) || ok(own(T.v5.palettes, oldPalette))
    if (!style) style = D.style
  }
  const b = T.bundles[style]
  const before3 = typeof r.v !== 'number' || r.v < 3
  const solution = before3 && r.solutionFont === 'shantell' ? '' : str(r.solutionFont)
  const pick = (v: unknown, list: string[]) => (list.indexOf(str(v)) >= 0 ? str(v) : 'theme')
  const uiFont = pick(r.uiFont, T.uiFonts)
  const drawings = str(r.drawings) === 'off' ? 'off' : 'theme'
  const legacySize = own(T.legacyFontSize, str(r.fontSize))
  const textSize = T.textSizes.indexOf(str(r.textSize)) >= 0 ? str(r.textSize) : legacySize || D.textSize
  const codeFont = T.codeFonts.indexOf(str(r.codeFont)) >= 0 ? str(r.codeFont) : b.codeFont
  const solutionFont = T.solutionFonts.indexOf(solution) >= 0 ? solution : D.solutionFont
  return {
    v: 6,
    style,
    pattern: drawings === 'off' ? 'none' : b.pattern,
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
    drawings,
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
    'data-drawings': look.drawings === 'theme' ? undefined : look.drawings,
    'data-tab-style': look.tabStyle === 'theme' ? undefined : look.tabStyle,
  }
}
