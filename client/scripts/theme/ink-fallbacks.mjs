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

/*
  `local` is the font the metrics are matched to; `also` are installed fonts of
  the same average width (within 1%, checked below), tried in turn, so the
  fallback works where the first is missing: Linux and ChromeOS (Liberation,
  Arimo, Cousine, Gelasio, metric-compatible with Arial, Courier New and
  Georgia) and Android (Roboto, Roboto Mono, Noto Sans Mono). The ascent,
  descent and line gap are overrides, so only the width depends on the font.
  Serifs of another width get faces of their own (`suffix`), next in the
  reading stack (styles/ink.css): Times New Roman and its Linux twins
  (Liberation Serif, Tinos), and Android's Noto Serif. Without these,
  local('Arial') fails on a phone and the swap to the web font moves the text
  (docs/redesign/perf-budget.md).
*/
const FACES = [
  { family: 'Inter Variable', file: '@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2', local: 'Arial', also: ['Helvetica', 'Liberation Sans', 'Arimo', 'Roboto'] },
  { family: 'Newsreader Variable', file: '@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2', local: 'Georgia', also: ['Gelasio'] },
  { family: 'Newsreader Variable', suffix: ' Times', file: '@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2', local: 'Times New Roman', also: ['Liberation Serif', 'Tinos'] },
  { family: 'Newsreader Variable', suffix: ' Noto', file: '@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2', local: 'Noto Serif', also: [] },
  { family: 'JetBrains Mono Variable', file: '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', local: 'Courier New', also: ['Liberation Mono', 'Cousine', 'Roboto Mono', 'Noto Sans Mono'] },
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
    for (const name of f.also) {
      const o = await getMetricsForFamily(name)
      if (!o) throw new Error(`metrics missing for ${name}`)
      const off = Math.abs(o.xWidthAvg / o.unitsPerEm / fbWidth - 1)
      if (off > 0.01) throw new Error(`${name} is ${(off * 100).toFixed(1)}% wider or narrower than ${f.local}: give it a face of its own`)
    }
    out.push({
      family: `${f.family} Ink Fallback${f.suffix ?? ''}`,
      local: [f.local, ...f.also],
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
