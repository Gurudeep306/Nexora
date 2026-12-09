/*
  HTTP's own words, drawn as they are on the wire: the standard reason
  phrases of RFC 9110 §15 (they are protocol text, not translated), and the
  path of a URL for a request's chip.
*/

/** RFC 9110 §15: the reason phrases of the status codes the course meets. */
export const REASONS: Readonly<Record<number, string>> = {
  100: 'Continue', 101: 'Switching Protocols',
  200: 'OK', 201: 'Created', 202: 'Accepted', 203: 'Non-Authoritative Information', 204: 'No Content', 205: 'Reset Content', 206: 'Partial Content',
  300: 'Multiple Choices', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified', 307: 'Temporary Redirect', 308: 'Permanent Redirect',
  400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 406: 'Not Acceptable', 408: 'Request Timeout',
  409: 'Conflict', 410: 'Gone', 411: 'Length Required', 412: 'Precondition Failed', 413: 'Content Too Large', 414: 'URI Too Long', 415: 'Unsupported Media Type',
  422: 'Unprocessable Content', 428: 'Precondition Required', 429: 'Too Many Requests',
  500: 'Internal Server Error', 501: 'Not Implemented', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout',
}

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
