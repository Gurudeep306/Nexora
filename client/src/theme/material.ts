/*
  Box material (owner's surface research, 2026-12): eight paired materials,
  each tuned separately for dark and light, chosen per mode in Appearance →
  Box material. CSS from scripts/ui/box-textures.mjs; this keeps the choice
  on this device and writes <html data-mat-dark data-mat-light>.
*/
export const MATERIALS = [
  { id: 'frost', label: 'Snowy frost', hint: 'Powdery frost grain under a soft skylight' },
  { id: 'glass', label: 'Frosted glass', hint: 'Smoked or milky glass with a bright bevel' },
  { id: 'sand', label: 'Fine sand', hint: 'Lit mineral micro-grain' },
  { id: 'marble', label: 'Whisper marble', hint: 'Honed stone, barely-there veins' },
  { id: 'metal', label: 'Brushed metal', hint: 'Anodized hairline brush and sheen' },
  { id: 'linen', label: 'Micro-linen', hint: 'A delicate 4px weave' },
  { id: 'blueprint', label: 'Blueprint dots', hint: 'Fading 16px engineering dots' },
  { id: 'ceramic', label: 'Honed ceramic', hint: 'Smooth glaze, the calmest' },
] as const
export type MaterialChoice = { dark: string; light: string }
export const DEFAULT_MATERIAL: MaterialChoice = { dark: 'frost', light: 'frost' }
const KEY = 'nx:material'
const ids = new Set<string>(MATERIALS.map((m) => m.id))

export function readMaterial(): MaterialChoice {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<MaterialChoice>
    return {
      dark: raw.dark && ids.has(raw.dark) ? raw.dark : DEFAULT_MATERIAL.dark,
      light: raw.light && ids.has(raw.light) ? raw.light : DEFAULT_MATERIAL.light,
    }
  } catch {
    return DEFAULT_MATERIAL
  }
}

export function applyMaterial(c: MaterialChoice = readMaterial()) {
  const el = document.documentElement
  el.setAttribute('data-mat-dark', c.dark)
  el.setAttribute('data-mat-light', c.light)
}

export function saveMaterial(c: MaterialChoice) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c))
  } catch {
    /* private mode: still applies for this visit */
  }
  applyMaterial(c)
}
