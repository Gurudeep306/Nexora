/*
  Metric-matched local fallbacks for the three Nexora Ink faces (docs/redesign/01 §5.3).
  Text set before a web font arrives takes the same room as the real face, so
  nothing shifts when it swaps in. Uses fontaine's own metric reader (MIT,
  github.com/unjs/fontaine) on each face's Latin file and the system font's
  published metrics, and writes src/theme/inkFallbacks.json, which
  themeCss.ts turns into @font-face rules.

    node client/scripts/theme/ink-fallbacks.mjs          write the file
    node client/scripts/theme/ink-fallbacks.mjs --check  fail if it is stale (tests/ink-fonts.test.js)
*/
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { getMetricsForFamily, readMetrics } from 'fontaine'

const here = path.dirname(fileURLToPath(import.meta.url))
const mods = path.join(here, '..', '..', 'node_modules')
const OUT = path.join(here, '..', '..', 'src', 'theme', 'inkFallbacks.json')

const FACES = [
  { family: 'Inter Variable', file: '@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2', local: 'Arial' },
  { family: 'Newsreader Variable', file: '@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2', local: 'Georgia' },
  { family: 'JetBrains Mono Variable', file: '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', local: 'Courier New' },
]

const pct = (n) => Math.round(n * 1e4) / 100

export async function build() {
  const out = []
  for (const f of FACES) {
    const m = await readMetrics(new URL(`file://${path.join(mods, f.file)}`))
    const fb = await getMetricsForFamily(f.local)
    if (!m || !fb) throw new Error(`metrics missing for ${f.family} / ${f.local}`)
    // Same formula as fontaine's generateFontFace: scale the fallback's average
    // character width to the face's, then express the face's vertical metrics in it.
    const width = m.xWidthAvg / m.unitsPerEm
    const fbWidth = fb.xWidthAvg / fb.unitsPerEm
    const size = width / fbWidth
    out.push({
      family: `${f.family} Ink Fallback`,
      local: f.local,
      size: pct(size),
      ascent: pct(m.ascent / (m.unitsPerEm * size)),
      descent: pct(Math.abs(m.descent) / (m.unitsPerEm * size)),
      lineGap: pct(m.lineGap / (m.unitsPerEm * size)),
    })
  }
  return JSON.stringify(out, null, 2) + '\n'
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const next = await build()
  if (process.argv.includes('--check')) {
    const now = await readFile(OUT, 'utf8').catch(() => '')
    if (now !== next) {
      console.error('src/theme/inkFallbacks.json is stale: run node client/scripts/theme/ink-fallbacks.mjs')
      process.exit(1)
    }
  } else {
    await writeFile(OUT, next)
    console.log(`wrote ${path.relative(process.cwd(), OUT)}`)
  }
}
