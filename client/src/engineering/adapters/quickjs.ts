/*
  Adapter: QuickJS compiled to WebAssembly, through quickjs-emscripten-core
  and the plain (sync) release build @jitl/quickjs-wasmfile-release-sync
  (MIT, pinned; TECH.md §4; never the asyncify build, RISKS.md R5). jsrun's
  host talks to the engine only through the small interface below: values
  cross as JSON text, so no library handle ever leaves this file.

  The WebAssembly module loads once per worker. If a runtime aborts while
  being freed (QuickJS's teardown assertion when a program leaves reference
  cycles, found in P00), the module is dropped and the next run loads a fresh
  one, so one bad run never breaks the next (RISKS.md R5).
*/

export type VmOutcome = { ok: true; value?: unknown } | { ok: false; error: { name: string; message: string } }

export interface JsVm {
  /** a classic script, or an ES module (whose imports go through the module loader) */
  evaluate(code: string, filename: string, module: boolean): VmOutcome
  /** calls a global function with JSON-able arguments; its result comes back as JSON-able data */
  callGlobal(name: string, ...args: (string | number)[]): VmOutcome
  /** a host function the engine can call; it receives the arguments as plain values */
  defineFunction(name: string, fn: (...args: unknown[]) => string | number | boolean | void): void
  /** a host function that reports a promise's state: 'pending', 'fulfilled' or 'rejected' */
  definePromiseState(name: string): void
  /** runs one job from the engine's job queue (one microtask) */
  runJob(): VmOutcome & { ran: boolean }
  hasPendingJob(): boolean
  /** called regularly while code runs; returning true stops it with an error the code cannot catch */
  setInterrupt(fn: () => boolean): void
  setModules(load: (name: string) => string | null, normalize: (base: string, name: string) => string): void
  dispose(): void
}

export interface VmLimits {
  memoryBytes: number
  stackBytes: number
}

// oxlint-disable-next-line typescript/no-explicit-any -- the library's module object, kept inside this file
let modulePromise: Promise<any> | null = null

async function quickjs() {
  if (!modulePromise) {
    modulePromise = (async () => {
      const [{ newQuickJSWASMModuleFromVariant }, variant] = await Promise.all([import('quickjs-emscripten-core'), import('@jitl/quickjs-wasmfile-release-sync')])
      return newQuickJSWASMModuleFromVariant(variant.default)
    })()
  }
  return modulePromise
}

export async function createVm({ memoryBytes, stackBytes }: VmLimits): Promise<JsVm> {
  const Q = await quickjs()
  const rt = Q.newRuntime()
  rt.setMemoryLimit(memoryBytes)
  rt.setMaxStackSize(stackBytes)
  const vm = rt.newContext()

  // oxlint-disable-next-line typescript/no-explicit-any -- library handles stay inside this file
  const outcome = (r: any): VmOutcome => {
    if (r.error) {
      const e = vm.dump(r.error)
      if (r.error.alive) r.error.dispose()
      return { ok: false, error: { name: String(e?.name ?? 'Error'), message: String(e?.message ?? e) } }
    }
    const value = vm.dump(r.value)
    if (r.value.alive) r.value.dispose()
    return { ok: true, value }
  }

  return {
    evaluate(code, filename, module) {
      return outcome(vm.evalCode(code, filename, { type: module ? 'module' : 'global', strict: false }))
    },
    callGlobal(name, ...args) {
      const fn = vm.getProp(vm.global, name)
      const handles = args.map((a) => (typeof a === 'number' ? vm.newNumber(a) : vm.newString(a)))
      try {
        return outcome(vm.callFunction(fn, vm.undefined, ...handles))
      } finally {
        fn.dispose()
        for (const h of handles) h.dispose()
      }
    },
    defineFunction(name, fn) {
      const h = vm.newFunction(name, (...args: unknown[]) => {
        // oxlint-disable-next-line typescript/no-explicit-any -- library handles
        const out = fn(...args.map((a: any) => vm.dump(a)))
        if (out === undefined) return vm.undefined
        if (typeof out === 'number') return vm.newNumber(out)
        if (typeof out === 'boolean') return out ? vm.true : vm.false
        return vm.newString(out)
      })
      vm.setProp(vm.global, name, h)
      h.dispose()
    },
    definePromiseState(name) {
      // oxlint-disable-next-line typescript/no-explicit-any -- library handles
      const h = vm.newFunction(name, (p: any) => {
        const st = vm.getPromiseState(p)
        if (st.type === 'fulfilled') st.value.dispose()
        if (st.type === 'rejected') st.error.dispose()
        return vm.newString(st.type === 'fulfilled' && st.notAPromise ? 'fulfilled' : st.type)
      })
      vm.setProp(vm.global, name, h)
      h.dispose()
    },
    runJob() {
      const r = rt.executePendingJobs(1)
      if (r.error) {
        const e = r.error.context.dump(r.error)
        r.error.dispose()
        return { ok: false, ran: true, error: { name: String(e?.name ?? 'Error'), message: String(e?.message ?? e) } }
      }
      const ran = (r.value ?? 0) > 0
      return { ok: true, ran }
    },
    hasPendingJob: () => rt.hasPendingJob(),
    setInterrupt(fn) {
      rt.setInterruptHandler(() => fn())
    },
    setModules(load, normalize) {
      rt.setModuleLoader(
        (name: string) => {
          const src = load(name)
          return src === null ? { error: new Error(`module "${name}" is not available: jsrun serves the lesson's own files and nexora:* modules`) } : src
        },
        (base: string, name: string) => normalize(base, name),
      )
    },
    dispose() {
      try {
        vm.dispose()
        rt.dispose()
      } catch {
        // QuickJS's teardown assertion (cycles left by the program): drop this module and load a fresh one next time.
        modulePromise = null
      }
    },
  }
}
