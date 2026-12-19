import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import './learn-ink.css'
import { CodeBlock } from '../md'
import { LANGS, type Lang } from '../engine/types'

const LANG_KEY = 'nexora:learn-lang'
const read = (): Lang => {
  try {
    return (localStorage.getItem(LANG_KEY) as Lang) || 'cpp'
  } catch {
    return 'cpp'
  }
}

/**
 * The same code in several languages, one tab each; remembers the choice.
 * Under Nexora Ink it is 03-learn §A10's code block: a flat --surface-2 block,
 * a 32px header (title, language tabs, Copy), no card (lci-* in learn-ink.css).
 */
export function CodeTabs({ code, title, note }: { code: Partial<Record<Lang, string>>; title?: string; note?: string }) {
  const langs = LANGS.filter((l) => code[l.id])
  const pref = read()
  const [lang, setLang] = useState<Lang>(code[pref] ? pref : langs[0].id)
  const [copied, setCopied] = useState(false)
  const src = (code[lang] ?? '').replace(/^\n+|\s+$/g, '')

  return (
    <div className="lci">
      <div className="lci-head">
        {title && <p className="lci-title">{title}</p>}
        <div className="flex gap-0.5 overflow-x-auto [scrollbar-width:none]">
          {langs.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                setLang(l.id)
                try {
                  localStorage.setItem(LANG_KEY, l.id)
                } catch {
                  /* ignore */
                }
              }}
              aria-pressed={lang === l.id}
              className="lci-tab"
            >
              {l.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(src)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1400)
          }}
          className="lci-copy"
          aria-label="Copy code"
        >
          {copied ? <Check className="lci-ok" /> : <Copy className="size-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="lci-body">
        <CodeBlock code={src} lang={lang} />
      </div>
      {note && <p className="lci-note">{note}</p>}
    </div>
  )
}
