#!/usr/bin/env node
/*
  Renders the board of every figure as a real circuit board (scripts/coa/parts/bench.py) into public/coa/boards/.
  A picture is named after its drawing; one that exists already is kept, one that no figure uses is reported.

    node --experimental-strip-types scripts/coa/boards.mjs --python /tmp/bl/bin/python            # all that are missing
    node --experimental-strip-types scripts/coa/boards.mjs --python … --only coa-02-cycle         # of one figure
    node --experimental-strip-types scripts/coa/boards.mjs --only coa-02-cycle --again # once more, after a change to bench.py
    node --experimental-strip-types scripts/coa/boards.mjs --check --list                         # what is missing or left over, and how many each figure needs
*/
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { firstInput, offered } from '../../client/src/motion/compiler/view.ts'
import { benchKey, BIT, onKey, rims, without } from '../../client/src/motion/computer/panels/bench.ts'
import { gateD, hows, slantD } from '../../client/src/motion/computer/panels/board.ts'
import { MODULES } from '../../client/src/motion/computer/spec.ts'
import { viewIn } from '../../client/src/motion/network/spec.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const OUT = path.join(ROOT, 'public/coa/boards')
const FIGURES = path.join(ROOT, 'content/gate-notes/coa/machines')
const arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : undefined)
const GATES = new Set(['and', 'or', 'not', 'buf', 'xor', 'nand', 'nor', 'xnor'])

/** The outlines of a path drawn in px (10 to a unit), each as its corners; curves are cut into short pieces. */
const outlines = (d) => d.split(/(?=M)/).filter(Boolean).map((s) => ({ closed: s.includes('Z'), pts: corners(s).map(([x, y]) => [x / 10, y / 10]) }))
const px = (at) => at.map((v) => v * 10)
function corners(d) {
  const pts = []
  let at = [0, 0]
  for (const [, c, rest] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const v = rest.trim().split(/[ ,]+/).map(Number)
    if (c === 'Z') break
    if (c !== 'C') pts.push((at = [v[0], v[1]]))
    else {
      const [p0, p1, p2, p3] = [at, [v[0], v[1]], [v[2], v[3]], [v[4], v[5]]]
      for (let i = 1; i <= 12; i++) {
        const [t, u] = [i / 12, 1 - i / 12]
        pts.push([0, 1].map((k) => u ** 3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t ** 3 * p3[k]))
      }
      at = p3
    }
  }
  return pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.1).filter((p, i, all) => i < all.length - 1 || Math.hypot(p[0] - all[0][0], p[1] - all[0][1]) > 0.1)
}

const drawings = new Map()
const used = new Map()
for (const file of fs.readdirSync(FIGURES).filter((f) => f.endsWith('.json') && (!arg('--only') || f.startsWith(arg('--only'))))) {
  const s = JSON.parse(fs.readFileSync(path.join(FIGURES, file), 'utf8'))
  const v = s.view && viewIn(MODULES, s.view)
  if (!v) continue
  const controls = v.controls?.(s.data ?? {}) ?? []
  for (const input of [firstInput(controls), ...offered(controls)]) {
    let run
    try {
      run = v.make(s.data ?? {}, input)
    } catch {
      continue // an input the figure refuses
    }
    const boards = new Map()
    for (const p of (run.panels ?? []).flat()) if (p.kind === 'board') boards.set(p.id, [...(boards.get(p.id) ?? []), p])
    for (const steps of boards.values()) {
      if (steps[0].wide.plain) continue
      const stages = [...new Map(steps.map((s) => [JSON.stringify(s.hide ?? []), s.hide])).values()]
      for (const [all, hide] of [steps[0].wide, steps[0].narrow].flatMap((d) => (d ? stages.map((h) => [d, h]) : []))) {
        const [how, rim, d] = [hows(steps, all), rims(all), without(all, hide)]
        const key = benchKey(d, how, rim).join('-')
        if (!used.has(key)) used.set(key, file)
        if (drawings.has(key)) continue
        drawings.set(key, {
          key, cols: d.cols, rows: d.rows, rims: rim, wires: d.wires,
          // Loose parts stay clear of what comes later, and are the same at every stage.
          seed: benchKey(all, how, rim)[0], all: { parts: all.parts, wires: all.wires },
          // Where words stand on the bare board: [x, y, width].
          words: [
            ...all.wires.filter((w) => w.nameAt).map((w) => [w.nameAt[0] - 4, w.nameAt[1] - 0.8, 8]),
            ...all.parts.filter((p) => BIT.has(p.shape) && p.name && !onKey(p)).map((p) => [p.shape === 'switch' ? p.at[0] - 7 : p.at[0] + p.at[2], p.at[1] + p.at[3] / 2 - 0.8, 7]),
          ],
          parts: d.parts.map((p) => ({
            ...p, how: how.get(p.id), nameW: Math.min(p.at[2] * 0.6, (p.name ?? '').length * 0.72 + 1.2),
            outlines: GATES.has(p.shape) ? outlines(gateD(p.shape, ...px(p.at))) : p.shape === 'alu' || p.shape === 'mux' ? outlines(slantD(p, ...px(p.at))) : undefined,
          })),
        })
      }
    }
  }
}
fs.mkdirSync(OUT, { recursive: true })
const have = new Set(fs.readdirSync(OUT).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)))
const missing = [...drawings.values()].filter((d) => process.argv.includes('--again') || !have.has(d.key))
if (!arg('--only')) for (const k of have) if (!used.has(k)) console.log(`no figure uses ${k}.webp any more`)
if (process.argv.includes('--list')) console.log(Object.entries([...drawings.keys()].reduce((n, k) => ({ ...n, [used.get(k)]: (n[used.get(k)] ?? 0) + 1 }), {})).map((x) => x.join(' ')).join('\n'))
console.log(`${drawings.size} drawings, ${missing.length} without a picture`)
if (process.argv.includes('--check')) process.exit(missing.length ? 1 : 0)
if (missing.length) {
  const job = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'coa-')), 'drawings.json')
  fs.writeFileSync(job, JSON.stringify(missing))
  const p = spawn(arg('--python') ?? 'python3', [path.join(ROOT, 'scripts/coa/parts/bench.py'), job, OUT], { stdio: ['ignore', 'ignore', 'inherit'] })
  const code = await new Promise((done) => p.on('exit', done))
  if (code) process.exit(code)
}
const all = {}
for (const f of fs.readdirSync(OUT).filter((f) => f.endsWith('.webp')).sort()) {
  const [shape, how] = f.slice(0, -5).split('-')
  ;(all[shape] ??= []).push(how)
}
fs.writeFileSync(path.join(ROOT, 'client/src/motion/computer/panels/shots.gen.ts'), `/* Written by scripts/coa/boards.mjs: the drawings that have a rendered picture in public/coa/boards. */\nexport const SHOTS: Record<string, string[]> = {\n${Object.entries(all).map(([k, v]) => `  '${k}': [${v.map((h) => `'${h}'`).join(', ')}],\n`).join('')}}\n`)
