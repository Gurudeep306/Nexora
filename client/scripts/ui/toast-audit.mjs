#!/usr/bin/env node
/*
  Lists every place that still calls useToast() (docs/redesign/02-shell.md §14).
  Under Nexora Ink, success and info toasts are silent and errors belong inline,
  so each page phase removes its calls; paste this list into the pull request.

    node client/scripts/ui/toast-audit.mjs            a table of files and calls
    node client/scripts/ui/toast-audit.mjs --json     the same as JSON
*/
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = join(fileURLToPath(import.meta.url), '..', '..', '..', 'src')

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) yield* walk(p)
    else if (/\.(ts|tsx)$/.test(name)) yield p
  }
}

export function audit(root = SRC) {
  const out = []
  for (const file of walk(root)) {
    const text = readFileSync(file, 'utf8')
    if (!/\buseToast\(\)/.test(text)) continue
    const calls = { success: 0, error: 0, warning: 0, info: 0, toast: 0 }
    // `toast.success(`, `showToast.error(`, `t.info(` … after a useToast() binding.
    for (const m of text.matchAll(/\b(\w+)\.(success|error|warning|info|toast)\(/g)) {
      if (!/^(console|sonner|logger|Promise|z)$/.test(m[1])) calls[m[2]]++
    }
    out.push({ file: relative(join(root, '..'), file), ...calls })
  }
  return out.sort((a, b) => a.file.localeCompare(b.file))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = audit()
  if (process.argv.includes('--json')) console.log(JSON.stringify(rows, null, 2))
  else {
    for (const r of rows) console.log(`${r.file}  success ${r.success} · info ${r.info} · warning ${r.warning} · error ${r.error}`)
    const sum = (k) => rows.reduce((n, r) => n + r[k], 0)
    console.log(`\n${rows.length} files call useToast(): success ${sum('success')}, info ${sum('info')}, warning ${sum('warning')}, error ${sum('error')}`)
  }
}
