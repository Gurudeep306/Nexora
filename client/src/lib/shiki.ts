/*
  Code highlighting for reading surfaces (docs/redesign/01 §11.34): asks the
  Shiki worker for tokens with both modes' colours, cached per snippet. The
  caller draws plain text first and swaps the colours in when they arrive
  (same font and line height, so nothing moves).
*/
export type ShikiLang =
  | 'cpp' | 'c' | 'java' | 'python' | 'javascript' | 'go' | 'rust'
  // The syntax atlas (docs/languages/PARTS.md, parts 20 and 21).
  | 'ruby' | 'php' | 'perl' | 'lua' | 'shellscript' | 'r' | 'scala' | 'dart' | 'powershell' | 'julia' | 'fsharp' | 'groovy' | 'objective-c'
  | 'haskell' | 'ocaml' | 'clojure' | 'scheme' | 'common-lisp' | 'elixir' | 'pascal' | 'd' | 'nim' | 'zig' | 'crystal' | 'tcl'
/** One token: its text and the dual-theme CSS variables (--shiki-light, --shiki-dark, …). */
export interface ShikiToken { t: string; s: Record<string, string> }
export interface ShikiRequest { id: number; code: string; lang: ShikiLang }
export type ShikiReply = { id: number; lines: ShikiToken[][] } | { id: number; error: string }

const CACHE_MAX = 200
const cache = new Map<string, Promise<ShikiToken[][]>>()
const waiting = new Map<number, (r: ShikiReply) => void>()
let worker: Worker | null = null
let next = 1

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./shiki.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<ShikiReply>) => {
      waiting.get(e.data.id)?.(e.data)
      waiting.delete(e.data.id)
    }
  }
  return worker
}

/** Tokens for `code`, or a rejection (the caller keeps plain text). */
export function highlight(code: string, lang: ShikiLang): Promise<ShikiToken[][]> {
  const key = `${lang}\u0000${code}`
  const hit = cache.get(key)
  if (hit) return hit
  if (typeof Worker === 'undefined') return Promise.reject(new Error('no worker'))
  const p = new Promise<ShikiToken[][]>((resolve, reject) => {
    const id = next++
    waiting.set(id, (r) => ('lines' in r ? resolve(r.lines) : reject(new Error(r.error))))
    getWorker().postMessage({ id, code, lang } satisfies ShikiRequest)
  })
  p.catch(() => cache.delete(key))
  cache.set(key, p)
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value as string)
  return p
}

/** The site's code language names mapped to Shiki's. */
export const SHIKI_LANG: Record<string, ShikiLang | undefined> = {
  cpp: 'cpp', c: 'c', java: 'java', python: 'python', js: 'javascript', javascript: 'javascript', go: 'go', rust: 'rust',
  ruby: 'ruby', php: 'php', perl: 'perl', lua: 'lua', shell: 'shellscript', r: 'r', scala: 'scala', dart: 'dart', powershell: 'powershell', julia: 'julia',
  fsharp: 'fsharp', groovy: 'groovy', objectivec: 'objective-c', haskell: 'haskell', ocaml: 'ocaml', clojure: 'clojure', scheme: 'scheme',
  commonlisp: 'common-lisp', elixir: 'elixir', pascal: 'pascal', d: 'd', nim: 'nim', zig: 'zig', crystal: 'crystal', tcl: 'tcl',
}
