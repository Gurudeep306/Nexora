/*
  The Sandbox (ENGINES.md §1): a lesson's server app, running in jsrun with
  every step recorded, answering as a SiteHandler (CONTRACTS.md C3).

    const app = await Sandbox.app({ files: { 'server.js': src, 'pages.js': … }, entry: 'server.js', seed: 1 })
    const res = await app.handler(request)     // HttpRequest → HttpResponse, exact bytes
    app.events()                               // everything the server did (an Engine's events, C2)
    await app.setFile('server.js', newSrc)     // the learner's edit: the server restarts with it
    app.stop()

  Each request is one task in jsrun: the framework's __dispatch (server.js,
  loaded as the host module nexora:server) routes it through the app's
  middleware and handler and emits http.request … http.response. A handler
  that runs past the step limit is stopped and the request gets 503; the
  limit.hit event says why. The app has no network: jsrun offers no fetch,
  sockets or files.
*/
import type { EngineEvent, HttpRequest, HttpResponse, RunRecord, SiteHandler } from '../../contracts.ts'
import { base64 } from '../core/canonical.ts'
import { jsrun, JSRUN_VERSION } from '../jsrun/host.ts'
import { JsRun, type JsRunHandle, type WorkerLike } from '../jsrun/client.ts'

export const SANDBOX_VERSION = '1.0.0'

export interface SandboxOptions {
  files: Record<string, string>
  entry: string
  seed?: number
  /** steps one request may take (default 50,000) */
  maxSteps?: number
  maxMs?: number
}

/** What the Sandbox needs from jsrun: the Engine contract (the direct host, or the Worker client wrapped as one). */
export interface Runner {
  start(record: RunRecord): Promise<void>
  act(action: unknown): Promise<EngineEvent[]>
  events(): readonly EngineEvent[]
  stop(): void
}

export interface SandboxApp {
  handler: SiteHandler
  events(): readonly EngineEvent[]
  setFile(name: string, source: string): Promise<void>
  stop(): void
  /** the record that replays this app's run exactly */
  record(): RunRecord
}

/** jsrun in its Web Worker, as a Runner: the page never runs the app's code on its own thread. */
export function workerRunner(makeWorker?: () => WorkerLike): Runner {
  let handle: JsRunHandle | null = null
  return {
    async start(record) {
      handle = JsRun.startRecord(record, makeWorker)
      await handle.done
    },
    async act(action) {
      if (!handle) throw new Error('sandbox: the runner has not started')
      return handle.act(action)
    },
    events: () => (handle ? handle.events() : []),
    stop() {
      handle?.stop()
      handle = null
    },
  }
}

/** The page uses the Worker; Node (tests, the lab server) runs jsrun directly. */
const defaultRunner = (): Runner => (typeof Worker === 'function' ? workerRunner() : jsrun())

function b64decode(s: string): Uint8Array {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  const clean = s.replace(/=+$/, '')
  const out: number[] = []
  let buf = 0
  let bits = 0
  for (const ch of clean) {
    buf = (buf << 6) | A.indexOf(ch)
    bits += 6
    if (bits >= 8) {
      bits -= 8
      out.push((buf >> bits) & 255)
    }
  }
  return new Uint8Array(out)
}

/** The framework's source, loaded once (Vite serves it as text; Node callers pass it in). */
async function frameworkSource(): Promise<string> {
  const m = await import('./server.js?raw')
  return m.default as string
}

export const Sandbox = {
  async app(options: SandboxOptions, extra: { serverSource?: string; runner?: () => Runner } = {}): Promise<SandboxApp> {
    const serverSource = extra.serverSource ?? (await frameworkSource())
    const makeRunner = extra.runner ?? defaultRunner
    const files = { ...options.files }
    let runner: Runner = makeRunner()
    const record = (): RunRecord => ({
      engine: 'sandbox',
      engineVersion: `${SANDBOX_VERSION}+jsrun-${JSRUN_VERSION}`,
      seed: options.seed ?? 1,
      inputs: { files: { ...files }, entry: options.entry, hostModules: { 'nexora:server': serverSource } },
      knobs: { maxSteps: options.maxSteps ?? 50_000, maxMs: options.maxMs ?? 2_000, budgetPerAction: true },
      actions: [],
    })
    const boot = async () => {
      await runner.start({ ...record(), engine: 'jsrun' })
    }
    await boot()

    const handler: SiteHandler = async (req: HttpRequest): Promise<HttpResponse> => {
      const request = { method: req.method, url: req.url, headers: req.headers, body: base64(req.body) }
      const events = await runner.act({ type: 'call', module: 'nexora:server', export: '__dispatch', args: [request] })
      const res = events.find((e) => e.kind === 'http.response')
      if (!res) {
        // Stopped (limit.hit) or never answered: a 503 with no body; the events say why.
        return { status: 503, headers: [['Content-Length', '0']], body: new Uint8Array(0) }
      }
      const d = res.data as { status: number; headers: [string, string][]; raw: string }
      return { status: d.status, headers: d.headers.map(([n, v]) => [n, v] as [string, string]), body: b64decode(d.raw) }
    }

    return {
      handler,
      events: () => runner.events(),
      async setFile(name, source) {
        files[name] = source
        runner.stop()
        runner = makeRunner()
        await boot()
      },
      stop: () => runner.stop(),
      record,
    }
  },
}
