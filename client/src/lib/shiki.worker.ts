/*
  Shiki in a Web Worker (docs/redesign/01 §11.34, §12.2): the Nexora Ink code
  themes in both modes at once (dual themes, defaultColor false), so a code
  block switches with [data-mode] and never re-highlights. The JavaScript
  regex engine keeps it free of WebAssembly. Shiki 4.6.1 (MIT).
*/
import { createHighlighterCore, type HighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import inkDark from '@/theme/code/nexora-ink-dark.json'
import inkLight from '@/theme/code/nexora-ink-light.json'
import type { ShikiLang, ShikiRequest, ShikiReply, ShikiToken } from './shiki'

const LOADERS: Record<ShikiLang, () => Promise<unknown>> = {
  cpp: () => import('shiki/langs/cpp.mjs'),
  c: () => import('shiki/langs/c.mjs'),
  java: () => import('shiki/langs/java.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  go: () => import('shiki/langs/go.mjs'),
  rust: () => import('shiki/langs/rust.mjs'),
  ruby: () => import('shiki/langs/ruby.mjs'),
  php: () => import('shiki/langs/php.mjs'),
  perl: () => import('shiki/langs/perl.mjs'),
  lua: () => import('shiki/langs/lua.mjs'),
  shellscript: () => import('shiki/langs/shellscript.mjs'),
  r: () => import('shiki/langs/r.mjs'),
  scala: () => import('shiki/langs/scala.mjs'),
  dart: () => import('shiki/langs/dart.mjs'),
  powershell: () => import('shiki/langs/powershell.mjs'),
  julia: () => import('shiki/langs/julia.mjs'),
  fsharp: () => import('shiki/langs/fsharp.mjs'),
  groovy: () => import('shiki/langs/groovy.mjs'),
  'objective-c': () => import('shiki/langs/objective-c.mjs'),
  haskell: () => import('shiki/langs/haskell.mjs'),
  ocaml: () => import('shiki/langs/ocaml.mjs'),
  clojure: () => import('shiki/langs/clojure.mjs'),
  scheme: () => import('shiki/langs/scheme.mjs'),
  'common-lisp': () => import('shiki/langs/common-lisp.mjs'),
  elixir: () => import('shiki/langs/elixir.mjs'),
  pascal: () => import('shiki/langs/pascal.mjs'),
  d: () => import('shiki/langs/d.mjs'),
  nim: () => import('shiki/langs/nim.mjs'),
  zig: () => import('shiki/langs/zig.mjs'),
  crystal: () => import('shiki/langs/crystal.mjs'),
  tcl: () => import('shiki/langs/tcl.mjs'),
}

let core: Promise<HighlighterCore> | null = null
const loaded = new Set<ShikiLang>()

function highlighter() {
  core ??= createHighlighterCore({
    themes: [inkDark as never, inkLight as never],
    langs: [],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  })
  return core
}

async function tokens(code: string, lang: ShikiLang): Promise<ShikiToken[][]> {
  const h = await highlighter()
  if (!loaded.has(lang)) {
    const mod = (await LOADERS[lang]()) as { default: Parameters<HighlighterCore['loadLanguage']>[0] }
    await h.loadLanguage(mod.default)
    loaded.add(lang)
  }
  const out = h.codeToTokens(code, {
    lang,
    themes: { light: 'nexora-ink-light', dark: 'nexora-ink-dark' },
    defaultColor: false,
  })
  return out.tokens.map((line) =>
    line.map((t) => ({ t: t.content, s: (t.htmlStyle ?? {}) as Record<string, string> })),
  )
}

self.onmessage = async (e: MessageEvent<ShikiRequest>) => {
  const { id, code, lang } = e.data
  let reply: ShikiReply
  try {
    reply = { id, lines: await tokens(code, lang) }
  } catch (err) {
    reply = { id, error: String(err) }
  }
  ;(self as unknown as Worker).postMessage(reply)
}
