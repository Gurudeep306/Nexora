/*
  Nexora Ink code block (docs/redesign/01 §11.34) and inline code.

  A header (file, language, wrap, copy), then the lines: numbers in --text-3,
  highlighted lines on a 6% band, a focus mode that dims the rest to 55%, and
  diffs with a +/− gutter plus the words "added"/"removed" for screen readers.
  Scrolls sideways inside itself, never the page. Long code folds to 24 lines
  with "Show all n lines". Copy swaps the icon to a check for 1.5s and says
  "Copied" in a polite live region (no toast).

  Colours follow the Nexora Ink code roles (01 §12.1: text, keyword grey,
  quiet grey, one constant colour; comments italic). The site's own small
  tokenizer (learn/engine/code.ts) draws the first paint; Shiki (lib/shiki.ts,
  in a worker, both modes at once) swaps its colours in without moving
  anything. Pseudocode and plain text stay on the small tokenizer.
*/
import { useEffect, useId, useMemo, useState, type ReactNode } from "react"
import { Check, Copy, WrapText } from "@/components/icon/lucide"
import { Button } from "@/components/sc/button"
import { codeFold } from "@/components/sc/data-rules"
import { tokenize } from "@/learn/engine/code"
import { highlight as shikiHighlight, SHIKI_LANG, type ShikiToken } from "@/lib/shiki"
import { cn } from "@/lib/utils"

type CodeLang = "cpp" | "c" | "java" | "python" | "js" | "go" | "rust" | "pseudo" | "text"

const LANG_NAME: Record<CodeLang, string> = {
  cpp: "C++",
  c: "C",
  java: "Java",
  python: "Python",
  js: "JavaScript",
  go: "Go",
  rust: "Rust",
  pseudo: "Pseudocode",
  text: "Text",
}

const WRAP_KEY = "nexora:code-wrap"

function readWrap(): boolean {
  try {
    return localStorage.getItem(WRAP_KEY) === "1"
  } catch {
    return false
  }
}

function CodeLine({ text, lang, shiki }: { text: string; lang: CodeLang; shiki?: ShikiToken[] }) {
  if (shiki) {
    if (!shiki.length) return <> </>
    return (
      <>
        {shiki.map((t, i) => (
          <span key={i} data-sk="" style={t.s}>
            {t.t}
          </span>
        ))}
      </>
    )
  }
  if (lang === "text") return <>{text || " "}</>
  const toks = tokenize(text, lang)
  if (!toks.length) return <> </>
  return (
    <>
      {toks.map((t, i) => (
        <span key={i} data-tok={t.k ?? (/^[^\w\s]+$/.test(t.t) ? "quiet" : undefined)}>
          {t.t}
        </span>
      ))}
    </>
  )
}

function CodeBlock({
  code,
  lang = "text",
  filename,
  lineNumbers = true,
  highlight = [],
  focus = false,
  diff = false,
  action,
  className,
}: {
  code: string
  lang?: CodeLang
  filename?: string
  lineNumbers?: boolean
  /** 1-based line numbers drawn on a band. */
  highlight?: number[]
  /** Dim every line that is not highlighted. */
  focus?: boolean
  /** Lines starting with "+" or "-" are additions and removals. */
  diff?: boolean
  /** One extra action in the header ("Open in Solve"); the page decides. */
  action?: ReactNode
  className?: string
}) {
  const lines = useMemo(() => code.replace(/\n$/, "").split("\n"), [code])
  const [expanded, setExpanded] = useState(false)
  const [wrap, setWrap] = useState(readWrap)
  const [copied, setCopied] = useState(false)
  const id = useId()
  const fold = codeFold(lines.length, expanded)
  const marks = new Set(highlight)
  const shikiLang = SHIKI_LANG[lang]
  const [shiki, setShiki] = useState<{ code: string; lines: ShikiToken[][] } | null>(null)

  useEffect(() => {
    if (!shikiLang || diff) return
    let live = true
    shikiHighlight(lines.join("\n"), shikiLang).then(
      (res) => live && res.length === lines.length && setShiki({ code, lines: res }),
      () => {},
    )
    return () => {
      live = false
    }
  }, [code, lines, shikiLang, diff])
  const shikiLines = shiki?.code === code ? shiki.lines : undefined

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(t)
  }, [copied])

  const toggleWrap = () => {
    const next = !wrap
    setWrap(next)
    try {
      localStorage.setItem(WRAP_KEY, next ? "1" : "0")
    } catch {
      /* the choice holds for this visit */
    }
  }

  return (
    <div data-slot="code-block" data-wrap={wrap || undefined} data-focus={focus || undefined} translate="no" className={cn(className)}>
      <div data-slot="code-block-head">
        {filename && <span data-slot="code-block-file">{filename}</span>}
        <span data-slot="code-block-lang">{LANG_NAME[lang]}</span>
        {action}
        <Button variant="ghost" size="icon-sm" aria-label={wrap ? "Stop wrapping lines" : "Wrap long lines"} aria-pressed={wrap} onClick={toggleWrap}>
          <WrapText />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Copy code"
          onClick={() => void navigator.clipboard?.writeText(code).then(() => setCopied(true))}
        >
          {copied ? <Check /> : <Copy />}
        </Button>
        <span className="sr-only" aria-live="polite">
          {copied ? "Copied" : ""}
        </span>
      </div>
      <pre data-slot="code-block-pre" data-scroll="panel" tabIndex={0} aria-label={`Code, ${LANG_NAME[lang]}`} id={id}>
        <code>
          {lines.slice(0, fold.shown).map((line, i) => {
            const n = i + 1
            const change = diff ? (line.startsWith("+") ? "add" : line.startsWith("-") ? "del" : undefined) : undefined
            const body = change ? line.slice(1) : line
            return (
              <span key={i} data-slot="code-line" data-mark={marks.has(n) || undefined} data-diff={change}>
                {lineNumbers && (
                  <span data-slot="code-line-number" aria-hidden="true">
                    {n}
                  </span>
                )}
                {diff && (
                  <span data-slot="code-line-sign" aria-hidden="true">
                    {change === "add" ? "+" : change === "del" ? "−" : " "}
                  </span>
                )}
                {change && <span className="sr-only">{change === "add" ? "added: " : "removed: "}</span>}
                <span data-slot="code-line-text">
                  <CodeLine text={body} lang={lang} shiki={shikiLines?.[i]} />
                </span>
                {"\n"}
              </span>
            )
          })}
        </code>
      </pre>
      {fold.more > 0 && (
        <button type="button" data-slot="code-block-more" aria-controls={id} onClick={() => setExpanded(true)}>
          Show all {lines.length} lines
        </button>
      )}
    </div>
  )
}

/** Inline code: --surface-2, radius 4, 0.9em mono, no colour. */
function InlineCode({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <code data-slot="inline-code" translate="no" className={cn(className)}>
      {children}
    </code>
  )
}

export { CodeBlock, InlineCode }
export type { CodeLang }
