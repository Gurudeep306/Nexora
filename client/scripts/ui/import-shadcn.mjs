#!/usr/bin/env node
/*
  Import shadcn/ui components (Base UI, "nova" style) into src/components/sc,
  dressed in the Nexora "Elevated" look.

  Why a script: shadcn components are copied source. This keeps the copy
  repeatable, so a component can be refreshed later with the same changes.

  1. Generate the components in a scratch Vite project (shadcn CLI 4.24.1):
       npx shadcn@4.24.1 init -t vite -b base -p nova
       npx shadcn@4.24.1 add <names> -y -o
     (or copy a part's source from github.com/shadcn-ui/ui,
      apps/v4/registry/bases/base/ui/<name>.tsx, when the registry host is
      out of reach; its IconPlaceholder becomes the Lucide icon below.)
  2. Run:  node scripts/ui/import-shadcn.mjs <scratch>/src/components/ui [names…]
           (--out <dir> writes somewhere else, to make or check a patch)

  What it changes in each file:
  - Colour tokens get a `ui-` prefix (bg-primary → bg-ui-primary,
    var(--popover) → var(--ui-popover)). The old site already uses names like
    `accent` (green) and `secondary` (blue) with other meanings, so the new
    kit has its own names and the two never collide. Values: styles/nexora-ui.css.
  - Imports point at our paths: `cn` from @/lib/utils, siblings from
    @/components/sc, the mobile hook from @/components/sc/use-mobile.
  - "Solid" look: hairline rings around surfaces become elevation shadows,
    outlined inputs become filled fields, controls are one step larger.
  - Sonner reads the site's own light/dark mode instead of next-themes.
  - Nexora Ink (docs/redesign/01 §10): the Ink layer of each part is kept as a
    patch in scripts/ui/ink-patches/<name>.patch and applied after the import
    (git apply), so a refresh keeps it; a patch that no longer applies stops
    the import and names the part. The patches add the Ink names
    (data-variant / data-size from components/sc/ink-variants.ts), the extra
    props (loading, shortcut, choice rows, settings rows, value text…) and the
    hooks (.ink-pop, .ink-positioner); the look itself is in
    src/styles/ink-kit.css under :root[data-ui='ink']. The 01 §10.3 rewrite
    table is applied there rather than to the class strings, because old
    pages still use these parts in today's look until the flip (07 §1).
*/
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const SC = path.resolve(here, '../../src/components/sc')
const PATCHES = path.join(here, 'ink-patches')
const outAt = process.argv.indexOf('--out')
const DEST = outAt > 0 ? path.resolve(process.argv[outAt + 1]) : SC
if (outAt > 0) process.argv.splice(outAt, 2)

const TOKENS = [
  'sidebar-primary-foreground', 'sidebar-accent-foreground', 'sidebar-foreground', 'sidebar-primary',
  'sidebar-accent', 'sidebar-border', 'sidebar-ring', 'sidebar',
  'card-foreground', 'popover-foreground', 'primary-foreground', 'secondary-foreground',
  'muted-foreground', 'accent-foreground', 'destructive-foreground',
  'background', 'foreground', 'card', 'popover', 'primary', 'secondary', 'muted', 'accent',
  'destructive', 'border', 'input', 'ring',
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
]
const UTIL = [
  'bg', 'text', 'border', 'border-t', 'border-b', 'border-l', 'border-r', 'border-x', 'border-y',
  'border-s', 'border-e', 'ring', 'ring-offset', 'inset-ring', 'outline', 'fill', 'stroke', 'from', 'via', 'to',
  'divide', 'placeholder', 'caret', 'decoration', 'shadow', 'accent',
]
const tokenAlt = TOKENS.join('|')
const utilAlt = UTIL.sort((a, b) => b.length - a.length).join('|')
// e.g. "hover:bg-primary/80", "focus-visible:ring-ring/50", "dark:bg-input/30"
const CLASS_RE = new RegExp(`(?<![\\w-])(${utilAlt})-(${tokenAlt})(?![\\w-])`, 'g')
const VAR_RE = new RegExp(`var\\(--(${tokenAlt})\\)`, 'g')
const COLOR_VAR_RE = new RegExp(`--color-(${tokenAlt})(?![\\w-])`, 'g')

// The solid look. Applied after the token rename, so names are already `ui-*`.
const SOLID = [
  // Surfaces: depth instead of a hairline outline.
  // The material tokens carry their own faint edge (styles/nexora-ui.css).
  [/ring-1 ring-ui-foreground\/10/g, 'shadow-(--ui-elev-2)'],
  // Fields: filled, borderless until focus.
  [/border border-ui-input bg-transparent/g, 'border border-transparent bg-ui-field'],
  [/dark:bg-ui-input\/30/g, ''],
  // One step larger controls.
  [/"h-8 w-full min-w-0 rounded-lg/g, '"h-9 w-full min-w-0 rounded-lg'],
]
const PER_FILE = {
  'card.tsx': [
    // Cards sit a little lower than popovers.
    [/shadow-\(--ui-elev-2\)/, 'shadow-(--ui-solid)'],
    [/rounded-xl/g, 'rounded-2xl'],
  ],
  'button.tsx': [
    [/default:\n\s*"h-8 /, (m) => m.replace('h-8', 'h-9 px-3.5')],
    [/lg: "h-9 /, 'lg: "h-10 px-4 '],
    [/icon: "size-8"/, 'icon: "size-9"'],
    [/"icon-lg": "size-9"/, '"icon-lg": "size-10"'],
    [/default: "bg-ui-primary text-ui-primary-foreground hover:bg-ui-primary\/80"/,
      'default: "bg-ui-primary text-ui-primary-foreground shadow-(--ui-elev-btn) hover:bg-ui-primary/90"'],
  ],
  // prompt-kit Reasoning: render markdown with the site's own AiMarkdown
  // (code, maths, tables) instead of pulling in shiki and marked.
  'reasoning.tsx': [
    [/import \{ Markdown \} from "\.\/markdown"/, 'import { AiMarkdown } from "@/components/ai/AiMarkdown"'],
    [/<Markdown>\{children as string\}<\/Markdown>/, '<AiMarkdown text={children as string} size="compact" />'],
  ],
  // Magic UI Particles: draw once and stay still for anyone who asks for
  // less motion; stop when the tab is hidden.
  'particles.tsx': [
    // No pointer tracking: the original keeps the mouse in React state, so
    // every mouse move re-rendered every particle box (felt as lag). Specks
    // drift on their own.
    [/interface MousePosition \{\n  x: number\n  y: number\n\}\n\n/, ''],
    [/  useState,\n/, ''],
    [/function MousePosition\(\): MousePosition \{[\s\S]*?\n  return mousePosition\n\}\n/, ''],
    [/  const mousePosition = MousePosition\(\)/, '  const mousePosition = { x: 0, y: 0 }'],
    [/  useEffect\(\(\) => \{\n    onMouseMoveRef\.current\(\)\n  \}, \[mousePosition\.x, mousePosition\.y\]\)\n/, ''],
    [/useRef<NodeJS\.Timeout \| null>/, 'useRef<ReturnType<typeof setTimeout> | null>'],
    [/    rafID\.current = window\.requestAnimationFrame\(animateRef\.current\)/,
      `    if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    rafID.current = window.requestAnimationFrame(animateRef.current)`],
  ],
  // Magic UI Meteors: the theme's indigo instead of zinc (--fx-ink, set by
  // components/effects/FeatureFx.tsx).
  'meteors.tsx': [
    [/bg-zinc-500 shadow-\[0_0_0_1px_#ffffff10\]/, 'bg-(--fx-ink,#9eb1ff) shadow-[0_0_0_1px_#ffffff10]'],
    [/from-zinc-500 to-transparent/, 'from-(--fx-ink,#9eb1ff) to-transparent'],
  ],
  'sonner.tsx': [
    [/import \{ useTheme \} from "next-themes"\n/, 'import { useSyncExternalStore } from "react"\n'],
    [/const \{ theme = "system" \} = useTheme\(\)/,
      'const theme = useSyncExternalStore(subscribeMode, readMode, () => "light")'],
    [/const Toaster =/, `function readMode(): "light" | "dark" {
  return document.documentElement.getAttribute("data-mode") === "dark" ? "dark" : "light"
}
function subscribeMode(cb: () => void) {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] })
  return () => mo.disconnect()
}

const Toaster =`],
  ],
}

function transform(name, src) {
  let s = src
  s = s.replace(/^"use client"\n\n?/m, '')
  s = s.replace(/from "cn"/g, 'from "@/lib/utils"')
  s = s.replace(/@\/components\/ui\//g, '@/components/sc/')
  s = s.replace(/@\/hooks\/use-mobile/g, '@/components/sc/use-mobile')
  s = s.replace(/@\/registry\/bases\/base\/ui\//g, '@/components/sc/')
  // Registry sources draw icons through IconPlaceholder: use the Lucide one (through our one door).
  const icons = new Set()
  s = s.replace(/<IconPlaceholder[\s\S]*?\/>/g, (block) => {
    const name = /lucide="(\w+)"/.exec(block)?.[1]
    const cls = /className="([^"]*)"/.exec(block)?.[1]
    if (!name) throw new Error(`${name}: IconPlaceholder without a lucide name`)
    icons.add(name)
    return `<${name}${cls ? ` className="${cls}"` : ''} aria-hidden="true" />`
  })
  s = s.replace(/import \{ IconPlaceholder \} from "[^"]+"\n/, icons.size ? `import { ${[...icons].sort().join(', ')} } from "@/components/icon/lucide"\n` : '')
  s = s.replace(/import \{ (\w+) as (\w+)Primitive \} from "@base-ui\/react"\n/g, (_, a, b) => `import { ${a} as ${b}Primitive } from "@base-ui/react/${a.replace(/[A-Z]/g, (c, i) => (i ? '-' : '') + c.toLowerCase())}"\n`)
  s = s.replace(CLASS_RE, (_, u, t) => `${u}-ui-${t}`)
  s = s.replace(VAR_RE, (_, t) => `var(--ui-${t})`)
  s = s.replace(COLOR_VAR_RE, (_, t) => `--color-ui-${t}`)
  for (const imp of [/import \* as React from "react"\n/, /import React from "react"\n/]) {
    if (imp.test(s) && !/\bReact\./.test(s.replace(imp, ''))) s = s.replace(imp, '')
  }
  // Type-only names from motion must be imported as types (verbatimModuleSyntax).
  s = s.replace(/import \{([^}]*)\} from ['"]motion\/react['"]/g, (m, names) =>
    m.replace(names, names.replace(/(^|,|\s)(Transition|SpringOptions|MotionStyle|MotionValue|Variants)(?=\s*(,|$))/g, '$1type $2')))
  // An unused default React import next to named ones.
  if (/import React, \{/.test(s) && !/\bReact\./.test(s.replace(/import React, \{/, ''))) s = s.replace(/import React, \{/, 'import {')
  for (const [a, b] of SOLID) s = s.replace(a, b)
  for (const [a, b] of PER_FILE[name] || []) {
    const before = s
    s = s.replace(a, b)
    if (s === before) throw new Error(`${name}: solid rule did not apply: ${a}`)
  }
  // Keep a part's existing credit line, so the Nexora Ink patches still apply on a refresh.
  const existing = path.join(SC, name)
  const first = fs.existsSync(existing) ? fs.readFileSync(existing, 'utf8').split('\n', 1)[0] : ''
  const credit = first.startsWith('// Generated from ') ? first : '// Generated from shadcn/ui or a shadcn-registry library (MIT) by scripts/ui/import-shadcn.mjs.'
  return `${credit}\n${s}`
}

const [src, ...only] = process.argv.slice(2)
if (!src) {
  console.error('usage: node scripts/ui/import-shadcn.mjs <generated components/ui dir> [names…]')
  process.exit(1)
}
fs.mkdirSync(DEST, { recursive: true })
const files = fs.readdirSync(src).filter((f) => f.endsWith('.tsx') && (!only.length || only.includes(f.replace(/\.tsx$/, ''))))
for (const f of files) fs.writeFileSync(path.join(DEST, f), transform(f, fs.readFileSync(path.join(src, f), 'utf8')))
const hook = path.join(src, '..', '..', 'hooks', 'use-mobile.ts')
if (fs.existsSync(hook)) fs.writeFileSync(path.join(DEST, 'use-mobile.ts'), transform('use-mobile.ts', fs.readFileSync(hook, 'utf8')))

// The Nexora Ink layer (see the header). Only into the real folder.
let patched = 0
if (DEST === SC && fs.existsSync(PATCHES)) {
  const repo = path.resolve(here, '../../..')
  for (const f of files) {
    const patch = path.join(PATCHES, f.replace(/\.tsx$/, '.patch'))
    if (!fs.existsSync(patch)) continue
    try {
      execFileSync('git', ['apply', '--whitespace=nowarn', patch], { cwd: repo, stdio: 'pipe' })
      patched++
    } catch (e) {
      console.error(`${f}: the Nexora Ink patch no longer applies (${path.relative(repo, patch)}).\n${e.stderr}`)
      process.exit(1)
    }
  }
}
console.log(`imported ${files.length} components into ${path.relative(process.cwd(), DEST) || '.'}${patched ? `, Nexora Ink layer on ${patched}` : ''}`)
