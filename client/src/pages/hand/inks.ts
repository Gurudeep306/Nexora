/*
  The board's five inks (docs/redesign/05-social-live-ai.md §25): Ink and
  four muted colours whose light and dark values are the token pairs
  (link, err, ok, warn), so their contrast is already checked. Older pages
  were drawn with ten colours; `inkOf` maps each old id to one of the five,
  so saved strokes keep a colour (orange → amber, purple → blue, teal →
  green, yellow → amber; pink → red, grey → ink). Pure: no drawing here.
*/

export type InkId = 'ink' | 'blue' | 'red' | 'green' | 'amber'

export interface Ink {
  id: InkId
  label: string
  /** On light paper. */
  light: string
  /** On dark paper. */
  dark: string
}

export const INKS: readonly Ink[] = [
  { id: 'ink', label: 'Ink', light: '#14161A', dark: '#E8E9EC' },
  { id: 'blue', label: 'Blue', light: '#2855AD', dark: '#87B3F4' },
  { id: 'red', label: 'Red', light: '#BA2840', dark: '#F16F7E' },
  { id: 'green', label: 'Green', light: '#14764A', dark: '#5ECA91' },
  { id: 'amber', label: 'Amber', light: '#976213', dark: '#EBB75B' },
]

/** Old colour ids (the pad's ten colours) → one of the five inks. */
export const OLD_INK: Readonly<Record<string, InkId>> = {
  ink: 'ink',
  blue: 'blue',
  red: 'red',
  green: 'green',
  amber: 'amber',
  orange: 'amber',
  purple: 'blue',
  teal: 'green',
  yellow: 'amber',
  pink: 'red',
  grey: 'ink',
  gray: 'ink',
}

/** The ink for any stored colour id; unknown ids draw in Ink. */
export function inkOf(id: string | null | undefined): Ink {
  const to = OLD_INK[String(id ?? '').toLowerCase()] ?? 'ink'
  return INKS.find((x) => x.id === to) ?? INKS[0]
}

/**
 * The colour a stroke is drawn in. PDF and photo pages keep their own
 * colours, and ink on them is never adapted to dark mode (Apple HIG), so
 * `onImage` always draws the light value.
 */
export function inkColour(id: string | null | undefined, paper: 'light' | 'dark', onImage = false): string {
  const ink = inkOf(id)
  return paper === 'dark' && !onImage ? ink.dark : ink.light
}

/** The highlighter: the same inks at 35%, multiplied on light paper and screened on dark. */
export function highlighter(paper: 'light' | 'dark', onImage = false): { alpha: number; blend: 'multiply' | 'screen' } {
  return { alpha: 0.35, blend: paper === 'dark' && !onImage ? 'screen' : 'multiply' }
}

/** Pen sizes as dots in rings: 2, 4 and 8 px at the base scale. */
export const INK_SIZES = [2, 4, 8] as const
