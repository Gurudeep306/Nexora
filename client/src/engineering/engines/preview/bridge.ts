/*
  App preview (ENGINES.md §9): a learner's product, its pages and its server,
  running together.

  - The pages run in a sandboxed frame with scripts allowed but no shared
    origin (`sandbox="allow-scripts"`, never `allow-same-origin`), so its
    origin is opaque ("null"): it cannot read the site's cookies, storage or
    pages. A content security policy in the frame also forbids every network
    connection of its own.
  - The page's `fetch`, its links and its forms are passed by message to the
    host, which runs them through the Nexora Browser model (P05) to the
    learner's Sandbox server (P04). So the Wire, Server and Data views see
    the whole product working, and the page sees real HTTP answers.

  This file is the logic of both sides, without the DOM: the project's site
  (its pages and its server as one SiteHandler), the frame's document (the
  page with its scripts and styles inlined and the bridge script first), and
  the host's answer to each message. frame.ts binds it to a real <iframe>.
*/
import type { HttpRequest, HttpResponse, SiteHandler } from '../../contracts.ts'

/** A learner's product: `public/…` files are its pages and assets; the rest is its server (entry `server.js`). */
export interface Project {
  files: Record<string, string>
}

const enc = new TextEncoder()

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8',
  svg: 'image/svg+xml',
  txt: 'text/plain; charset=utf-8',
}
export const typeOf = (path: string) => TYPES[path.split('.').pop()!.toLowerCase()] ?? 'application/octet-stream'

/** the public file a GET for this path serves, if any ("/" serves index.html) */
export function publicFile(project: Project, path: string): string | null {
  const clean = decodeURIComponent(path.split('?')[0]).replace(/\/+$/, '')
  for (const candidate of [`public${clean}`, `public${clean}/index.html`, clean === '' ? 'public/index.html' : '']) {
    if (candidate && !candidate.includes('..') && candidate in project.files) return candidate
  }
  return null
}

/** The product as one site: GET and HEAD of a public file serve it; everything else goes to the server. */
export function projectSite(project: Project, server: SiteHandler): SiteHandler {
  return async (req: HttpRequest): Promise<HttpResponse> => {
    const path = new URL(req.url).pathname
    const file = (req.method === 'GET' || req.method === 'HEAD') && publicFile(project, path)
    if (file) {
      const body = enc.encode(project.files[file])
      return { status: 200, headers: [['Content-Type', typeOf(file)], ['Content-Length', String(body.length)]], body: req.method === 'HEAD' ? new Uint8Array() : body }
    }
    return server(req)
  }
}

// ---------------------------------------------------------------- the frame's document

/** No network of its own: scripts and styles only inline, images only as data URLs, no connections, no frames, no form posts. */
// not-shown: a Content-Security-Policy header value
export const FRAME_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; form-action 'none'; frame-src 'none'; base-uri 'none'"

/**
  The script that runs first in the frame: it replaces fetch with a message
  to the host, and turns link clicks and form submissions into messages, so
  nothing leaves the frame except through the host.
*/
export function bridgeScript(base: string): string {
  // not-shown: program text injected into the frame, not words for a reader
  return `(() => {
  const BASE = ${JSON.stringify(base)};
  const pending = new Map();
  let next = 1;
  addEventListener('message', (e) => {
    if (e.source !== parent) return;
    const m = e.data;
    if (!m || m.type !== 'nexora-fetch-result') return;
    const p = pending.get(m.id);
    if (!p) return;
    pending.delete(m.id);
    if (m.status === 0) return p.reject(new TypeError('Failed to fetch'));
    const empty = m.status === 204 || m.status === 304 || p.method === 'HEAD';
    p.resolve(new Response(empty ? null : m.body, { status: m.status, headers: m.headers }));
  });
  const text = async (body) => {
    if (body == null) return '';
    if (typeof body === 'string') return body;
    if (body instanceof URLSearchParams) return body.toString();
    if (body instanceof Blob) return await body.text();
    if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) return new TextDecoder().decode(body);
    if (body instanceof FormData) return new URLSearchParams([...body.entries()].map(([k, v]) => [k, String(v)])).toString();
    return String(body);
  };
  window.fetch = async (input, init = {}) => {
    const isReq = typeof Request === 'function' && input instanceof Request;
    const url = new URL(isReq ? input.url : String(input), BASE).href;
    const method = String(init.method || (isReq ? input.method : 'GET')).toUpperCase();
    const headers = [...new Headers(init.headers || (isReq ? input.headers : undefined)).entries()];
    if (init.body instanceof URLSearchParams && !headers.some(([n]) => n === 'content-type')) headers.push(['content-type', 'application/x-www-form-urlencoded;charset=UTF-8']);
    const body = await text(init.body !== undefined ? init.body : isReq ? await input.text() : null);
    const id = next++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject, method });
      parent.postMessage({ type: 'nexora-fetch', id, url, method, headers, body, credentials: init.credentials || 'same-origin' }, '*');
    });
  };
  // links and forms: after the page's own handlers (bubbling to window), and only if the page did not handle them itself
  addEventListener('click', (e) => {
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!a || e.defaultPrevented || e.button !== 0) return;
    e.preventDefault();
    parent.postMessage({ type: 'nexora-navigate', url: new URL(a.getAttribute('href'), BASE).href }, '*');
  });
  addEventListener('submit', (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement) || e.defaultPrevented) return;
    e.preventDefault();
    const index = [...document.forms].indexOf(form);
    const values = {};
    for (const [k, v] of new FormData(form, e.submitter || undefined).entries()) values[k] = String(v);
    parent.postMessage({ type: 'nexora-submit', index, values, button: e.submitter && e.submitter.name ? e.submitter.name : null }, '*');
  });
})();`
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
/** text safe inside <script> or <style>: a closing tag in the text must not end the element */
const inlineSafe = (s: string, tag: 'script' | 'style') => s.replace(new RegExp(`</${tag}`, 'gi'), `<\\/${tag}`)

/**
  The frame's document for a page: the CSP and the bridge first, the page's
  own scripts and stylesheets (files of the project) inlined where they were,
  everything else left as written.
*/
export function frameDocument(html: string, pageUrl: string, project: Project): string {
  const fileFor = (ref: string): string | null => {
    try {
      const u = new URL(ref, pageUrl)
      if (u.origin !== new URL(pageUrl).origin) return null
      return publicFile(project, u.pathname)
    } catch {
      return null
    }
  }
  let body = html
    .replace(/<script\b([^>]*)\bsrc\s*=\s*(["']?)([^"'\s>]+)\2([^>]*)>\s*<\/script>/gi, (_m: string, a: string, _q: string, src: string, b: string) => {
      const f = fileFor(src)
      // not-shown: an HTML comment in the frame's source, for a developer
      if (!f) return `<!-- not loaded in the preview: ${escapeHtml(src)} -->`
      const module = /type\s*=\s*["']?module/i.test(a + b) ? ' type="module"' : ''
      return `<script${module}>${inlineSafe(project.files[f], 'script')}</script>`
    })
    .replace(/<link\b([^>]*)>/gi, (m: string, attrs: string) => {
      if (!/rel\s*=\s*["']?stylesheet/i.test(attrs)) return m
      const href = /href\s*=\s*(["']?)([^"'\s>]+)\1/i.exec(attrs)?.[2]
      const f = href ? fileFor(href) : null
      // not-shown: an HTML comment in the frame's source, for a developer
      return f ? `<style>${inlineSafe(project.files[f], 'style')}</style>` : `<!-- not loaded in the preview: ${escapeHtml(href ?? '')} -->`
    })
  // not-shown: markup for the frame's head
  const head = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${FRAME_CSP}"><script>${inlineSafe(bridgeScript(pageUrl), 'script')}</script>`
  if (/<head\b[^>]*>/i.test(body)) body = body.replace(/<head\b[^>]*>/i, (h) => h + head)
  else if (/<html\b[^>]*>/i.test(body)) body = body.replace(/<html\b[^>]*>/i, (h) => `${h}<head>${head}</head>`)
  else body = `<head>${head}</head>${body}`
  return /^\s*<!doctype/i.test(body) ? body : `<!doctype html>${body}`
}

// ---------------------------------------------------------------- the host

export type FrameMessage =
  | { type: 'nexora-fetch'; id: number; url: string; method: string; headers: [string, string][]; body: string; credentials: 'omit' | 'same-origin' | 'include' }
  | { type: 'nexora-navigate'; url: string }
  | { type: 'nexora-submit'; index: number; values: Record<string, string>; button: string | null }

export interface FetchResult {
  type: 'nexora-fetch-result'
  id: number
  /** 0: the fetch failed (network error or CORS), as a real fetch rejects */
  status: number
  headers: [string, string][]
  body: string
}

/** what the Browser model offers the host (NexoraBrowser.create's interface) */
export interface BrowserLike {
  navigate(url: string): Promise<{ kind: string; data: Record<string, unknown> }[]>
  submit(selector: string, values?: Record<string, string>, button?: string): Promise<{ kind: string; data: Record<string, unknown> }[]>
  fetch(url: string, init: { method?: string; headers?: [string, string][]; body?: string; credentials?: 'omit' | 'same-origin' | 'include' }): Promise<{ kind: string; data: Record<string, unknown> }[]>
  state(): { url: string | null; index: number; history: { html: string; url: string }[] }
}

/** a message must look like one of ours, field by field: anything else from the frame is ignored */
export function isFrameMessage(m: unknown): m is FrameMessage {
  if (!m || typeof m !== 'object') return false
  const x = m as Record<string, unknown>
  if (x.type === 'nexora-fetch')
    return Number.isSafeInteger(x.id) && typeof x.url === 'string' && typeof x.method === 'string' && Array.isArray(x.headers) && x.headers.every((h) => Array.isArray(h) && h.length === 2 && h.every((v) => typeof v === 'string')) && typeof x.body === 'string'
  if (x.type === 'nexora-navigate') return typeof x.url === 'string'
  if (x.type === 'nexora-submit') return Number.isSafeInteger(x.index) && !!x.values && typeof x.values === 'object'
  return false
}

/**
  The host's side: it answers the frame's messages through the Browser
  model and tells the caller when the frame needs a new document (after a
  navigation or a form submission).
*/
export function previewHost(opts: { browser: BrowserLike; project: Project; base: string }) {
  const { browser, project } = opts
  /** the frame's document for the model's current page */
  const current = (): string => {
    const s = browser.state()
    const entry = s.history[s.index]
    return entry ? frameDocument(entry.html, entry.url, project) : frameDocument('<p></p>', opts.base, project)
  }
  return {
    async open(path = '/'): Promise<string> {
      await browser.navigate(new URL(path, opts.base).href)
      return current()
    },
    current,
    /** one message from the frame: a fetch result to post back, or a new document to show */
    async handle(m: FrameMessage): Promise<{ reply?: FetchResult; document?: string }> {
      if (m.type === 'nexora-fetch') {
        // only the product's own origin; the model refuses other hosts anyway (no site there)
        const events = await browser.fetch(m.url, { method: m.method, headers: m.headers, body: m.method === 'GET' || m.method === 'HEAD' ? undefined : m.body, credentials: m.credentials })
        const done = [...events].reverse().find((e) => e.kind === 'fetch.done')
        const d = (done?.data ?? { status: 0, headers: [], body: '' }) as { ok: boolean; status: number; headers: [string, string][]; body: string }
        return { reply: { type: 'nexora-fetch-result', id: m.id, status: d.status, headers: d.headers, body: d.body } }
      }
      if (m.type === 'nexora-navigate') {
        if (new URL(m.url).origin !== new URL(opts.base).origin) return {}
        await browser.navigate(m.url)
        return { document: current() }
      }
      await browser.submit(`form:nth-of-type(${m.index + 1})`, m.values, m.button ?? undefined)
      return { document: current() }
    },
  }
}
