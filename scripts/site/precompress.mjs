#!/usr/bin/env node
/*
  Compress the built site once, at its best (docs/ops/SPEED.md):

    node scripts/site/precompress.mjs [client/dist]

  Writes <file>.br next to every script, stylesheet, JSON, SVG, WebAssembly
  and data file in dist/assets that is worth it; src/static-assets.js sends them. The
  deploy runs it after the build, so the small server never compresses a file
  for each visitor. Safe to run again: files already done are skipped.
*/
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { brotliCompress, constants as z } from 'node:zlib'
import { pathToFileURL } from 'node:url'

const brotli = promisify(brotliCompress)
const MIN = 700 // smaller than this, the saving is lost in the headers
const HUGE = 1.5 * 1024 * 1024 // the editor's workers and grammars: best quality takes many seconds each

export async function precompress(dist) {
  const dir = join(dist, 'assets')
  const names = await readdir(dir)
  const have = new Set(names)
  const todo = names.filter((n) => /\.(m?js|css|json|svg|wasm|data)$/.test(n) && !have.has(`${n}.br`))
  const sum = { files: 0, from: 0, to: 0 }
  const worker = async () => {
    for (let n = todo.pop(); n; n = todo.pop()) {
      const raw = await readFile(join(dir, n))
      if (raw.length < MIN) continue
      const small = await brotli(raw, {
        params: {
          [z.BROTLI_PARAM_QUALITY]: raw.length > HUGE ? 9 : 11,
          [z.BROTLI_PARAM_LGWIN]: 22,
          [z.BROTLI_PARAM_SIZE_HINT]: raw.length,
          [z.BROTLI_PARAM_MODE]: /\.(wasm|data)$/.test(n) ? z.BROTLI_MODE_GENERIC : z.BROTLI_MODE_TEXT,
        },
      })
      if (small.length >= raw.length * 0.95) continue
      await writeFile(join(dir, `${n}.br`), small)
      sum.files++
      sum.from += raw.length
      sum.to += small.length
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, worker))
  return sum
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const s = await precompress(process.argv[2] || 'client/dist')
  const mb = (n) => (n / 1048576).toFixed(1)
  console.log(`compressed ${s.files} files: ${mb(s.from)} MB → ${mb(s.to)} MB`)
}
