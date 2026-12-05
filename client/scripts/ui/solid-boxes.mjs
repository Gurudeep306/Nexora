#!/usr/bin/env node
/*
  Turn outlined boxes into solid ones, site-wide.

  A "box" is a rule (CSS) or class list (TSX) that draws a full 1px border
  in the theme's border colour AND has rounded corners AND a background.
  Those are cards, panels, tiles and fields. Their outline becomes the
  shared solid material (--ui-solid in styles/nexora-ui.css): a filled
  surface, a faint edge and soft depth, with a light top edge in dark mode.
  Lines that only separate (border-top, border-bottom, dividers), round
  avatars and pills without a background are left alone.

  node scripts/ui/solid-boxes.mjs          # dry run: counts only
  node scripts/ui/solid-boxes.mjs --write  # rewrite the files
*/
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const SRC = path.resolve(here, '../../src')
const write = process.argv.includes('--write')
const SKIP = [/\/components\/sc\//, /\/styles\/nexora-ui\.css$/, /\/styles\/shadcn-base\.css$/]

function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (/\.(css|tsx)$/.test(e.name) && !SKIP.some((r) => r.test(p))) out.push(p)
  }
  return out
}

const BORDER = /((?:^|[;{\n])[ \t]*)border:\s*1px solid (?:color-mix\(in oklab, )?var\(--(?:color-border(?:-strong|-input)?|hv-border(?:-subtle|-strong)?|hairline|nxt-line(?:-strong)?|ed-line|jr-line(?:-strong)?|cs-line|read-rule|auth-hair|nx-hair-strong)\)(?: \d+%, transparent\))?\s*;/
const stats = { cssRules: 0, cssSkippedShadow: 0, tsxLists: 0, files: new Set() }

function css(src, file) {
  // Simple rule blocks only (no nesting inside the braces).
  return src.replace(/([^{}]+)\{([^{}]*)\}/g, (all, sel, body) => {
    if (!BORDER.test(body)) return all
    const radius = body.match(/border-radius:\s*([^;]+);/)
    if (!radius || /^(0|50%|999px|9999px)$/.test(radius[1].trim())) return all
    if (!/background(-color)?:\s*(?!transparent|none)/.test(body)) return all
    // A plain old shadow (none, or the old --elev-1/--shadow-sm) gives way
    // to the material; a deliberate one (focus rings, glows) stays.
    const PLAIN = /box-shadow:\s*(none|0 0 #0000|var\(--elev-1\)|var\(--shadow-(xs|sm)\))\s*;/
    if (/box-shadow:/.test(body) && !PLAIN.test(body)) {
      stats.cssSkippedShadow++
      return all
    }
    stats.cssRules++
    stats.files.add(file)
    const b2 = body.replace(PLAIN, '')
    const sep = BORDER.exec(b2)[1].replace(/^[;{]/, '') || ' '
    return `${sel}{${b2.replace(BORDER, (m, lead) => `${lead}border: 1px solid transparent;${sep}box-shadow: var(--ui-solid);`)}}`
  })
}

function tsx(src, file) {
  // className strings and cn()/clsx() string arguments.
  return src.replace(/(["'`])((?:(?!\1)[^\n])*?\bborder (?:border-border(?:-strong)?|hive-line|border-\[var\(--hv-border(?:-subtle)?\)\])(?![\w-])(?:(?!\1)[^\n])*?)\1/g, (all, q, cls) => {
    if (!/\brounded(-[a-z0-9[\]().-]+)?\b/.test(cls) || /\brounded-full\b/.test(cls)) return all
    if (!/\bbg-(?!transparent\b)[a-z[]/.test(cls)) return all
    if (/(^|\s)shadow-/.test(cls)) return all
    stats.tsxLists++
    stats.files.add(file)
    return q + cls.replace(/\bborder (?:border-border(?:-strong)?|hive-line|border-\[var\(--hv-border(?:-subtle)?\)\])(?![\w-])/, 'ui-solid') + q
  })
}

for (const f of walk(SRC)) {
  const src = fs.readFileSync(f, 'utf8')
  const next = f.endsWith('.css') ? css(src, f) : tsx(src, f)
  if (write && next !== src) fs.writeFileSync(f, next)
}
console.log(`${write ? 'rewrote' : 'would rewrite'}: ${stats.cssRules} CSS rules, ${stats.tsxLists} class lists in ${stats.files.size} files; ${stats.cssSkippedShadow} CSS rules left alone (they already have a shadow)`)
