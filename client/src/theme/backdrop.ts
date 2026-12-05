/*
  Page backgrounds (owner's choice, 2026-12): one animated background from
  React Bits runs behind the page and shows softly inside every box, five
  to choose from for each mode (Appearance → Background), chosen separately.
  Kept on this device; written to <html data-backdrop-dark data-backdrop-light>
  so the CSS can make boxes slightly see-through only when one is on.
*/
export const BACKDROPS = {
  dark: [
    { id: 'snow', label: 'Pixel snow', hint: 'React Bits · Pixel Snow' },
    { id: 'galaxy', label: 'Galaxy', hint: 'React Bits · Galaxy' },
    { id: 'veil', label: 'Dark veil', hint: 'React Bits · Dark Veil' },
    { id: 'threads', label: 'Threads', hint: 'React Bits · Threads' },
    { id: 'dither', label: 'Dither', hint: 'React Bits · Dither' },
    { id: 'none', label: 'None', hint: 'Plain, nothing moves' },
  ],
  light: [
    { id: 'grainient', label: 'Grain gradient', hint: 'React Bits · Grainient' },
    { id: 'threads-light', label: 'Threads', hint: 'React Bits · Threads' },
    { id: 'waves', label: 'Waves', hint: 'React Bits · Waves' },
    { id: 'iridescence', label: 'Pearl', hint: 'React Bits · Iridescence' },
    { id: 'dots', label: 'Dot grid', hint: 'React Bits · Dot Grid' },
    { id: 'none', label: 'None', hint: 'Plain, nothing moves' },
  ],
} as const
export type BackdropChoice = { dark: string; light: string }
export const DEFAULT_BACKDROP: BackdropChoice = { dark: 'snow', light: 'grainient' }
const KEY = 'nx:backdrop'

export function readBackdrop(): BackdropChoice {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<BackdropChoice>
    const ok = (m: 'dark' | 'light', v?: string) => (v && BACKDROPS[m].some((o) => o.id === v) ? v : DEFAULT_BACKDROP[m])
    return { dark: ok('dark', raw.dark), light: ok('light', raw.light) }
  } catch {
    return DEFAULT_BACKDROP
  }
}

export function applyBackdrop(c: BackdropChoice = readBackdrop()) {
  const el = document.documentElement
  el.setAttribute('data-backdrop-dark', c.dark)
  el.setAttribute('data-backdrop-light', c.light)
}

export function saveBackdrop(c: BackdropChoice) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c))
  } catch {
    /* private mode */
  }
  applyBackdrop(c)
  window.dispatchEvent(new CustomEvent('nx:backdrop', { detail: c }))
}
