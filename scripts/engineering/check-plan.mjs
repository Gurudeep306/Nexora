#!/usr/bin/env node
// Checks the Nexora Engineering plan (docs/engineering/) for broken
// cross-references, so the plan never points at something that isn't there:
// files, sections (§), FEATURES parts (A1, B11, C5…), risks (R1…), spikes
// (S1…), build steps (1.13e…) and lesson ids (02-01…).
//   node scripts/engineering/check-plan.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, relative, dirname } from 'node:path'

const ROOT = new URL('../../', import.meta.url).pathname
const DIR = join(ROOT, 'docs/engineering')

function walk(d) {
  return readdirSync(d).flatMap((n) => {
    const p = join(d, n)
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : []
  })
}
const files = walk(DIR)
const text = Object.fromEntries(files.map((f) => [relative(DIR, f), readFileSync(f, 'utf8')]))
const problems = []
const where = (f, s, i) => `${f}:${s.slice(0, i).split('\n').length}`

// Section numbers per file: "## 3." "### 1." "## 4b."
const sections = {}
for (const [f, s] of Object.entries(text)) {
  sections[f] = new Set([...s.matchAll(/^#{2,3} (\d+[a-z]?(?:\.\d+)?)\. /gm)].map((m) => m[1]))
}

// FEATURES parts: A = numbered list items in Part A; B, C = "### n." under each part.
const feat = text['FEATURES.md'] || ''
const parts = {}
for (const m of feat.matchAll(/^## Part ([A-D])\b[^\n]*\n([\s\S]*?)(?=^## Part |$(?![\s\S]))/gm)) {
  const body = m[2]
  const ids = new Set([...body.matchAll(/^### (\d+)\. /gm)].map((x) => x[1]))
  for (const x of body.matchAll(/^(\d+)\. \*\*/gm)) ids.add(x[1])
  parts[m[1]] = ids
}

const risks = new Set([...(text['RISKS.md'] || '').matchAll(/^## (R\d+)\. /gm)].map((m) => m[1]))
const spikes = new Set([...(text['RISKS.md'] || '').matchAll(/^\| (S\d+) \|/gm)].map((m) => m[1]))
const phaseFiles = Object.keys(text).filter((f) => /^phases\/P\d\d-/.test(f))
const phases = new Set(phaseFiles.map((f) => f.slice(7, 10)))
const contracts = new Set([...(text['CONTRACTS.md'] || '').matchAll(/^## (C\d+)\. /gm)].map((m) => m[1]))
const lessons = new Set([...(text['CURRICULUM.md'] || '').matchAll(/^\| (\d{2}-\d{2}) \|/gm)].map((m) => m[1]))
for (const m of feat.matchAll(/^\| (\d{2}-\d{2}) \|/gm)) lessons.add(m[1])

for (const [f, s] of Object.entries(text)) {
  // `FILE.md` §N  or  `FILE.md`, §N
  for (const m of s.matchAll(/`([A-Z][A-Z-]+\.md)`,? §(\d+[a-z]?(?:\.\d+)?)/g)) {
    const target = m[1]
    if (!text[target]) problems.push(`${where(f, s, m.index)} names missing file ${target}`)
    else if (!sections[target].has(m[2]) && !sections[target].has(m[2].split('.')[0]))
      problems.push(`${where(f, s, m.index)} points at ${target} §${m[2]}, which doesn't exist`)
  }
  // Any `X.md` in this folder
  for (const m of s.matchAll(/`([A-Z][A-Z-]+\.md)`/g)) {
    if (!text[m[1]] && !existsSync(join(ROOT, m[1])) && !existsSync(join(DIR, m[1])))
      problems.push(`${where(f, s, m.index)} names missing file ${m[1]}`)
  }
  // FEATURES.md references: "`FEATURES.md`, B11" / "(B4)" inside FEATURES itself / "Part C, 1"
  for (const m of s.matchAll(/`FEATURES\.md`,? (?:§)?([A-D])(\d+)/g)) {
    if (!parts[m[1]]?.has(m[2])) problems.push(`${where(f, s, m.index)} points at FEATURES ${m[1]}${m[2]}, which doesn't exist`)
  }
  for (const m of s.matchAll(/\b(R\d+)\b/g)) if (!risks.has(m[1])) problems.push(`${where(f, s, m.index)} names risk ${m[1]}, which doesn't exist`)
  for (const m of s.matchAll(/\bspike (S\d+)\b|\b(S\d+)\)/g)) {
    const id = m[1] || m[2]
    if (!spikes.has(id)) problems.push(`${where(f, s, m.index)} names spike ${id}, which doesn't exist`)
  }
  for (const m of s.matchAll(/\bsteps? (\d+\.\d+[a-z]?)\b/g)) problems.push(`${where(f, s, m.index)} names old build step ${m[1]}; use a phase id (P00–P27)`)
  for (const m of s.matchAll(/\b(P\d\d)\b/g)) if (!phases.has(m[1])) problems.push(`${where(f, s, m.index)} names phase ${m[1]}, which doesn't exist`)
  // Bare contract ids (C1…) in CONTRACTS.md and the phase files mean CONTRACTS sections.
  if (f === 'CONTRACTS.md' || f.startsWith('phases/')) {
    for (const m of s.matchAll(/(?<![A-Za-z`]\.md`,? |[A-Za-z])\b(C\d+)\b/g)) if (!contracts.has(m[1])) problems.push(`${where(f, s, m.index)} names contract ${m[1]}, which doesn't exist`)
  }
  // Markdown links between plan files.
  for (const m of s.matchAll(/\]\(([^)#]+\.md)\)/g)) {
    const target = join(dirname(join(DIR, f)), m[1])
    if (!existsSync(target)) problems.push(`${where(f, s, m.index)} links to missing ${m[1]}`)
  }
  if (f !== 'CURRICULUM.md') {
    for (const m of s.matchAll(/\b(\d{2}-\d{2})\b/g)) {
      if (/\d{4}-$/.test(s.slice(m.index - 5, m.index))) continue // part of a date like 2026-12-20
      if (!lessons.has(m[1])) problems.push(`${where(f, s, m.index)} names lesson ${m[1]}, which doesn't exist`)
    }
  }
}

// A phase marked done must have the files its phase file lists (PREMORTEM.md F5).
const status = text['phases/README.md'] || ''
for (const m of status.matchAll(/^\| \[(P\d\d)\]\(([^)]+)\) \|[^|]*\|[^|]*\| *done *\|/gm)) {
  const phaseFile = text['phases/' + m[2]] || ''
  const files = phaseFile.split('## Files')[1]?.split('\n## ')[0] || ''
  for (const f of files.matchAll(/`([^`<>*…]+\/[^`<>*…]+)`/g)) {
    const path = f[1].replace(/^\//, '')
    if (!existsSync(join(ROOT, path)) && !existsSync(join(ROOT, 'client/src/engineering', path)))
      problems.push(`phases/README.md: ${m[1]} is marked done, but its file ${f[1]} doesn't exist`)
  }
}

if (problems.length) {
  console.error(problems.join('\n'))
  console.error(`\n${problems.length} broken reference(s).`)
  process.exit(1)
}
console.log(`Plan OK: ${files.length} files, ${phases.size} phases, ${contracts.size} contracts, ${risks.size} risks, ${spikes.size} spikes, ${lessons.size} lessons; every reference resolves.`)
