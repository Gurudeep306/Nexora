/*
  Nexora Motion, compiler, chapter 2: FORTRAN 77, where blanks mean nothing and no word is reserved. Only the two
  statements the exam plays with: a DO loop and an assignment. Checked against _checks/cd/_lib02.py.
*/
export interface Fortran {
  /** The statement without its blanks. */
  text: string
  /** Is it a loop? Known only at `decides`, the place of the first comma outside brackets (or the end). */
  loop: boolean
  equals: number
  decides: number
  tokens: { text: string; at: number }[]
  /** Why it is no valid statement, or ''. */
  wrong: string
}

export function readFortran(line: string): Fortran {
  const text = line.replace(/\s/g, '').toUpperCase()
  const equals = text.indexOf('=')
  if (equals < 1) throw new Error('Write an assignment or a DO loop: it needs an = sign.')
  let depth = 0
  let comma = -1
  for (let i = equals + 1; i < text.length && comma < 0; i++) {
    if (text[i] === '(') depth++
    else if (text[i] === ')') depth--
    else if (text[i] === ',' && !depth) comma = i
  }
  const head = /^DO(\d+)([A-Z][A-Z0-9]*)$/.exec(text.slice(0, equals))
  const loop = !!head && comma > 0
  const tokens: Fortran['tokens'] = []
  let at = 0
  const take = (t: string) => {
    tokens.push({ text: t, at })
    at += t.length
  }
  if (loop) ['DO', head[1], head[2]].forEach(take)
  let wrong = ''
  while (at < text.length) {
    const rest = text.slice(at)
    const m = /^([A-Z][A-Z0-9]*|\d+(\.\d*)?|\.\d+|\*\*|[-+*/(),=])/.exec(rest)
    if (!m) throw new Error(`${rest[0]} is not used in these statements.`)
    take(m[0])
  }
  const operand = (t: string) => /^[A-Z0-9.]/.test(t)
  tokens.forEach((t, i) => {
    const next = tokens[i + 1]?.text
    if (/^(\*\*|[*/])$/.test(t.text) && (!next || (!operand(next) && next !== '('))) wrong ||= `${t.text}${next ?? ''}: an operand is missing after ${t.text}.`
  })
  if (!loop && !/^[A-Z][A-Z0-9]*(\([^=]*\))?$/.test(text.slice(0, equals))) wrong ||= `${text.slice(0, equals)} cannot stand before the = sign.`
  if (!loop && comma > 0) wrong ||= 'A comma outside brackets has no place in an assignment.'
  if (at && equals === text.length - 1) wrong ||= 'Nothing follows the = sign.'
  const dot = text.indexOf('.', equals)
  return { text, loop, equals, decides: loop ? comma : dot > 0 ? dot : text.length - 1, tokens, wrong }
}
