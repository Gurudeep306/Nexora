#!/usr/bin/env node
/*
  The box texture pack (owner's choice, 2026-12): five textures, the same set
  in dark and light, chosen separately for each mode in Appearance → Box
  texture. Minimal and precise: faint, hand-placed marks inside every box.

    snow      soft specks
    sand      fine grains
    crystals  small six-armed ice crystals
    glass     fine cracks of broken glass round two impact points
    still     grain only

  All are static: a moving texture restyled the whole page several times a
  second and was felt as lag. Motion lives only in each page's featured box
  (FeatureFx). Every texture sits on fractal grain (the CSS-Tricks
  "grainy gradients" technique) and, in dark, a soft top light.

  Every solid box paints background-image: var(--ui-grain) with the matching
  --ui-grain-pos / -size / -repeat. Writes src/styles/box-textures.css.
  Run:  node scripts/ui/box-textures.mjs
*/
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(here, '../../src/styles/box-textures.css')

const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim()).replace(/'/g, '%27')}")`
const svg = (w, h, body) => uri(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${body}</svg>`)

// A seeded spread, so every build draws the same marks.
function rng(seed) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
const f = (n) => +n.toFixed(1)

function snow(c) {
  const r = rng(7)
  return svg(240, 320, Array.from({ length: 11 }, () => {
    const k = r()
    return `<circle cx='${f(r() * 240)}' cy='${f(r() * 320)}' r='${(0.7 + k * 0.8).toFixed(2)}' fill='${c}' fill-opacity='${(0.2 + k * 0.38).toFixed(2)}'/>`
  }).join(''))
}
function sand(c) {
  const r = rng(13)
  return svg(240, 320, Array.from({ length: 16 }, () => {
    const k = r()
    return `<rect x='${f(r() * 240)}' y='${f(r() * 320)}' width='0.9' height='${(1.4 + k * 1.4).toFixed(2)}' rx='0.45' fill='${c}' fill-opacity='${(0.16 + k * 0.3).toFixed(2)}' transform='rotate(${f(r() * 40 - 20)})'/>`
  }).join(''))
}
// A six-armed crystal: three strokes through the centre with a pair of
// small branches on each arm.
function crystal(x, y, size, c, a) {
  const arms = [0, 60, 120]
  const b = size * 0.45
  const branch = `<path d='M0 ${-size * 0.55} l${-b * 0.5} ${-b * 0.5} M0 ${-size * 0.55} l${b * 0.5} ${-b * 0.5} M0 ${size * 0.55} l${-b * 0.5} ${b * 0.5} M0 ${size * 0.55} l${b * 0.5} ${b * 0.5}'/>`
  return `<g transform='translate(${f(x)} ${f(y)})' stroke='${c}' stroke-opacity='${a}' stroke-width='0.7' stroke-linecap='round' fill='none'>${arms
    .map((d) => `<g transform='rotate(${d})'><path d='M0 ${-size} V${size}'/>${branch}</g>`)
    .join('')}</g>`
}
function crystals(c) {
  const r = rng(29)
  return svg(280, 280, Array.from({ length: 5 }, () => crystal(16 + r() * 248, 16 + r() * 248, 3.5 + r() * 4.5, c, (0.22 + r() * 0.2).toFixed(2))).join(''))
}
// Broken glass: from two impact points, jagged radial cracks, and short
// rings of crack joining them, with a faint light edge beside each crack.
function glass(c, light) {
  const r = rng(41)
  const W = 420
  const H = 420
  const parts = []
  for (const [cx, cy] of [
    [120, 140],
    [310, 300],
  ]) {
    const n = 7
    const ends = []
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + r() * 0.5
      const len = 70 + r() * 110
      let x = cx
      let y = cy
      let d = `M${cx} ${cy}`
      const pts = []
      for (let s = 1; s <= 4; s++) {
        const t = (len / 4) * s
        x = cx + Math.cos(ang + (r() - 0.5) * 0.25) * t
        y = cy + Math.sin(ang + (r() - 0.5) * 0.25) * t
        d += ` L${f(x)} ${f(y)}`
        pts.push([x, y])
      }
      ends.push(pts)
      parts.push(`<path d='${d}'/>`)
    }
    // A ring of crack between neighbouring arms, about a third of the way out.
    for (let i = 0; i < n; i++) {
      const a = ends[i][1]
      const b = ends[(i + 1) % n][1]
      if (r() < 0.75) parts.push(`<path d='M${f(a[0])} ${f(a[1])} L${f((a[0] + b[0]) / 2 + (r() - 0.5) * 8)} ${f((a[1] + b[1]) / 2 + (r() - 0.5) * 8)} L${f(b[0])} ${f(b[1])}'/>`)
    }
  }
  const lines = parts.join('')
  return svg(
    W,
    H,
    `<g fill='none' stroke-linejoin='round' stroke-linecap='round'>` +
      `<g stroke='${light}' stroke-opacity='0.16' stroke-width='0.8' transform='translate(0.6 0.6)'>${lines}</g>` +
      `<g stroke='${c}' stroke-opacity='0.2' stroke-width='0.6'>${lines}</g></g>`,
  )
}
const noise = (rgb, a) =>
  svg(160, 160, `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${rgb[0]} 0 0 0 0 ${rgb[1]} 0 0 0 0 ${rgb[2]} 0 0 0 ${a} 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/>`)

// Ink: Radix indigo 4/11 on dark, indigo 9 on light; sand uses Radix sand 11
// (dark) / bronze 10 (light); glass has a light edge on dark, a white one on light.
const MODE = {
  dark: { top: 'linear-gradient(180deg, rgb(255 255 255 / 0.035), transparent 45%)', grain: noise([1, 1, 1], 0.05), ink: '#c7d2fe', sand: '#b5b3ad', edge: '#ffffff', glassInk: '#0b0d14' },
  light: { top: null, grain: noise([0, 0, 0.2], 0.035), ink: '#3e63dd', sand: '#a18072', edge: '#ffffff', glassInk: '#1e2a4a' },
}
const TILE = { snow: [240, 320], sand: [240, 320], crystals: [280, 280], glass: [420, 420] }
// The owner chose React Bits page backgrounds over these drawn marks
// (components/effects/Backdrop.tsx); boxes keep only the grain.
export const TEXTURES = ['still']

function layers(kind, m) {
  const L = []
  if (m.top) L.push([m.top, '0 0', 'auto', 'no-repeat'])
  const img = { snow: () => snow(m.ink), sand: () => sand(m.sand), crystals: () => crystals(m.ink), glass: () => glass(m.glassInk, m.edge) }[kind]
  if (img) L.push([img(), '0 0', `${TILE[kind][0]}px ${TILE[kind][1]}px`, 'repeat'])
  L.push([m.grain, '0 0', '160px 160px', 'repeat'])
  return L
}
const decls = (L) =>
  [
    `  --ui-grain: ${L.map((l) => l[0]).join(',\n    ')};`,
    `  --ui-grain-pos: ${L.map((l) => l[1]).join(', ')};`,
    `  --ui-grain-size: ${L.map((l) => l[2]).join(', ')};`,
    `  --ui-grain-repeat: ${L.map((l) => l[3]).join(', ')};`,
  ].join('\n')

let css = `/* Generated by scripts/ui/box-textures.mjs. Do not edit by hand. */\n`
// Defaults: light sand, dark snow. Each mode chooses on its own.
css += `\n:root {\n${decls(layers('still', MODE.light))}\n}\n`
for (const k of TEXTURES.filter((t) => t !== 'still')) css += `:root[data-box-light='${k}'] {\n${decls(layers(k, MODE.light))}\n}\n`
css += `:root[data-mode='dark'] {\n${decls(layers('still', MODE.dark))}\n}\n`
for (const k of TEXTURES.filter((t) => t !== 'still')) css += `:root[data-mode='dark'][data-box-dark='${k}'] {\n${decls(layers(k, MODE.dark))}\n}\n`

fs.writeFileSync(OUT, css)
console.log(`wrote ${path.relative(process.cwd(), OUT)} (${TEXTURES.length} textures per mode)`)
