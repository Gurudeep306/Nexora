// The share card's data and colours (04 §4.4); the drawing is ShareCardInk.tsx.
import { MARK_STOP } from '@/components/brand/traversal'

export interface CardData {
  username: string
  name: string
  private: boolean
  width: number
  height: number
  solved?: number
  level?: { text: string } | null
  fact?: string
  weeks?: { week: string; solved: number; ink: number }[]
  alt: string
}
export interface CardColours {
  bg: string
  surface: string
  text: string
  text2: string
  text3: string
  /** The vermilion stop for this ground (00 §3: lighter on dark). */
  stop: string
}

/** The tokens as plain colours (an SVG turned into a PNG can't read CSS variables). */
export function cardColours(): CardColours {
  const cs = getComputedStyle(document.documentElement)
  const v = (k: string, f: string) => cs.getPropertyValue(k).trim() || f
  const dark = cs.colorScheme.includes('dark')
  return { stop: dark ? MARK_STOP.onDark : MARK_STOP.onLight, bg: v('--bg', '#F9FAFB'), surface: v('--surface-2', '#EEF0F3'), text: v('--text', '#151922'), text2: v('--text-2', '#4B5160'), text3: v('--text-3', '#737A88') }
}

