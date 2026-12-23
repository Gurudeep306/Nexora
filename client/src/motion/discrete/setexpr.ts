/*
  Nexora Motion, discrete: reads a set expression on A, B, C (and D) and works
  it out region by region. ∪ ∩ − ⊕ and a complement ' after what it covers;
  | & - ^ are taken too. ∩ binds before ∪, − and ⊕; those three go from left
  to right, so the brackets decide.
*/
export type SetExpr = { op: 'set'; name: string } | { op: 'not'; of: SetExpr } | { op: '∪' | '∩' | '−' | '⊕'; l: SetExpr; r: SetExpr }

export function readSets(text: string, names = 'ABC'): SetExpr {
  const s = [...text.replace(/\s/g, '').replace(/[|+]/g, '∪').replace(/&/g, '∩').replace(/[-\\–]/g, '−').replace(/[\^△Δ]/g, '⊕').replace(/[’ᶜ]/g, "'")]
  let i = 0
  const atom = (): SetExpr => {
    let e: SetExpr
    if (s[i] === '(') {
      i++
      e = loose()
      if (s[i++] !== ')') throw new Error('A bracket is not closed.')
    } else if (s[i] && names.includes(s[i])) e = { op: 'set', name: s[i++] }
    else throw new Error(s[i] ? `“${s[i]}” cannot stand there. Use ${[...names].join(', ')}, ∪, ∩, −, ⊕, ' and brackets.` : 'The expression stops too early.')
    while (s[i] === "'") {
      i++
      e = { op: 'not', of: e }
    }
    return e
  }
  const tight = (): SetExpr => {
    let e = atom()
    while (s[i] === '∩') {
      i++
      e = { op: '∩', l: e, r: atom() }
    }
    return e
  }
  const loose = (): SetExpr => {
    let e = tight()
    while (s[i] === '∪' || s[i] === '−' || s[i] === '⊕') {
      const op = s[i++] as '∪' | '−' | '⊕'
      e = { op, l: e, r: tight() }
    }
    return e
  }
  const e = loose()
  if (i < s.length) throw new Error(`“${s[i]}” is one too many.`)
  return e
}

/** Is a point that lies in exactly these sets in the expression? */
export function inside(e: SetExpr, region: string): boolean {
  if (e.op === 'set') return region.includes(e.name)
  if (e.op === 'not') return !inside(e.of, region)
  const [l, r] = [inside(e.l, region), inside(e.r, region)]
  return e.op === '∪' ? l || r : e.op === '∩' ? l && r : e.op === '−' ? l && !r : l !== r
}
export const setText = (e: SetExpr, top = true): string => (e.op === 'set' ? e.name : e.op === 'not' ? `${setText(e.of, false)}'` : ((t) => (top ? t : `(${t})`))(`${setText(e.l, false)} ${e.op} ${setText(e.r, false)}`))
/** The parts in the order they are worked out, the whole one last; sets alone are left out. */
export const parts = (e: SetExpr): SetExpr[] => (e.op === 'set' ? [] : e.op === 'not' ? [...parts(e.of), e] : [...parts(e.l), ...parts(e.r), e])
