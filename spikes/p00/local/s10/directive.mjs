import { instrument } from '../s1/spike.mjs'
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-wasmfile-release-sync'
const Q = await newQuickJSWASMModuleFromVariant(variant)
const run = (c) => { const vm = Q.newContext(); const r = vm.evalCode('var __ev=[];function __r(i){__ev.push(i)}\n' + c); const out = r.error ? vm.dump(r.error).name : 'ran'; (r.error || r.value).dispose(); vm.dispose(); return out }
const src = '"use strict";\nundeclared = 1;'
console.log({ plain: run(src), instrumented: run(instrument(src).code), code: instrument(src).code.split('\n').slice(0, 3) })
const fsrc = 'function f(){ "use strict"; undeclared2 = 1 } f();'
console.log({ fnPlain: run(fsrc), fnInstrumented: run(instrument(fsrc).code) })
