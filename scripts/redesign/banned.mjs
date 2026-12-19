#!/usr/bin/env node
/*
  The Nexora Ink banned list (docs/redesign/00-decisions.md §4, 01 §14.2).

    node scripts/redesign/banned.mjs                    check (npm run ink:banned; also a test)
    node scripts/redesign/banned.mjs --write-baseline   record today's counts
    node scripts/redesign/banned.mjs --list             print every finding

  It scans client/src (ts, tsx, css) and client/index.html for the looks the
  redesign bans: gradients, blur, glows, textures and old effects, dashed
  lines, round pills, tracked capitals, bouncy motion, retired fonts and
  colours, direct icon-pack imports, a stray vermilion stop, nested surfaces.

  A ratchet: scripts/redesign/banned-baseline.json holds the count per rule per
  file for the old code. The check fails when a count rises, when a file not
  in the baseline has a finding, and on ANY finding in an Ink-only file
  (components/ink/, styles/ink*.css, theme/ink*, lib/ink*, *Ink.tsx, and from
  phase 2 components/sc/). At the flip the baseline must be empty.

  A line may opt out with a comment on the same line:
    /* ink-allow <rule>: <reason> *\/   or   // ink-allow <rule>: <reason>
  Every opt-out is printed so the reviewer sees it.
*/
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(fileURLToPath(import.meta.url), '..', '..', '..')
const CLIENT = join(ROOT, 'client')
const BASELINE = join(ROOT, 'scripts', 'redesign', 'banned-baseline.json')

/** Files held to zero findings. */
const STRICT = [/^client\/src\/components\/ink\//, /^client\/src\/styles\/ink[^/]*\.css$/, /^client\/src\/theme\/ink[^/]*$/, /^client\/src\/lib\/ink[^/]*$/, /Ink\.tsx$/]

const has = (path, ...parts) => parts.some((p) => path.includes(p))

/**
 * Each rule: id, patterns, which files it reads (by extension), and where it
 * does not apply. `warn` rules are printed but never fail.
 */
export const RULES = [
  {
    id: 'gradient',
    re: [/\b(?:repeating-)?(?:linear|radial|conic)-gradient\(/g, /\bbg-(?:gradient|linear|radial|conic)-/g],
  },
  {
    id: 'blur',
    re: [/\bbackdrop-filter\b/g, /\bbackdrop-blur/g, /filter:\s*[^;]*blur\(/g, /\bblur-(?:sm|md|lg|xl|\d|\[)/g],
  },
  {
    id: 'glow',
    re: [/shadow-\[0_0_/g, /\btext-shadow\b/g, /drop-shadow\(/g, /\bshadow-(?:red|blue|indigo|violet|purple|green|emerald|amber|yellow|cyan|sky|pink|rose|orange)-/g],
  },
  {
    id: 'texture',
    re: [/--ui-grain\b/g, /\bmaterialLayers\b/g, /box-textures/g, /feTurbulence/g],
  },
  {
    id: 'effects',
    re: [/\b(?:FeatureFx|Specks|Sprinkles|Meteors|Particles|BorderBeam|BorderTrail|ShineBorder|BlurFade|Confetti|RotatingText)\b/g, /\bui-neon\b/g],
    ext: ['.ts', '.tsx'],
  },
  {
    id: 'dashed',
    re: [/\bborder-dashed\b/g, /\boutline-dashed\b/g, /\bborder-dotted\b/g, /(?:border|outline)(?:-style)?:\s*[^;]*\b(?:dashed|dotted)\b/g],
    skip: (p) => p.startsWith('client/src/motion/'),
  },
  {
    id: 'radius',
    re: [/\brounded-(?:2xl|3xl|4xl)\b/g, /rounded-\[(?:1[3-9]|[2-9]\d)px\]/g, /border-radius:\s*(?:1[3-9]|[2-9]\d)px/g, /\brounded-full\b/g, /border-radius:\s*(?:50%|9999px|999px)/g],
    skip: (p) => p.startsWith('client/src/motion/') || has(p, 'components/sc/avatar.tsx', 'components/ink/Stop.tsx', 'components/sc/radio-group.tsx', 'components/sc/spinner.tsx'),
  },
  {
    id: 'caps',
    re: [/\buppercase\b/g, /text-transform:\s*uppercase/g, /\btracking-(?:wide|wider|widest)\b/g, /letter-spacing:\s*0?\.(?:0[4-9]|[1-9])/g],
  },
  {
    id: 'mono-label',
    warn: true,
    re: [/(?<![-\w])font-mono\b/g],
    skip: (p) => has(p, '/solve/', '/learn/engine/', '/dryrun/', 'components/sc/code-block.tsx', 'kbd'),
  },
  {
    id: 'motion',
    re: [/\btransition-all\b/g, /transition:\s*all\b/g, /\banimate-(?:bounce|ping)\b/g, /\bbounce:\s*0?\.[1-9]/g],
  },
  {
    id: 'fonts',
    re: [/Instrument Serif/g, /\bFraunces\b/g, /@fontsource[^'"\s]*/g],
    // the five Ink faces are allowed
    keep: (m) => !/^@fontsource(?:-variable)?\/(?:inter|newsreader|jetbrains-mono|tiro-devanagari-hindi|ibm-plex-sans-devanagari)\b/.test(m),
  },
  {
    id: 'colours',
    re: [/#D97757\b/gi, /#C96442\b/gi, /#F0EEE6\b/gi, /#FAF9F5\b/gi, /#FAF9F6\b/gi, /#1a1917\b/gi],
  },
  {
    id: 'raw-colour',
    // a raw colour in a className or style in JSX; tokens only (theme/ink.ts holds the values)
    re: [/(?:className|style)=\{?[^>]*?(?:#[0-9a-f]{3,8}\b|\brgba?\(|\boklch\()/gi],
    ext: ['.tsx'],
    skip: (p) => p.startsWith('client/src/motion/') || p.startsWith('client/src/theme/'),
  },
  {
    id: 'icons',
    re: [/from\s+['"]lucide-react['"]/g, /from\s+['"](?:@tabler\/[^'"]+|@heroicons\/[^'"]+|@remixicon\/[^'"]+|iconoir-react|@phosphor-icons\/[^'"]+)['"]/g],
    ext: ['.ts', '.tsx'],
    skip: (p) => p === 'client/src/components/icon/lucide.ts',
  },
  {
    id: 'nesting',
    re: [/\.surface\s+\.surface\b/g],
    ext: ['.css'],
  },
  {
    id: 'ink-scope',
    // a bare [data-ui] selector, or the ink value without :root
    re: [/\[data-ui\](?!\s*=)/g, /(?<!:root)\[data-ui=['"]?ink['"]?\]/g],
    ext: ['.css'],
  },
  {
    id: 'stop',
    re: [/import[^;]*\b(?:Stop|PenWrite)\b[^;]*from\s+['"][^'"]*components\/ink[^'"]*['"]/g],
    ext: ['.ts', '.tsx'],
    // the /kit gallery shows each signature part once, so it may import them
    skip: (p) => has(p, 'components/brand/Logo.tsx', 'components/ink/', 'components/shell/', 'components/reader/', 'pages/kit/'),
  },
  {
    id: 'game',
    warn: true,
    re: [/>\s*[^<{]*\bXP\b[^<{]*</g, /First Blood/g],
    ext: ['.tsx'],
    skip: (p) => p.endsWith('pages/ProfilePage.tsx'),
  },
]

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    const st = statSync(p)
    if (st.isDirectory()) {
      if (name === 'node_modules' || name === 'dist') continue
      walk(p, out)
    } else if (/\.(?:tsx?|css)$/.test(name)) out.push(p)
  }
  return out
}

const rel = (p) => relative(ROOT, p).split(sep).join('/')
const extOf = (p) => p.slice(p.lastIndexOf('.'))

/** Every finding: { file, rule, line, text, warn, allowed }. */
export function scan(files = [...walk(join(CLIENT, 'src')), join(CLIENT, 'index.html')]) {
  const findings = []
  for (const abs of files) {
    const file = rel(abs)
    const lines = readFileSync(abs, 'utf8').split('\n')
    for (const rule of RULES) {
      if (rule.ext && !rule.ext.includes(extOf(file))) continue
      if (rule.skip?.(file)) continue
      lines.forEach((text, i) => {
        for (const re of rule.re) {
          re.lastIndex = 0
          for (const m of text.matchAll(re)) {
            if (rule.keep && !rule.keep(m[0])) continue
            const allowed = new RegExp(`ink-allow\\s+${rule.id}\\b`).test(text)
            findings.push({ file, rule: rule.id, line: i + 1, text: text.trim().slice(0, 140), warn: !!rule.warn, allowed })
          }
        }
      })
    }
  }
  return findings
}

export function counts(findings) {
  const c = {}
  for (const f of findings) {
    if (f.warn || f.allowed) continue
    c[f.file] ??= {}
    c[f.file][f.rule] = (c[f.file][f.rule] ?? 0) + 1
  }
  return c
}

const isStrict = (file) => STRICT.some((re) => re.test(file))

/** Problems against the baseline: [{ file, rule, now, before, reason }]. */
export function compare(now, baseline) {
  const problems = []
  for (const [file, rules] of Object.entries(now)) {
    for (const [rule, n] of Object.entries(rules)) {
      const before = isStrict(file) ? 0 : baseline[file]?.[rule] ?? 0
      if (n > before) problems.push({ file, rule, now: n, before, reason: isStrict(file) ? 'Ink-only file: no finding allowed' : baseline[file] ? 'count went up' : 'new file with a finding' })
    }
  }
  return problems
}

function main() {
  const args = new Set(process.argv.slice(2))
  const findings = scan()
  const now = counts(findings)
  if (args.has('--write-baseline')) {
    const sorted = Object.fromEntries(Object.keys(now).sort().filter((f) => !isStrict(f)).map((f) => [f, Object.fromEntries(Object.entries(now[f]).sort())]))
    writeFileSync(BASELINE, JSON.stringify(sorted, null, 1) + '\n')
    const total = Object.values(sorted).reduce((a, r) => a + Object.values(r).reduce((x, y) => x + y, 0), 0)
    console.log(`Wrote ${rel(BASELINE)}: ${total} findings in ${Object.keys(sorted).length} files.`)
    return
  }
  const baseline = JSON.parse(readFileSync(BASELINE, 'utf8'))
  if (args.has('--list')) for (const f of findings) console.log(`${f.warn ? 'warn' : f.allowed ? 'allowed' : 'ban '}  ${f.rule.padEnd(11)} ${f.file}:${f.line}  ${f.text}`)
  for (const f of findings.filter((x) => x.allowed)) console.log(`opt-out  ${f.rule}  ${f.file}:${f.line}  ${f.text}`)
  const problems = compare(now, baseline)
  // Shrinking counts are good news: say so, so the baseline gets tightened.
  let lower = 0
  for (const [file, rules] of Object.entries(baseline)) for (const [rule, n] of Object.entries(rules)) if ((now[file]?.[rule] ?? 0) < n) lower++
  if (problems.length) {
    for (const p of problems) console.error(`BANNED  ${p.rule}  ${p.file}  ${p.before} → ${p.now}  (${p.reason})`)
    console.error(`\n${problems.length} banned-list problem(s). See docs/redesign/00-decisions.md §4. Run with --list to see each line.`)
    process.exit(1)
  }
  console.log(`Banned list OK${lower ? ` (${lower} count(s) below the baseline: run --write-baseline to lock them in)` : ''}.`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
