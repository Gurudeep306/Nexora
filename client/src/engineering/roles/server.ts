/*
  Be the server (FEATURES.md 15, phase P40): the learner builds each response
  in a panel, and the Nexora Browser takes it exactly as it takes a Sandbox
  app's (CONTRACTS.md C3): cookies are stored, the cache decides, redirects
  are followed. Pure of React; the panel is ResponseBuilder.tsx.

  The learner may send any response the protocol allows, a wrong one too:
  that is the lesson. `hints` names what a real server would usually add (a
  Location on a redirect, a Content-Type on a body), as message ids, and
  never stops the answer from going.
*/
import type { Asking, BrowserAction } from '../engines/browser/core/browser.ts'
import { byCode } from '../engines/map/core/types.ts'

export interface ResponseDraft {
  status: number
  headers: [string, string][]
  body: string
}

/** The status codes the panel offers first; any code from 100 to 599 can be typed. */
export const STATUS_CHOICES = [200, 201, 204, 301, 302, 303, 304, 307, 308, 400, 401, 403, 404, 405, 409, 429, 500, 503] as const

/** Starting points, each a complete, valid response the learner then changes. */
export const PRESETS = ['page', 'redirect', 'cookie', 'cache', 'not-found', 'error'] as const
export type Preset = (typeof PRESETS)[number]

const HTML: [string, string] = ['Content-Type', 'text/html; charset=utf-8']
const TEXT: [string, string] = ['Content-Type', 'text/plain; charset=utf-8']

/** A preset for the waiting request: a page, a redirect home, a cookie, a cached page, a 404 or a 500. */
export function preset(p: Preset): ResponseDraft {
  switch (p) {
    case 'page':
      return { status: 200, headers: [HTML], body: '<h1>Hello</h1>' }
    case 'redirect':
      return { status: 303, headers: [['Location', '/']], body: '' }
    case 'cookie':
      return { status: 200, headers: [HTML, ['Set-Cookie', 'sid=1; Path=/; HttpOnly; SameSite=Lax']], body: '<p>Signed in</p>' }
    case 'cache':
      return { status: 200, headers: [HTML, ['Cache-Control', 'max-age=60']], body: '<p>Fresh for a minute</p>' }
    case 'not-found':
      return { status: 404, headers: [TEXT], body: 'Not found' }
    case 'error':
      return { status: 500, headers: [TEXT], body: 'Something broke' }
  }
}

/** The answer as the Browser model's action (the learner's choice, recorded in the RunRecord). */
export function respondAction(d: ResponseDraft): BrowserAction {
  return { type: 'respond', status: d.status, headers: d.headers.filter(([n]) => n.trim() !== '').map(([n, v]) => [n.trim(), v]), body: d.body }
}

const header = (d: { headers: [string, string][] }, name: string) => d.headers.find(([n]) => n.toLowerCase() === name.toLowerCase())?.[1]

/** A header name is a token (RFC 9110 §5.1): the browser refuses an answer with any other. */
export const validName = (n: string) => /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(n)

/** What a real server would usually do differently; message ids under eng.ui.role.hint.*. */
export function hints(d: ResponseDraft, asking: Asking | null): string[] {
  const out: string[] = []
  if (!Number.isInteger(d.status) || d.status < 100 || d.status > 599) out.push('eng.ui.role.hint.status')
  if (d.headers.some(([n]) => n.trim() !== '' && !validName(n.trim()))) out.push('eng.ui.role.hint.name')
  const redirect = [301, 302, 303, 307, 308].includes(d.status)
  if (redirect && !header(d, 'Location')) out.push('eng.ui.role.hint.location')
  if ((d.status === 204 || d.status === 304) && d.body !== '') out.push('eng.ui.role.hint.no-body')
  if (d.body !== '' && !header(d, 'Content-Type')) out.push('eng.ui.role.hint.type')
  if (asking?.method === 'HEAD' && d.body !== '') out.push('eng.ui.role.hint.head')
  return out
}

/** The waiting request, read for the panel: its path, its cookies and a form's fields. */
export function readRequest(a: Asking): { method: string; path: string; cookies: [string, string][]; fields: [string, string][]; headers: [string, string][]; body: string } {
  const u = new URL(a.url)
  const cookies: [string, string][] = []
  for (const [n, v] of a.headers)
    if (n.toLowerCase() === 'cookie')
      for (const part of v.split(';')) {
        const i = part.indexOf('=')
        if (i > 0) cookies.push([part.slice(0, i).trim(), part.slice(i + 1).trim()])
      }
  const type = header(a, 'Content-Type') ?? ''
  const fields: [string, string][] = type.startsWith('application/x-www-form-urlencoded') ? [...new URLSearchParams(a.body)] : []
  return { method: a.method, path: u.pathname + u.search, cookies: cookies.sort((x, y) => byCode(x[0], y[0])), fields, headers: a.headers, body: a.body }
}
