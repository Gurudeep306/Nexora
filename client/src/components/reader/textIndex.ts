/*
  A lesson's text as one string, with the way back to the page: which text node
  each character came from. Highlights are made, found and clicked through it.
  Blocks (paragraphs, list items, cells) are kept apart by a line break that
  belongs to no node, so a word at the end of one never runs into the next.
*/

export type TextIndex = { text: string; nodes: { node: Text; start: number }[] }

/** Not text a reader highlights: drawings, live editors, controls, and the maths markup kept for screen readers. */
export const SKIP = '.katex-mathml, .nr-figure, .nb-viz, .nb-lab, .el-stage, .el-pager, .monaco-editor, [contenteditable="true"], button, input, textarea, select, svg, canvas, script, style, .nr-check, .nr-listen, .sr-only'
/** What was left out until December 2026; highlights saved then are found in a text without it. */
const OLD_SKIP = '.katex-mathml, .nr-figure, .nb-viz, .nb-lab, .qc, .np, pre, code, button, input, textarea, select, svg, script, style, .nr-check, .nr-listen'

const INLINE = new Set(['A', 'ABBR', 'B', 'CODE', 'DEL', 'DFN', 'EM', 'I', 'INS', 'KBD', 'MARK', 'Q', 'S', 'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'U', 'VAR'])
/** The nearest element that is not inline: the paragraph, item or cell a piece of text sits in. */
function blockOf(n: Text): Element | null {
  let el = n.parentElement
  while (el && INLINE.has(el.tagName)) el = el.parentElement
  return el
}

function walk(root: HTMLElement, skip: string, breaks: boolean): TextIndex {
  const nodes: TextIndex['nodes'] = []
  let text = ''
  let block: Element | null = null
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest(skip) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  })
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    if (!n.length) continue
    if (breaks) {
      const b = blockOf(n)
      if (text && b !== block && !text.endsWith('\n')) text += '\n'
      block = b
    }
    nodes.push({ node: n, start: text.length })
    text += n.data
  }
  return { text, nodes }
}

export const buildIndex = (root: HTMLElement): TextIndex => walk(root, SKIP, true)
export const buildOldIndex = (root: HTMLElement): TextIndex => walk(root, OLD_SKIP, false)

/** A DOM range as [start, end) in the index's text, or null when it holds no indexed text. */
export function rangeToSpan(range: Range, idx: TextIndex): [number, number] | null {
  let start = -1
  let end = -1
  for (const { node, start: at } of idx.nodes) {
    if (!range.intersectsNode(node)) continue
    const s = node === range.startContainer ? range.startOffset : 0
    const e = node === range.endContainer ? range.endOffset : node.length
    if (e <= s) continue
    if (start === -1) start = at + s
    end = at + e
  }
  return start === -1 || end <= start ? null : [start, end]
}

/** [start, end) of the text as a DOM range. A break between blocks belongs to no node: the range starts after it and ends before it. */
export function spanToRange(start: number, end: number, idx: TextIndex): Range | null {
  const a = idx.nodes.find((n) => start < n.start + n.node.length)
  let b: TextIndex['nodes'][number] | undefined
  for (const n of idx.nodes) {
    if (n.start >= end) break
    b = n
  }
  if (!a || !b || b.start < a.start) return null
  const r = document.createRange()
  r.setStart(a.node, Math.max(0, start - a.start))
  r.setEnd(b.node, Math.min(b.node.length, end - b.start))
  return r
}
