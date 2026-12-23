/*
  Colour per area (the premium polish, docs/redesign/polish/PROMPTS.md, lane
  C2; research in docs/redesign/polish/research/design-system.md).

  Every page belongs to one area of the site. The shell writes it on the frame
  (<div class="ink-shell" data-area="gate">), and styles/ink-premium.css turns
  it into three colours the page can use: --area-tint (a soft background,
  Radix step 3), --area-solid (a fill, step 9) and --area-text (text and icons,
  step 11). The chrome stays neutral; colour marks where you are.
*/
import { areaOf } from '../shell/nav.ts'

export type AreaHue = 'home' | 'learn' | 'gate' | 'practice' | 'community' | 'live' | 'career' | 'progress' | 'saved' | 'engineering' | 'staff'

/** The Radix Colors scale each area uses (values in styles/ink-premium.css). */
export const AREA_SCALE: Record<AreaHue, string> = {
  home: 'indigo',
  learn: 'blue',
  gate: 'amber',
  practice: 'jade',
  community: 'violet',
  live: 'ruby',
  career: 'teal',
  progress: 'orange',
  saved: 'pink',
  engineering: 'cyan',
  staff: 'indigo',
}

const under = (p: string, base: string) => p === base || p.startsWith(base + '/')

/** The area a page belongs to, for its colour. */
export function areaHue(pathname: string): AreaHue {
  if (under(pathname, '/engineering') || under(pathname, '/lab')) return 'engineering'
  if (under(pathname, '/admin') || under(pathname, '/kit') || pathname.startsWith('/engineering-')) return 'staff'
  switch (areaOf(pathname)?.id) {
    case 'courses':
      return 'learn'
    case 'gate':
      return 'gate'
    case 'practice':
      return 'practice'
    case 'community':
      return 'community'
    case 'live':
      return 'live'
    case 'career':
      return 'career'
    case 'progress':
      return 'progress'
    case 'saved':
      return 'saved'
    default:
      return 'home'
  }
}

/**
 * A sparkline's path through the values, in a w × h box with a pad so the
 * line's ends and stroke stay inside. Flat or single values draw a level line
 * through the middle. Returns '' for no values.
 */
export function sparkPath(values: readonly number[], w: number, h: number, pad = 2): string {
  const v = values.filter((x) => Number.isFinite(x))
  if (!v.length) return ''
  const min = Math.min(...v)
  const max = Math.max(...v)
  const span = max - min
  const innerW = w - pad * 2
  const innerH = h - pad * 2
  const step = v.length > 1 ? innerW / (v.length - 1) : 0
  const pts = v.map((x, i) => {
    const px = v.length > 1 ? pad + i * step : w / 2
    const py = span === 0 ? h / 2 : pad + innerH - ((x - min) / span) * innerH
    return `${round(px)},${round(py)}`
  })
  if (pts.length === 1) return `M${round(pad)},${round(h / 2)}L${round(w - pad)},${round(h / 2)}`
  return 'M' + pts.join('L')
}

const round = (n: number) => Math.round(n * 10) / 10

/** The change from the first to the last value, as the stat card says it. */
export function trendOf(values: readonly number[]): { dir: 'up' | 'down' | 'flat'; delta: number } {
  const v = values.filter((x) => Number.isFinite(x))
  if (v.length < 2) return { dir: 'flat', delta: 0 }
  const delta = v[v.length - 1] - v[0]
  return { dir: delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat', delta }
}
