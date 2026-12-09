/*
  What runs inside jsrun's Worker: one engine per Worker, driven by
  messages. Kept apart from worker.ts so tests can call it directly.
*/
import { jsrun } from './host.ts'
import type { ToWorker, WorkerPort } from './protocol.ts'

export function serveJsRun(port: WorkerPort): (message: ToWorker) => Promise<void> {
  const engine = jsrun({ onEvents: (events) => port.post({ type: 'events', events }) })
  return async (message) => {
    try {
      if (message.type === 'start') {
        await engine.start(message.record)
        port.post({ type: 'started' })
      } else if (message.type === 'act') {
        await engine.act(message.action)
        port.post({ type: 'acted', id: message.id })
      }
    } catch (e) {
      port.post({ type: 'failed', message: e instanceof Error ? e.message : String(e) })
    }
  }
}
