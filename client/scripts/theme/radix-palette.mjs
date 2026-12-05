#!/usr/bin/env node
/*
  Build the Nexora light and dark colours from Radix Colors
  (@radix-ui/colors 3.0.0, MIT, https://www.radix-ui.com/colors).

  Radix gives every colour 12 steps, tuned by hand for light and dark:
    1-2 app and subtle backgrounds, 3-5 component backgrounds (normal,
    hover, pressed), 6-8 borders, 9-10 solid fills, 11 low-contrast text,
    12 high-contrast text.
  We map those steps to our tokens and write them as OKLCH, the format the
  theme uses. Run:  node scripts/theme/radix-palette.mjs
  Output: the block between // <radix> markers in src/theme/palettes.ts
  (checked by tests/theme-contrast.test.js).
*/
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const R = require('@radix-ui/colors')
const here = path.dirname(fileURLToPath(import.meta.url))

// sRGB hex -> OKLab [L, a, b] (Björn Ottosson).
function oklab(hex) {
  const n = hex.replace('#', '')
  const lin = [0, 2, 4].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const [r, g, b] = lin
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [L, A, B]
}
// OKLab -> OKLCH "L C H".
function lch([L, A, B]) {
  const C = Math.hypot(A, B)
  let H = (Math.atan2(B, A) * 180) / Math.PI
  if (H < 0) H += 360
  const f = (x, d) => x.toFixed(d)
  return `${f(L, 3)} ${f(C < 0.0005 ? 0 : C, 3)} ${f(C < 0.0005 ? 0 : H, 1)}`
}
// Radix tunes step 11 for APCA; on our light page a few fall just short of
// WCAG AA (4.5:1). Those text colours go a little darker in light mode only.
const aa = (dark, lch) => {
  if (dark) return lch
  const [L, C, H] = lch.split(' ').map(Number)
  return `${(L - 0.045).toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)}`
}
// WCAG contrast of two hex colours.
const lum = (hex) => {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.replace('#', '').slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
const mixHex = (a, b, t) =>
  '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.slice(1 + i, 3 + i), 16) * (1 - t) + parseInt(b.slice(1 + i, 3 + i), 16) * t).toString(16).padStart(2, '0')).join('')
// Muted text: the lightest point between slate 10 and 11 that still reads at
// 4.5:1 on every surface it sits on (Radix keeps step 10 for icons, not text).
function mutedText(dark, name = 'slate', grounds) {
  const g = R[dark ? `${name}Dark` : name]
  const k = (i) => g[`${name}${i}`]
  grounds ??= dark ? [k(2), k(4), k(5), k(6)] : [k(2), '#ffffff', k(3), k(4)]
  for (let t = 0; t <= 1.0001; t += 0.02) {
    const c = mixHex(k(10), k(11), t)
    if (grounds.every((bg) => ratio(c, bg) >= 4.5)) return oklch(c)
  }
  return oklch(k(11))
}
function oklch(hex) {
  return lch(oklab(hex))
}
// The blue-tinted neutral (owner's choice, 2026-12: "dark, a little bluish",
// light to match): Radix slate blended toward Radix indigo in OKLab, so each
// step keeps slate's lightness ladder and takes some of indigo's hue.
const TINT = { dark: 0.35, light: 0.2 }
function tinted(dark, i) {
  const a = oklab(R[dark ? 'slateDark' : 'slate'][`slate${i}`])
  const b = oklab(R[dark ? 'indigoDark' : 'indigo'][`indigo${i}`])
  const t = i >= 11 ? 0.12 : TINT[dark ? 'dark' : 'light']
  return lch(a.map((v, k) => v * (1 - t) + b[k] * t))
}
const step = (name, dark, i) => oklch(R[`${name}${dark ? 'Dark' : ''}`][`${name}${i}`])

function mode(dark) {
  const s = (i) => tinted(dark, i)
  return {
    // Solid boxes: a card is a clear filled step above the page, not a line.
    // Dark: step 2 page (not black), step 4 cards. Light: step 2 page, white cards.
    bg: dark ? [s(2), s(4), s(5), s(6), s(7)] : [s(2), '1.000 0.000 0', s(3), s(4), s(5)],
    fg: [s(12), s(11), mutedText(dark)],
    border: dark ? s(8) : s(7),
    // Indigo: step 9 is the solid fill, 10 its hover; dark uses 11 so the
    // same colour also reads as link text on the dark page.
    accent: dark ? step('indigo', true, 11) : step('indigo', false, 9),
    accent2: dark ? step('indigo', true, 12) : step('indigo', false, 10),
    onAccent: dark ? s(1) : '1.000 0.000 0',
    success: aa(dark, step('jade', dark, 11)),
    warning: aa(dark, step('amber', dark, 11)),
    danger: aa(dark, step('ruby', dark, 11)),
    info: aa(dark, step('blue', dark, 11)),
    syntax: {
      keyword: aa(dark, step('violet', dark, 11)),
      string: aa(dark, step('jade', dark, 11)),
      number: aa(dark, step('amber', dark, 11)),
      function: aa(dark, step('blue', dark, 11)),
      type: aa(dark, step('cyan', dark, 11)),
      comment: s(11),
    },
  }
}

// Written between the markers in palettes.ts, so the node tests can load it
// without a bundler.
// Tones (owner's choice, 2026-12: two looks per mode, picked separately).
// The default tone of each mode is the blue-slate above ("Indigo night",
// "Frost"); these are the alternatives, neutrals only (page, cards, text,
// lines). Accent and state colours stay shared.
function tone(name, dark, cardsWhite) {
  const g = R[dark ? `${name}Dark` : name]
  const k = (i) => g[`${name}${i}`]
  const hexBg = dark ? [k(2), k(4), k(5), k(6), k(7)] : [k(2), cardsWhite ? '#ffffff' : k(1), k(3), k(4), k(5)]
  return {
    bg: hexBg.map(oklch),
    fg: [oklch(k(12)), oklch(k(11)), mutedText(dark, name, hexBg.slice(0, 4))],
    border: oklch(dark ? k(8) : k(7)),
  }
}
const TONES = [
  { id: 'graphite', mode: 'dark', label: 'Graphite', hint: 'Neutral near-black, Radix gray', ...tone('gray', true) },
  { id: 'paper', mode: 'light', label: 'Paper', hint: 'Warm off-white, Radix sand', ...tone('sand', false, false) },
]

const block = `// <radix> generated by scripts/theme/radix-palette.mjs from @radix-ui/colors 3.0.0 (MIT); do not edit by hand
const NEXORA_LIGHT: ModeTokens = ${JSON.stringify(mode(false))}
const NEXORA_DARK: ModeTokens = ${JSON.stringify(mode(true))}
export const TONES: Tone[] = ${JSON.stringify(TONES)}
// </radix>`
const file = path.join(here, '../../src/theme/palettes.ts')
const src = fs.readFileSync(file, 'utf8')
const next = src.replace(/\/\/ <radix>[\s\S]*?\/\/ <\/radix>/, block)
if (next === src && !src.includes(block)) throw new Error('markers not found in palettes.ts')
fs.writeFileSync(file, next)
console.log('updated src/theme/palettes.ts')
