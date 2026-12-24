/*
  Formulas in KaTeX. The layout runs without a page (the notes build), so the size
  of a line is estimated from its TeX; the stage makes a line smaller when it
  turns out wider than its box.
*/
import type { FormulaPanel } from '../picture.ts'
import type { Item, Layout } from './item.ts'

const EM = 17
/** A piece of TeX: width and height in em. */
export function texSize(tex: string): { w: number; h: number } {
  let i = 0
  const group = (): string => {
    while (tex[i] === ' ') i++
    if (tex[i] !== '{') return tex[i] === '\\' ? command() : (tex[i++] ?? '')
    let depth = 0
    const from = i + 1
    for (; i < tex.length; i++) {
      if (tex[i] === '{') depth++
      else if (tex[i] === '}' && --depth === 0) break
    }
    return tex.slice(from, i++)
  }
  const command = (): string => {
    const m = /^\\([a-zA-Z]+|.)/.exec(tex.slice(i))!
    i += m[0].length
    return m[0]
  }
  let [w, h] = [0, 1.45]
  while (i < tex.length) {
    const c = tex[i]
    if (c === '\\') {
      const name = command().slice(1)
      if (/^[dt]?frac$/.test(name)) {
        const [a, b] = [texSize(group()), texSize(group())]
        const k = name === 'dfrac' ? 1 : 0.95
        w += Math.max(a.w, b.w) * k + 0.3
        h = Math.max(h, (a.h + b.h) * k * 0.92)
      } else if (/^(text|mathrm|mathbf|mathtt|operatorname|textbf)$/.test(name)) w += group().length * 0.5
      else if (name === 'now') {
        const a = texSize(group())
        w += a.w
        h = Math.max(h, a.h)
      } else if (name === 'bmod' || name === 'pmod') {
        w += name === 'bmod' ? 2.5 : 3.6 + texSize(group()).w
      } else if (name === 'sqrt') w += texSize(group()).w + 0.9
      else if (/^(left|right|big|Big|bigl|bigr|displaystyle|,|;|!|quad)$/.test(name)) w += name === 'quad' ? 1 : name === ';' || name === ',' ? 0.2 : 0
      else if (/^(times|cdot|approx|le|ge|leq|geq|ne|to|equiv|Rightarrow|div|pm)$/.test(name)) w += 1.25
      else w += name.length > 3 && /^(min|max|log)/.test(name) ? 1.8 : name === 'min' || name === 'max' || name === 'log' ? 1.8 : 0.62
    } else if (c === '_' || c === '^') {
      i++
      w += texSize(group()).w * 0.72
    } else {
      i++
      w += c === ' ' || c === '{' || c === '}' ? 0 : /[=+<>-]/.test(c) ? 1.3 : /[.,:;()|]/.test(c) ? 0.36 : /[A-Z]/.test(c) ? 0.74 : 0.52
    }
  }
  return { w, h }
}

export const layout: Layout<FormulaPanel> = (steps, width) => {
  const ids = [...new Set(steps.flatMap((s) => s.lines.map((l) => l.id)))]
  const size = (tex: string) => texSize(tex)
  const hs = ids.map((id) => Math.max(...steps.flatMap((s) => s.lines.filter((l) => l.id === id).map((l) => size(l.tex).h))) * EM + 10)
  const most = Math.max(...steps.map((s) => s.lines.reduce((a, l) => a + hs[ids.indexOf(l.id)], 0)))
  return {
    need: Math.max(...steps.flatMap((s) => s.lines.map((l) => size(l.tex).w))) * EM * 0.92,
    h: most,
    steps: steps.map((s) => {
      let y = 0
      return s.lines.map((l): Item => {
        const h = hs[ids.indexOf(l.id)]
        y += h
        return { k: 'tex', id: l.id, x: 0, y: y - h, w: width, h, tex: l.tex, tone: l.tone, from: l.from }
      })
    }),
  }
}
