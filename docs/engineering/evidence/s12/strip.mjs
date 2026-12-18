import fs from 'node:fs'
import ts from 'typescript'
import { transform as sucrase } from 'sucrase'
import blank from 'ts-blank-space'
import * as esbuild from 'esbuild-wasm'
import amaro from 'amaro'
await esbuild.initialize({})
export const tools = {
  'typescript transpileModule': async (s) => ts.transpileModule(s, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: false } }).outputText,
  'sucrase': async (s) => sucrase(s, { transforms: ['typescript'], disableESTransforms: true, keepUnusedImports: false }).code,
  'ts-blank-space': async (s) => blank(s),
  'esbuild-wasm': async (s) => (await esbuild.transform(s, { loader: 'ts', target: 'es2022' })).code,
  'amaro (strip-only)': async (s) => amaro.transformSync(s, { mode: 'strip-only' }).code,
  'amaro (transform)': async (s) => amaro.transformSync(s, { mode: 'transform', sourceMap: false }).code,
}
const run = (js, name) => { fs.writeFileSync(new URL('./out.mjs', import.meta.url), js); try { return import('./out.mjs?' + name + Math.random()).then(() => 'no throw', (e) => (e.stack.match(/out\.mjs[^:]*:(\d+)/) || [])[1]) } catch (e) { return e.message } }
for (const file of ['sample.ts', 'erasable.ts']) {
  const src = fs.readFileSync(file, 'utf8')
  console.log('\n==', file, src.split('\n').length, 'lines')
  for (const [name, f] of Object.entries(tools)) {
    let out
    try { out = await f(src) } catch (e) { console.log(name.padEnd(28), 'FAILS:', String(e.message).split('\n')[0].slice(0, 110)); continue }
    const line = await run(out, name.replace(/\W/g, ''))
    // every source line that keeps code: same text start on the same line?
    const a = src.split('\n'), b = out.split('\n')
    let moved = 0
    a.forEach((l, i) => { const k = l.trim().match(/^(return|const|for|free|slot|this|lot|console|throw)\b/); if (k && !(b[i] || '').includes(k[1])) moved++ })
    const t0 = performance.now(); for (let i = 0; i < 50; i++) await f(src); const ms = (performance.now() - t0) / 50
    console.log(name.padEnd(28), 'out lines', String(b.length).padEnd(4), 'error at line', String(line).padEnd(4), 'code lines moved', moved, ' ', ms.toFixed(2), 'ms')
  }
}
process.exit(0)
