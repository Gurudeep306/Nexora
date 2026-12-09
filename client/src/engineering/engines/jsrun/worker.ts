/*
  jsrun's Web Worker (ENGINES.md §5): the engine runs here, never on the
  page's own thread, so a long program cannot freeze the page, and the page
  can always stop it by ending the Worker.
*/
import { serveJsRun } from './worker-main.ts'
import type { FromWorker, ToWorker } from './protocol.ts'

const scope = self as unknown as { postMessage(m: FromWorker): void; onmessage: ((e: MessageEvent<ToWorker>) => void) | null }
const handle = serveJsRun({ post: (m) => scope.postMessage(m) })
let chain = Promise.resolve()
scope.onmessage = (e) => {
  // one message at a time, in order
  chain = chain.then(() => handle(e.data))
}
