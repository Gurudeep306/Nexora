/*
  One atlas language (PLAN §2, parts 20 and 21): the path's stops in order,
  each a short program, what goes in, what it prints and the one thing that is
  different. Every program was run by the real compiler or interpreter
  (scripts/languages/atlas/verify.mjs), so the page says which version.
*/
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy } from '@/components/icon/lucide'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { Button } from '@/components/sc/button'
import { InlineCode } from '@/components/sc/code-block'
import type { PlLang } from '@/learn/content/languages/langs'
import type { AtlasLanguage, AtlasProgram } from './atlas'
import { pathFor } from './course'
import { HOME } from './slugs'
import { Tokens } from './Tokens'

/** A note's `code` between backticks. */
function Note({ text }: { text: string }) {
  return <>{text.split('`').map((t, i) => (i % 2 ? <InlineCode key={i}>{t}</InlineCode> : t))}</>
}

function CopyCode({ code, name }: { code: string; name: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(t)
  }, [copied])
  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Copy the program: ${name}`}
        onClick={() => void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => undefined)}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copied' : ''}
      </span>
    </>
  )
}

function Row({ kind, label, of, children }: { kind: 'file' | 'in' | 'out' | 'err'; label: string; of: string; children: ReactNode }) {
  return (
    <div className="lh-atlas-row" data-kind={kind}>
      <p className="lh-atlas-label">{label}</p>
      <pre translate="no" tabIndex={0} role="region" aria-label={`${of}: ${label}`}>
        {children}
      </pre>
    </div>
  )
}

function Program({ p, lang, title }: { p: AtlasProgram; lang: string; title: string }) {
  return (
    <div className="lh-atlas-run">
      <pre translate="no" tabIndex={0} role="region" aria-label={`${title}: the program`}>
        <code>
          <Tokens code={p.code} lang={lang} />
        </code>
      </pre>
      {p.files?.map((f) => (
        <Row key={f.name} kind="file" label={f.name} of={title}>
          <code>
            <Tokens code={f.code} lang={lang} />
          </code>
        </Row>
      ))}
      {p.in && (
        <Row kind="in" label="You type" of={title}>
          {p.in}
        </Row>
      )}
      {p.out && (
        <Row kind="out" label="It prints" of={title}>
          {p.out}
        </Row>
      )}
      {p.err && (
        <Row kind="err" label="The error" of={title}>
          {p.err}
        </Row>
      )}
    </div>
  )
}

export function AtlasView({ id, label, data, lang }: { id: string; label: string; data: AtlasLanguage; lang: PlLang }) {
  const stages = pathFor(lang, [])
    .map((s) => ({ ...s, stops: s.stops.filter((x) => data.stops[x.id]) }))
    .filter((s) => s.stops.length > 0)

  const varies = Object.values(data.stops).some((e) => 'code' in e && `${e.out ?? ''}${e.err ?? ''}`.includes('…'))

  // The page arrives after the address, so a link to one stop scrolls here.
  useEffect(() => {
    if (window.location.hash) document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView()
  }, [id])

  return (
    <IndexTemplate variant="narrow" header={<PageHeader title={label} fact={data.line} />}>
      <div className="lh lh-atlas">
        <div className="lh-atlas-top">
          <dl className="lh-atlas-about">
            <div>
              <dt>Why it came about</dt>
              <dd>{data.about.why}</dd>
            </div>
            <div>
              <dt>Where it is used</dt>
              <dd>{data.about.use}</dd>
            </div>
            <div>
              <dt>When to choose another</dt>
              <dd>{data.about.not}</dd>
            </div>
          </dl>
          <nav aria-label="Jump to a stage">
            <ul className="lh-atlas-jump">
              {stages.map((s) => (
                <li key={s.id}>
                  <a href={`#a-${s.id}`}>{s.title}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        {stages.map((s) => (
          <section key={s.id} className="pm-section" aria-labelledby={`a-${s.id}`}>
            <h2 id={`a-${s.id}`} className="pm-section-title">
              {s.title}
            </h2>
            <ol className="lh-atlas-stops">
              {s.stops.map((x) => {
                const e = data.stops[x.id]
                return (
                  <li key={x.id} id={x.id} className="lh-atlas-stop">
                    <div className="lh-atlas-head">
                      <h3 className="lh-diff-h">
                        <span className="lh-stop-n t-num" aria-hidden="true">
                          {x.n}
                        </span>
                        {x.pages ? <Link to={x.to}>{x.title}</Link> : x.title}
                      </h3>
                      {'code' in e && <CopyCode code={e.code} name={x.title} />}
                    </div>
                    {'none' in e ? (
                      <p className="lh-atlas-note lh-atlas-none">
                        <strong>Not in {label}.</strong> <Note text={e.none} />
                      </p>
                    ) : (
                      <>
                        <p className="lh-atlas-note">
                          <Note text={e.note} />
                        </p>
                        <Program p={e} lang={id} title={x.title} />
                      </>
                    )}
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
        <div className="lh-atlas-end">
          <p className="lh-atlas-ran">Every program here was run with {data.version}, and prints exactly what you see.{varies && ' “…” stands for a part that changes with every run.'}</p>
          <p className="lh-foot lh-atlas-sources">
            {data.docs.map((d) => (
              <a key={d.href} href={d.href} target="_blank" rel="noreferrer">
                {d.label}
              </a>
            ))}
            <Link to={HOME}>Learn these ideas step by step in a full course language</Link>
          </p>
        </div>
      </div>
    </IndexTemplate>
  )
}
