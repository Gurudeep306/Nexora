/*
  HTTP's own words, drawn as they are on the wire: a status with its standard
  reason phrase (RFC 9110 §15, kept with the Browser model as protocol text,
  not translated), and the path or host of a URL for a request's chip.
*/
import { REASONS } from '../engines/browser/core/reasons.ts'

export { REASONS }


/** "200 OK"; a code without a standard phrase is shown alone. */
export function statusText(status: number, reason?: string): string {
  const r = reason || REASONS[status]
  return r ? `${status} ${r}` : String(status)
}

/** The path and query of a URL ("/orders?x=1"); the text itself when it is not absolute. */
export function pathOf(url: string): string {
  const m = /^[a-z][a-z0-9+.-]*:\/\/[^/?#]*([^#]*)/i.exec(url)
  if (!m) return url
  return m[1] || '/'
}

/** The host of an absolute URL ("shop.example"), or ''. */
export function hostOf(url: string): string {
  const m = /^[a-z][a-z0-9+.-]*:\/\/(?:[^@/?#]*@)?([^:/?#]*)/i.exec(url)
  return m ? m[1].toLowerCase() : ''
}
