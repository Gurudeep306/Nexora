/* Compiles and runs every C program of the predicted questions and compares
   what it prints with the answer. Used by build.mjs --verify and try.mjs. */
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

/** @param {{ id: string, src: string, out: string }[]} runs */
export function verifyC(runs) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pred-c-'))
  const bad = []
  for (const x of runs) {
    const c = path.join(dir, 'a.c')
    fs.writeFileSync(c, x.src)
    const cc = spawnSync('gcc', ['-std=c11', '-w', '-O0', '-fsanitize=undefined', '-fno-sanitize-recover', '-o', path.join(dir, 'a'), c], { encoding: 'utf8' })
    if (cc.status) { bad.push(`${x.id}: does not compile: ${cc.stderr.slice(0, 200)}`); continue }
    try {
      const got = execFileSync(path.join(dir, 'a'), { encoding: 'utf8', timeout: 5000 })
      if (got.trim() !== x.out.trim()) bad.push(`${x.id}: printed ${JSON.stringify(got)}, the key says ${JSON.stringify(x.out)}`)
    } catch (e) { bad.push(`${x.id}: ${String(e.message).slice(0, 200)}`) }
  }
  fs.rmSync(dir, { recursive: true, force: true })
  return bad
}
