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
