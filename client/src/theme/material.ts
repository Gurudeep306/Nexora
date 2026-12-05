/*
  Box material (owner's surface research, 2026-12): eight paired materials,
  each tuned separately for dark and light, chosen per mode in Appearance →
  Box material, each with its own texture strength. The admin sets the site
  default (Admin → Appearance Control), which everyone gets until they choose,
  or for everyone when it is enforced.

  First-paint CSS comes from scripts/ui/box-textures.mjs at DEFAULT_STRENGTH;
  any other strength is redrawn here (materialLayers.ts) into one <style>.
  The choice stays on this device; <html data-mat-dark data-mat-light>.
*/
import { DEFAULT_STRENGTH, MATERIAL_IDS, MAX_STRENGTH, MIN_STRENGTH, declsCss, materialLayers } from './materialLayers'

export { DEFAULT_STRENGTH, MAX_STRENGTH, MIN_STRENGTH }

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

export type MaterialChoice = { dark: string; light: string; darkStrength: number; lightStrength: number }
export const DEFAULT_MATERIAL: MaterialChoice = { dark: 'frost', light: 'frost', darkStrength: DEFAULT_STRENGTH, lightStrength: DEFAULT_STRENGTH }

const KEY = 'nx:material'
const SITE_KEY = 'nx:material-site'
const ids = new Set<string>(MATERIAL_IDS)

const strength = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(MIN_STRENGTH, Math.min(MAX_STRENGTH, Math.round(v * 20) / 20)) : d)

export function sanitizeMaterial(raw: unknown, base: MaterialChoice = DEFAULT_MATERIAL): MaterialChoice {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<MaterialChoice>
  return {
    dark: typeof r.dark === 'string' && ids.has(r.dark) ? r.dark : base.dark,
    light: typeof r.light === 'string' && ids.has(r.light) ? r.light : base.light,
    darkStrength: strength(r.darkStrength, base.darkStrength),
    lightStrength: strength(r.lightStrength, base.lightStrength),
  }
}

function readJson(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}

type SiteMaterial = MaterialChoice & { enforce: boolean }

/** The admin's default (cached from the last site status, so first paint matches). */
export function readSiteMaterial(): SiteMaterial {
  const raw = readJson(SITE_KEY) as Partial<SiteMaterial> | null
  return { ...sanitizeMaterial(raw), enforce: !!raw?.enforce }
}

/** What this person chose, or null when they never chose. */
export function readOwnMaterial(): MaterialChoice | null {
  const raw = readJson(KEY)
  return raw && typeof raw === 'object' ? sanitizeMaterial(raw, readSiteMaterial()) : null
}

/** The material in effect: theirs, unless the admin enforces the site default. */
export function readMaterial(): MaterialChoice {
  const site = readSiteMaterial()
  if (site.enforce) return site
  return readOwnMaterial() ?? site
}

const listeners = new Set<() => void>()
export function onMaterialChange(cb: () => void) {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}

export function applyMaterial(c: MaterialChoice = readMaterial()) {
  const el = document.documentElement
  el.setAttribute('data-mat-dark', c.dark)
  el.setAttribute('data-mat-light', c.light)
  writeStrengthCss(c)
  listeners.forEach((cb) => cb())
}

/** Redraws the chosen materials when a strength is not the first-paint one. */
function writeStrengthCss(c: MaterialChoice) {
  const id = 'nx-material-strength'
  let css = ''
  if (c.darkStrength !== DEFAULT_STRENGTH) {
    css += `:root:root:root[data-mode='dark'] {\n${declsCss(materialLayers(c.dark, true, c.darkStrength))}\n}\n`
  }
  if (c.lightStrength !== DEFAULT_STRENGTH) {
    css += `:root:root:root:not([data-mode='dark']) {\n${declsCss(materialLayers(c.light, false, c.lightStrength))}\n}\n`
  }
  let tag = document.getElementById(id)
  if (!css) {
    tag?.remove()
    return
  }
  if (!tag) {
    tag = document.createElement('style')
    tag.id = id
    document.head.appendChild(tag)
  }
  if (tag.textContent !== css) tag.textContent = css
}

export function saveMaterial(c: MaterialChoice) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c))
  } catch {
    /* private mode: still applies for this visit */
  }
  applyMaterial(readMaterial())
}

/** Forget this person's choice and follow the site default again. */
export function resetMaterial() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* private mode */
  }
  applyMaterial(readMaterial())
}

/** Called with the admin's site default whenever the site status arrives. */
export function setSiteMaterial(raw: unknown, enforce: boolean) {
  const next: SiteMaterial = { ...sanitizeMaterial(raw), enforce }
  try {
    localStorage.setItem(SITE_KEY, JSON.stringify(next))
  } catch {
    /* private mode */
  }
  applyMaterial(readMaterial())
}
