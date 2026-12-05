#!/usr/bin/env node
/*
  Box materials (owner's spec, 2026-12: docs/ui/surface-materials.md, from the
  owner's "Dual-theme website surface & box texture research").

  Eight paired materials, each with a dark and a light variant tuned to its
  own optics: dark surfaces take texture at 2-5% with soft-light, light
  surfaces at about 0.45x that with multiply, so dark never looks flat and
  light never looks dusty. Every texture is made in code with SVG filters
  (fractal turbulence, and diffuse or specular lighting for relief); no
  photographs, no hand-drawn marks.

    frost     powdery frost grain + overhead skylight sheen          3.5% / 1.5%
    glass     smoked / milky glass: refraction band + bright bevel   (fill feel)
    sand      lit mineral micro-relief (baseFrequency 1.45)          4.0% / 1.8%
    marble    honed stone, whisper veins (lit turbulence)            3.5% / 1.6%
    metal     anodized hairline brush + specular sheen               4.0% / 1.8%
    linen     4px cross-weave + micro grain                          3.0% / 1.4%
    blueprint 16px engineering dots, fading from the top             5.0% / 2.8%
    ceramic   smooth tonal lift + whisper grain                      1.5% / 0.8%

  Every solid box paints background-image: var(--ui-grain) with the matching
  --ui-grain-pos / -size / -repeat / -blend. The choice is per mode, in
  Appearance → Box material (<html data-mat-dark data-mat-light>).
  Writes src/styles/box-textures.css. Run: node scripts/ui/box-textures.mjs
*/
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
// The research's opacities (1-5%) are for full-page use; inside boxes they
// read as plain, so every texture is drawn at VIS times that strength.
const VIS = 3
const OUT = path.resolve(here, '../../src/styles/box-textures.css')

const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim()).replace(/'/g, '%27')}")`
const svg = (w, h, body) => uri(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${body}</svg>`)

// Grey noise whose alpha is the given strength (the texture's opacity).
const grain = (freq, octaves, a, seed = 3) =>
  svg(200, 200, `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${octaves}' seed='${seed}' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncA type='linear' slope='0' intercept='${Math.min(1, a * VIS)}'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#n)'/>`)

// Mineral micro-relief: turbulence lit from the top left, so each grain has
// a lit and a shaded side (feDiffuseLighting), kept at alpha a.
const relief = (freq, octaves, scale, a, seed = 7) =>
  svg(240, 240, `<filter id='r' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${octaves}' seed='${seed}' stitchTiles='stitch' result='t'/><feDiffuseLighting in='t' surfaceScale='${scale}' lighting-color='#ffffff' diffuseConstant='1.1'><feDistantLight azimuth='225' elevation='52'/></feDiffuseLighting><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncA type='linear' slope='0' intercept='${Math.min(1, a * VIS)}'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#r)'/>`)

// Honed stone: the classic SVG marble. Low-frequency turbulence becomes
// thin contour bands (a table that keeps only narrow slices of its value),
// which read as fine veins; a light blur softens them like honed stone.
const marble = (a, ink, seed = 11) =>
  svg(720, 720, `<filter id='m' x='0' y='0' width='100%' height='100%'><feTurbulence type='turbulence' baseFrequency='0.0035 0.007' numOctaves='5' seed='${seed}' stitchTiles='stitch' result='t'/><feColorMatrix in='t' type='luminanceToAlpha' result='l'/><feComponentTransfer in='l'><feFuncA type='table' tableValues='0 0.9 0 0 0 0.6 0 0 0 0.8 0 0 0 0.5 0 0 0 0.9 0 0 0 0.6 0 0 0 0.8 0'/></feComponentTransfer><feGaussianBlur stdDeviation='0.7' result='v'/><feFlood flood-color='${ink}'/><feComposite in2='v' operator='in'/><feComponentTransfer><feFuncA type='linear' slope='${Math.min(1, a * VIS)}'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#m)'/>`)

// Anodized brush: anisotropic turbulence (long along x) with a specular pass.
const brushed = (a, seed = 5) =>
  svg(480, 240, `<filter id='b' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.0018 0.9' numOctaves='2' seed='${seed}' stitchTiles='stitch' result='t'/><feSpecularLighting in='t' surfaceScale='1.6' specularConstant='0.9' specularExponent='22' lighting-color='#ffffff'><feDistantLight azimuth='270' elevation='60'/></feSpecularLighting><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncA type='linear' slope='0' intercept='${Math.min(1, a * VIS)}'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#b)'/>`)

// Shared overhead light: a soft skylight down from the top edge.
const sky = (a) => `linear-gradient(180deg, rgb(255 255 255 / ${a}), transparent 42%)`

// [image, position, size, repeat, blend]
function material(id, dark) {
  const k = dark ? 1 : 0.45 // light surfaces take ~0.45x the dark opacity
  const blend = dark ? 'soft-light' : 'multiply'
  const fine = [grain(0.95, 3, (dark ? 0.04 : 0.018)), '0 0', '200px 200px', 'repeat', blend]
  switch (id) {
    case 'frost':
      return [
        [sky(dark ? 0.06 : 0.55), '0 0', 'auto', 'no-repeat', 'normal'],
        [grain(0.82, 4, 0.035 * (dark ? 1 : 0.43)), '0 0', '200px 200px', 'repeat', dark ? 'screen' : blend],
        fine,
      ]
    case 'glass':
      return [
        [sky(dark ? 0.08 : 0.7), '0 0', 'auto', 'no-repeat', 'normal'],
        [`linear-gradient(118deg, transparent 30%, rgb(255 255 255 / ${dark ? 0.07 : 0.55}) 46%, transparent 58%)`, '0 0', 'auto', 'no-repeat', 'normal'],
        [grain(0.9, 3, dark ? 0.025 : 0.012), '0 0', '200px 200px', 'repeat', blend],
      ]
    case 'sand':
      return [[relief(1.45, 2, 2.6, dark ? 0.08 : 0.055), '0 0', '240px 240px', 'repeat', dark ? 'overlay' : 'multiply'], [sky(dark ? 0.03 : 0.4), '0 0', 'auto', 'no-repeat', 'normal']]
    case 'marble':
      return [[marble(dark ? 0.06 : 0.05, dark ? '#c9d2ea' : '#5b6478'), '0 0', '720px 720px', 'repeat', 'normal'], [relief(0.9, 3, 1.2, dark ? 0.02 : 0.01, 9), '0 0', '240px 240px', 'repeat', blend], [sky(dark ? 0.04 : 0.5), '0 0', 'auto', 'no-repeat', 'normal']]
    case 'metal':
      return [[brushed(0.04 * k), '0 0', '480px 240px', 'repeat', dark ? 'soft-light' : blend], [sky(dark ? 0.07 : 0.65), '0 0', 'auto', 'no-repeat', 'normal']]
    case 'linen': {
      const t = dark ? `rgb(255 255 255 / ${0.03 * VIS})` : `rgb(15 23 42 / ${0.014 * VIS})`
      return [
        [`repeating-linear-gradient(0deg, ${t} 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, ${t} 0 1px, transparent 1px 4px)`, '0 0', 'auto', 'repeat', 'normal'],
        fine,
      ]
    }
    case 'blueprint': {
      const d = dark ? `rgb(255 255 255 / ${0.05 * VIS})` : `rgb(51 65 85 / ${0.028 * VIS})`
      return [
        // The dots fade out down the box (a wash of the box's own colour over them).
        [`linear-gradient(180deg, transparent 0%, var(--color-bg-surface) 88%)`, '0 0', 'auto', 'no-repeat', 'normal'],
        [`radial-gradient(circle at 1px 1px, ${d} 1px, transparent 1.4px)`, '0 0', '16px 16px', 'repeat', 'normal'],
        fine,
      ]
    }
    case 'ceramic':
      return [
        [sky(dark ? 0.045 : 0.6), '0 0', 'auto', 'no-repeat', 'normal'],
        [grain(0.95, 3, dark ? 0.015 : 0.008), '0 0', '200px 200px', 'repeat', blend],
      ]
  }
  throw new Error(id)
}

export const MATERIALS = ['frost', 'glass', 'sand', 'marble', 'metal', 'linen', 'blueprint', 'ceramic']

const decls = (L) =>
  [
    `  --ui-grain: ${L.map((l) => l[0]).join(',\n    ')};`,
    `  --ui-grain-pos: ${L.map((l) => l[1]).join(', ')};`,
    `  --ui-grain-size: ${L.map((l) => l[2]).join(', ')};`,
    `  --ui-grain-repeat: ${L.map((l) => l[3]).join(', ')};`,
    `  --ui-grain-blend: ${L.map((l) => l[4]).join(', ')};`,
  ].join('\n')

let css = `/* Generated by scripts/ui/box-textures.mjs. Do not edit by hand. */\n`
// Default: frost in both modes. Each mode chooses on its own.
css += `\n:root {\n${decls(material('frost', false))}\n}\n`
for (const m of MATERIALS.filter((x) => x !== 'frost')) css += `:root[data-mat-light='${m}']:not([data-mode='dark']) {\n${decls(material(m, false))}\n}\n`
css += `:root[data-mode='dark'] {\n${decls(material('frost', true))}\n}\n`
for (const m of MATERIALS.filter((x) => x !== 'frost')) css += `:root[data-mode='dark'][data-mat-dark='${m}'] {\n${decls(material(m, true))}\n}\n`
// Samples for Appearance → Box material: each on its own mode's card colour.
for (const mode of ['dark', 'light']) {
  for (const m of MATERIALS) {
    const L = material(m, mode === 'dark')
    const surface = mode === 'dark' ? '#1b2030' : '#fbfbfd'
    css += `.mat-swatch[data-mode-s='${mode}'][data-mat='${m}'] {\n  --color-bg-surface: ${surface};\n  background-color: ${surface};\n  background-image: ${L.map((l) => l[0]).join(', ')};\n  background-position: ${L.map((l) => l[1]).join(', ')};\n  background-size: ${L.map((l) => l[2]).join(', ')};\n  background-repeat: ${L.map((l) => l[3]).join(', ')};\n  background-blend-mode: ${L.map((l) => l[4]).join(', ')};\n}\n`
  }
}
fs.writeFileSync(OUT, css)
console.log(`wrote ${path.relative(process.cwd(), OUT)} (${MATERIALS.length} materials x 2 modes)`)
