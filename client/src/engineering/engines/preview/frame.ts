/*
  Binds the preview to a real <iframe> (ENGINES.md §9): the frame is
  sandboxed with scripts allowed and no shared origin, and only messages
  from that frame's own window are answered.
*/
import { isFrameMessage, previewHost } from './bridge.ts'

/** the only sandbox flag: scripts run, but the frame's origin stays opaque (never allow-same-origin) */
export const FRAME_SANDBOX = 'allow-scripts'

export function mountPreview(frame: HTMLIFrameElement, host: ReturnType<typeof previewHost>, onDocument?: (doc: string) => void): () => void {
  frame.setAttribute('sandbox', FRAME_SANDBOX)
  frame.setAttribute('referrerpolicy', 'no-referrer')
  const show = (doc: string) => {
    frame.srcdoc = doc
    onDocument?.(doc)
  }
  const onMessage = async (e: MessageEvent) => {
    // a sandboxed frame's messages come from its own window, with the opaque origin "null"
    if (e.source !== frame.contentWindow || e.origin !== 'null' || !isFrameMessage(e.data)) return
    const out = await host.handle(e.data)
    if (out.reply) frame.contentWindow?.postMessage(out.reply, '*')
    if (out.document) show(out.document)
  }
  window.addEventListener('message', onMessage)
  show(host.current())
  return () => window.removeEventListener('message', onMessage)
}
