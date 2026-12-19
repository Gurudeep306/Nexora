#!/usr/bin/env node
/**
 * Nexora Ink's icon set (docs/redesign/06 A3; Evil Martians' six files):
 * written to client/public/ink/ so the old look keeps its own until the flip,
 * when they move to the site root. The page links them only under Ink
 * (client/index.html first paint, theme/inkIcons.ts after).
 *
 *   icon.svg               the mark, no tile: ink on a light tab, white on a dark one
 *   favicon.ico            32×32 only, the mark on the dark tile
 *   apple-touch-icon.png   180×180, dark full bleed, the mark at 70%
 *   icon-192.png, icon-512.png   the dark tile, purpose any
 *   icon-mask-512.png      dark full bleed, the mark inside the central 80% circle (maskable)
 *   manifest.webmanifest   name, colours #0D0E12, the three icons
 *
 * Uses puppeteer (a root devDependency), like render-brand.mjs.
 *   node scripts/brand/render-ink-icons.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer'
import { markSvg, MARK_N, MARK_G, MARK_DOT } from '../../client/src/components/brand/traversal.ts'
import { INK } from '../../client/src/theme/ink.ts'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = join(HERE, '..', '..', 'client', 'public', 'ink')
mkdirSync(OUT, { recursive: true })

const DARK = INK.dark.bg
const LIGHT_INK = INK.light.text
const DARK_INK = INK.dark.text

// 1. The adaptive SVG: the strokes and the stop change with the browser's colour scheme.
const sw = 3.2
writeFileSync(
  join(OUT, 'icon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><style>.ink{stroke:${LIGHT_INK}}.stop{fill:${INK.light.stop}}@media (prefers-color-scheme: dark){.ink{stroke:${DARK_INK}}.stop{fill:${INK.dark.stop}}}</style>` +
    `<g fill="none" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path class="ink" d="${MARK_N}"/><path class="ink" d="${MARK_G}"/></g>` +
    `<circle class="stop" cx="${MARK_DOT[0]}" cy="${MARK_DOT[1]}" r="${+(sw * 0.66).toFixed(2)}"/></svg>\n`,
)

const browser = await puppeteer.launch({ headless: true, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined, args: ['--no-sandbox'] })
const page = await browser.newPage()
async function png(svg, size) {
  await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 })
  await page.setContent(`<!doctype html><html><head><style>html,body{margin:0;background:transparent}img{display:block}</style></head><body><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" width="${size}" height="${size}"></body></html>`, { waitUntil: 'load' })
  return page.screenshot({ clip: { x: 0, y: 0, width: size, height: size }, omitBackground: true, type: 'png' })
}

// 2. favicon.ico: one 32×32 PNG inside an ICO header.
const fav = await png(markSvg({ size: 32, ink: DARK, glyph: DARK_INK, small: true }), 32)
const head = Buffer.alloc(22)
head.writeUInt16LE(0, 0)
head.writeUInt16LE(1, 2)
head.writeUInt16LE(1, 4)
head.writeUInt8(32, 6)
head.writeUInt8(32, 7)
head.writeUInt16LE(1, 10)
head.writeUInt16LE(32, 12)
head.writeUInt32LE(fav.length, 14)
head.writeUInt32LE(22, 18)
writeFileSync(join(OUT, 'favicon.ico'), Buffer.concat([head, fav]))

// 3. The home-screen and install icons.
writeFileSync(join(OUT, 'apple-touch-icon.png'), await png(markSvg({ size: 180, ink: DARK, glyph: DARK_INK, shape: 'bleed', inset: 0.7 }), 180))
writeFileSync(join(OUT, 'icon-192.png'), await png(markSvg({ size: 192, ink: DARK, glyph: DARK_INK }), 192))
writeFileSync(join(OUT, 'icon-512.png'), await png(markSvg({ size: 512, ink: DARK, glyph: DARK_INK }), 512))
// Maskable: the safe zone is the central circle of radius 40%; the mark at 56% stays inside it.
writeFileSync(join(OUT, 'icon-mask-512.png'), await png(markSvg({ size: 512, ink: DARK, glyph: DARK_INK, shape: 'bleed', inset: 0.56 }), 512))
await browser.close()

// 4. The manifest.
const manifest = {
  name: 'NexoraGuru',
  short_name: 'NexoraGuru',
  description: 'Computer science, drawn one line at a time: animated lessons, GATE past papers and a code judge.',
  id: '/',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: DARK,
  theme_color: DARK,
  icons: [
    { src: '/ink/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/ink/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/ink/icon-mask-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}
writeFileSync(join(OUT, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2) + '\n')
console.log('Wrote client/public/ink/: icon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, icon-mask-512.png, manifest.webmanifest')
