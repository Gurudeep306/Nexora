/*
  Design styles — a whole design language in one choice, not just a colour.

  Eight colourful, tactile, zero-lag themes (plus Studio kept hidden for
  legacy compatibility). Each bundles an OKLCH palette, typography, icon set,
  and a GPU-cached organic material texture (silk folds, matte clay, dichroic
  glass, celadon glaze, brushed satin, caustic waves, smoked velvet, prism).

  Keep this module dependency-free and type-strippable (node reads it).
*/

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
  tagline: string
  about: string
  forWho?: string
  bundle: StyleBundle
  displayFont?: string
  readFont?: string
  kit?: 'journal'
  hidden?: boolean
}

export const STYLES: DesignStyle[] = [
  {
    id: 'aurora-silk',
    name: 'Aurora Silk',
    tagline: 'Silk folds and matte grain',
    about: 'Flowing twilight indigo, emerald-cyan and violet silk folds with fine matte grain and crisp sans typography.',
    forWho: 'Everyone: the NexoraGuru default',
    bundle: { theme: 'aurora-silk', font: 'geist', codeFont: 'jetbrains', radius: 'rounded', cardStyle: 'tactile', pattern: 'silk', iconSet: 'phosphor', iconStyle: 'regular', iconContainer: 'quiet', iconShape: 'squircle' },
    displayFont: 'inter-tight',
    readFont: 'plex',
    kit: 'journal',
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    tagline: 'Warm clay and saffron',
    about: 'Sun-baked saffron, terracotta clay and espresso warmth with organic matte paper texture and editorial serif headings.',
    forWho: 'Warm reading and long study sessions',
    bundle: { theme: 'terracotta', font: 'plex', codeFont: 'plex-mono', radius: 'rounded', cardStyle: 'tactile', pattern: 'clay', iconSet: 'lucide', iconStyle: 'stroke', iconContainer: 'quiet', iconShape: 'squircle' },
    displayFont: 'newsreader',
    readFont: 'literata',
    kit: 'journal',
  },
  {
    id: 'cyber-velvet',
    name: 'Cyber Velvet',
    tagline: 'Dichroic prism glass',
    about: 'Royal plum surfaces with iridescent magenta-cyan glass reflections and sharp geometric display type.',
    forWho: 'High-energy late-night coding',
    bundle: { theme: 'cyber-velvet', font: 'jakarta', codeFont: 'fira', radius: 'rounded', cardStyle: 'tactile', pattern: 'dichroic', iconSet: 'remix', iconStyle: 'line', iconContainer: 'tinted', iconShape: 'squircle' },
    displayFont: 'space-grotesk',
    readFont: 'geist',
    kit: 'journal',
  },
  {
    id: 'jade-porcelain',
    name: 'Jade Porcelain',
    tagline: 'Celadon glaze and gold',
    about: 'Botanical jade and warm gold highlights over smooth celadon porcelain glaze with balanced bookish type.',
    forWho: 'Calm focus on GATE notes and proofs',
    bundle: { theme: 'jade-porcelain', font: 'hanken', codeFont: 'jetbrains', radius: 'rounded', cardStyle: 'tactile', pattern: 'glaze', iconSet: 'hero', iconStyle: 'outline', iconContainer: 'quiet', iconShape: 'squircle' },
    displayFont: 'fraunces',
    readFont: 'literata',
    kit: 'journal',
  },
  {
    id: 'solaris',
    name: 'Solaris Amber',
    tagline: 'Brushed champagne satin',
    about: 'Burnished gold, copper satin sheen and deep espresso-bronze surfaces with expressive grotesque headings.',
    forWho: 'Warm contrast without glare',
    bundle: { theme: 'solaris', font: 'instrument', codeFont: 'commit', radius: 'rounded', cardStyle: 'tactile', pattern: 'satin', iconSet: 'tabler', iconStyle: 'stroke', iconContainer: 'quiet', iconShape: 'squircle' },
    displayFont: 'bricolage',
    readFont: 'newsreader',
    kit: 'journal',
  },
  {
    id: 'oceanic',
    name: 'Oceanic Abyss',
    tagline: 'Caustic sapphire waves',
    about: 'Deep marine sapphire with bioluminescent cyan-sky ambient waves and crisp technical typography.',
    forWho: 'Focused engineering and contests',
    bundle: { theme: 'oceanic', font: 'manrope', codeFont: 'geist-mono', radius: 'rounded', cardStyle: 'tactile', pattern: 'caustic', iconSet: 'phosphor', iconStyle: 'duotone', iconContainer: 'tinted', iconShape: 'squircle' },
    displayFont: 'sora',
    readFont: 'plex',
    kit: 'journal',
  },
  {
    id: 'crimson',
    name: 'Crimson Noir',
    tagline: 'Smoked garnet velvet',
    about: 'Deep garnet and coral-rose highlights with soft smoked velvet depth and dramatic editorial contrast.',
    forWho: 'Bold contrast and sharp hierarchy',
    bundle: { theme: 'crimson', font: 'figtree', codeFont: 'source-code', radius: 'rounded', cardStyle: 'tactile', pattern: 'velvet', iconSet: 'iconoir', iconStyle: 'regular', iconContainer: 'quiet', iconShape: 'squircle' },
    displayFont: 'cormorant',
    readFont: 'fraunces',
    kit: 'journal',
  },
  {
    id: 'prism',
    name: 'Prism Studio',
    tagline: 'Iridescent frosted acrylic',
    about: 'Vibrant multi-hue corner aura (sky, peach, mint and iris) with frosted depth and clean studio sans.',
    forWho: 'Colourful clarity across every page',
    bundle: { theme: 'prism', font: 'onest', codeFont: 'victor', radius: 'rounded', cardStyle: 'tactile', pattern: 'prism', iconSet: 'lucide', iconStyle: 'duotone', iconContainer: 'tinted', iconShape: 'squircle' },
    displayFont: 'geist',
    readFont: 'atkinson',
    kit: 'journal',
  },
  {
    // Legacy internal look: never offered, kept so old saved looks still read.
    id: 'studio',
    name: 'Studio',
    tagline: 'Precise and quiet',
    about: 'Hairline edges, neutral ink and nothing in the way.',
    bundle: { theme: 'midnight', font: 'geist', codeFont: 'jetbrains', radius: 'rounded', cardStyle: 'soft', pattern: 'none', iconSet: 'phosphor', iconStyle: 'regular', iconContainer: 'quiet', iconShape: 'squircle' },
    hidden: true,
  },
]

export const THEMES = STYLES.filter((s) => !s.hidden)
export const DEFAULT_STYLE = 'aurora-silk'
export const STYLE_BY_ID = new Map(STYLES.map((s) => [s.id, s]))

export function isJournalKit(styleId: string | undefined): boolean {
  return !!styleId && STYLE_BY_ID.get(styleId)?.kit === 'journal'
}

export const PATTERNS = [
  { id: 'none', label: 'None', hint: 'Clean surface without texture.' },
  { id: 'silk', label: 'Aurora silk', hint: 'Flowing multi-layer silk folds with matte grain.' },
  { id: 'clay', label: 'Matte clay', hint: 'Warm terracotta aura and organic paper grain.' },
  { id: 'dichroic', label: 'Dichroic glass', hint: 'Iridescent prism reflections.' },
  { id: 'glaze', label: 'Celadon glaze', hint: 'Smooth botanical porcelain sheen.' },
  { id: 'satin', label: 'Brushed satin', hint: 'Directional champagne-bronze lustre.' },
  { id: 'caustic', label: 'Caustic light', hint: 'Deep marine ambient light waves.' },
  { id: 'velvet', label: 'Smoked velvet', hint: 'Soft garnet vignette and plush depth.' },
  { id: 'prism', label: 'Prism aura', hint: 'Multi-hue corner aura with frosted depth.' },
] as const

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
  geist: "'Geist Variable', ui-sans-serif, system-ui, sans-serif",
  'inter-tight': "'Inter Tight Variable', ui-sans-serif, system-ui, sans-serif",
  sora: "'Sora Variable', ui-sans-serif, system-ui, sans-serif",
}

export type PatternId = (typeof PATTERNS)[number]['id']
export const DEFAULT_PATTERN: PatternId = 'none'
