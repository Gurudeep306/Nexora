/*
  SubjectArt: a small geometric picture for a subject, drawn in code from its
  id (docs/redesign/polish/research/finish.md §Art). Brilliant gives each course
  a figure of overlapping solid shapes; ours are our own: twelve
  compositions of discs, blocks, wedges and bars, picked and turned by a hash of the id,
  in three tones of one hue (Radix steps 9, 11 and a mix toward the page). The hue is the
  subject's stream's, so a shelf of subjects reads as families. No gradients,
  no images, no network: plain SVG, decorative (aria-hidden).
*/
const HUES = ['blue', 'violet', 'jade', 'amber', 'cyan', 'ruby', 'orange', 'pink', 'indigo'] as const
export type ArtHue = (typeof HUES)[number]

/** A stable 32-bit hash (FNV-1a). */
function hash(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** The hue for a family name (a stream id): stable, spread over the nine. */
export function hueFor(key: string): ArtHue {
  return HUES[hash(key) % HUES.length]!
}

type Shape = (a: string, b: string, c: string) => React.ReactNode

/* Each composition sits in a 64×64 box; a = solid (step 9), b = deep (step 11), c = soft (mix). */
const COMPOSITIONS: Shape[] = [
  (a, b, c) => (<><circle cx="24" cy="24" r="16" fill={c} /><rect x="26" y="26" width="26" height="26" rx="4" fill={a} /><circle cx="39" cy="39" r="6" fill={b} /></>),
  (a, b, c) => (<><path d="M10 50 L32 10 L54 50 Z" fill={c} /><circle cx="32" cy="38" r="12" fill={a} /><rect x="28" y="34" width="8" height="8" rx="2" fill={b} /></>),
  (a, b, c) => (<><path d="M12 12 H40 A12 12 0 0 1 40 36 H12 Z" fill={a} /><path d="M24 30 H52 V52 H36 A12 12 0 0 1 24 40 Z" fill={c} /><circle cx="18" cy="46" r="6" fill={b} /></>),
  (a, b, c) => (<><rect x="10" y="10" width="12" height="44" rx="6" fill={c} /><rect x="26" y="20" width="12" height="34" rx="6" fill={a} /><rect x="42" y="30" width="12" height="24" rx="6" fill={b} /></>),
  (a, b, c) => (<><circle cx="32" cy="32" r="22" fill={c} /><path d="M32 10 A22 22 0 0 1 54 32 H32 Z" fill={a} /><circle cx="32" cy="32" r="7" fill={b} /></>),
  (a, b, c) => (<><path d="M8 40 L24 12 H56 L40 40 Z" fill={c} /><path d="M8 52 L24 24 H56 L40 52 Z" fill={a} opacity="0.92" /><circle cx="46" cy="18" r="6" fill={b} /></>),
  (a, b, c) => (<><rect x="12" y="12" width="40" height="40" rx="10" fill={c} transform="rotate(45 32 32)" /><circle cx="32" cy="32" r="12" fill={a} /><circle cx="32" cy="32" r="4" fill={b} /></>),
  (a, b, c) => (<><circle cx="22" cy="32" r="14" fill={c} /><circle cx="42" cy="32" r="14" fill={a} opacity="0.9" /><rect x="29" y="22" width="6" height="20" rx="3" fill={b} /></>),
  (a, b, c) => (<><path d="M10 54 V30 A20 20 0 0 1 30 10 H54 V34 A20 20 0 0 1 34 54 Z" fill={c} /><path d="M22 42 L42 22" stroke={b} strokeWidth="6" strokeLinecap="round" /><circle cx="42" cy="22" r="7" fill={a} /></>),
  (a, b, c) => (<><rect x="8" y="26" width="48" height="12" rx="6" fill={c} /><rect x="26" y="8" width="12" height="48" rx="6" fill={a} /><circle cx="32" cy="32" r="5" fill={b} /></>),
  (a, b, c) => (<><path d="M32 8 L56 22 V42 L32 56 L8 42 V22 Z" fill={c} transform="rotate(30 32 32)" /><path d="M32 18 L48 32 L32 46 L16 32 Z" fill={a} /><circle cx="32" cy="32" r="4" fill={b} /></>),
  (a, b, c) => (<><circle cx="20" cy="20" r="10" fill={a} /><circle cx="44" cy="20" r="10" fill={c} /><circle cx="20" cy="44" r="10" fill={c} /><circle cx="44" cy="44" r="10" fill={b} /></>),
]

export function SubjectArt({ id, hue, size = 56, className }: { id: string; hue?: ArtHue; size?: number; className?: string }) {
  const h = hash(id)
  const tone = hue ?? hueFor(id)
  const compose = COMPOSITIONS[h % COMPOSITIONS.length]!
  // Turned in quarter steps and sometimes mirrored, so two subjects rarely share a picture.
  const turn = ((h >>> 4) % 4) * 90
  const flip = (h >>> 6) % 2 === 1
  const a = `var(--hue-${tone}-9)`
  const b = `var(--hue-${tone}-11)`
  const c = `color-mix(in oklab, var(--hue-${tone}-9) 32%, var(--surface-1))`
  return (
    <svg className={className ? `sa ${className}` : 'sa'} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <g transform={`rotate(${turn} 32 32)${flip ? ' translate(64 0) scale(-1 1)' : ''}`}>{compose(a, b, c)}</g>
    </svg>
  )
}
