/*
  Renders a compiled lesson AST (see ../types.ts). Plain Markdown nodes map
  to semantic HTML; :::blocks go through BLOCK_RENDERERS, so a new block is
  one entry here plus one in scripts/build-gate-notes.js.

  Every block's wrapper carries data-block, data-block-id and data-depth:
  the anchors later reader features hang off (the Depth dial filters on
  data-depth; highlights, margin notes and "Explain simpler" attach to a
  block id). Nothing is injected as HTML except KaTeX's own output.
*/
import { OPENING_LABEL, OpeningRows, type OpeningKind } from '@/components/reader/OpeningRows'
import { createContext, lazy, Suspense, useContext, useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { Icon, type IconName } from '@/components/icon/Icon'
import { ChevronDown } from '@/components/icon/lucide'
import { cn } from '@/lib/utils'
import { VizBlock } from '@/viz/VizBlock'
import type { VizSpec } from '@/viz/schema'
import { FigureByKind } from '@/motion/FigureByKind'
import type { FigureSpec } from '@/motion/figures'
import type { StringsSpec } from '@/motion/strings/spec'
import type { PatternSpec } from '@/motion/regular/spec'
import type { RegexSpec } from '@/motion/regex/spec'
import type { SolveProblem } from '@/sql/ui/SolveCard'
import { mathLabelled } from '@/learn/mathLabelled'
import type { BlockName, DirectiveNode, Inline, Node, NotesSubject, PracticeQuestion, PyqLink } from '../types'
import { PracticeEmbed } from './PracticeEmbed'
import { RelatedQuestions } from '../RelatedQuestions'
import { LABS, type LabName } from '../labs'
import { useTest, type TestState } from './testContext'
import './question-row.css'
import '../../trick.css'
import { isTrick } from '../../trick'
import { domId } from './ids'

const PyqEmbed = lazy(() => import('./PyqEmbed'))
const TimedTest = lazy(() => import('./TimedTest').then((m) => ({ default: m.TimedTest })))
const FormulaSheet = lazy(() => import('./FormulaSheet').then((m) => ({ default: m.FormulaSheet })))
const TrickSheet = lazy(() => import('./TrickSheet').then((m) => ({ default: m.TrickSheet })))
const StringsFigure = lazy(() => import('@/motion/strings/StringsFigure').then((m) => ({ default: m.StringsFigure })))
const PatternFigure = lazy(() => import('@/motion/regular/PatternFigure').then((m) => ({ default: m.PatternFigure })))
const SqlBlock = lazy(() => import('./SqlBlocks').then((m) => ({ default: m.SqlBlock })))
const SolveSlot = lazy(() => import('./SqlBlocks').then((m) => ({ default: m.SolveSlot })))
const SqlText = lazy(() => import('@/sql/ui/SqlText').then((m) => ({ default: m.SqlText })))
const RegexFigure = lazy(() => import('@/motion/regex/RegexFigure').then((m) => ({ default: m.RegexFigure })))

export interface NotesContext {
  subject: NotesSubject
  lessonId: string
  practice: Record<string, PracticeQuestion>
  viz: Record<string, VizSpec>
  /** Problems answered by writing SQL, by id (:::solve). */
  solves?: Record<string, SolveProblem<Node[]>>
  /** Automata figures by name (:::machine). */
  machines?: Record<string, FigureSpec>
  /** Strings and languages by name (:::strings). */
  strings?: Record<string, StringsSpec>
  /** Regular-or-not figures by name (:::pattern). */
  patterns?: Record<string, PatternSpec>
  /** Regular expression figures by name (:::regex). */
  regex?: Record<string, RegexSpec>
  pyqTopics: string[]
  /** Year, marks and type of each past question, for the folded rows. */
  pyqLinks?: PyqLink[]
  /** Prefix for DOM ids when one page shows a lesson more than once (the font samples). */
  idPrefix?: string
  /** Start worked examples with every step shown (the font samples). */
  expandExamples?: boolean
  /** Lesson blocks and headings by id, for "Concepts this tests" chips. */
  concepts?: Record<string, string>
}
const Ctx = createContext<NotesContext | null>(null)
export const NotesContextProvider = Ctx.Provider
const useNotes = () => useContext(Ctx)
/** The lesson being read (subject, lesson id, its check questions), or null outside one. */
export const useNotesContext = useNotes

export const useDomId = () => {
  const prefix = useNotes()?.idPrefix ?? ''
  return (id: string) => `${prefix}${domId(id)}`
}

/* ── Maths ───────────────────────────────────────────────────────────── */

const texCache = new Map<string, string>()
function tex(src: string, display: boolean) {
  const key = `${display ? 'D' : 'I'}${src}`
  let html = texCache.get(key)
  if (html === undefined) {
    try {
      // Long inline maths may wrap after a comma or a plus on narrow screens.
      const body = display ? src : src.replace(/\\text\w*\{[^{}]*\}|(?<!\\)(?:[,+]|\\;)/g, (m) => (m.startsWith('\\text') ? m : `${m}\\allowbreak `))
      html = katex.renderToString(body, { displayMode: display, throwOnError: false, strict: 'ignore', output: 'htmlAndMathml' })
    } catch {
      html = src.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    }
    if (texCache.size > 2000) texCache.clear()
    texCache.set(key, html)
  }
  return html
}

/** One formula on its own line. */
export const TexLine = ({ src }: { src: string }) => <span className="nm" dangerouslySetInnerHTML={{ __html: tex(src, true) }} />

/* ── Inline ──────────────────────────────────────────────────────────── */

function href(h: string) {
  const i = h.indexOf('#')
  return i < 0 ? h : `${h.slice(0, i)}#${domId(h.slice(i + 1))}`
}

export function Inlines({ nodes, header }: { nodes: Inline[]; header?: boolean }) {
  return (
    <>
      {nodes.map((n, i) => (
        <InlineNode key={i} n={n} header={header} />
      ))}
    </>
  )
}

function InlineNode({ n, header }: { n: Inline; header?: boolean }) {
  if (typeof n === 'string') return <>{n}</>
  switch (n.t) {
    case 'em':
      return <em>{<Inlines nodes={n.c} />}</em>
    case 'strong':
      return <strong>{<Inlines nodes={n.c} />}</strong>
    case 'del':
      return <del>{<Inlines nodes={n.c} />}</del>
    case 'key':
      return <mark className="notes-key">{<Inlines nodes={n.c} />}</mark>
    case 'code':
      // A short piece stays on one line: `a b - c -` cut in two reads as two things.
      return <code className={n.v.length <= 18 ? 'notes-code whitespace-nowrap' : 'notes-code'}>{n.v}</code>
    case 'im':
      return <span className="nm" dangerouslySetInnerHTML={{ __html: header ? mathLabelled(n.v) : tex(n.v, false) }} />
    case 'br':
      return <br />
    case 'img':
      return <img src={n.src} alt={n.alt} loading="lazy" className="notes-img" />
    case 'a': {
      const to = href(n.href)
      if (/^https?:/.test(to))
        return (
          <a href={to} target="_blank" rel="noreferrer">
            <Inlines nodes={n.c} />
          </a>
        )
      if (to.startsWith('#')) return <a href={to}>{<Inlines nodes={n.c} />}</a>
      return (
        <Link to={to}>
          <Inlines nodes={n.c} />
        </Link>
      )
    }
  }
}

/* ── Blocks ──────────────────────────────────────────────────────────── */

export function Nodes({ nodes }: { nodes: Node[] }) {
  return (
    <>
      {nodes.map((n, i) => (
        <NodeView key={i} n={n} />
      ))}
    </>
  )
}

function NodeView({ n }: { n: Node }) {
  const did = useDomId()
  switch (n.t) {
    case 'h': {
      const H = `h${Math.min(6, n.d)}` as 'h2'
      return (
        <H id={did(n.id)} className="notes-h">
          <span className="notes-h-text">
            <Inlines nodes={n.c} />
            {n.d === 2 && <Squiggle />}
          </span>
        </H>
      )
    }
    case 'p':
      return (
        <p>
          <Inlines nodes={n.c} />
        </p>
      )
    case 'ul':
    case 'ol': {
      const L = n.t
      return (
        <L start={n.t === 'ol' ? n.start : undefined} className={cn(n.tight && 'tight')}>
          {n.c.map((li, i) => (
            <li key={i} className={cn(li.checked !== undefined && 'task')}>
              {li.checked !== undefined && <input type="checkbox" checked={li.checked} readOnly disabled aria-label={li.checked ? 'Done' : 'Not done'} />}
              <Nodes nodes={li.c} />
            </li>
          ))}
        </L>
      )
    }
    case 'quote':
      return (
        <blockquote>
          <Nodes nodes={n.c} />
        </blockquote>
      )
    case 'hr':
      return <hr />
    case 'pre': {
      const plain = (
        <pre className="notes-pre" tabIndex={0}>
          <code>{n.v}</code>
        </pre>
      )
      return n.lang === 'sql' ? (
        <Suspense fallback={plain}>
          <SqlText sql={n.v} className="notes-pre" />
        </Suspense>
      ) : (
        plain
      )
    }
    case 'math':
      return <div className="nm-display" tabIndex={0} dangerouslySetInnerHTML={{ __html: tex(n.v, true) }} />
    case 'table': {
      const [first, ...rows] = n.c
      // A header row with no text (a layout-only table) is left out.
      const head = first && first.c.some((cell) => cell.c.length > 0) ? first : undefined
      // Columns of plain numbers line up on the right (tabular figures), unless
      // the author set an alignment.
      const numeric = (i: number) => rows.length > 0 && rows.every((r) => isNumberCell(r.c[i]?.c))
      const align = (i: number) => (n.align[i] ?? (numeric(i) ? 'right' : undefined)) as 'left' | 'center' | 'right' | undefined
      return (
        <div className="notes-table" tabIndex={0} role="group" aria-label="Table, scrolls sideways">
          <table>
            {head && (
              <thead>
                <tr>
                  {head.c.map((cell, i) =>
                    // An empty corner cell heads nothing: a plain cell, not a header.
                    cell.c.length === 0 ? (
                      <td key={i} />
                    ) : (
                      <th key={i} scope="col" style={{ textAlign: align(i) }}>
                        <Inlines nodes={cell.c} header />
                      </th>
                    ),
                  )}
                </tr>
              </thead>
            )}
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {r.c.map((cell, i) => (
                    <td key={i} style={{ textAlign: align(i) }}>
                      <Inlines nodes={cell.c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }
    case 'block':
      return <Block node={n} />
  }
}

const NUMBER = /^[\s(]*[-+−±]?\s*[\d.,]+\s*(%|[kKMG]|ns|ms|s)?[\s)]*$/
/** A table cell that holds just a number (plain text, digits and separators). */
function isNumberCell(c: Inline[] | undefined): boolean {
  if (!c || c.length === 0) return false
  const text = c.map((x) => (typeof x === 'string' ? x : x && typeof x === 'object' && 't' in x && x.t === 'code' ? x.v : '\u0000')).join('')
  return NUMBER.test(text) && /\d/.test(text)
}

/* ── Hand-drawn bits ─────────────────────────────────────────────────── */

export function Squiggle() {
  return (
    <svg className="notes-squiggle" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M1 6 C 9 2, 15 9, 24 5 S 39 2, 47 6 S 62 9, 71 5 S 86 2, 95 6 S 110 8, 119 4" />
    </svg>
  )
}

function Qed() {
  return (
    <svg className="notes-qed" viewBox="0 0 16 16" role="img" aria-label="End of proof">
      <path d="M3 3.5 L13 2.8 L12.6 13 L2.6 12.4 Z" />
      <path d="M4.6 5 L11 4.6 M4.4 7 L11.2 6.7 M4.3 9 L11 8.8 M4.5 11 L10.8 10.8" />
    </svg>
  )
}

/* ── :::blocks ───────────────────────────────────────────────────────── */

interface BlockProps {
  node: DirectiveNode
  children: ReactNode
}

function Frame({ node, as: As = 'section', className, icon, kicker, title, children, labelledBy }: {
  node: DirectiveNode
  as?: 'section' | 'aside' | 'div' | 'figure'
  className?: string
  icon?: IconName | string
  kicker?: string
  title?: ReactNode
  children: ReactNode
  labelledBy?: string
}) {
  const hid = useId()
  const did = useDomId()
  const hasHead = !!(kicker || title)
  const note = As === 'aside'
  const named = hasHead && (!!title || note || !!labelledBy)
  // Notes, asides, tricks and traps sit inside the page's main column, so they
  // are notes (role="note"), not nested complementary landmarks. When a page
  // shows the lesson more than once (idPrefix: the font samples), named
  // sections are groups, so the same region doesn't repeat.
  const repeated = !!useNotes()?.idPrefix && As === 'section'
  const Tag = note || repeated ? 'div' : As
  return (
    <Tag
      role={note ? 'note' : (As === 'div' || repeated) && named ? 'group' : undefined}
      id={did(node.id)}
      data-block={node.name}
      data-block-id={node.id}
      data-depth={node.depth}
      className={cn('nb', `nb-${node.name}`, className)}
      aria-labelledby={named ? (labelledBy ?? hid) : undefined}
    >
      {hasHead && (
        <header className="nb-head" id={labelledBy ? undefined : hid}>
          {icon &&
            (icon.length <= 2 ? (
              <span className="nb-emoji" aria-hidden="true">
                {icon}
              </span>
            ) : (
              <Icon name={icon as IconName} className="nb-icon" aria-hidden="true" />
            ))}
          {kicker && <span className="nb-kicker">{kicker}</span>}
          {title && <span className="nb-title">{title}</span>}
        </header>
      )}
      <div className="nb-body">{children}</div>
    </Tag>
  )
}

const label = (node: DirectiveNode, attr?: string): ReactNode =>
  node.label ? <Inlines nodes={node.label} /> : attr && node.attrs[attr] ? node.attrs[attr] : undefined

/**
 * "of …" on a derivation or proof. `of` is either a block id in this lesson
 * (shown as that block's title, linked to it, never as the raw id) or plain
 * words ("the parity theorem").
 */
const ID_LIKE = /^[a-z0-9]+(-[a-z0-9]+)+$/

/** The words for `of`: a block's title, following a derivation "of" another derivation; null for an unknown id. */
function ofTitle(of: string, concepts: Record<string, string> | undefined): string | null {
  let id = of
  for (let hop = 0; hop < 4; hop++) {
    const known = concepts?.[id]
    if (!known) return ID_LIKE.test(id) ? null : id
    const title = known.includes(': ') ? known.slice(known.indexOf(': ') + 2) : known
    if (!ID_LIKE.test(title) || !concepts?.[title]) return ID_LIKE.test(title) ? null : title
    id = title
  }
  return null
}

function OfRef({ of, link = true }: { of: string; link?: boolean }) {
  const ctx = useNotes()
  const did = useDomId()
  const title = ofTitle(of, ctx?.concepts)
  if (!title) return null
  // In a proof's <summary> a link would be a control inside a control: words only there.
  if (link && ctx?.concepts?.[of]) {
    return (
      <>
        of <a href={`#${did(of)}`}>{title}</a>
      </>
    )
  }
  return <>of {title}</>
}

const LEVEL: Record<string, string> = { easy: 'Easy', medium: 'Medium', gate: 'GATE level' }

/**
 * The opening blocks (docs/teaching/FLOW.md) hold one list whose items start with
 * a bold label; each item becomes a row. Anything else is drawn as written.
 */
function Opening({ node, kind, children }: BlockProps & { kind: OpeningKind }) {
  const list = node.c.length === 1 && node.c[0].t === 'ul' ? node.c[0].c : null
  const rows = list?.map((li) => {
    const [p, ...more] = li.c
    const head = p?.t === 'p' ? p.c[0] : undefined
    if (p?.t !== 'p' || !head || typeof head === 'string' || head.t !== 'strong') return null
    return {
      label: <Inlines nodes={head.c.map((x, i) => (typeof x === 'string' && i === head.c.length - 1 ? x.replace(/:\s*$/, '') : x))} />,
      text: (
        <>
          <Inlines nodes={p.c.slice(1)} />
          {more.length > 0 && <Nodes nodes={more} />}
        </>
      ),
    }
  })
  return (
    <Frame node={node} kicker={OPENING_LABEL[kind]} title={label(node, 'title')}>
      {rows?.length && rows.every((r) => r !== null) ? <OpeningRows kind={kind} rows={rows} /> : children}
    </Frame>
  )
}

const BLOCK_RENDERERS: Record<BlockName, (p: BlockProps) => ReactNode> = {
  why: (p) => <Opening kind="why" {...p} />,
  terms: (p) => <Opening kind="terms" {...p} />,
  world: (p) => <Opening kind="world" {...p} />,
  intuition: ({ node, children }) => (
    <Frame node={node} icon="lightbulb" kicker="Intuition" title={label(node, 'title')}>
      {children}
    </Frame>
  ),
  definition: ({ node, children }) => (
    <Frame node={node} icon="book" kicker="Definition" title={node.attrs.term || node.label ? <dfn>{label(node, 'term')}</dfn> : undefined}>
      {children}
    </Frame>
  ),
  theorem: ({ node, children }) => (
    <Frame node={node} icon="award" kicker="Theorem" title={label(node, 'name')}>
      {children}
    </Frame>
  ),
  proof: ({ node, children }) => <Proof node={node}>{children}</Proof>,
  derivation: ({ node, children }) => (
    <Frame node={node} as="div" icon="function" kicker="Derivation" title={node.attrs.of ? <OfRef of={node.attrs.of} /> : label(node)}>
      {children}
    </Frame>
  ),
  example: ({ node }) => <Example node={node} />,
  step: ({ node, children }) => (
    <Frame node={node} as="div">
      {children}
    </Frame>
  ),
  check: ({ node }) => <Check node={node} />,
  answer: ({ node, children }) => (
    <Frame node={node} as="div">
      {children}
    </Frame>
  ),
  trick: ({ node, children }) => (
    <Frame node={node} as="aside" icon="sparkles" kicker="Trick" title={label(node, 'title')} className={isTrick(JSON.stringify(node.c)) ? 'is-trick' : undefined}>
      {children}
    </Frame>
  ),
  trap: ({ node, children }) => (
    <Frame node={node} as="aside" icon="⚠️" kicker="Trap" title={label(node, 'title')}>
      {children}
    </Frame>
  ),
  pyq: ({ node }) => node.attrs.view === 'row' ? <PyqRow node={node} /> : (
    <Frame node={node} as="div" icon="gate" kicker="Previous-year question" className="nb-bare">
      <ConceptChips tests={node.attrs.tests} />
      <Suspense fallback={<div className="nb-loading" aria-busy="true" />}>
        <PyqEmbedSlot id={node.attrs.id!} />
      </Suspense>
    </Frame>
  ),
  practice: ({ node }) => <PracticeSlot node={node} />,
  viz: ({ node }) => <VizSlot node={node} />,
  machine: ({ node }) => <MachineSlot node={node} />,
  strings: ({ node }) => <StringsSlot node={node} />,
  mock: ({ node, children }) => <MockSlot node={node}>{children}</MockSlot>,
  formulas: ({ node }) => (
    <Suspense fallback={<div className="nb-loading" aria-busy="true" />}>
      <FormulaSheet node={node} />
    </Suspense>
  ),
  tricks: ({ node }) => (
    <Suspense fallback={<div className="nb-loading" aria-busy="true" />}>
      <TrickSheet node={node} />
    </Suspense>
  ),
  pattern: ({ node }) => <PatternSlot node={node} />,
  regex: ({ node }) => <RegexSlot node={node} />,
  sql: ({ node }) => (
    <Suspense fallback={<div className="nb-loading" aria-busy="true" />}>
      <SqlBlock node={node} />
    </Suspense>
  ),
  solve: ({ node }) => (
    <Suspense fallback={<div className="nb-loading" aria-busy="true" />}>
      <SolveSlot node={node} />
    </Suspense>
  ),
  lab: ({ node }) => <LabSlot node={node} />,
  table: ({ node, children }) => (
    <Frame node={node} as="figure" icon="grid" kicker="Table" title={label(node, 'title')}>
      {children}
    </Frame>
  ),
  summary: ({ node, children }) => (
    <Frame node={node} icon="check-circle" kicker="Summary" title={label(node, 'title')}>
      {children}
    </Frame>
  ),
  note: ({ node, children }) => (
    <Frame node={node} as="aside" icon="edit" kicker="Note" title={label(node, 'title')}>
      {children}
    </Frame>
  ),
  aside: ({ node, children }) => (
    <Frame node={node} as="aside" icon="info" kicker="Aside" title={label(node, 'title')}>
      {children}
    </Frame>
  ),
}

function Block({ node }: { node: DirectiveNode }) {
  const render = BLOCK_RENDERERS[node.name]
  return <>{render({ node, children: <Nodes nodes={node.c} /> })}</>
}

function Proof({ node, children }: BlockProps) {
  const did = useDomId()
  return (
    <details id={did(node.id)} data-block="proof" data-block-id={node.id} data-depth={node.depth} className="nb nb-proof" open={node.attrs.open !== 'false'}>
      <summary className="nb-head">
        <Icon name="check" className="nb-icon" aria-hidden="true" />
        <span className="nb-kicker">Proof</span>
        {node.attrs.of && (
          <span className="nb-title">
            <OfRef of={node.attrs.of} link={false} />
          </span>
        )}
      </summary>
      <div className="nb-body">
        {children}
        <Qed />
      </div>
    </details>
  )
}

function Check({ node }: { node: DirectiveNode }) {
  const [open, setOpen] = useState(false)
  const answerId = useId()
  const answer = node.c.find((c): c is DirectiveNode => c.t === 'block' && c.name === 'answer')
  const rest = node.c.filter((c) => c !== answer)
  return (
    <Frame node={node} as="div" icon="target" kicker="Check yourself" title={label(node, 'title')}>
      <Nodes nodes={rest} />
      <button type="button" className="nb-reveal" aria-expanded={open} aria-controls={answerId} onClick={() => setOpen((o) => !o)}>
        <Icon name={open ? 'eye-off' : 'eye'} className="size-4" aria-hidden="true" />
        {open ? 'Hide answer' : 'Show answer'}
      </button>
      <div id={answerId} className="nb-answer" data-concealed={!open || undefined} data-block-id={answer?.id}>
        {answer && <Nodes nodes={answer.c} />}
      </div>
    </Frame>
  )
}

/*
  Worked example: the problem in a highlighted header, then numbered steps —
  each "what we do" with a "why" line — and the answer row. Steps can be
  revealed one at a time (Next step) or all at once; printing shows all.
*/
/** Questions of every kind that test what this worked example shows (not inside the question bank's own copy). */
function ExampleRelated({ node }: { node: DirectiveNode }) {
  const ctx = useNotes()
  if (!ctx || ctx.idPrefix?.startsWith('qb-')) return null
  return <RelatedQuestions subject={ctx.subject.id} kind="example" id={`${ctx.lessonId}#${node.id}`} />
}

function Example({ node }: { node: DirectiveNode }) {
  const isStep = (c: Node): c is DirectiveNode => c.t === 'block' && c.name === 'step'
  const steps = node.c.filter(isStep)
  const answer = node.c.find((c): c is DirectiveNode => c.t === 'block' && c.name === 'answer')
  // A folded example (view="row") may end with a figure that shows its answer.
  const ending = answer ? node.c.slice(node.c.indexOf(answer) + 1) : []
  const problem = node.c.filter((c) => c !== answer && !isStep(c) && !ending.includes(c))
  const [shown, setShown] = useState(useNotes()?.expandExamples ? steps.length : 0)
  const listId = useId()
  const all = shown >= steps.length
  const title = (
    <>
      {node.attrs.level && <span className={cn('nb-level', `nb-level-${node.attrs.level}`)}>{LEVEL[node.attrs.level]}</span>}
      {label(node, 'title')}
    </>
  )
  if (!steps.length)
    return (
      <Frame node={node} icon="edit" kicker="Example" title={title}>
        <Nodes nodes={node.c.filter((c) => c !== answer)} />
        {answer && (
          <div className="nb-ex-answer">
            <span className="nb-ex-answer-label">Answer</span>
            <div>
              <Nodes nodes={answer.c} />
            </div>
          </div>
        )}
        <ExampleRelated node={node} />
      </Frame>
    )
  const card = (
    <>
      <div className="nb-ex-problem">
        <span className="nb-ex-problem-label">Problem</span>
        <Nodes nodes={problem} />
      </div>
      <ol className="nb-ex-steps" id={listId} aria-live="polite">
        {steps.map((st, i) => (
          <li key={st.id} className="nb-ex-step" data-block-id={st.id} data-concealed={i >= shown || undefined}>
            <span className="nb-ex-n" aria-hidden="true">
              {i + 1}
            </span>
            <div className="nb-ex-step-body">
              <span className="sr-only">Step {i + 1}. </span>
              {st.label && (
                <p className="nb-ex-step-title">
                  <Inlines nodes={st.label} />
                </p>
              )}
              <Nodes nodes={st.c} />
              {st.attrs.why && (
                <p className="nb-ex-why">
                  <span className="nb-ex-why-label">Why:</span> {st.why ? <Inlines nodes={st.why} /> : st.attrs.why}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      {answer && (
        <div className="nb-ex-answer" data-concealed={!all || undefined}>
          <span className="nb-ex-answer-label">Answer</span>
          <div>
            <Nodes nodes={answer.c} />
          </div>
        </div>
      )}
      {all && ending.length > 0 && <Nodes nodes={ending} />}
      {all && node.attrs.adds && (
        <p className="nb-ex-adds">
          <b>New here:</b> {node.attrs.adds}
        </p>
      )}
      <div className="nb-ex-controls">
        {!all ? (
          <>
            <button type="button" className="nb-reveal nb-reveal--main" aria-controls={listId} onClick={() => setShown((n) => n + 1)}>
              <Icon name="play" className="size-4" aria-hidden="true" />
              {shown === 0 ? 'Reveal steps one by one' : `Next step (${shown + 1} of ${steps.length})`}
            </button>
            <button type="button" className="nb-reveal" aria-controls={listId} onClick={() => setShown(steps.length)}>
              <Icon name="list" className="size-4" aria-hidden="true" />
              Show all
            </button>
          </>
        ) : (
          <button type="button" className="nb-reveal" aria-controls={listId} onClick={() => setShown(0)}>
            <Icon name="refresh" className="size-4" aria-hidden="true" />
            Hide steps
          </button>
        )}
      </div>
      {all && <ExampleRelated node={node} />}
    </>
  )
  if (node.attrs.view === 'row')
    return (
      <QuestionRow node={node} tag="Example" facts={LEVEL[node.attrs.level!]}>
        <div className="nb nb-example nb-example--steps nb-example--row">{card}</div>
      </QuestionRow>
    )
  return (
    <Frame node={node} icon="edit" kicker="Worked example" title={title} className="nb-example--steps">
      {card}
    </Frame>
  )
}

/** "Concepts this tests": chips that jump to the blocks a PYQ draws on. */
function ConceptChips({ tests }: { tests?: string }) {
  const ctx = useNotes()
  const did = useDomId()
  const ids = (tests ?? '').split(/[\s,]+/).filter(Boolean)
  if (!ids.length) return null
  return (
    <div className="nb-concepts">
      <span className="nb-concepts-label">Concepts this tests</span>
      <ul>
        {ids.map((id) => (
          <li key={id}>
            <a href={`#${did(id)}`} className="nb-chip">
              {ctx?.concepts?.[id] ?? id}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function PyqEmbedSlot({ id }: { id: string }) {
  const ctx = useNotes()
  return <PyqEmbed id={id} topics={ctx?.pyqTopics ?? []} />
}

/** A question folded to one line; the full card (answer checking and solution) opens in place. */
export function QuestionRow({ node, tag, facts, children }: { node: DirectiveNode; tag: string; facts: string; children: ReactNode }) {
  const did = useDomId()
  const [open, setOpen] = useState(false)
  const panel = `${did(node.id)}-q`
  return (
    <div id={did(node.id)} data-block={node.name} data-block-id={node.id} data-depth={node.depth} className="nb-qrow" data-open={open || undefined}>
      <button type="button" className="nb-qrow-btn" aria-expanded={open} aria-controls={panel} onClick={() => setOpen((o) => !o)}>
        <span className="nb-qrow-tag">{tag}</span>
        <span className="nb-qrow-title">{node.attrs.title}</span>
        <span className="nb-qrow-facts">{facts}</span>
        <ChevronDown size={16} className="nb-qrow-icon" aria-hidden="true" />
      </button>
      <div id={panel} className="nb-qrow-body" hidden={!open}>
        {open && children}
      </div>
    </div>
  )
}

const factsOf = (marks: number | null | undefined, type: string) => [marks ? `${marks} mark${marks === 1 ? '' : 's'}` : null, TYPE_WORD[type] ?? type].filter(Boolean).join(' · ')

function PyqRow({ node }: { node: DirectiveNode }) {
  const link = useNotes()?.pyqLinks?.find((l) => l.id === node.attrs.id)
  return (
    <QuestionRow node={node} tag={`GATE ${link?.year ?? ''}`} facts={link ? factsOf(link.marks, link.type) : ''}>
      <Suspense fallback={<div className="nb-loading" aria-busy="true" />}>
        <PyqEmbed id={node.attrs.id!} />
      </Suspense>
    </QuestionRow>
  )
}
const TYPE_WORD: Record<string, string> = { DESC: 'written answer', TF: 'true or false', FILL: 'fill in' }

function MachineSlot({ node }: { node: DirectiveNode }) {
  const ctx = useNotes()
  const did = useDomId()
  const spec = ctx?.machines?.[node.attrs.spec!]
  if (!spec) return null
  return (
    <div id={did(node.id)} data-block="machine" data-block-id={node.id} data-depth={node.depth} className="nb nb-viz nr-figure nb-machine">
      <p className="nr-figure-label">
        <span className="nr-fig-no" />
        {spec.title}
      </p>
      <Suspense fallback={<div className="nb-machine-wait" aria-busy="true" />}>
        <FigureByKind spec={spec} />
      </Suspense>
    </div>
  )
}

function StringsSlot({ node }: { node: DirectiveNode }) {
  const ctx = useNotes()
  const did = useDomId()
  const spec = ctx?.strings?.[node.attrs.spec!]
  if (!spec) return null
  return (
    <div id={did(node.id)} data-block="strings" data-block-id={node.id} data-depth={node.depth} className="nb nb-viz nr-figure nb-machine">
      <p className="nr-figure-label">
        <span className="nr-fig-no" />
        {spec.title}
      </p>
      <Suspense fallback={<div className="nb-machine-wait" aria-busy="true" />}>
        <StringsFigure spec={spec} />
      </Suspense>
    </div>
  )
}

function MockSlot({ node, children }: { node: DirectiveNode; children: ReactNode }) {
  const did = useDomId()
  return (
    <Suspense fallback={<div className="nb-loading" aria-busy="true" />}>
      <TimedTest node={node} domId={did(node.id)}>
        {children}
      </TimedTest>
    </Suspense>
  )
}

const TEST_WORD = { right: 'Right', wrong: 'Wrong', skipped: 'Not answered' }
/** What the row of a question in a timed test says at its left. */
function testTag(test: TestState, id: string) {
  if (test.phase === 'open') return 'Practice'
  return test.phase === 'done' ? TEST_WORD[test.outcomes[id]] : test.outcomes[id] === 'skipped' ? 'Open' : 'Answered'
}

function PatternSlot({ node }: { node: DirectiveNode }) {
  const ctx = useNotes()
  const did = useDomId()
  const spec = ctx?.patterns?.[node.attrs.spec!]
  if (!spec) return null
  return (
    <div id={did(node.id)} data-block="pattern" data-block-id={node.id} data-depth={node.depth} className="nb nb-viz nr-figure nb-machine">
      <p className="nr-figure-label">
        <span className="nr-fig-no" />
        {spec.title}
      </p>
      <Suspense fallback={<div className="nb-machine-wait" aria-busy="true" />}>
        <PatternFigure spec={spec} />
      </Suspense>
    </div>
  )
}

function RegexSlot({ node }: { node: DirectiveNode }) {
  const ctx = useNotes()
  const did = useDomId()
  const spec = ctx?.regex?.[node.attrs.spec!]
  if (!spec) return null
  return (
    <div id={did(node.id)} data-block="regex" data-block-id={node.id} data-depth={node.depth} className="nb nb-viz nr-figure nb-machine">
      <p className="nr-figure-label">
        <span className="nr-fig-no" />
        {spec.title}
      </p>
      <Suspense fallback={<div className="nb-machine-wait" aria-busy="true" />}>
        <RegexFigure spec={spec} />
      </Suspense>
    </div>
  )
}

function PracticeSlot({ node }: { node: DirectiveNode }) {
  const ctx = useNotes()
  const q = ctx?.practice[node.attrs.id!]
  const did = useDomId()
  const test = useTest()
  if (q && node.attrs.view === 'row')
    return (
      <QuestionRow node={node} tag={test ? testTag(test, q.id) : 'Practice'} facts={factsOf(q.marks, q.type)}>
        <PracticeEmbed q={q} />
      </QuestionRow>
    )
  // The shared question card brings its own masthead, so no frame header here.
  return (
    <div id={did(node.id)} data-block={node.name} data-block-id={node.id} data-depth={node.depth} className="nb nb-practice nb-bare">
      {q ? <PracticeEmbed q={q} /> : <p className="nb-missing">This question is not available.</p>}
      {q && ctx && <RelatedQuestions subject={ctx.subject.id} kind="practice" id={q.id} />}
    </div>
  )
}

function VizSlot({ node }: { node: DirectiveNode }) {
  const ctx = useNotes()
  const did = useDomId()
  const spec = ctx?.viz[node.attrs.spec!]
  if (!spec) return null
  return (
    <div id={did(node.id)} data-block="viz" data-block-id={node.id} data-depth={node.depth} className="nb nb-viz nr-figure">
      <p className="nr-figure-label">
        <span className="nr-fig-no" />
        {spec.title}
      </p>
      <VizBlock
        spec={spec}
        mode={node.attrs.mode === 'static' ? 'static' : 'animate'}
        caption={node.attrs.caption}
      />
    </div>
  )
}

function LabSlot({ node }: { node: DirectiveNode }) {
  const did = useDomId()
  const Lab = LABS[node.attrs.lab as LabName]
  if (!Lab) return <p className="nb-missing">This lab is not available.</p>
  // Each lab validates its own tab names (the build checks them per lab); undefined = the lab's first tab.
  const tab = node.attrs.tab as never
  return (
    <div id={did(node.id)} data-block="lab" data-block-id={node.id} data-depth={node.depth} className="nb nb-lab">
      <Suspense fallback={<div className="nb-loading" aria-busy="true" />}>
        <Lab tab={tab} title={node.attrs.title} />
      </Suspense>
    </div>
  )
}
