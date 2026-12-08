// S1 spike (throwaway): QuickJS plain (sync) build + batched step recording.
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-wasmfile-release-sync'
import * as acorn from 'acorn'
import { generate } from 'astring'

/** Insert __r(id, line, a, b) before every statement; ids index a table on the host. */
export function instrument(src) {
  const ast = acorn.parse(src, { ecmaVersion: 2023, locations: true })
  let next = 0
  const table = []
  const rec = (node) => {
    const id = next++
    table.push(node.loc.start.line)
    return { type: 'ExpressionStatement', expression: { type: 'CallExpression', callee: { type: 'Identifier', name: '__r' }, arguments: [{ type: 'Literal', value: id }], optional: false } }
  }
  const walk = (node) => {
    if (!node || typeof node !== 'object') return
    for (const key of Object.keys(node)) {
      const v = node[key]
      if (Array.isArray(v) && (node.type === 'Program' || node.type === 'BlockStatement') && key === 'body') {
        node[key] = v.flatMap((st) => (st.type === 'FunctionDeclaration' || st.directive ? [st] : [rec(st), st])) // a directive ("use strict") must stay first
        node[key].forEach(walk)
      } else if (v && typeof v.type === 'string') walk(v)
      else if (Array.isArray(v)) v.forEach(walk)
    }
  }
  walk(ast)
  return { code: generate(ast), table }
}

const PRELUDE = `
var __ev = [];
function __r(id) { __ev.push(id); }
function __take() { var out = __ev.join(','); __ev = []; return out; }
`
const PRELUDE_CROSS = `function __r(id) { __host(id); }`
// Each step also captures three values (what a real recording keeps: the variables in view).
const PRELUDE_RICH = `
var __ev = [];
function __r(id) { __ev.push(id, typeof i === 'number' ? i : 0, typeof j === 'number' ? j : 0, typeof swaps === 'number' ? swaps : 0); }
function __take() { var out = __ev.join(','); __ev = []; return out; }
`

export const PROGRAM = `
var a = [];
for (var k = 0; k < 86; k++) a.push((k * 7919) % 101);
var swaps = 0;
for (var i = 0; i < a.length; i++) {
  for (var j = 0; j + 1 < a.length - i; j++) {
    if (a[j] > a[j + 1]) {
      var t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
      swaps++;
    }
  }
}
`

/** Run once; returns { steps, ms, batches }. mode: 'batched' | 'crossing'. */
export async function run(mode = 'batched', batchEvery = 2000) {
  const QuickJS = await newQuickJSWASMModuleFromVariant(variant)
  const { code } = instrument(PROGRAM)
  const rt = QuickJS.newRuntime()
  const vm = rt.newContext()
  let steps = 0
  let batches = 0
  const t0 = performance.now()
  if (mode === 'crossing') {
    const host = vm.newFunction('__host', () => { steps++ })
    vm.setProp(vm.global, '__host', host)
    host.dispose()
    vm.unwrapResult(vm.evalCode(PRELUDE_CROSS)).dispose()
    vm.unwrapResult(vm.evalCode(code)).dispose()
  } else {
    // The engine fills its own array; the host takes it in batches (here: when a
    // batch is due, via the interrupt handler's cheap check, and at the end).
    vm.unwrapResult(vm.evalCode(mode === 'rich' ? PRELUDE_RICH : PRELUDE)).dispose()
    vm.unwrapResult(vm.evalCode(code)).dispose()
    const take = () => {
      const h = vm.unwrapResult(vm.evalCode('__take()'))
      const s = vm.getString(h)
      h.dispose()
      if (s) { steps += s.split(',').length / (mode === 'rich' ? 4 : 1); batches++ }
    }
    take()
  }
  const ms = performance.now() - t0
  vm.dispose(); rt.dispose()
  return { steps, ms, batches }
}

/** Engine start-up alone (module + runtime + context). */
export async function startup() {
  const t0 = performance.now()
  const QuickJS = await newQuickJSWASMModuleFromVariant(variant)
  const rt = QuickJS.newRuntime(); const vm = rt.newContext()
  const ms = performance.now() - t0
  vm.dispose(); rt.dispose()
  return ms
}
