/* Compiler Design, second file: phases, attributes, ambiguity, liveness, lexers,
   three-address code, flow graphs, run time, optimisation. Parsing is in cd.mjs. */
import { F, pool, k, code, tbl, range, sum, rawFig, T, graphFig, circlePts } from '../lib.mjs'
const s = 'cd'

/* ══ Small helpers ═════════════════════════════════════════════════════════ */
const uniq = (xs) => [...new Set(xs)]
const eq = (a, b) => [...a].sort().join('\u0001') === [...b].sort().join('\u0001')
const setv = (xs) => ([...xs].length ? `$\\{${[...xs].sort().join(', ')}\\}$` : '$\\emptyset$')
const LAB = ['P', 'Q', 'R', 'S']
/** Draw until `f` returns something; the bound keeps every loop finite. */
const until = (f, n = 3000) => { for (let i = 0; i < n; i++) { const x = f(); if (x) return x } throw new Error('redraw') }

/* ── Grammars: { S, N, P: [[lhs, [symbols]]] } ── */
const mk = (src) => {
  const P = []
  for (const line of src.split(';')) { const [l, rhs] = line.split('->'); for (const a of rhs.split('|')) P.push([l.trim(), a.trim().split(/\s+/).filter((x) => x && x !== 'ε')]) }
  return fin(P)
}
const fin = (P) => ({ S: P[0][0], N: uniq(P.map((p) => p[0])), P })
const ren = (G, m) => fin(G.P.map(([l, b]) => [m[l] ?? l, b.map((x) => m[x] ?? x)]))
const mirror = (G) => fin(G.P.map(([l, b]) => [l, [...b].reverse()]))
const tx = (x) => (['#', '&', '%', '$'].includes(x) ? '\\' + x : /^[a-z]{2,}$/.test(x) ? `\\mathbf{${x}}` : x)
const seq = (b) => (b.length ? b.map(tx).join('\\,') : '\\epsilon')
const alts = (G, A) => G.P.filter((p) => p[0] === A).map((p) => p[1])
const gl = (G) => G.N.map((A) => `$${A} \\to ${alts(G, A).map(seq).join(' \\mid ')}$`).join(', ')
const pr = ([l, b]) => `$${l} \\to ${seq(b)}$`
const minLen = (G) => {
  const m = Object.fromEntries(G.N.map((A) => [A, Infinity]))
  for (let ch = true; ch; ) { ch = false; for (const [l, b] of G.P) { const v = sum(b.map((x) => m[x] ?? 1)); if (v < m[l]) { m[l] = v; ch = true } } }
  return m
}
/** All strings of at most `max` symbols. */
function lang(G, max) {
  const L = Object.fromEntries(G.N.map((A) => [A, new Set()]))
  for (let ch = true; ch; ) {
    ch = false
    for (const [l, b] of G.P) {
      let cur = new Set([''])
      for (const x of b) { const nx = new Set(); for (const u of cur) for (const v of L[x] ?? [x]) { const w = u && v ? `${u} ${v}` : u || v; if (!w || w.split(' ').length <= max) nx.add(w) } cur = nx }
      for (const w of cur) if (!L[l].has(w)) { L[l].add(w); ch = true }
    }
  }
  return [...L[G.S]].map((w) => (w ? w.split(' ') : [])).sort((a, b) => a.length - b.length || (a.join() < b.join() ? -1 : 1))
}
/** Every parse tree of w (at most `cap` per span): nodes { p: production, c: children }. The grammar has no A ⇒+ A. */
function trees(G, w, cap = 40) {
  const m = minLen(G)
  const memo = new Map()
  const sq = (b, i, j) => {
    if (!b.length) return i === j ? [[]] : []
    const [x, ...rest] = b
    if (!G.N.includes(x)) return w[i] === x && i < j ? sq(rest, i + 1, j).map((t) => [x, ...t]) : []
    const out = []
    const mr = sum(rest.map((y) => m[y] ?? 1))
    for (let e = i + m[x]; e <= j - mr; e++) { const R = sq(rest, e, j); if (R.length) for (const a of nt(x, i, e)) for (const t of R) if (out.length < cap) out.push([a, ...t]) }
    return out
  }
  const nt = (A, i, j) => {
    const key = `${A} ${i} ${j}`
    if (memo.has(key)) return memo.get(key)
    const o = []
    for (const p of G.P) if (p[0] === A) for (const c of sq(p[1], i, j)) o.push({ p, c })
    memo.set(key, o)
    return o
  }
  return nt(G.S, 0, w.length)
}
const isLeftRec = (G) => {
  const m = minLen(G)
  const reach = (A) => { const o = new Set(); const st = [A]; while (st.length) { const X = st.pop(); for (const b of alts(G, X)) for (const y of b) { if (!G.N.includes(y)) break; if (!o.has(y)) { o.add(y); st.push(y) } if (m[y] > 0) break } } return o }
  return G.N.find((A) => reach(A).has(A))
}

/* ══ Phases ════════════════════════════════════════════════════════════════ */
const PH = { lex: 'Lexical analyser', syn: 'Syntax analyser', sem: 'Semantic analyser', icg: 'Intermediate code generator', opt: 'Code optimiser', gen: 'Code generator', link: 'Linker', run: 'Run time (not found by the compiler)' }
const PHASES = [
  { left: 'Error in a C program', right: 'Detected by', t: 'Match each error in a C program with the stage that detects it first.', rev: true, b: {
    lex: [['An illegal character, as in `x = a @ b;`', 'no token of C begins with `@`'], ['A string constant whose closing quote is missing', 'the lexer reaches the end of the line inside the string'], ['A comment opened by `/*` that is never closed', 'the lexer reaches the end of the file inside the comment']],
    syn: [['A missing semicolon after `x = 5`', 'the token order does not fit the grammar'], ['An unbalanced bracket, as in `x = (a + b;`', 'the parser finds `;` where it needs `)`'], ['An `else` that has no matching `if`', 'no production allows `else` there'], ['Two operands with no operator, as in `x = a b;`', 'each token is valid but their order is not']],
    sem: [['Use of a variable that is not declared', 'the name has no entry in the symbol table for that scope'], ['Multiplying two pointers, as in `p * q`', 'the operand types do not fit the operator'], ['Calling a function with too few arguments', 'the call must be compared with the declared prototype'], ['Two declarations of the same variable in one block', 'the symbol table already has that name in the scope']],
    link: [['A function that is declared and called but defined in no file or library', 'the call compiles, but its address cannot be resolved'], ['Two files that both define a global function `f`', 'each file compiles alone, but the names clash when they are joined']],
    run: [['Division by a variable whose value was read as 0', 'the value is known only while the program runs'], ['Following a pointer that became NULL after a failed search', 'the pointer value is known only while the program runs'], ['Recursion so deep that the stack overflows', 'the depth depends on the input']] } },
  { left: 'Phase', right: 'Output', t: 'Match each phase of a compiler with the output it produces.', b: {
    lex: [['Stream of tokens', 'it groups characters into tokens'], ['Pairs of the form (token name, attribute value)', 'each lexeme becomes one such pair']], syn: [['Parse tree', 'it builds the tree of the grammar from the tokens']], sem: [['Tree annotated with checked types', 'it adds type information to the syntax tree']],
    icg: [['Three-address code', 'it writes the program for an abstract machine'], ['Quadruples or triples', 'these are ways to store three-address code']], opt: [['Improved intermediate code with fewer instructions', 'it rewrites the code without changing its meaning']], gen: [['Assembly or machine code', 'it writes instructions of the target machine'], ['Instructions with registers assigned', 'it chooses instructions and registers of the target machine']] } },
  { left: 'Input', right: 'Phase', t: 'Match each input with the compiler phase that reads it.', rev: true, b: {
    lex: [['Stream of characters', 'the lexer reads the source text itself']], syn: [['Stream of tokens', 'the parser reads the output of the lexer']], sem: [['Syntax tree without type information', 'the semantic analyser checks and annotates the tree']], icg: [['Tree annotated with types', 'the tree is ready to be turned into three-address code']], gen: [['Optimised intermediate code', 'the last phase turns it into target instructions']] } },
  { left: 'Phase', right: 'Related concept', t: 'Match each part of a compiler with the concept most closely related to it.', b: {
    lex: [['Regular expressions', 'token patterns are regular'], ['Finite automata', 'a scanner is a DFA with actions'], ['Longest match rule', 'the scanner takes the longest lexeme']], syn: [['Context-free grammars', 'the nesting of a program is context-free'], ['Pushdown automata', 'a parser is a pushdown automaton'], ['Shift and reduce moves', 'a bottom-up parser works by these moves']], sem: [['Type checking', 'types are checked here'], ['Scope resolution of names', 'each use of a name is tied to its declaration']],
    icg: [['Backpatching of jump targets', 'targets are filled in while jumps are generated']], opt: [['Common subexpression elimination', 'this removes repeated computations'], ['Dead code elimination', 'this removes results that are never used'], ['Loop-invariant code motion', 'this moves code out of a loop']], gen: [['Instruction selection', 'target instructions are chosen here'], ['Register allocation', 'values are placed in registers here']] } },
  { left: 'Task', right: 'Phase', t: 'Match each task with the compiler phase that carries it out.', rev: true, b: {
    lex: [['Removing white space and comments', 'they never reach the parser'], ['Telling a keyword from an identifier', 'both match the same pattern, so a keyword table is used']], syn: [['Checking that statements follow the grammar', 'this is the job of the parser'], ['Grouping operands by operator precedence', 'the grammar fixes this in the parse tree']], sem: [['Inserting a conversion from `int` to `float` in `f = f + i;`', 'this needs the types of the operands'], ['Checking that `break` lies inside a loop or a switch', 'this is a context condition on a program that parses correctly']],
    icg: [['Turning `a = b + c * d` into `t1 = c * d`, `a = b + t1`', 'these are three-address instructions']], opt: [['Replacing `x = y * 1` by `x = y` in intermediate code', 'this is an algebraic simplification']], gen: [['Choosing registers and addressing modes', 'these belong to the target machine']] } },
]
F({
  id: 'cd-phase-match', s, tp: 'lexical', m: 1, w: 1.8, tpl: 'cd.phases', tags: ['compiler-phases', 'matching', 'semantic-analysis'], basis: ['cse-2016-2-cs-19', 'cse-2017-2-cs-5', 'cse-2024-2-cs-11'],
  gen(r) {
    const B = r.pick([PHASES[0], ...PHASES])
    const keys = r.sample(Object.keys(B.b), 4)
    const it = keys.map((x) => { const [t, why] = r.pick(B.b[x]); return { ph: PH[x], t, why } })
    const L = it.map((x) => (B.rev ? x.t : x.ph))
    const perm = r.shuffle([0, 1, 2, 3]) // perm[j] = item shown in right row j
    const right = L.map((_, i) => perm.indexOf(i) + 1)
    const show = (a) => a.map((x, i) => `${LAB[i]}-${x}`).join(', ')
    const wrong = []
    const all = r.shuffle([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]])
    for (const [a, b] of all.slice(0, 2)) { const w = [...right]; [w[a], w[b]] = [w[b], w[a]]; wrong.push(w) }
    const cyc = [1, 2, 3, 0].map((i) => right[i])
    wrong.push(cyc, [3, 0, 1, 2].map((i) => right[i]))
    const say = (i) => (B.rev ? `${it[i].t} goes with **${it[i].ph}**: ${it[i].why}.` : `**${it[i].ph}** goes with "${it[i].t}": ${it[i].why}.`)
    return {
      t: `${B.t}\n\n${tbl(['', B.left, '', B.right], L.map((x, i) => [`(${LAB[i]})`, x, `(${i + 1})`, B.rev ? it[perm[i]].ph : it[perm[i]].t]))}`,
      mcq: { c: [show(right), 'Every pair is right.'], w: wrong.map((w) => { const i = w.findIndex((x, j) => x !== right[j]); return [show(w), `(${LAB[i]}) must go with (${right[i]}), because ${it[i].why}.`] }) },
      ap: 'Fix the pairs that are certain first. Each certain pair removes options, so two or three pairs are usually enough.', con: ['Phases of a compiler'],
      st: [['Work out each pair', it.map((_, i) => `- (${LAB[i]}) ${say(i)} This is entry (${right[i]}).`).join('\n')], ['Collect the pairs', `The match is **${show(right)}**.`]],
      pit: B === PHASES[0] ? ['A token sequence can be correct for the lexer and the parser and still be wrong for the semantic analyser. Undeclared names and wrong types are the usual examples.'] : ['Do not mix up what a phase reads with what it writes. The output of one phase is the input of the next.'],
      chk: () => right.every((x, i) => perm[x - 1] === i),
    }
  },
})
pool({
  id: 'cd-pool-phases', s, tp: 'lexical', m: 1, w: 1.4, tpl: 'cd.phases', tags: ['compiler-phases', 'front-end', 'back-end'], basis: ['cse-2023-cs-1', 'cse-2021-2-cs-3', 'cse-2022-cs-3', 'cse-2018-cs-8'],
  stem: 'Which of the following statements about the phases of a compiler is/are TRUE?',
  idea: 'Ask what each phase reads, what it writes and what information it has. A phase can detect an error only if it has the information needed to see it.',
  items: [
    ['Token patterns of a programming language are usually specified by regular expressions and recognised by a finite automaton.', true, 'Identifiers, numbers and operators are regular languages, so a DFA is enough.'],
    ['Checking that every variable is declared before it is used is done during semantic analysis.', true, 'This needs the symbol table and is a context condition that the context-free grammar does not express.'],
    ['The front end of a compiler depends mainly on the source language and is largely independent of the target machine.', true, 'Lexical, syntax and semantic analysis deal with the source language only.'],
    ['With a common intermediate representation, compilers for $m$ languages and $n$ machines can be built from $m$ front ends and $n$ back ends.', true, 'Each front end writes the same representation and each back end reads it, so $m \\times n$ separate compilers are not needed.'],
    ['Several phases of a compiler can be combined into one pass over the program.', true, 'A phase is a logical step. A pass is one reading of the program, and it may do the work of many phases.'],
    ['In the C statement `fi (x == 3) y = 1;` the misspelt word `fi` is not reported by the lexical analyser.', true, 'The word `fi` is a valid identifier, so the lexer returns the token id.'],
    ['An abstract syntax tree leaves out details of the grammar, such as brackets and single productions, that appear in the parse tree.', true, 'The abstract syntax tree keeps only operators and operands. Its shape already shows the grouping.'],
    ['Code optimisation must keep the meaning of the program unchanged.', true, 'An optimisation is allowed only if the program still gives the same results.'],
    ['A call to a function that is declared but defined in no file or library is reported by the linker.', true, 'The compiler accepts the call because of the declaration. The missing address is noticed when the object files are joined.'],
    ['Arbitrarily deep nesting of brackets can be checked by a context-free grammar but not by a regular expression.', true, 'The language of balanced brackets is context-free and not regular.'],
    ['Register allocation is carried out in the front end of a compiler.', false, 'It depends on the registers of the target machine, so it belongs to the back end.'],
    ['Each phase of a compiler needs its own separate pass over the source program.', false, 'Many phases can work together in one pass. A parser, for example, can call the lexer whenever it needs a token.'],
    ['A missing semicolon in a C program is detected by the lexical analyser.', false, 'All tokens present are valid. Only the parser sees that their order does not fit the grammar.'],
    ['The syntax analyser reads a stream of characters and writes a stream of tokens.', false, 'That is the lexical analyser. The syntax analyser reads tokens and builds a tree.'],
    ['Without a code optimisation phase, a compiler cannot produce correct target code.', false, 'Optimisation is optional. It improves the code but is not needed for correctness.'],
    ['The back end of a compiler contains the phases that depend on the syntax of the source language.', false, 'The back end works on the intermediate representation. It depends on the target machine.'],
    ['Adding a value to an array name of an incompatible type is detected by the lexical analyser.', false, 'Type rules need declarations and operand types, which are available only in semantic analysis.'],
    ['Three-address code can be generated only after the registers of the target machine have been assigned.', false, 'Three-address code uses names and temporaries without limit. Registers are assigned later, in code generation.'],
  ],
})

/* ══ Attributes ════════════════════════════════════════════════════════════ */
pool({
  id: 'cd-pool-sdd', s, tp: 'sdt', m: 1, w: 1.3, tpl: 'cd.sddattr', tags: ['s-attributed', 'l-attributed', 'syntax-directed-definition'], basis: ['cse-2024-2-cs-19', 'cse-2020-cs-33', 'cse-2025-2-cs-12'],
  stem: 'Which of the following statements about syntax-directed definitions (SDDs) is/are TRUE?',
  idea: 'A synthesized attribute at a node comes from the children (and the node itself). An inherited attribute comes from the parent, the siblings and the node itself. L-attributed definitions allow only information from the parent and from the left.',
  items: [
    ['Every S-attributed definition is also L-attributed.', true, 'It has only synthesized attributes, and the restriction on L-attributed definitions concerns inherited attributes only.'],
    ['The attributes of an S-attributed definition can be evaluated during bottom-up parsing by keeping their values on the parser stack.', true, 'At a reduction the values of all children are on the stack, so the value of the parent can be computed.'],
    ['In an L-attributed definition, for a production $A \\to X_1 X_2 \\ldots X_n$, an inherited attribute of $X_j$ may depend on attributes of $X_1, \\ldots, X_{j-1}$.', true, 'These symbols lie to the left of $X_j$ and have been evaluated already.'],
    ['In an L-attributed definition, for a production $A \\to X_1 X_2 \\ldots X_n$, an inherited attribute of $X_j$ may depend on an inherited attribute of $A$.', true, 'The inherited attributes of the parent are known before its children are visited.'],
    ['If the dependency graph of a parse tree has a cycle, the attributes on the cycle have no valid order of evaluation.', true, 'Each attribute on the cycle would have to be evaluated before itself.'],
    ['Any topological order of an acyclic dependency graph is a valid order for evaluating the attributes.', true, 'In a topological order each attribute comes after all attributes it depends on.'],
    ['All attributes of an L-attributed definition can be evaluated in one depth-first, left-to-right traversal of the parse tree.', true, 'Inherited attributes are computed on the way down and synthesized attributes on the way up.'],
    ['For the declaration production $D \\to T\\,L$, the rule $L.type = T.type$ defines an inherited attribute of $L$.', true, '$L$ is a child in the production and gets the value from its sibling $T$.'],
    ['If the underlying grammar is LR, an S-attributed definition can be written as a translation scheme with every action at the right end of its production.', true, 'This is a postfix translation scheme. Each action runs when its production is reduced.'],
    ['Every L-attributed definition is also S-attributed.', false, 'An L-attributed definition may use inherited attributes, and an S-attributed definition may not.'],
    ['In an L-attributed definition, for a production $A \\to X_1 X_2$, an inherited attribute of $X_1$ may depend on a synthesized attribute of $X_2$.', false, '$X_2$ lies to the right of $X_1$, so its synthesized attribute is not known when $X_1$ is visited.'],
    ['In an L-attributed definition, for a production $A \\to X_1 X_2$, an inherited attribute of $X_1$ may depend on a synthesized attribute of $A$.', false, 'The synthesized attribute of $A$ is computed after its children. Only the inherited attributes of $A$ may be used.'],
    ['A synthesized attribute at a parse tree node is computed from the attribute values at its parent.', false, 'It is computed from the children of the node and the node itself. Values from the parent give an inherited attribute.'],
    ['An L-attributed definition cannot contain synthesized attributes.', false, 'It may contain both kinds. The restriction is only on what the inherited attributes depend on.'],
    ['An S-attributed definition can be evaluated only after the whole parse tree has been built in memory.', false, 'A bottom-up parser can evaluate it during parsing, without building the tree.'],
    ['For the production $D \\to T\\,L$, using the rule $L.type = T.type$ keeps an SDD S-attributed.', false, 'The rule defines an inherited attribute of $L$, so the SDD is not S-attributed. It can still be L-attributed.'],
  ],
})
/** One production with its rules. refs: [symbol index (0 = head), 's' | 'i']. */
function sddRules(r, kind) {
  const n = r.pick([2, 2, 3])
  const [H, ...X] = r.sample(['A', 'B', 'C', 'D', 'E', 'P', 'Q', 'R'], n + 1)
  const rules = []
  const kids = range(1, n)
  if (kind === 'S') rules.push([[0, 's'], r.sample(kids, r.int(1, 2)).sort().map((j) => [j, 's'])])
  else {
    const j = kind === 'L' ? r.int(1, n) : r.int(1, n)
    const okRefs = [[0, 'i'], ...range(1, j - 1).map((q) => [q, 's'])]
    if (kind === 'L') rules.push([[j, 'i'], r.sample(okRefs, Math.min(okRefs.length, r.int(1, 2)))])
    else {
      const badRefs = [[0, 's'], ...range(j + 1, n).map((q) => [q, 's'])]
      rules.push([[j, 'i'], [r.pick(badRefs), ...(r.bool(0.5) ? [r.pick(okRefs)] : [])]])
    }
    // A second inherited attribute, or the head's own result.
    const j2 = r.pick(kids)
    if (j2 !== j && r.bool(0.5)) rules.push([[j2, 'i'], [r.pick([[0, 'i'], ...(j < j2 ? [[j, 'i']] : []), ...range(1, j2 - 1).map((q) => [q, 's'])])]])
    if (!rules.some((x) => x[1].some((y) => y[0] === 0 && y[1] === 's')) && r.bool(0.7) || rules.some((x) => x[1].some((y) => y[0] === 0 && y[1] === 's'))) rules.push([[0, 's'], r.sample(kids, r.int(1, 2)).sort().map((q) => [q, 's'])])
  }
  const S = [H, ...X]
  const at = ([q, a]) => `${S[q]}.${a}`
  const cst = rules.map(([, refs]) => (refs.length === 1 && r.bool(0.4) ? ` + ${r.int(1, 3)}` : ''))
  const ops = rules.map(() => r.pick([' + ', ' + ', ' * ']))
  const shown = rules.map(([t, refs], i) => `${at(t)} = ${refs.map(at).join(ops[i])}${cst[i]}`)
  return { S, X, rules, text: `$${H} \\to ${X.join('\\,')}$ with rules $${shown.join(';\\ ').replace(/ \* /g, ' \\times ')}$`, at, shown }
}
const sddClass = (q) => {
  const bad = q.rules.find(([t, refs]) => t[1] === 'i' && refs.some(([x, a]) => (x === 0 ? a === 's' : x > t[0])))
  const inh = q.rules.find(([t, refs]) => t[1] === 'i' || refs.some((y) => y[1] === 'i'))
  return { L: !bad, S: !inh, bad, inh }
}
F({
  id: 'cd-sdd-which', s, tp: 'sdt', m: 2, w: 1.7, lv: 3, tpl: 'cd.sddattr', tags: ['l-attributed', 's-attributed', 'inherited-attributes'], basis: ['cse-2025-2-cs-12', 'cse-2020-cs-33', 'cse-2026-1-cs-43', 'cse-2019-cs-36'],
  gen(r) {
    const form = r.pick(['L', 'L', 'S', 'LnS', 'nL'])
    const ask = { L: ['L-attributed', (c) => c.L], S: ['S-attributed', (c) => c.S], LnS: ['L-attributed but NOT S-attributed', (c) => c.L && !c.S], nL: ['NOT L-attributed', (c) => !c.L] }[form]
    const q = until(() => { const kinds = r.pick([['S', 'L', 'L', 'N'], ['S', 'L', 'N', 'N'], ['S', 'L', 'L', 'N'], ['S', 'S', 'L', 'N'], ['L', 'L', 'N', 'N']]); const xs = kinds.map((x) => sddRules(r, x)); const v = xs.map((x) => ask[1](sddClass(x))); return v.some(Boolean) && new Set(xs.map((x) => x.text)).size === 4 && xs })
    const why = (x) => {
      const c = sddClass(x)
      const nm = (t) => `$${x.at(t)}$`
      const l = c.bad ? (() => { const [t, refs] = c.bad; const y = refs.find(([z, a]) => (z === 0 ? a === 's' : z > t[0])); return `The inherited attribute ${nm(t)} uses ${nm(y)}, ${y[0] === 0 ? 'a synthesized attribute of the head, which is known only after all children' : `an attribute of a symbol to the right of $${x.S[t[0]]}$`}. So it is not L-attributed.` })()
        : c.S ? `Only the synthesized attribute $${x.S[0]}.s$ is defined, from attributes of the children. So it is S-attributed, and therefore also L-attributed.`
          : `${c.inh[0][1] === 'i' ? `Each inherited attribute uses only inherited attributes of $${x.S[0]}$ or attributes of symbols to its left` : 'It uses an inherited attribute of the head'}. So it is L-attributed, but not S-attributed.`
      return l
    }
    return {
      t: `In the following syntax-directed definitions (SDDs), an attribute named $s$ is a synthesized attribute and an attribute named $i$ is an inherited attribute. Each option gives one production together with all its semantic rules. Judging by these rules alone, which of the following is/are ${ask[0]}?`,
      msq: q.map((x) => [x.text, ask[1](sddClass(x)), why(x)]),
      ap: 'S-attributed means that no inherited attribute is used. L-attributed means that each inherited attribute of a body symbol uses only inherited attributes of the head and attributes of body symbols to its left.', con: ['S-attributed definition', 'L-attributed definition'],
      st: [['The two tests', 'For $A \\to X_1 X_2 \\ldots X_n$ look at each rule that defines $X_j.i$. It may use $A.i$ and the attributes of $X_1, \\ldots, X_{j-1}$. It may not use $A.s$ or anything to the right of $X_j$. A rule for $A.s$ causes no problem for an L-attributed definition.'], ['Apply them to each option', q.map((x) => `- ${x.text}: ${why(x)}`).join('\n')], ['Answer', `Keep the options that are ${ask[0]}.`]],
      pit: ['The synthesized attribute of the head is not available to the children. Only the inherited attribute of the head is.', 'Every S-attributed SDD counts as L-attributed too.'],
      chk: () => q.every((x) => {
        // Walk the production once, left to right, and see if every rule can be evaluated in time.
        const known = new Set(['0i'])
        let ok = true
        const fire = (j, a) => { for (const [t, refs] of x.rules) if (t[0] === j && t[1] === a) { if (refs.every((y) => known.has(y.join('')))) known.add(t.join('')); else ok = false } }
        for (const j of range(1, x.X.length)) { fire(j, 'i'); known.add(`${j}s`) }
        fire(0, 's')
        const noI = !/\.i/.test(x.text)
        const c = sddClass(x)
        return ok === c.L && noI === c.S
      }),
    }
  },
})

/* ══ Ambiguity ═════════════════════════════════════════════════════════════ */
const AMB = ['S -> S S | a', 'S -> a S | S a | b', 'S -> a S b | S S | a b', 'S -> a S b S | b S a S | ε', 'S -> S c S | a | b', 'S -> a S | a S b S | c', 'S -> A | B ; A -> a A b | a b ; B -> a b B | a b', 'S -> a S | a a S | b', 'S -> a S b | a S | c', 'S -> a S b b | a S b | c', 'S -> a B | A b ; A -> a A | a ; B -> b B | b', 'S -> A S | c ; A -> a | a b | b', 'S -> A B ; A -> a A | ε ; B -> a B | b', 'S -> A a A | b ; A -> a A | a']
const UNA = [
  ['S -> a S b | c', 'the number of outer pairs around the middle symbol fixes the derivation'],
  ['S -> a S a | b S b | c', 'the outer symbol fixes the production at every step'],
  ['S -> a S b S | ε', 'the first symbol must be matched by one fixed partner, so the split is forced'],
  ['S -> a S S | b', 'this is operator-first (or operator-last) notation, where the string fixes the operands'],
  ['S -> S a | S b | c', 'one symbol at the end decides each step'],
  ['S -> S c A | A ; A -> a | b', 'the operator is recursive on one side only, so there is a single grouping'],
  ['S -> a S | A ; A -> a A b | c', 'the matched pairs next to the middle must come from $A$, and the extra symbols from $S$'],
  ['S -> a S b | A ; A -> a A | c', 'the pairs are produced first and all extra symbols after them, in one way'],
  ['S -> a A | b ; A -> b S | a', 'the symbol at the end decides the production at each step'],
  ['S -> A S | c ; A -> a A b | a b', 'each block of $a$ symbols closed by the same number of $b$ symbols is found in one way'],
  ['S -> a S a | b S b | a | b', 'the outer symbols and the length fix the production at every step'],
  ['S -> A B ; A -> a A | a ; B -> b B | b', 'the split lies exactly where the symbols change'],
]
const ambCache = new Map()
const witness = (src) => { if (!ambCache.has(src)) { const G = mk(src); ambCache.set(src, lang(G, 7).find((w) => trees(G, w).length > 1)) } if (!ambCache.get(src)) throw new Error(`not ambiguous: ${src}`); return ambCache.get(src) }
F({
  id: 'cd-ambig-which', s, tp: 'parsing', m: 1, w: 1.6, tpl: 'cd.ambig', tags: ['ambiguity', 'ambiguous-grammar', 'parse-tree'], basis: ['cse-2026-1-cs-15', 'cse-2026-2-cs-19', 'cse-2017-2-cs-32'],
  gen(r) {
    const neg = r.bool(0.35)
    const nA = r.pick([1, 2, 2, 3])
    const one = (src, un) => {
      const G0 = mk(src)
      const T = uniq(G0.P.flatMap((p) => p[1])).filter((x) => !G0.N.includes(x))
      const m = Object.fromEntries(T.map((x, i) => [x, r.sample(r.pick([['a', 'b', 'c'], ['x', 'y', 'z'], ['0', '1', '2'], ['p', 'q', 'r']]), 3)[i]]))
      if (new Set(Object.values(m)).size < T.length) return null
      const fl = r.bool()
      const X = ren(fl ? mirror(G0) : G0, m)
      const w0 = un ? null : witness(src)
      const w = w0 && (fl ? [...w0].reverse() : w0).map((x) => m[x])
      return { G: X, w, un: un && un.replace(/\$([ab])\$/g, (_, x) => `$${m[x]}$`) }
    }
    const get = (src, un) => until(() => one(src, un))
    const xs = [...r.sample(AMB, nA).map((x) => get(x)), ...r.sample(UNA, 4 - nA).map((x) => get(...x))]
    const why = (x) => (x.w ? `Ambiguous: the string $${seq(x.w)}$ has ${trees(x.G, x.w, 40).length === 2 ? 'two' : 'at least two'} different parse trees.` : `Unambiguous: ${x.un}.`)
    const two = xs.find((x) => x.w)
    const br = (t) => (typeof t === 'string' ? tx(t) : `[_{${t.p[0]}}\\,${t.c.length ? t.c.map(br).join('\\,') : '\\epsilon'}\\,]`)
    const tw = two && trees(two.G, two.w, 2)
    return {
      t: `Each option gives a context-free grammar with start symbol $S$. Which of the grammars is/are ${neg ? 'UNAMBIGUOUS' : 'AMBIGUOUS'}?`,
      msq: xs.map((x) => [gl(x.G), neg ? !x.w : !!x.w, why(x)]),
      ap: 'A grammar is ambiguous if some string has two different parse trees. Look for a short string that can be split or derived in two ways. If each step is forced by the string, the grammar is unambiguous.', con: ['Ambiguous grammar', 'Parse trees'],
      st: [['Signs to look for', 'Danger signs are a production such as $S \\to S\\,S$, recursion on both ends, a shared prefix with an optional ending (dangling else), and two nonterminals that can produce the same string.'], ['Check each grammar', xs.map((x) => `- ${gl(x.G)}. ${why(x)}`).join('\n')], ...(tw ? [['Two trees for one string', `For ${gl(two.G)} the string $${seq(two.w)}$ has the trees\n\n- $${br(tw[0])}$\n- $${br(tw[1])}$\n\nA bracket $[_X \\ldots]$ shows the part that comes from $X$.`]] : [])],
      pit: ['Being left-recursive, or needing left factoring, does not make a grammar ambiguous.'],
      chk: () => xs.every((x) => { const c = lang(x.G, 7).some((w) => trees(x.G, w, 3).length > 1); return c === !!x.w && (!x.w || trees(x.G, x.w).length > 1) }),
    }
  },
})
F({
  id: 'cd-leftrec', s, tp: 'parsing', m: 2, w: 1.1, tpl: 'cd.ambig', tags: ['left-recursion', 'left-factoring', 'grammar-transformation'], basis: ['cse-2016-2-cs-46', 'cse-2025-2-cs-41', 'cse-2017-2-cs-32'],
  gen(r) {
    const form = r.pick(['direct', 'direct', 'indirect', 'factor'])
    const t = r.sample(['a', 'b', 'c', 'd', 'e', 'f'], 6)
    const n = r.pick(['A', 'E', 'L', 'X'])
    const n1 = `${n}'`
    let G, R, W, how, goal
    if (form === 'direct') {
      const al = r.pick([[[t[0]], [t[1]]], [[t[0], t[1]]], [[t[0]], [t[1], t[0]]], [[t[0]]]])
      const be = al.length > 1 && r.bool() ? [[t[2]]] : [[t[2]], [t[3]]]
      G = fin([...al.map((x) => [n, [n, ...x]]), ...be.map((x) => [n, x])])
      const A = (xs, tail = [n1]) => xs.map((x) => [n, [...x, ...tail]])
      const B = (xs, tail = [n1]) => xs.map((x) => [n1, [...x, ...tail]])
      R = fin([...A(be), ...B(al), [n1, []]])
      W = [fin([...A(al), ...B(be), [n1, []]]), fin([...A(be), ...B(al), ...B(al, [])]), fin([...A(be), ...al.map((x) => [n1, [n1, ...x]]), [n1, []]]), ...(be.length > 1 ? [fin([...A(be.slice(0, 1)), ...A(be.slice(1), []), ...B(al), [n1, []]])] : []), ...(al.length > 1 ? [fin([...A(be), ...B(al.slice(0, 1)), ...B(al.slice(1), []), [n1, []]])] : [])]
      how = `Write the productions as $${n} \\to ${n}\\alpha \\mid \\beta$. Here the $\\alpha$ parts are ${al.map((x) => `$${seq(x)}$`).join(', ')} and the $\\beta$ parts are ${be.map((x) => `$${seq(x)}$`).join(', ')}. The strings of $${n}$ are one $\\beta$ followed by any number of $\\alpha$. So use $${n} \\to \\beta ${n1}$ and $${n1} \\to \\alpha ${n1} \\mid \\epsilon$.`
      goal = 'has no left recursion'
    } else if (form === 'indirect') {
      const [x, y, z, u, v] = t
      G = fin([['S', [n, x]], ['S', [y]], [n, [n, z]], [n, ['S', u]], [n, [v]]])
      const top = [['S', [n, x]], ['S', [y]]]
      R = fin([...top, [n, [y, u, n1]], [n, [v, n1]], [n1, [z, n1]], [n1, [x, u, n1]], [n1, []]])
      W = [fin([...top, [n, ['S', u, n1]], [n, [v, n1]], [n1, [z, n1]], [n1, []]]), fin([...top, [n, [y, u, n1]], [n, [v, n1]], [n1, [z, n1]], [n1, []]]), fin([...top, [n, [y, u, n1]], [n, [v, n1]], [n1, [z, n1]], [n1, [u, x, n1]], [n1, []]]), fin([...top, [n, [v, n1]], [n1, [z, n1]], [n1, [x, u, n1]], [n1, []]])]
      how = `$S \\Rightarrow ${n}\\,${x}$ and $${n} \\Rightarrow S\\,${u}$ give an indirect left recursion. Put the productions of $S$ into $${n} \\to S\\,${u}$. This gives $${n} \\to ${n}\\,${z} \\mid ${n}\\,${x}\\,${u} \\mid ${y}\\,${u} \\mid ${v}$. Now remove the direct left recursion of $${n}$ with $\\alpha$ parts $${z}$, $${x}\\,${u}$ and $\\beta$ parts $${y}\\,${u}$, $${v}$.`
      goal = 'has no left recursion, direct or indirect'
    } else {
      const S = 'S'
      const al = [t[0], ...(r.bool(0.6) ? [t[1]] : [])]
      const b1 = r.pick([[t[2], S], [S, t[2]], [t[2]]])
      const b2 = r.pick([[], [], [t[3]], [t[3], S]])
      if (b1[0] === S && b2.length) return null
      const g = [[S, [t[4]]]]
      G = fin([[S, [...al, ...b1]], [S, [...al, ...b2]], ...g])
      R = fin([[S, [...al, "S'"]], ...g, ["S'", b1], ["S'", b2]])
      W = [fin([[S, [...al, "S'"]], ...g, ["S'", b1]]), fin([[S, [...al, "S'"]], [S, [t[4], "S'"]], ["S'", b1], ["S'", b2]]), ...(al.length > 1 ? [fin([[S, [al[0], "S'"]], ...g, ["S'", [...al.slice(1), ...b1]], ["S'", [...al.slice(1), ...b2]]])] : []), fin([[S, [...al, "S'"]], ...g, ["S'", [...b1, "S'"]], ["S'", b2]]), fin([[S, [...al, "S'"]], ["S'", b1], ["S'", b2], ["S'", [t[4]]]])]
      how = `The longest common prefix of the first two alternatives is $${seq(al)}$. What is left over is $${seq(b1)}$ and $${seq(b2)}$. Keep the prefix once and move the leftovers to a new nonterminal: $S \\to ${seq(al)}\\,S'$ and $S' \\to ${seq(b1)} \\mid ${seq(b2)}$. The alternative $${t[4]}$ does not have the prefix and stays as it is.`
      goal = 'has no nonterminal with two alternatives that begin with the same symbol'
    }
    const MX = 7
    const lk = (g) => new Set(lang(g, MX).map((w) => w.join(' ')))
    const L0 = lk(G)
    const same = (g) => eq(L0, lk(g))
    const comm = (g) => g.N.some((A) => { const f = alts(g, A).map((b) => b[0]).filter(Boolean); return new Set(f).size < f.length })
    const prop = (g) => (form === 'factor' ? !comm(g) : !isLeftRec(g))
    const why = (g) => {
      const L = lk(g)
      const a = [...L0].filter((w) => !L.has(w)).sort((x, y) => x.length - y.length)[0]
      const b = [...L].filter((w) => !L0.has(w)).sort((x, y) => x.length - y.length)[0]
      const sh = (w) => (w ? `$${seq(w.split(' '))}$` : '$\\epsilon$')
      if (a !== undefined) return `It does not generate ${sh(a)}, which the given grammar generates.`
      if (b !== undefined) return `It generates ${sh(b)}, which the given grammar does not generate.`
      return form === 'factor' ? 'It generates the same language, but two alternatives of one nonterminal still begin with the same symbol.' : 'It generates the same language, but it is still left-recursive.'
    }
    const ws = r.shuffle(W.filter((g) => !(same(g) && prop(g)))).slice(0, 3)
    return {
      t: `Consider the following grammar with start symbol $${G.S}$.\n\n${gl(G)}\n\nWhich one of the following grammars generates the same language and ${goal}?`,
      mcq: { c: [gl(R), `It is the result of the standard ${form === 'factor' ? 'left factoring' : 'removal of left recursion'}, and it generates the same language.`], w: ws.map((g) => [gl(g), why(g)]) },
      ap: form === 'factor' ? 'Take out the longest common prefix once and put what is left over into a new nonterminal.' : 'Replace left recursion by right recursion: first one of the non-recursive parts, then a new nonterminal that repeats the recursive parts or ends with the empty string.',
      con: form === 'factor' ? ['Left factoring', 'LL(1) grammars'] : ['Removal of left recursion', 'LL(1) grammars'],
      st: [['Transform the grammar', how], ['Result', gl(R)], ['Reject the others', ws.map((g) => `- ${gl(g)}: ${why(g)}`).join('\n')]],
      pit: form === 'factor' ? ['Left factoring never removes ambiguity. It only delays the choice.'] : [`Do not forget the empty alternative of $${n1}$. Without it the shortest strings are lost.`],
      chk: () => same(R) && prop(R) && ws.every((g) => !same(g) || !prop(g)),
    }
  },
})

/* ══ Data flow ═════════════════════════════════════════════════════════════ */
/* Statement: { d, a, o, b }: d = a o b, or d = a when o is empty. */
const isVar = (x) => /^[a-z_]\w*$/.test(String(x))
const uses = (x) => uniq([x.a, x.b].filter((y) => y !== undefined && isVar(y)))
const st1 = (x) => (x.o ? `${x.d} = ${x.a} ${x.o} ${x.b}` : `${x.d} = ${x.a}`)
const SHAPE = [
  { n: 4, row: [0, 1, 2, 3], e: [[1, 2], [2, 3], [3, 4], [3, 2]] },
  { n: 4, row: [0, 1, 2, 3], e: [[1, 2], [2, 3], [3, 4], [4, 2]], x: 4 },
  { n: 4, row: [0, 1, 1, 2], e: [[1, 2], [1, 3], [2, 4], [3, 4]] },
  { n: 4, row: [0, 1, 1, 2], e: [[1, 2], [1, 3], [2, 4], [3, 4], [4, 1]] },
  { n: 4, row: [0, 1, 2, 2], e: [[1, 2], [2, 3], [2, 4], [4, 2]] },
  { n: 5, row: [0, 1, 2, 2, 3], e: [[1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [5, 2]] },
  { n: 5, row: [0, 1, 2, 2, 3], e: [[1, 2], [2, 3], [2, 4], [3, 5], [4, 5]] },
]
/** The flow graph; side-by-side blocks stand apart, so that no label touches a box. */
function drawCfg(H, B, title) {
  const at = []
  let y = 14
  for (const row of uniq(H.row)) {
    const ids = range(0, H.n - 1).filter((i) => H.row[i] === row)
    const hs = ids.map((i) => B[i].length * 20 + 14)
    ids.forEach((i, c) => { at[i] = { x: ids.length === 1 ? 235 : [135, 335][c], y, h: hs[c] } })
    y += Math.max(...hs) + 44
  }
  const out = H.e.map(([a, b]) => {
    const p = at[a - 1], q = at[b - 1]
    if (q.y > p.y) return `<line x1="${p.x + (q.x - p.x) * 0.12}" y1="${p.y + p.h}" x2="${q.x + (p.x - q.x) * 0.12}" y2="${q.y - 1}" marker-end="url(#ah)"/>`
    return `<path d="M${p.x + 70},${p.y + p.h / 2} H455 V${q.y + q.h / 2} H${q.x + 71}" marker-end="url(#ah)"/>`
  })
  at.forEach((p, i) => { out.push(`<rect x="${p.x - 70}" y="${p.y}" width="140" height="${p.h}"/>`, T(p.x - 86, p.y + 17, `B${i + 1}`, 'font-size="14"')); B[i].forEach((z, l) => out.push(T(p.x, p.y + 22 + l * 20, st1(z), 'font-size="15"'))) })
  return rawFig(480, y - 30, title, out.join('\n'))
}
const blockText = (B) => B.map((b, i) => `- $B_${i + 1}$: ${b.map((x) => k(st1(x))).join(', ')}`).join('\n')
const edgeText = (H) => H.e.map(([a, b]) => `$B_${a} \\to B_${b}$`).join(', ')
const succ = (H, i) => H.e.filter((e) => e[0] === i + 1).map((e) => e[1] - 1)
const pred = (H, i) => H.e.filter((e) => e[1] === i + 1).map((e) => e[0] - 1)
const useDef = (b) => { const u = new Set(); const d = new Set(); for (const x of b) { for (const y of uses(x)) if (!d.has(y)) u.add(y); d.add(x.d) } return { u: [...u], d: [...d] } }
/** Fixed point of IN = USE ∪ (OUT − DEF); `opt` switches one common mistake on. */
function liveness(H, B, opt = {}) {
  const ud = B.map((b) => (opt.anyUse ? { u: uniq(b.flatMap(uses)), d: useDef(b).d } : useDef(b)))
  const IN = B.map(() => []), OUT = B.map(() => [])
  let rounds = 0
  for (let ch = true; ch; ) {
    ch = false; rounds++
    for (let i = B.length - 1; i >= 0; i--) {
      const o = uniq(succ(H, i).filter((j) => !opt.noBack || j > i).flatMap((j) => IN[j]))
      const n = uniq([...ud[i].u, ...o.filter((v) => opt.noKill || !ud[i].d.includes(v))])
      if (!eq(o, OUT[i]) || !eq(n, IN[i])) { OUT[i] = o; IN[i] = n; ch = true }
    }
  }
  return { IN, OUT, ud, rounds }
}
/** Is v live after statement p of block i? By searching paths, statement by statement. */
function liveByPath(H, B, i, p, v) {
  const seen = new Set()
  const go = (i, p) => {
    const key = `${i},${p}`
    if (seen.has(key)) return false
    seen.add(key)
    if (p === B[i].length) return succ(H, i).some((j) => go(j, 0))
    if (uses(B[i][p]).includes(v)) return true
    return B[i][p].d !== v && go(i, p + 1)
  }
  return go(i, p)
}
const NAMESETS = [['a', 'b', 'c', 'd', 'e'], ['p', 'q', 'r', 's', 't'], ['u', 'v', 'w', 'x', 'y'], ['i', 'j', 'k', 'm', 'n']]
const rstmt = (r, V) => { const d = r.pick(V); const a = r.pick(V); return r.bool(0.22) ? { d, a: r.int(1, 9) } : r.bool(0.35) ? { d, a, o: r.pick(['+', '-', '*']), b: r.int(2, 5) } : { d, a, o: r.pick(['+', '-', '*']), b: r.pick(V.filter((x) => x !== a)) } }
F({
  id: 'cd-live-sets', s, tp: 'optimization', m: 2, w: 1.5, lv: 3, tpl: 'cd.live', tags: ['liveness-analysis', 'data-flow-analysis', 'control-flow-graph'], basis: ['cse-2023-cs-27', 'cse-2026-2-cs-35', 'cse-2015-1-cs-50'],
  gen(r) {
    const V = r.pick(NAMESETS)
    const side = r.pick(['OUT', 'OUT', 'IN'])
    const pick = until(() => {
      const H = r.pick(SHAPE)
      const B = range(1, H.n).map(() => range(1, r.int(1, H.n === 5 ? 2 : 3)).map(() => rstmt(r, V)))
      const L = liveness(H, B)
      const S = L[side]
      if (S.filter((x) => x.length).length < 2 || new Set(S.map((x) => [...x].sort().join())).size < 3 || Math.max(...S.map((x) => x.length)) > 4) return null
      const M = [
        [liveness(H, B, { noKill: true })[side], 'This keeps variables that the block itself assigns before any use. They must be removed by the $- DEF$ term.'],
        [liveness(H, B, { noBack: true })[side], 'This ignores the back edge, so uses in the next round of the loop are missed.'],
        [liveness(H, B, { anyUse: true })[side], 'This counts a use that comes after an assignment in the same block as a use from outside.'],
        [L[side === 'OUT' ? 'IN' : 'OUT'], `These are the sets at the ${side === 'OUT' ? 'entry' : 'exit'} of the blocks.`],
      ]
      const f = (x) => x.map((y) => [...y].sort().join()).join('|')
      const seen = new Set([f(S)])
      const W = M.filter((x) => { const c = f(x[0]); if (seen.has(c)) return false; seen.add(c); return true })
      return W.length >= 3 && { H, B, L, S, W }
    })
    const { H, B, L, S, W } = pick
    const show = (x) => x.map((y, i) => `B${i + 1}: ${setv(y)}`).join(', ')
    const last = H.n
    const exits = range(0, H.n - 1).filter((i) => !succ(H, i).length)
    const xt = exits.length ? `The program ends after $B_${exits[0] + 1}$` : `The program may also end after $B_${H.x ?? last}$`
    return {
      t: `Consider the control flow graph in the figure, with the basic blocks\n\n${blockText(B)}\n\nand the edges ${edgeText(H)}. Execution starts at $B_1$. ${xt}, and no variable is used after the program ends. Which one of the following options gives the set of live variables at the ${side === 'OUT' ? 'exit' : 'entry'} of each basic block?`,
      fig: drawCfg(H, B, `Control flow graph with ${H.n} basic blocks`),
      mcq: { c: [show(S), 'These sets satisfy the liveness equations and are the smallest that do.'], w: r.shuffle(W).slice(0, 3).map(([x, y]) => [show(x), y]) },
      ap: 'Liveness is a backward analysis. Find USE and DEF of each block, then repeat OUT = union of IN of the successors and IN = USE ∪ (OUT − DEF) until nothing changes.', con: ['Live-variable analysis', 'USE and DEF sets'],
      st: [['USE and DEF of each block', `USE holds the variables read before any assignment in the block. DEF holds the variables assigned in the block.\n\n${tbl(['Block', 'USE', 'DEF', 'Successors'], B.map((_, i) => [`$B_${i + 1}$`, setv(L.ud[i].u), setv(L.ud[i].d), succ(H, i).map((j) => `$B_${j + 1}$`).join(', ') || 'none']))}`],
        ['Equations', '$$OUT[B] = \\bigcup_{S \\in succ(B)} IN[S], \\qquad IN[B] = USE[B] \\cup (OUT[B] - DEF[B])$$\n\nStart with empty sets and work from the last block to the first. Repeat until no set changes.'],
        ['Final sets', `${tbl(['Block', 'OUT', 'IN'], B.map((_, i) => [`$B_${i + 1}$`, setv(L.OUT[i]), setv(L.IN[i])]))}\n\nThe sets at the ${side === 'OUT' ? 'exit' : 'entry'} are the ${side} column.`]],
      sc: 'Test one variable in one block where the options differ. Follow the arrows: if you reach a use before an assignment, the variable is live.',
      pit: ['In `x = x + 1` the variable `x` is used first and assigned after, so it belongs to USE.', 'A loop can make a variable live at the end of the loop body because it is used in the next round.'],
      chk: () => S.every((x, i) => V.every((v) => x.includes(v) === liveByPath(H, B, i, side === 'OUT' ? B[i].length : 0, v))),
    }
  },
})
F({
  id: 'cd-live-point', s, tp: 'optimization', m: 1, w: 0.7, tpl: 'cd.live', tags: ['liveness-analysis', 'live-variables', 'basic-block'], basis: ['cse-2021-2-cs-38', 'cse-2015-1-cs-50', 'cse-2025-1-cs-3'],
  gen(r) {
    const V = r.pick(NAMESETS)
    const form = r.pick(['point', 'point', 'max', 'dead', 'set'])
    const { B, end, at, L } = until(() => {
      const B = range(1, r.int(5, 7)).map(() => rstmt(r, V))
      const end = r.sample(V, r.int(1, 2)).sort()
      const L = [new Set(end)] // L[i] = live before statement i (built backwards)
      for (let i = B.length - 1; i >= 0; i--) { const x = new Set(L[0]); x.delete(B[i].d); uses(B[i]).forEach((y) => x.add(y)); L.unshift(x) }
      const at = r.int(2, B.length - 2)
      const dead = B.filter((x, i) => !L[i + 1].has(x.d)).length
      if (form === 'dead' ? dead < 1 || dead > 3 : dead > 1) return null
      if (new Set(B.map(st1)).size < B.length || L[at].size < 2 || L[at].size > 4) return null
      return { B, end, at, L }
    })
    const dead = B.map((x, i) => [x, i]).filter(([x, i]) => !L[i + 1].has(x.d))
    const mx = Math.max(...L.map((x) => x.size))
    const by = (i, v) => { for (let j = i; j < B.length; j++) { if (uses(B[j]).includes(v)) return true; if (B[j].d === v) return false } return end.includes(v) }
    const base = `Consider the following basic block. Only ${end.map((x) => `$${x}$`).join(' and ')} ${end.length > 1 ? 'are' : 'is'} live at the end of the block.\n\n${code(B.map((x, i) => `S${i + 1}: ${st1(x)}`).join('\n'), 'text')}\n\n`
    const table = tbl(['Point', 'Live variables'], L.map((x, i) => [i ? `after S${i}${i === B.length ? ' (end of block)' : ''}` : 'before S1', setv(x)]))
    const pt = `immediately after S${at} and before S${at + 1}`
    const q = {
      point: { t: `The number of variables that are live ${pt} is ______.`, nat: L[at].size, end: `The row "after S${at}" is ${setv(L[at])}, so the answer is **${L[at].size}**.`, chk: () => V.filter((v) => by(at, v)).length },
      max: { t: 'Consider all program points of the block: before S1, between two statements, and at the end. The largest number of variables that are live at the same point is ______.', nat: mx, end: `The largest set in the table has **${mx}** variables.`, chk: () => Math.max(...range(0, B.length).map((i) => V.filter((v) => by(i, v)).length)) },
      dead: { t: 'A statement is *dead* if the variable it assigns is not live immediately after the statement. Without removing any statement first, the number of dead statements in the block is ______.', nat: dead.length, end: `Compare each assigned variable with the next row of the table. The dead statements are ${dead.map(([x, i]) => `S${i + 1} (\`${st1(x)}\`)`).join(', ')}, so the answer is **${dead.length}**.`, chk: () => B.filter((x, i) => !by(i + 1, x.d)).length },
      set: { t: `Which of the following variables is/are live ${pt}?`, end: `The row "after S${at}" is ${setv(L[at])}.` },
    }[form]
    let msq
    if (form === 'set') {
      const o = r.sample(V, 4)
      if (!o.some((v) => L[at].has(v)) || o.every((v) => L[at].has(v))) return null
      msq = o.sort().map((v) => { const j = B.findIndex((x, i) => i >= at && (uses(x).includes(v) || x.d === v)); const w = j < 0 ? (end.includes(v) ? 'It is not touched again in the block and is live at the end.' : 'It is not used again in the block and is not live at the end.') : uses(B[j]).includes(v) ? `It is used in S${j + 1} before any new assignment.` : `The next statement that touches it is S${j + 1}, which overwrites it without reading it.`; return [`$${v}$`, L[at].has(v), w] })
    }
    return {
      t: base + q.t, ...(msq ? { msq } : { nat: q.nat }),
      ap: 'Go through the block backwards. At each statement remove the assigned variable from the live set and then add the variables that the statement reads.', con: ['Live variables in a basic block'],
      st: [['The rule for one statement', 'For `x = y op z`: live before = (live after − {x}) ∪ {y, z}. Constants are not variables.'], ['Work backwards from the end', table], ['Read off the answer', q.end]],
      pit: ['Remove the assigned variable first and add the used ones after that. In `x = x + 1` the variable `x` stays live before the statement.'],
      chk: msq ? () => msq.every(([v, y]) => by(at, v.replace(/\$/g, '')) === y) : q.chk,
    }
  },
})
pool({
  id: 'cd-pool-dataflow', s, tp: 'optimization', m: 1, w: 0.9, tpl: 'cd.live', tags: ['data-flow-analysis', 'liveness-analysis', 'common-subexpression-elimination'], basis: ['cse-2021-2-cs-38', 'cse-2025-1-cs-3', 'cse-2021-2-cs-30', 'cse-2014-1-cs-17'],
  stem: 'In the statements below, $IN[B]$ and $OUT[B]$ are the data-flow sets at the entry and the exit of a basic block $B$. Which of the following statements about data-flow analysis and code optimisation is/are TRUE?',
  idea: 'For each analysis fix three things: the direction (forward or backward), the operator where paths meet (union or intersection) and what the information is used for.',
  items: [
    ['Live-variable analysis is a backward analysis.', true, 'Whether a variable is live depends on what happens later on the paths to the exit.'],
    ['Available-expression analysis is a forward analysis that takes the intersection over all predecessors.', true, 'An expression is available only if it has been computed on every path that reaches the point.'],
    ['In live-variable analysis, $OUT[B]$ is the union of $IN[S]$ over all successors $S$ of $B$.', true, 'A variable is live at the exit if it is live on at least one path that leaves the block.'],
    ['If a block has the statements $S_1$ and $S_2$ in this order, the variables live just after $S_1$ are the same as those live just before $S_2$.', true, 'Both descriptions name the same program point.'],
    ['Two variables that are live at the same point and may hold different values cannot share a register at that point.', true, 'Sharing would destroy one of the two values while it is still needed.'],
    ['Live-variable analysis gives information that is used for register allocation.', true, 'A register can be given to another variable once its present variable is no longer live.'],
    ['An assignment `x = y + z` is dead code if `x` is not live immediately after it.', true, 'The value is never read, and the addition has no other effect.'],
    ['Copy propagation often creates dead code that can then be removed.', true, 'After uses of `x` in the scope of `x = y` are replaced by `y`, the copy itself may become useless.'],
    ['Common subexpression elimination of `b + c` at a later point is not allowed if `b` may have been assigned in between.', true, 'The new value of `b` can give a different sum, so the old result cannot be reused.'],
    ['A variable that is used in a block before any assignment to it in that block is live at the entry of the block.', true, 'The use is reached from the entry without an assignment in between.'],
    ['Constant folding computes at compile time an expression whose operands are all constants.', true, 'For example `4 * 8` is replaced by `32`.'],
    ['Live-variable analysis takes the intersection of the sets of all successors.', false, 'It takes the union, because one path with a use is enough to make the variable live.'],
    ['Available-expression analysis is a backward analysis.', false, 'It asks what has been computed already, so information flows forward along the paths.'],
    ['If a variable is assigned in a block, it cannot be live at the entry of that block.', false, 'It is live there if the block reads it before the assignment, as in `x = x + 1`.'],
    ['An expression is available at a point if it has been computed on at least one path that reaches the point.', false, 'It must be computed on every path, with no later assignment to its operands.'],
    ['In live-variable analysis, $IN[B] = OUT[B] \\cup USE[B]$ holds for every block $B$, whatever $B$ assigns.', false, 'Variables assigned in the block must be removed from OUT first: $IN[B] = USE[B] \\cup (OUT[B] - DEF[B])$.'],
    ['Strength reduction replaces a cheap operation by a more expensive one that is more accurate.', false, 'It does the opposite. For example, a multiplication in a loop is replaced by an addition.'],
    ['Local common subexpression elimination needs information from all blocks of the flow graph.', false, 'Local optimisations look at one basic block only. The global version needs data-flow analysis.'],
  ],
})

/* ══ Lexical analysis ══════════════════════════════════════════════════════ */
const COPS = ['<<=', '>>=', '...', '->', '++', '--', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=']
const cLex = (src) => {
  const out = []
  const re = /\s+|\/\*[\s\S]*?\*\/|\/\/[^\n]*|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\d+\.\d+|\d+|[A-Za-z_]\w*|<<=|>>=|->|\+\+|--|<<|>>|<=|>=|==|!=|&&|\|\||[-+*/%&|^]=|[-+*/%&|^~!<>=?:;,.(){}[\]])/gy
  while (re.lastIndex < src.length) { const m = re.exec(src); if (!m) throw new Error(`no token at ${src}`); if (m[1]) out.push(m[1]) }
  return out
}
/** The same count with a hand-written scanner. */
const cScan = (t) => {
  let i = 0, n = 0
  while (i < t.length) {
    if (/\s/.test(t[i])) i++
    else if (t.startsWith('/*', i)) i = t.indexOf('*/', i + 2) + 2
    else if (t.startsWith('//', i)) { const e = t.indexOf('\n', i); i = e < 0 ? t.length : e }
    else {
      n++
      if (t[i] === '"' || t[i] === "'") { const q = t[i++]; while (t[i] !== q) i += t[i] === '\\' ? 2 : 1; i++ }
      else if (/\w/.test(t[i])) { const d = /\d/.test(t[i]); while (i < t.length && (/\w/.test(t[i]) || (d && t[i] === '.'))) i++ }
      else i += (COPS.find((o) => t.startsWith(o, i)) ?? 'x').length
    }
  }
  return n
}
const CPARTS = [
  (r, v) => `printf("${r.pick(['%d + %d', 'sum = %d', '%d, %d\\n', 'a[%d] = %d;'])}", ${v[0]}, ${v[1]}${r.pick(['++', ' * 2', ''])});`,
  (r, v) => `for (${v[0]} = 0; ${v[0]} ${r.pick(['<', '<=', '!='])} ${v[1]}; ${r.pick([`${v[0]}++`, `++${v[0]}`, `${v[0]} += 2`])})`,
  (r, v) => `${v[2]} ${r.pick(['+=', '-=', '*=', '<<='])} ${v[0]}[${v[1]}${r.pick(['', '++', ' - 1'])}];`,
  (r, v) => `if (${v[0]} ${r.pick(['>=', '==', '!=', '<'])} ${v[1]} ${r.pick(['&&', '||'])} ${r.pick(['!', ''])}${v[2]})`,
  (r, v) => `${v[0]} = ${v[1]}+++${v[2]};`,
  (r, v) => `${v[0]}=${v[1]}---${v[2]};`,
  (r, v) => `int ${v[0]} = ${r.int(1, 99)}, *${v[1]} = &${v[0]};`,
  (r, v) => `while (*${v[0]}++ = *${v[1]}++)`,
  (r, v) => `${v[0]}->${v[1]} = ${v[2]}->${v[1]};`,
  (r, v) => `char ${v[0]} = '${r.pick(['\\n', 'a', '+', ';'])}';`,
  (r, v) => `${v[0]} = ${v[1]} > ${v[2]} ? ${v[1]} : ${v[2]};`,
  (r, v) => `return ${v[0]} ${r.pick(['<<', '>>', '&', '|'])} ${r.int(1, 8)};`,
  (r, v) => `float ${v[0]} = ${r.int(1, 9)}.${r.int(1, 9)};`,
]
const CMT = [(v) => `/* ${v} = 0; */`, () => '/* next step */', (v) => `/* update ${v} */`]
const ITOK = {
  defs: [
    { d: 'letter → [A-Za-z]\ndigit  → [0-9]\nid     → letter (letter | digit)*\nnumber → digit+\nws     → (blank | tab | newline)+', re: [/^[A-Za-z][A-Za-z0-9]*/, /^[0-9]+/], names: ['id', 'number'] },
    { d: 'letter → [A-Za-z]\ndigit  → [0-9]\nid     → letter (letter | digit)*\nint    → digit+\nreal   → digit+ . digit+\nws     → (blank | tab | newline)+', re: [/^[A-Za-z][A-Za-z0-9]*/, /^[0-9]+/, /^[0-9]+\.[0-9]+/], names: ['id', 'int', 'real'] },
    { d: 'letter → [A-Za-z_]\ndigit  → [0-9]\nid     → letter (letter | digit)*\nnumber → digit+\nincop  → ++\nplus   → +\nws     → (blank | tab | newline)+', re: [/^[A-Za-z_][A-Za-z0-9_]*/, /^[0-9]+/, /^\+\+/, /^\+/], names: ['id', 'number', 'incop', 'plus'] },
  ],
}
F({
  id: 'cd-token-count', s, tp: 'lexical', m: 1, w: 1.4, tpl: 'cd.lexer', tags: ['tokens', 'lexical-analysis', 'longest-match'], basis: ['cse-2026-2-cs-25', 'cse-2018-cs-37', 'cse-2023-cs-9'],
  gen(r) {
    if (r.bool(0.35)) {
      const D = r.pick(ITOK.defs)
      const w = (n, cs) => range(1, n).map(() => r.pick([...cs])).join('')
      const word = () => {
        const x = [() => w(r.int(1, 2), 'xyzab') + r.int(1, 99), () => r.int(2, 99) + w(r.int(1, 2), 'abmH'), () => `${r.int(10, 99)}`, () => w(r.int(1, 4), 'aDbYk'), () => r.int(1, 9) + w(1, 'pqz') + r.int(1, 9)]
        if (D.names[2] === 'real') x.push(() => `${r.int(1, 9)}.${r.int(10, 99)}`, () => `${r.int(1, 9)}.${r.int(1, 9)}${w(1, 'xyz')}`)
        if (D.names[2] === 'incop') x.push(() => `${w(1, 'xyz')}+++${w(1, 'abc')}`, () => `${r.int(1, 9)}${w(1, 'xy')}++`, () => `${w(1, 'xyz')}+${r.int(1, 9)}${w(1, 'ab')}`)
        return r.pick(x)()
      }
      const ws = range(1, r.int(6, 8)).map(word)
      const cut = (x) => { const o = []; let t = x; while (t) { let best = -1, len = 0; D.re.forEach((q, i) => { const m = q.exec(t); if (m && m[0].length > len) { best = i; len = m[0].length } }); if (best < 0) return null; o.push([t.slice(0, len), D.names[best]]); t = t.slice(len) } return o }
      const cs = ws.map(cut)
      if (cs.some((x) => !x) || cs.filter((x) => x.length > 1).length < 2) return null
      const n = sum(cs.map((x) => x.length))
      return {
        t: `A lexical analyser uses the following token definitions and always takes the longest possible match.\n\n${code(D.d, 'text')}\n\nThe input is the string below.\n\n${code(ws.join('   '), 'text')}\n\nThe number of tokens produced, not counting ws, is ______.`,
        nat: n, ap: 'Read from left to right. At each position take the longest prefix that fits a token definition. A lexeme can end without white space after it.', con: ['Longest match', 'Token definitions'],
        st: [['Split each group', cs.map((c, i) => `- \`${ws[i]}\`: ${c.map(([a, b]) => `\`${a}\` (${b})`).join(', ')}, so ${c.length}`).join('\n')], ['Add up', `$${cs.map((c) => c.length).join(' + ')} = ${n}$`]],
        pit: ['A group such as `23mm` is not an error. The number ends where the letters begin, and a new token starts there.'],
        chk: () => { const t = ws.join(' ') + ' '; let c = 0, m = ''; for (let i = 0; i < t.length; i++) { const a = t[i]; const g = /[A-Za-z_]/.test(a) ? 'l' : /\d/.test(a) ? 'd' : a; const nx = m === 'i' && 'ld'.includes(g) ? 'i' : m === 'n' && g === 'd' ? 'n' : m === 'n' && g === '.' && D.names[2] === 'real' ? 'n' : m === 'p' && g === '+' ? 'q' : null; if (nx) { m = nx; continue } m = g === 'l' ? 'i' : g === 'd' ? 'n' : g === '+' ? 'p' : ''; if (m) c++ } return c },
      }
    }
    const v = r.sample(['a', 'b', 'c', 'i', 'j', 'k', 'n', 'p', 'q', 'x', 'y', 'sum', 'max', 'val'], 6)
    const ps = r.sample(CPARTS, r.int(2, 3)).map((f) => f(r, r.sample(v, 3)))
    const cm = r.bool(0.6)
    if (cm) ps[r.int(0, ps.length - 1)] += ` ${r.pick(CMT)(r.pick(v))}`
    const src = ps.join('\n')
    const by = ps.map(cLex)
    const n = sum(by.map((x) => x.length))
    if (n < 12 || n > 36) return null
    return {
      t: `Consider the following fragment of C code.\n\n${code(src)}\n\nThe lexical analyser uses the longest match rule. Comments and white space are discarded and do not count as tokens. The number of tokens in the fragment is ______.`,
      nat: n, ap: 'Count line by line. A string or character constant is one token. An operator of two characters such as `++`, `->` or `<=` is one token. Each bracket, comma and semicolon is one token.', con: ['Tokens and lexemes', 'Longest match'],
      st: [['Split each line into tokens', by.map((x, i) => `Line ${i + 1} has ${x.length} tokens:\n\n${code(x.join('   '), 'text')}`).join('\n\n')], ['Add up', `$${by.map((x) => x.length).join(' + ')} = ${n}$`]],
      pit: ['The text inside a string constant is never split into tokens.', ...(/\+\+\+|---/.test(src) ? ['`a+++b` is split as `a`, `++`, `+`, `b`, because the lexer takes the longest operator first.'] : []), ...(cm ? ['Do not count the words inside the comment.'] : [])],
      chk: () => cScan(src),
    }
  },
})
/* Token patterns as trees: ['c', x], ['.', …], ['|', …], ['*', p], ['+', p], ['?', p]. */
const reTex = (e, up = 0) => { const [o, ...x] = e; if (o === 'c') return x[0]; if (o === '.') { const t = x.map((y) => reTex(y, 1)).join(''); return up > 1 ? `(${t})` : t } if (o === '|') return `(${x.map((y) => reTex(y)).join(' \\mid ')})`; return `${reTex(x[0], 2)}${o === '?' ? '?' : `^{${o}}`}` }
const reJs = ([o, ...x]) => (o === 'c' ? x[0] : o === '.' ? `(?:${x.map(reJs).join('')})` : o === '|' ? `(?:${x.map(reJs).join('|')})` : `(?:${reJs(x[0])})${o}`)
/** Lengths of all prefixes of t from i that match, by sets of end positions. */
const reEnds = ([o, ...x], t, I) => {
  if (o === 'c') return new Set([...I].filter((i) => t[i] === x[0]).map((i) => i + 1))
  if (o === '.') return x.reduce((S, y) => reEnds(y, t, S), I)
  if (o === '|') return new Set(x.flatMap((y) => [...reEnds(y, t, I)]))
  if (o === '?') return new Set([...I, ...reEnds(x[0], t, I)])
  let S = o === '*' ? new Set(I) : reEnds(x[0], t, I)
  for (;;) { const n = new Set([...S, ...reEnds(x[0], t, S)]); if (n.size === S.size) return S; S = n }
}
F({
  id: 'cd-longest-match', s, tp: 'lexical', m: 2, w: 1.2, lv: 3, tpl: 'cd.lexer', tags: ['longest-match', 'regular-expressions', 'lexical-analysis'], basis: ['cse-2018-cs-37', 'cse-2026-2-cs-25'],
  gen(r) {
    const c = (x) => ['c', x]
    const forms = [(x, y, z) => ['.', ['?', c(x)], ['*', ['|', c(y), c(z)]], c(x)], (x, y) => ['.', c(x), ['*', c(y)]], (x, y) => ['.', ['+', c(x)], c(y)], (x, y, z) => ['.', ['*', ['|', c(x), c(y)]], c(z)], (x, y, z) => ['.', c(x), ['?', c(y)], c(z)], (x, y) => ['+', ['.', c(x), c(y)]], (x, y, z) => ['.', c(x), ['*', ['|', c(x), c(z)]], c(y)], (x) => ['+', c(x)]]
    const longest = (R, t) => { let b = [-1, 0]; R.forEach((e, i) => { const q = new RegExp(`^${reJs(e)}$`); for (let l = t.length; l > b[1]; l--) if (q.test(t.slice(0, l))) { b = [i, l]; break } }); return b }
    const any = (R, t, f) => { const o = []; while (t) { const [i, l] = f(R, t); if (i < 0) return null; o.push([i, t.slice(0, l)]); t = t.slice(l) } return o }
    const shortest = (R, t) => { for (let l = 1; l <= t.length; l++) for (let i = 0; i < 3; i++) if (new RegExp(`^${reJs(R[i])}$`).test(t.slice(0, l))) return [i, l]; return [-1, 0] }
    const first = (R, t) => { for (let i = 0; i < 3; i++) for (let l = t.length; l; l--) if (new RegExp(`^${reJs(R[i])}$`).test(t.slice(0, l))) return [i, l]; return [-1, 0] }
    const got = until(() => {
      const rot = r.bool(0.4) ? [0, 0, 0].map(() => forms[0]) : r.sample(forms, 3)
      const abc = r.shuffle(['a', 'b', 'c'])
      const R = rot.map((f, i) => f(abc[i], abc[(i + 1) % 3], abc[(i + 2) % 3]))
      const t = range(1, r.int(8, 10)).map(() => r.pick(abc)).join('')
      const o = any(R, t, longest)
      if (!o || o.length < 3 || o.length > 5 || new Set(o.map((x) => x[0])).size < 2 || o.filter((x) => x[1].length > 1).length < 2) return null
      const ws = [[any(R, t, shortest), 'This takes the shortest match at each step.'], [any(R, t, first), 'This takes the first pattern that matches at all, even when a later pattern matches a longer prefix.']].filter((x) => x[0])
      return { R, t, o, ws }
    })
    const { R, t, o, ws } = got
    const nm = (x) => `$${x.map((i) => `T_${i + 1}`).join('')}$`
    const key = o.map((x) => x[0])
    const wrong = ws.map(([x, y]) => [nm(x.map((q) => q[0])), y])
    const bent = r.shuffle([...key.map((_, i) => key.filter((_, j) => j !== i)), ...key.map((x, i) => key.map((y, j) => (i === j ? (y + r.pick([1, 2])) % 3 : y))), [...key, key.at(-1)]])
    for (const x of bent) { let i = 0; while (i < key.length && key[i] === x[i]) i++; wrong.push([nm(x), i < key.length ? `Token number ${i + 1} must be $T_${key[i] + 1}$, which matches \`${o[i][1]}\`.` : `The input is used up after ${key.length} tokens.`]) }
    const num = r.bool(0.25)
    const steps = o.map(([i, x], j) => { const rest = t.slice(sum(o.slice(0, j).map((y) => y[1].length))); const l = R.map((e) => Math.max(0, ...reEnds(e, rest, new Set([0])))); return [`${j + 1}`, `\`${rest}\``, ...l.map((n) => (n ? `\`${rest.slice(0, n)}\`` : 'none')), `$T_${i + 1}$`] })
    return {
      t: `A lexical analyser recognises three tokens over the alphabet $\\{a, b, c\\}$ with these patterns.\n\n${R.map((e, i) => `- $T_${i + 1}$: $${reTex(e)}$`).join('\n')}\n\nHere $x?$ means zero or one occurrence of $x$. The analyser outputs the token that matches the longest possible prefix of the remaining input. If two patterns match the same longest prefix, the one listed first is chosen. ${num ? `The number of tokens output for the string \`${t}\` is ______.` : `Which one of the following is the sequence of tokens output for the string \`${t}\`?`}`,
      ...(num ? { nat: o.length } : { mcq: { c: [nm(key), 'It follows from the longest match at every step.'], w: wrong } }),
      ap: 'At each step find the longest prefix that each pattern can match. Take the longest of the three, remove it from the input and start again.', con: ['Longest match rule', 'Tie broken by order'],
      st: [['Longest match of each pattern at every step', tbl(['Step', 'Remaining input', '$T_1$', '$T_2$', '$T_3$', 'Output'], steps)], ['Collect the output', `The string is split as ${o.map((x) => `\`${x[1]}\``).join(', ')}. The output is ${nm(key)}${num ? `, which is **${o.length}** tokens` : ''}.`]],
      pit: ['Do not stop at the first match. The analyser reads on as long as some pattern can still be completed.'],
      chk: () => { let i = 0; const q = []; while (i < t.length) { const e = R.map((x) => Math.max(...reEnds(x, t, new Set([i])), i)); const m = Math.max(...e); if (m === i) return NaN; q.push(e.indexOf(m)); i = m } return num ? q.length : q.join() === key.join() },
    }
  },
})

/* ══ Three-address code ════════════════════════════════════════════════════ */
/** Runs lines such as "t1 = i * 20" and returns the environment. */
const runTac = (lines, env) => { const e = { ...env }; const v = (x) => (isVar(x) ? e[x] : Number(x)); for (const l of lines) { const m = l.match(/^(\w+) = (\w+) ([-+*]) (\w+)$/); if (!m) throw new Error(l); const [, d, a, o, b] = m; e[d] = o === '+' ? v(a) + v(b) : o === '-' ? v(a) - v(b) : v(a) * v(b) } return e }
const TY = [['char', 1], ['int', 4], ['double', 8], ['float', 4]]
F({
  id: 'cd-array-code', s, tp: 'icg', m: 2, w: 1, tpl: 'cd.threeac', tags: ['three-address-code', 'intermediate-code', 'array addressing'], basis: ['cse-2014-2-cs-34', 'cse-2024-2-cs-33', 'cse-2015-2-cs-29'],
  gen(r) {
    const form = r.pick(['code', 'code', 'decl', 'const'])
    if (form === 'code') {
      const [ty, w] = r.pick(TY.slice(1))
      const [Rw, Cl] = r.sample([5, 8, 10, 12, 15, 20, 25, 30, 40], 2)
      const col = r.bool(0.3)
      const [i, j] = r.pick([['i', 'j'], ['p', 'q'], ['m', 'n']])
      const [A, y] = r.pick([['a', 'x'], ['b', 'y'], ['A', 'x']])
      const [hi, lo, M, N] = col ? [j, i, Rw, Cl] : [i, j, Cl, Rw]
      const flat = r.bool(0.6)
      const right = flat ? [`t1 = ${hi} * ${M}`, `t2 = t1 + ${lo}`, `t3 = t2 * ${w}`] : [`t1 = ${hi} * ${M * w}`, `t2 = ${lo} * ${w}`, `t3 = t1 + t2`]
      const W = flat ? [[[`t1 = ${hi} * ${N}`, `t2 = t1 + ${lo}`, `t3 = t2 * ${w}`], `It multiplies by ${N}, the ${col ? 'number of columns' : 'number of rows'}, but one step in $${hi}$ skips ${M} elements.`], [[`t1 = ${lo} * ${N}`, `t2 = t1 + ${hi}`, `t3 = t2 * ${w}`], `This is the ${col ? 'row-major' : 'column-major'} address.`], [[`t1 = ${hi} * ${M}`, `t2 = ${lo} * ${w}`, 't3 = t1 + t2'], `The product $${hi} \\times ${M}$ counts elements but is added to a number of bytes.`], [[`t1 = ${hi} + ${lo}`, `t2 = t1 * ${M}`, `t3 = t2 * ${w}`], `It also multiplies $${lo}$ by ${M}.`]]
        : [[[`t1 = ${hi} * ${N * w}`, `t2 = ${lo} * ${w}`, 't3 = t1 + t2'], `The step for $${hi}$ must be ${M} elements, that is ${M * w} bytes. Here ${N} elements are used.`], [[`t1 = ${lo} * ${N * w}`, `t2 = ${hi} * ${w}`, 't3 = t1 + t2'], `This is the ${col ? 'row-major' : 'column-major'} address.`], [[`t1 = ${hi} * ${M}`, `t2 = ${lo} * ${w}`, 't3 = t1 + t2'], `The product $${hi} \\times ${M}$ counts elements but is added to a number of bytes.`], [[`t1 = ${hi} * ${M * w}`, `t2 = t1 + ${lo}`, `t3 = t2 * ${w}`], 'The first product already contains the element size, and it is multiplied by the size again.']]
      const off = (a, b) => (col ? b * Rw + a : a * Cl + b) * w
      const ok = (L) => range(0, Rw - 1).every((a) => range(0, Cl - 1).every((b) => runTac(L, { [i]: a, [j]: b }).t3 === off(a, b)))
      const show = (L) => code([...L, `${y} = ${A}[t3]`].join('\n'), 'text')
      return {
        t: `An array is declared as ${k(`${ty} ${A}[${Rw}][${Cl}]`)}. It is stored in ${col ? '**column-major**' : 'row-major'} order, both indices start at 0, and each element takes ${w} bytes. In the three-address instruction ${k(`${y} = ${A}[t3]`)} the value of ${k('t3')} is the offset in bytes from the start of the array. Which one of the following is a correct translation of ${k(`${y} = ${A}[${i}][${j}]`)}?`,
        mcq: { c: [show(right), `It computes $(${hi} \\times ${M} + ${lo}) \\times ${w}$.`], w: r.shuffle(W).map(([L, y2]) => [show(L), y2]) },
        ap: `In ${col ? 'column' : 'row'}-major order, count the elements stored before the wanted one, then multiply by the element size.`, con: ['Array address calculation', 'Three-address code'],
        st: [['Elements before the wanted one', `Before element $[${i}][${j}]$ there are $${hi}$ full ${col ? 'columns' : 'rows'} of ${M} elements and then $${lo}$ more elements. That is $${hi} \\times ${M} + ${lo}$.`], ['Offset in bytes', `$(${hi} \\times ${M} + ${lo}) \\times ${w} = ${hi} \\times ${M * w} + ${lo} \\times ${w}$`], ['Match with the code', `The correct code is\n\n${show(right)}`]],
        ver: `Take $${hi} = 1$ and $${lo} = 0$. The offset must be $${M} \\times ${w} = ${M * w}$.`,
        pit: ['Multiply by the length of one row (the number of columns) in row-major order, not by the number of rows.'],
        chk: () => { let n = 0; const mem = new Map(); if (col) for (let b = 0; b < Cl; b++) for (let a = 0; a < Rw; a++) mem.set(`${a},${b}`, w * n++); else for (let a = 0; a < Rw; a++) for (let b = 0; b < Cl; b++) mem.set(`${a},${b}`, w * n++); return [...mem].every(([q, o]) => { const [a, b] = q.split(',').map(Number); return off(a, b) === o }) && ok(right) && W.every((x) => !ok(x[0])) },
      }
    }
    if (form === 'decl') {
      const [ty, w] = r.pick(TY)
      const [d1, d2, d3] = r.sample([4, 6, 8, 10, 12, 16, 20, 32], 3)
      const c = [d2 * d3 * w, d3 * w, w]
      const lines = [`t0 = i * ${c[0]}`, `t1 = j * ${c[1]}`, ...(w > 1 ? [`t2 = k * ${w}`] : []), 't3 = t0 + t1', `t4 = t3 + ${w > 1 ? 't2' : 'k'}`, 't5 = X[t4]']
      const D = (t, a, b, e) => k(`${t} X[${a}][${b}][${e}]`)
      const wr = [[ty, d1, d3, d2], [ty, d1, d2, d3 * w], [ty, d1, d2 * d3, d3], [TY.find((x) => x[1] !== w && x[0] !== 'float')[0], d1, d2, d3], [ty, d3, d1, d2]]
      const co = (t, b, e) => { const z = TY.find((x) => x[0] === t)[1]; return [b * e * z, e * z, z] }
      return {
        t: `The three-address code below computes ${k('t5 = X[i][j][k]')} in a C program. In ${k('X[t4]')} the value of ${k('t4')} is an offset in bytes from the start of the array.\n\n${code(lines.join('\n'), 'text')}\n\nHere ${k('char')}, ${k('int')}, ${k('float')} and ${k('double')} take 1, 4, 4 and 8 bytes. Arrays are stored in row-major order. Which one of the following declarations of ${k('X')} fits this code?`,
        mcq: { c: [D(ty, d1, d2, d3), `The multipliers are $${d2} \\times ${d3} \\times ${w} = ${c[0]}$, $${d3} \\times ${w} = ${c[1]}$ and ${w}.`], w: wr.filter((x) => co(x[0], x[2], x[3]).join() !== c.join()).map((x) => { const q = co(x[0], x[2], x[3]); return [D(...x), `Its multipliers for $i$, $j$, $k$ would be ${q.join(', ')}, not ${c.join(', ')}.`] }) },
        ap: 'The multiplier of the last index is the element size. The multiplier of each earlier index is the size in bytes of everything one step of that index skips.', con: ['Multidimensional array address', 'Row-major order'],
        st: [['Write the address formula', 'For `X[d1][d2][d3]` with element size $w$ the offset is $i \\cdot d_2 d_3 w + j \\cdot d_3 w + k \\cdot w$.'], ['Element size', `The multiplier of $k$ is $w = ${w}$${w === 1 ? ' (there is no multiplication)' : ''}. This fits \`${ty}\`.`], ['Last two dimensions', `$d_3 = ${c[1]} / ${w} = ${d3}$ and $d_2 = ${c[0]} / ${c[1]} = ${d2}$.`], ['First dimension', `The first dimension never appears in the code. So any value, here ${d1}, is possible, and the options are decided by $d_2$, $d_3$ and the type.`]],
        chk: () => { const L = lines.slice(0, -1); return [[0, 0, 1], [0, 1, 0], [1, 0, 0], [2, 3, 1], [3, 1, 2]].every(([i, j, q]) => runTac(L, { i, j, k: q }).t4 === ((i * d2 + j) * d3 + q) * w) },
      }
    }
    const [l1, l2] = [r.pick([1, 1, 2, 3, -2]), r.pick([1, 1, 2, 5, -1])]
    const [n1, n2] = r.sample([8, 10, 12, 15, 20, 25], 2)
    const w = r.pick([2, 4, 8])
    const base = 100 * r.int(5, 30)
    const v = base - (l1 * n2 + l2) * w
    return {
      t: `An array $A[${l1} \\ldots ${l1 + n1 - 1},\\ ${l2} \\ldots ${l2 + n2 - 1}]$ is stored in row-major order from address ${base}. Each element takes ${w} bytes. To save run-time work, the compiler computes the address of $A[i, j]$ as $(i \\times ${n2} + j) \\times ${w} + c$, where the constant $c$ is worked out at compile time. The value of $c$ is ______.`,
      nat: v, ap: 'Write the usual address with the lower bounds in it, then separate the part that depends on $i$ and $j$ from the constant part.', con: ['Array address calculation', 'Compile-time constant part'],
      st: [['Address with lower bounds', `One row has ${n2} elements, so the address is $${base} + ((i - ${l1 < 0 ? `(${l1})` : l1}) \\times ${n2} + (j - ${l2 < 0 ? `(${l2})` : l2})) \\times ${w}$.`], ['Separate the constant part', `$= (i \\times ${n2} + j) \\times ${w} + ${base} - (${l1 < 0 ? `(${l1})` : l1} \\times ${n2} + ${l2 < 0 ? `(${l2})` : l2}) \\times ${w}$`], ['Evaluate it', `$c = ${base} - ${l1 * n2 + l2 < 0 ? `(${l1 * n2 + l2})` : l1 * n2 + l2} \\times ${w} = ${v}$`]],
      ver: `For $i = ${l1}$, $j = ${l2}$ the formula gives $${(l1 * n2 + l2) * w} ${v < 0 ? '-' : '+'} ${Math.abs(v)} = ${base}$, the start of the array.`,
      chk: () => { let ad = base; let c = null; for (let i = l1; i < l1 + n1; i++) for (let j = l2; j < l2 + n2; j++) { const x = ad - (i * n2 + j) * w; if (c !== null && c !== x) return NaN; c = x; ad += w } return c },
    }
  },
})
/* Expression trees: a name, or { o, l, r }; { o: 'neg', l } and { o: '[]', l: array, r: index }. */
const PRE = { '+': 1, '-': 1, '*': 2, '/': 2 }
const eStr = (e, p = 0, right = false) => {
  if (typeof e === 'string') return e
  if (e.o === '[]') return `${e.l}[${e.r}]`
  if (e.o === 'neg') return `-${typeof e.l === 'string' || e.l.o === '[]' ? eStr(e.l) : `(${eStr(e.l)})`}`
  const q = PRE[e.o]
  const t = `${eStr(e.l, q)} ${e.o} ${eStr(e.r, q, true)}`
  return q < p || (q === p && right) ? `(${t})` : t
}
const eRand = (r, n, names) => { if (!n) return names.shift(); const a = r.int(0, n - 1); const l = eRand(r, a, names); return { o: r.pick(['+', '-', '*', '/', '*', '+']), l, r: eRand(r, n - 1 - a, names) } }
F({
  id: 'cd-temporaries', s, tp: 'icg', m: 2, w: 0.7, tpl: 'cd.threeac', tags: ['three-address-code', 'triples', 'quadruples'], basis: ['cse-2024-2-cs-33', 'cse-2014-3-cs-17', 'cse-2021-2-cs-13'],
  gen(r) {
    const names = r.sample(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'p', 'q', 'u', 'v', 'w'], 13)
    if (r.bool(0.55)) {
      const n = r.int(5, 7)
      const e = eRand(r, n, names)
      const N = (x) => (typeof x === 'string' ? 0 : (() => { const a = N(x.l), b = N(x.r); return a === b ? a + 1 : Math.max(a, b) })())
      const v = N(e)
      if (v < 2) return null
      // One good order, with temporaries taken from a free list.
      const free = [], out = []
      let mx = 0
      const take = () => { free.sort((a, b) => a - b); return free.length ? free.shift() : ++mx }
      const lab = []
      const gen = (x) => { if (typeof x === 'string') return x; const first = N(x.r) > N(x.l); let a, b; if (first) { b = gen(x.r); a = gen(x.l) } else { a = gen(x.l); b = gen(x.r) } for (const y of [a, b]) if (typeof y === 'number') free.push(y); const t = take(); const nm = (y) => (typeof y === 'number' ? `t${y}` : y); out.push(`t${t} = ${nm(a)} ${x.o} ${nm(b)}`); lab.push([eStr(x), N(x)]); return t }
      const root = gen(e)
      return {
        t: `The assignment ${k(`x = ${eStr(e)}`)} is translated into three-address code. Each instruction has at most one operator, and its operands are variables or temporaries. The value of the whole right-hand side is also placed in a temporary first, and the last instruction copies it into ${k('x')}. A temporary can be reused as soon as its value has been used, also for the result of the same instruction. The operations may be done in any order that respects the expression tree, but no algebraic laws are applied. The minimum number of temporaries needed is ______.`,
        nat: v, ap: 'Label the expression tree. A leaf needs 0 temporaries. A node with different child labels takes the larger one. A node with equal child labels takes that label plus 1.', con: ['Expression tree labels', 'Reuse of temporaries'],
        st: [['Why the labels work', 'Evaluate the child that needs more temporaries first, then keep its result in one temporary while the other child is evaluated. If both children need the same number $m$, one more is needed, so $m + 1$.'], ['Labels', lab.map(([a, b]) => `- \`${a}\`: ${b}`).join('\n')], ['Code that reaches the minimum', `${code([...out, `x = t${root}`].join('\n'), 'text')}\n\nIt uses **${v}** temporaries.`]],
        pit: ['Always working from left to right can need more temporaries than the minimum.'],
        chk: () => { if (mx !== v) return NaN; const P = (x) => { if (typeof x === 'string') return [0, 0]; const [a, ha] = P(x.l), [b, hb] = P(x.r); return [Math.max(1, Math.min(Math.max(a, ha + b), Math.max(b, hb + a))), 1] }; return P(e)[0] },
      }
    }
    // Triples and quadruples of an array assignment.
    const n = r.int(3, 5)
    const e = eRand(r, n, names)
    const spots = []
    const walk = (x) => { for (const q of ['l', 'r']) { if (typeof x[q] === 'string') spots.push([x, q]); else walk(x[q]) } }
    walk(e)
    const [s1, s2, s3] = r.shuffle(spots)
    const reads = r.int(1, 2)
    s1[0][s1[1]] = { o: '[]', l: 'y', r: 'i' }
    if (reads === 2) s2[0][s2[1]] = { o: '[]', l: 'z', r: 'j' }
    const neg = r.bool(0.6)
    if (neg) { const q = r.bool() ? s1 : s3; q[0][q[1]] = { o: 'neg', l: q[0][q[1]] } }
    const quad = r.bool(0.4)
    const rows = []
    const go = (x) => { if (typeof x === 'string') return x; if (x.o === '[]') { rows.push(['=[]', x.l, x.r]); return `(${rows.length - 1})` } const a = go(x.l); if (x.o === 'neg') rows.push(['uminus', a, '']); else { const b = go(x.r); rows.push([x.o, a, b]) } return `(${rows.length - 1})` }
    const last = go(e)
    const ops = rows.length
    const v = quad ? ops + 1 : ops + 2
    const T = [...rows, ['[]=', 'x', 'k'], ['=', `(${ops})`, last]]
    return {
      t: `The assignment ${k(`x[k] = ${eStr(e)}`)} is translated into three-address code by a syntax-directed translation that does not look for common subexpressions. ${quad ? `A read such as ${k('t = y[i]')} is one quadruple, and the final store ${k('x[k] = t')} is one quadruple.` : `The code is stored as **triples**. A read ${k('y[i]')} takes one triple with the operator ${k('=[]')}. The store into ${k('x[k]')} takes two triples, one with ${k('[]=')} for the location and one with ${k('=')} for the assignment.`} Index scaling is ignored${neg ? ', and unary minus is one operator' : ''}. The number of ${quad ? 'quadruples' : 'triples'} is ______.`,
      nat: v, ap: `Count one entry for each operator and each array read, then add the ${quad ? 'single store' : 'two entries of the store'}.`, con: ['Triples and quadruples', 'Array access in three-address code'],
      st: [['Operators and reads', `Write the entries from the inside out:\n\n${tbl(['No.', 'op', 'arg 1', 'arg 2'], rows.map((x, i) => [`(${i})`, `\`${x[0]}\``, x[1], x[2]]))}\n\nThis gives ${ops} entries.`], ['The store', quad ? 'A quadruple has three address fields besides the operator, so `x`, `k` and the value fit into one entry. Add 1.' : `A triple has only two argument fields, but the store needs \`x\`, \`k\` and the value. So it takes two entries:\n\n${tbl(['No.', 'op', 'arg 1', 'arg 2'], T.slice(ops).map((x, i) => [`(${ops + i})`, `\`${x[0]}\``, x[1], x[2]]))}`], ['Total', `$${ops} + ${v - ops} = ${v}$`]],
      pit: ['Triples have no result field. A result is named by the number of its triple.'],
      chk: () => { const t = eStr(e); const bin = (t.match(/ [-+*/] /g) ?? []).length; const un = (t.match(/(^|[( ])-(?=[\w(])/g) ?? []).length; const rd = (t.match(/\[/g) ?? []).length; return bin + un + rd + (quad ? 1 : 2) },
    }
  },
})
F({
  id: 'cd-backpatch', s, tp: 'icg', m: 2, w: 0.8, lv: 3, tpl: 'cd.threeac', tags: ['backpatching', 'boolean-expressions', 'flow-of-control'], basis: ['cse-2025-2-cs-11', 'cse-2014-3-cs-17', 'cse-2024-2-cs-33'],
  gen(r) {
    const n = r.pick([3, 3, 4])
    const V = r.sample(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], 8)
    let q = 0
    const leaf = () => ({ rel: `${V[2 * q]} ${r.pick(['<', '>', '==', '<=', '!='])} ${V[2 * q + 1]}`, id: q++ })
    const mkB = (m) => { if (m === 1) { const x = leaf(); return x } const a = r.int(1, m - 1); const x = { o: r.pick(['&&', '||']), l: mkB(a) }; x.r = mkB(m - a); return r.bool(0.2) ? { o: '!', l: x } : x }
    const B = mkB(n)
    const has = (x, o) => x.o === o || (x.l && has(x.l, o)) || (x.r && has(x.r, o))
    if (!has(B, '&&') || !has(B, '||')) return null
    const st = (x, p = 0) => (x.rel ? x.rel : x.o === '!' ? `!(${st(x.l)})` : (() => { const z = x.o === '&&' ? 2 : 1; const t = `${st(x.l, z)} ${x.o} ${st(x.r, z + 0.5)}`; return z < p ? `(${t})` : t })())
    const start = r.pick([100, 100, 200, 10, 50])
    const gen = (B, sw = false) => {
      const I = [] // { if?: leaf, to }
      const log = []
      const patch = (L, to) => L.forEach((i) => (I[i - start].to = to))
      const go = (x) => {
        if (x.rel) { const i = start + I.length; I.push({ c: x }, {}); log.push([x.rel, [i], [i + 1]]); return [[i], [i + 1]] }
        const [t1, f1] = go(x.l)
        if (x.o === '!') { log.push([st(x), f1, t1]); return [f1, t1] }
        const M = start + I.length
        const and = (x.o === '&&') !== sw
        patch(and ? t1 : f1, M)
        const [t2, f2] = go(x.r)
        const o = and ? [t2, [...f1, ...f2]] : [[...t1, ...t2], f2]
        log.push([st(x), ...o, `backpatch ${and ? 'truelist' : 'falselist'} of the left part with ${M}`])
        return o
      }
      const [T, Fl] = go(B)
      return { I, T, F: Fl, log }
    }
    const G = gen(B)
    const list = (I) => I.map((x, i) => `${start + i}: ${x.c ? `if ${x.c.rel} ` : ''}goto ${x.to ?? '_'}`).join('\n')
    const exec = (val) => { let p = start, c = 0; for (;;) { c++; const x = G.I[p - start]; const jump = x.c ? val[x.c.id] : true; if (!jump) { p++; continue } if (x.to === undefined) return { p, c }; p = x.to } }
    const truth = (x, v) => (x.rel ? v[x.id] : x.o === '!' ? !truth(x.l, v) : x.o === '&&' ? truth(x.l, v) && truth(x.r, v) : truth(x.l, v) || truth(x.r, v))
    const L = (a) => `\\{${a.join(', ')}\\}`
    const opt = (t, f) => `truelist = $${L([...t].sort((a, b) => a - b))}$, falselist = $${L([...f].sort((a, b) => a - b))}$`
    const all = range(0, 2 ** n - 1).map((m) => range(0, n - 1).map((i) => !!((m >> i) & 1)))
    const sound = () => all.every((v) => { const { p } = exec(v); return (truth(B, v) ? G.T : G.F).includes(p) })
    const intro = `The Boolean expression\n\n${code(st(B))}\n\nis translated in one pass into short-circuit jumping code with backpatching. ${k('&&')} has higher precedence than ${k('||')}. For each comparison $E$ two instructions are generated: ${k('if E goto _')} followed by ${k('goto _')}. The first instruction generated has number ${start}.`
    const table = tbl(['Part', 'truelist', 'falselist', 'Action'], G.log.map((x) => [`\`${x[0].replace(/\|\|/g, 'or').replace(/&&/g, 'and')}\``, `$${L(x[1])}$`, `$${L(x[2])}$`, x[3] ?? (x[0][0] === '!' ? 'swap the lists' : 'new instructions')]))
    const steps = [['Rules', 'For `B1 and B2`: fill the truelist of B1 with the first instruction of B2, truelist = truelist of B2, falselist = both falselists joined. For `B1 or B2`: fill the falselist of B1 with the first instruction of B2, truelist = both truelists joined, falselist = falselist of B2. `!` swaps the two lists.'], ['Build the lists from the inside out', table], ['Code after the last reduction', `${code(list(G.I), 'text')}\n\nThe blanks are the jumps that are still open.`]]
    if (r.bool(0.35)) {
      const v = r.pick(all)
      const { c, p } = exec(v)
      if (c < 3) return null
      const rels = []
      const lv = (x) => { if (x.rel) rels.push(x); else { lv(x.l); if (x.r) lv(x.r) } }
      lv(B)
      return {
        t: `${intro}\n\nAt run time ${rels.map((x) => `${k(x.rel)} is ${v[x.id] ? 'true' : 'false'}`).join(', ')}. All jumps are filled in correctly. The number of these generated instructions that are executed before control leaves the code of the expression is ______.`,
        nat: c, ap: 'Write the code with its jump targets, then follow the path for the given values. A comparison that is true costs one instruction, and one that is false costs two.', con: ['Short-circuit code', 'Backpatching'],
        st: [...steps, ['Follow the path', `The expression is ${truth(B, v)}. Control leaves from instruction ${p} after **${c}** executed instructions.`]],
        pit: ['A comparison that is skipped by short-circuit evaluation executes no instruction at all.'],
        chk: () => { if (!sound()) return NaN; let n = 0; const ev = (x) => { if (x.rel) { n += v[x.id] ? 1 : 2; return v[x.id] } if (x.o === '!') return !ev(x.l); const a = ev(x.l); return x.o === '&&' ? (a ? ev(x.r) : a) : a ? a : ev(x.r) }; ev(B); return n },
      }
    }
    const sw = gen(B, true)
    const ifs = range(0, 2 * n - 1).filter((i) => !(i % 2)).map((i) => i + start)
    const wrong = [[opt(G.F, G.T), 'The two lists are exchanged.'], [opt(sw.T, sw.F), 'This joins the lists for `&&` as if it were `||`, and the other way round.'], [opt(ifs, ifs.map((x) => x + 1)), 'This lists every jump. Some of them have already been filled in with the start of the next comparison.'], [opt(ifs.slice(-1), ifs.slice(-1).map((x) => x + 1)), 'This keeps only the jumps of the last comparison.'], [opt(ifs.slice(0, 1), ifs.slice(-1).map((x) => x + 1)), 'Other jumps are still open as well.']]
    return {
      t: `${intro}\n\nWhat are the truelist and the falselist of the whole expression after it has been parsed, before they are backpatched?`,
      mcq: { c: [opt(G.T, G.F), 'These are the jumps whose target is not known when the whole expression has been parsed.'], w: wrong },
      ap: 'Generate the code from left to right. When the right operand starts, its first instruction number fills one list of the left operand. The other list is joined to the list of the right operand.', con: ['Backpatching', 'Short-circuit code'],
      st: steps, sc: 'Draw where each comparison goes when it is true and when it is false. A jump that leaves the whole expression as true is in the truelist.',
      chk: () => { const T = new Set(), Fx = new Set(); for (const v of all) (truth(B, v) ? T : Fx).add(exec(v).p); const g = [...G.T, ...G.F]; const open = G.I.map((x, i) => (x.to === undefined ? i + start : 0)).filter(Boolean); return sound() && [...T].every((x) => G.T.includes(x)) && [...Fx].every((x) => G.F.includes(x)) && eq(g, open) },
    }
  },
})

/* ══ Values computed by an SDD ═════════════════════════════════════════════ */
const SEM = [
  { f: (a, b) => a + b, t: (x, y) => `${x} + ${y}` }, { f: (a, b) => a * b, t: (x, y) => `${x} \\times ${y}` }, { f: (a, b) => a - b, t: (x, y) => `${x} - ${y}` },
  { f: (a, b) => 2 * a + b, t: (x, y) => `2 \\times ${x} + ${y}` }, { f: (a, b) => Math.max(a, b), t: (x, y) => `\\max(${x}, ${y})` }, { f: (a, b) => a + b + 1, t: (x, y) => `${x} + ${y} + 1` }, { f: (a, b) => a * b - 1, t: (x, y) => `${x} \\times ${y} - 1` },
]
F({
  id: 'cd-sdd-value', s, tp: 'sdt', m: 2, w: 1.2, tpl: 'cd.sddeval', tags: ['syntax-directed-definition', 'synthesized-attributes', 'expression-evaluation'], basis: ['cse-2022-cs-55', 'cse-2023-cs-50', 'cse-2024-1-cs-27'],
  gen(r) {
    if (r.bool(0.3)) {
      // A linear grammar: the nesting fixes the order of the operations.
      const U = [[(v) => 2 * v + 1, (x) => `2 \\times ${x} + 1`], [(v) => 3 * v, (x) => `3 \\times ${x}`], [(v) => v + 4, (x) => `${x} + 4`], [(v) => v - 2, (x) => `${x} - 2`], [(v) => 2 * v, (x) => `2 \\times ${x}`], [(v) => v + 5, (x) => `${x} + 5`]]
      const [a, b, c] = r.pick([['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r'], ['0', '1', '2']])
      const [f, g] = r.sample(U, 2)
      const left = r.bool()
      const pair = r.bool(0.4)
      const c0 = r.int(1, 5)
      const P = [['S', left ? ['S', a] : pair ? ['a1', 'S', 'b1'].map((x) => (x === 'a1' ? a : x === 'b1' ? c : 'S')) : [a, 'S']], ['S', left ? ['S', b] : [b, 'S']], ['S', left || !pair ? [c] : [c, c]]]
      const G = fin(P)
      const w0 = range(1, r.int(4, 6)).map(() => r.pick([0, 1]))
      if (new Set(w0).size < 2) return null
      let w = [...P[2][1]]
      const vals = [c0]
      for (const x of w0) { w = P[x][1].flatMap((y) => (y === 'S' ? w : [y])); vals.push((x ? g : f)[0](vals.at(-1))) }
      if (vals[vals.length - 1] === [...w0].reverse().reduce((v, x) => (x ? g : f)[0](v), c0) || Math.abs(vals.at(-1)) > 2000) return null
      const S1 = 'S_1.val'
      const body = (p) => seq(p[1]).replace('S', 'S_1')
      return {
        t: `Consider the following syntax-directed definition, where $S_1$ is the occurrence of $S$ on the right-hand side.\n\n${tbl(['Production', 'Semantic rule'], [[`$S \\to ${body(P[0])}$`, `$S.val = ${f[1](S1)}$`], [`$S \\to ${body(P[1])}$`, `$S.val = ${g[1](S1)}$`], [`$S \\to ${seq(P[2][1])}$`, `$S.val = ${c0}$`]])}\n\nThe value of $S.val$ at the root of the parse tree for the string ${k(w.join(''))} is ______.`,
        nat: vals.at(-1), ap: 'The attribute is synthesized. Start at the innermost $S$ and apply one rule for each production on the way up to the root.', con: ['Synthesized attributes', 'Bottom-up evaluation'],
        st: [['Find the innermost production', `The deepest node uses $S \\to ${seq(P[2][1])}$, so its value is ${c0}.`], ['Go up one production at a time', w0.map((x, i) => `- $S \\to ${body(P[x])}$: value ${vals[i]} becomes ${vals[i + 1]}`).join('\n')], ['Value at the root', `$S.val = ${vals.at(-1)}$`]],
        pit: [`Do not apply the rules in the order in which the string is read from ${left ? 'right to left' : 'left to right'}. The production at the root is applied last.`],
        chk: () => { const t = trees(G, w); if (t.length !== 1) return NaN; const ev = (n) => { const c = n.c.find((x) => typeof x !== 'string'); const i = P.findIndex((p) => p[1].join() === n.p[1].join()); return i === 2 ? c0 : (i ? g : f)[0](ev(c)) }; return ev(t[0]) },
      }
    }
    const lv = r.pick([2, 2, 3])
    const N = r.pick([['E', 'T', 'F', 'G'], ['S', 'T', 'R', 'P'], ['X', 'Y', 'Z', 'W']]).slice(0, lv + 1)
    const op = r.sample(['#', '@', '%', '&'], lv)
    const sm = r.sample(SEM, lv)
    const as = range(0, lv - 1).map(() => r.pick(['L', 'L', 'R']))
    const n = r.int(4, 6)
    const nums = range(1, n).map(() => r.int(1, 6))
    const ops = range(1, n - 1).map(() => r.int(0, lv - 1))
    if (new Set(ops).size < lv || !range(0, lv - 1).some((x) => ops.filter((y) => y === x).length > 1)) return null
    const G = fin(range(0, lv - 1).flatMap((i) => [[N[i], as[i] === 'L' ? [N[i], op[i], N[i + 1]] : [N[i + 1], op[i], N[i]]], [N[i], [N[i + 1]]]]).concat([[N[lv], ['num']]]))
    const log = []
    const ev = (a, b, i, A = as) => {
      // Value of operands a..b at grammar level i: split at an operator of this level.
      if (i === lv) return nums[a]
      const at = range(a, b - 1).filter((x) => ops[x] === i)
      if (!at.length) return ev(a, b, i + 1, A)
      const c = A[i] === 'L' ? at.at(-1) : at[0]
      const [x, y] = A[i] === 'L' ? [ev(a, c, i, A), ev(c + 1, b, i + 1, A)] : [ev(a, c, i + 1, A), ev(c + 1, b, i, A)]
      const v = sm[i].f(x, y)
      if (A === as) log.push(`$${x}\\ ${tx(op[i])}\\ ${y}$ gives $${sm[i].t(x, y)} = ${v}$`)
      return v
    }
    const v = ev(0, n - 1, 0)
    if (ev(0, n - 1, 0, as.map((x) => (x === 'L' ? 'R' : 'L'))) === v || Math.abs(v) > 4000 || nums.reduce((q, y, i) => (i ? sm[ops[i - 1]].f(q, y) : y), 0) === v) return null
    const src = nums.map((x, i) => (i ? `${op[ops[i - 1]]} ${x}` : x)).join(' ')
    const sub = (i, X) => (as[i] === 'L' ? [`${N[i]}_1.val`, `${N[i + 1]}.val`] : [`${N[i + 1]}.val`, `${N[i]}_1.val`])
    return {
      t: `Consider the following grammar with start symbol $${N[0]}$ and its semantic rules. The token $\\mathbf{num}$ is an integer with value $\\mathbf{num}.val$. A subscript 1 marks the occurrence on the right-hand side.\n\n${tbl(['Production', 'Semantic rule'], [...range(0, lv - 1).flatMap((i) => [[`$${N[i]} \\to ${as[i] === 'L' ? `${N[i]}_1\\ ${tx(op[i])}\\ ${N[i + 1]}` : `${N[i + 1]}\\ ${tx(op[i])}\\ ${N[i]}_1`}$`, `$${N[i]}.val = ${sm[i].t(...sub(i))}$`], [`$${N[i]} \\to ${N[i + 1]}$`, `$${N[i]}.val = ${N[i + 1]}.val$`]]), [`$${N[lv]} \\to \\mathbf{num}$`, `$${N[lv]}.val = \\mathbf{num}.val$`]])}\n\nThe value of $${N[0]}.val$ at the root of the parse tree for the input ${k(src)} is ______.`,
      nat: v, ap: 'Read precedence and associativity from the grammar: an operator deeper in the grammar binds tighter, and the side with the recursion gives the associativity. Then evaluate with the given rules.', con: ['Precedence in a grammar', 'Synthesized attributes'],
      st: [['Precedence and associativity', range(0, lv - 1).map((i) => `- $${tx(op[i])}$ ${i === 0 ? 'binds weakest' : i === lv - 1 ? 'binds tightest' : 'lies in between'} and is ${as[i] === 'L' ? 'left' : 'right'}-associative, because $${N[i]}$ is repeated on the ${as[i] === 'L' ? 'left' : 'right'}. It means $${sm[i].t('x', 'y')}$ for operands $x$ and $y$.`).join('\n')], ['Evaluate in that order', log.map((x) => `- ${x}`).join('\n')], ['Value at the root', `$${N[0]}.val = ${v}$`]],
      pit: ['Use the meaning given in the rules, not the usual meaning of the symbol.', 'Keep the left and right operands in their places when the rule is not symmetric.'],
      chk: () => { const t = trees(G, src.split(' ').map((x) => (/\d/.test(x) ? 'num' : x))); if (t.length !== 1) return NaN; let q = 0; const go = (x) => { if (x.p[1][0] === 'num') return nums[q++]; const c = x.c.filter((y) => typeof y !== 'string').map(go); return c.length === 1 ? c[0] : sm[op.indexOf(x.p[1][1])].f(...c) }; return go(t[0]) },
    }
  },
})
const PG = ['S -> a A | a ; A -> S b', 'S -> a S b | c', 'S -> x A ; A -> y S | z', 'S -> A B ; A -> a A | b ; B -> c B | d', 'S -> S A | a ; A -> b A c | d', 'S -> a S A | b ; A -> c', 'E -> E + T | T ; T -> a | b', 'S -> A c S | A ; A -> a A | b', 'L -> L , E | E ; E -> a | ( L )'.replace(/[(),]/g, (x) => ({ '(': '[', ')': ']', ',': ',' })[x])]
F({
  id: 'cd-sdt-print', s, tp: 'sdt', m: 2, w: 0.9, tpl: 'cd.sddeval', tags: ['translation-scheme', 'semantic-actions', 'syntax-directed-translation'], basis: ['cse-2016-1-cs-46', 'cse-2024-1-cs-27', 'cse-2022-cs-55'],
  gen(r) {
    const G = mk(r.pick(PG))
    const W = lang(G, 7).filter((w) => w.length >= 4)
    const w = r.pick(W)
    const t = trees(G, w)
    if (t.length !== 1) throw new Error('ambiguous print grammar')
    const post = r.bool(0.55)
    const dg = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], G.P.length)
    const pos = G.P.map(([, b]) => (post ? b.length : r.int(0, b.length)))
    if (!post && pos.every((p, i) => p === G.P[i][1].length)) return null
    const id = (n) => G.P.findIndex((p) => p === n.p)
    const walk = (n, at) => { const o = []; n.c.forEach((c, i) => { if (i === at(n)) o.push(dg[id(n)]); if (typeof c !== 'string') o.push(...walk(c, at)) }); if (at(n) === n.c.length) o.push(dg[id(n)]); return o }
    const out = walk(t[0], (n) => pos[id(n)])
    if (out.length < 4 || out.length > 9) return null
    const sh = (o) => k(o.join(' '))
    const pre = walk(t[0], () => 0), pst = walk(t[0], (n) => n.c.length)
    const rev = [...out].reverse()
    const sw = r.shuffle(range(0, out.length - 2).filter((i) => out[i] !== out[i + 1])).slice(0, 3).map((i) => { const o = [...out]; [o[i], o[i + 1]] = [o[i + 1], o[i]]; return [sh(o), `The outputs number ${i + 1} and ${i + 2} are in the wrong order.`] })
    const wrong = [[sh(pre), 'This prints each number when its production is chosen, as in a preorder walk.'], ...(post ? [] : [[sh(pst), 'This runs every action at the end of its production. The actions stand at other places here.']]), [sh(rev), 'This is the output in reverse order.'], ...sw]
    const act = (i) => { const b = G.P[i][1].map(tx); b.splice(pos[i], 0, `\\{\\text{print } ${dg[i]}\\}`); return `$${G.P[i][0]} \\to ${b.join('\\ ')}$` }
    const names = []
    const li = (n, d) => { names.push(`${'  '.repeat(d)}${n.p[0]} -> ${n.p[1].join(' ')}   (prints ${dg[id(n)]})`); n.c.forEach((c) => typeof c !== 'string' && li(c, d + 1)) }
    li(t[0], 0)
    return {
      t: `Consider the following syntax-directed translation scheme with start symbol $${G.S}$.\n\n${G.P.map((_, i) => `- ${act(i)}`).join('\n')}\n\n${post ? 'A bottom-up (shift-reduce) parser runs the action of a production when it reduces by that production.' : 'The actions are run during a depth-first, left-to-right traversal of the parse tree, each at the position where it is written.'} What is printed for the input ${k(w.join(' '))}?`,
      mcq: { c: [sh(out), post ? 'It lists the productions in the order of the reductions.' : 'It follows the actions in the left-to-right walk of the parse tree.'], w: wrong },
      ap: post ? 'A bottom-up parser reduces the children before the parent and the left child before the right child. So the output is the postorder of the parse tree.' : 'Treat each action as an extra leaf of the parse tree at the place where it is written. Then read these leaves from left to right.', con: ['Translation schemes', post ? 'Order of reductions' : 'Embedded actions'],
      st: [['Parse tree', `Each line is one node, and its children are indented below it:\n\n${code(names.join('\n'), 'text')}`], [post ? 'Order of the reductions' : 'Walk the tree', post ? 'Finish all children of a node, from left to right, before the node itself.' : 'At each node go through the body from left to right. Enter a nonterminal when you meet it, and print when you meet the action.'], ['Output', `The printed sequence is ${sh(out)}.`]],
      pit: post ? ['The leftmost derivation gives the productions in top-down order. A bottom-up parser does not use this order.'] : ['An action in front of a nonterminal runs before anything inside that nonterminal is printed.'],
      chk: () => {
        // Rewrite the start symbol with the actions kept as symbols, always the leftmost nonterminal.
        const seqP = []
        const pre2 = (n) => { seqP.push(id(n)); n.c.forEach((c) => typeof c !== 'string' && pre2(c)) }
        pre2(t[0])
        let f = [G.S]
        for (const i of seqP) { const j = f.findIndex((x) => G.N.includes(x)); const b = [...G.P[i][1]]; b.splice(pos[i], 0, dg[i]); if (f[j] !== G.P[i][0]) return false; f.splice(j, 1, ...b) }
        return f.filter((x) => typeof x !== 'number').join(' ') === w.join(' ') && f.filter((x) => typeof x === 'number').join() === out.join()
      },
    }
  },
})

/* ══ Basic blocks ══════════════════════════════════════════════════════════ */
/** A structured program flattened to three-address code: { x: text, to?, cond? } (indices from 0). */
function tacProg(r) {
  const I = []
  let nt = 0
  const V = r.pick([['s', 'p', 'q'], ['x', 'y', 'z'], ['m', 'u', 'v']])
  const loopV = r.shuffle(['i', 'j', 'k'])
  const plain = (iv) => { const a = r.pick(V); const f = [() => `t${++nt} = ${r.pick([2, 4, 8])} * ${iv ?? a}`, () => `${a} = ${a} + ${iv ?? r.pick(V)}`, () => `${a} = ${r.pick(V)} * ${r.int(2, 5)}`, () => (nt ? `${a} = a[t${nt}]` : `${a} = ${r.int(1, 9)}`)]; I.push({ x: r.pick(f)() }) }
  const some = (a, b, iv) => { for (let c = r.int(a, b); c > 0; c--) plain(iv) }
  const cond = (t) => { const o = { x: `if ${t} goto `, cond: true }; I.push(o); return o }
  const jmp = () => { const o = { x: 'goto ' }; I.push(o); return o }
  const body = (d, iv) => { some(1, 2, iv); if (d) r.pick([loop, loop, iff, iff, ife])(d - 1, iv); if (r.bool(0.35)) some(1, 1, iv) }
  const loop = (d) => {
    const iv = loopV.shift() ?? `n${nt}`
    const lim = r.pick(['n', '10', '20', 'm1'])
    I.push({ x: `${iv} = ${r.pick([0, 1])}` })
    const top = I.length
    if (r.bool(0.4)) { const c = cond(`${iv} > ${lim}`); body(d, iv); I.push({ x: `${iv} = ${iv} + 1` }); jmp().to = top; c.to = I.length } else { body(d, iv); I.push({ x: `${iv} = ${iv} + 1` }); cond(`${iv} <= ${lim}`).to = top }
  }
  const iff = (d, iv) => { const c = cond(`${r.pick(V)} ${r.pick(['<', '>=', '=='])} ${iv ?? r.int(1, 9)}`); some(1, 2, iv); c.to = I.length; some(1, 1, iv) }
  const ife = (d, iv) => { const c = cond(`${r.pick(V)} ${r.pick(['<', '>=', '=='])} ${iv ?? r.int(1, 9)}`); some(1, 2, iv); const j = jmp(); c.to = I.length; some(1, 2, iv); j.to = I.length; some(1, 1, iv) }
  some(1, 2)
  loop(1)
  if (r.bool(0.45)) r.pick([loop, iff, ife])(0)
  I.push({ x: `r = ${r.pick(V)}` })
  const base = r.pick([1, 1, 100])
  const w = String(base + I.length - 1).length
  const text = I.map((q, i) => `${String(base + i).padStart(w)}: ${q.x}${q.to === undefined ? '' : base + q.to}`)
  const lead = new Set([0])
  I.forEach((q, i) => { if (q.to !== undefined) { lead.add(q.to); if (i + 1 < I.length) lead.add(i + 1) } })
  const L = [...lead].sort((a, b) => a - b)
  const B = L.map((a, i) => [a, (L[i + 1] ?? I.length) - 1])
  const of = (i) => B.findIndex(([a, b]) => a <= i && i <= b)
  const E = []
  B.forEach(([, b], i) => { const q = I[b]; if (q.to !== undefined) E.push([i, of(q.to)]); if ((q.to === undefined || q.cond) && i + 1 < B.length) E.push([i, i + 1]) })
  return { I, base, text, L, B, E }
}
const okProg = (P, a = 10, b = 17) => P.I.length >= a && P.I.length <= b && P.B.length >= 5 && P.B.length <= 9 && new Set(P.E.map(String)).size === P.E.length && P.I.every((q, i) => q.to !== i + 1)
/** Blocks and edges again, from the printed text only. */
const blocksOfText = (lines) => {
  const ins = lines.map((l) => { const [, n, x] = l.match(/^\s*(\d+): (.*)$/); const g = x.match(/goto (\d+)$/); return { n: +n, go: g && +g[1], c: x.startsWith('if') } })
  const nx = (q, i) => uniq([...(q.go ? [q.go] : []), ...(!q.go || q.c ? (ins[i + 1] ? [ins[i + 1].n] : []) : [])])
  const start = new Set(ins.filter((q, i) => !i || ins.some((z) => z.go === q.n) || ins[i - 1].go).map((q) => q.n))
  let e = 0, cur = 0
  const size = []
  ins.forEach((q, i) => { if (start.has(q.n)) { size.push(0); cur++ } size[cur - 1]++; if (!ins[i + 1] || start.has(ins[i + 1].n)) e += nx(q, i).length })
  return { n: size.length, e, max: Math.max(...size), start }
}
const leadWhy = (P, i) => { const n = P.base; const f = P.I.map((q, j) => (q.to === i ? j + n : 0)).filter(Boolean); return i === 0 ? 'it is the first instruction' : f.length ? `it is the target of the jump in ${f.join(' and ')}` : P.I[i - 1].to !== undefined ? `it follows the jump in ${n + i - 1}` : '' }
F({
  id: 'cd-blocks-edges', s, tp: 'optimization', m: 2, w: 1.2, tpl: 'cd.blocks', tags: ['basic-blocks', 'leaders', 'control-flow-graph'], basis: ['cse-2015-2-cs-29', 'cse-2024-1-cs-29', 'cse-2025-1-cs-42'],
  gen(r) {
    const P = until(() => { const p = tacProg(r); return okProg(p) && p })
    const form = r.pick(['pair', 'pair', 'edges', 'sum'])
    const [n, e] = [P.B.length, P.E.length]
    const b = P.base
    const mx = Math.max(...P.B.map(([x, y]) => y - x + 1))
    const steps = [['Find the leaders', `The leaders are the first instruction, every jump target, and every instruction right after a jump.\n\n${P.L.map((i) => `- ${b + i}: ${leadWhy(P, i)}`).join('\n')}`], ['Form the blocks and edges', `A block runs from a leader to just before the next leader. A block that ends in a conditional jump has two successors, one that ends in \`goto\` has one, and any other block goes on to the next block.\n\n${tbl(['Block', 'Instructions', 'Successors'], P.B.map(([x, y], i) => [`$B_${i + 1}$`, x === y ? `${b + x}` : `${b + x} to ${b + y}`, P.E.filter((z) => z[0] === i).map((z) => `$B_${z[1] + 1}$`).join(', ') || 'none']))}`]]
    const tail = 'No separate entry or exit node is added.'
    const base = `Consider the following three-address code.\n\n${code(P.text.join('\n'), 'text')}\n\nIt is divided into basic blocks and its control flow graph is built. ${tail} `
    const chk = () => { const q = blocksOfText(P.text); return q.n === n && q.e === e && q.max === mx }
    const cm = { ap: 'Mark the leaders first. The number of leaders is the number of blocks. Then add the successors of the last instruction of each block.', con: ['Leaders and basic blocks', 'Control flow graph'], pit: ['The instruction after an unconditional `goto` is a leader, but there is no edge from the `goto` to it.', 'The target of a backward jump also starts a block, even in the middle of straight-line code.'] }
    if (form !== 'pair') {
      const v = form === 'edges' ? e : n + mx
      return { t: `${base}${form === 'edges' ? 'The number of edges in the control flow graph is ______.' : 'Let $x$ be the number of basic blocks and $y$ the number of instructions in the largest basic block. The value of $x + y$ is ______.'}`, nat: v, ...cm, st: [...steps, ['Count', form === 'edges' ? `Adding the successors of all ${n} blocks gives **${e}** edges.` : `$x = ${n}$ and $y = ${mx}$, so $x + y = ${v}$.`]], chk: () => (chk() ? (({ n: a, e: c, max }) => (form === 'edges' ? c : a + max))(blocksOfText(P.text)) : NaN) }
    }
    const show = (x, y) => `${x} and ${y}`
    const un = P.I.filter((q) => q.to !== undefined && !q.cond).length
    const tg = uniq(P.I.filter((q) => q.to !== undefined).map((q) => q.to)).filter((i) => i && P.I[i - 1].to === undefined).length
    const wrong = [...(un ? [[show(n, e + un), 'This adds an edge from an unconditional `goto` to the next instruction.']] : []), ...(tg ? [[show(n - tg, e - tg), 'This misses the blocks that begin only because they are jump targets.']] : []), [show(n, e - 1), 'One edge is missing. Check the edges that fall through to the next block.'], [show(n, n - 1), 'This treats the graph as a chain and leaves out the jumps.'], [show(n - 1, e), 'One leader is missing.'], [show(n + 1, e + 1), 'One block has been split although no jump enters or leaves at that point.']]
    return { t: `${base}The numbers of nodes and edges in the control flow graph, respectively, are`, mcq: { c: [show(n, e), `There are ${n} leaders, and the successors of the blocks add up to ${e}.`], w: wrong.filter((x) => x[0] !== show(n, e)) }, ...cm, st: [...steps, ['Count', `There are **${n}** nodes and **${e}** edges.`]], chk }
  },
})
F({
  id: 'cd-leaders', s, tp: 'optimization', m: 1, w: 0.8, tpl: 'cd.blocks', tags: ['leaders', 'basic-blocks', 'three-address-code'], basis: ['cse-2025-1-cs-42', 'cse-2024-1-cs-29', 'cse-2015-2-cs-29'],
  gen(r) {
    const P = until(() => { const p = tacProg(r); return okProg(p, 9, 15) && p })
    const b = P.base
    const head = `Consider the following three-address code.\n\n${code(P.text.join('\n'), 'text')}\n\n`
    const all = ['All leaders', P.L.map((i) => `- ${b + i}: ${leadWhy(P, i)}`).join('\n')]
    const rule = ['The three rules', 'A leader is the first instruction, the target of a conditional or unconditional jump, or the instruction right after a jump. Each leader starts one basic block.']
    const cm = { ap: 'Look at every jump. Its target is a leader, and so is the instruction after it. The first instruction is always a leader.', con: ['Leaders', 'Basic blocks'], pit: ['A jump instruction itself is not a leader unless one of the three rules applies to it.'] }
    if (r.bool(0.45)) return { t: `${head}The number of basic blocks in this code is ______.`, nat: P.B.length, ...cm, st: [rule, all, ['Count', `There are **${P.L.length}** leaders, so there are ${P.L.length} basic blocks.`]], chk: () => blocksOfText(P.text).n }
    const nT = r.int(1, 3)
    const non = range(1, P.I.length - 1).filter((i) => !P.L.includes(i))
    if (non.length < 4 - nT) return null
    const pk = [...r.sample(P.L.slice(1), nT), ...r.sample(non, 4 - nT)].sort((x, y) => x - y)
    const why = (i) => (P.L.includes(i) ? `Leader: ${leadWhy(P, i)}.` : `Not a leader: no jump goes to ${b + i}, and instruction ${b + i - 1} is not a jump.`)
    return { t: `${head}Which of the following instructions is/are leaders, that is, the first instruction of a basic block?`, msq: pk.map((i) => [`Instruction ${b + i}`, P.L.includes(i), why(i)]), ...cm, st: [rule, all, ['Check the options', pk.map((i) => `- Instruction ${b + i}. ${why(i)}`).join('\n')]], chk: () => { const q = blocksOfText(P.text); return pk.every((i) => q.start.has(b + i) === P.L.includes(i)) } }
  },
})

/* ══ Run time ══════════════════════════════════════════════════════════════ */
pool({
  id: 'cd-pool-runtime', s, tp: 'runtime', m: 1, w: 1, tpl: 'cd.runtime', tags: ['activation-record', 'static-scoping', 'dynamic-scoping'], basis: ['cse-2021-1-cs-4', 'cse-2023-cs-26', 'cse-2012-cs-36', 'cse-2014-3-cs-18'],
  stem: 'Which of the following statements about run-time environments is/are TRUE?',
  idea: 'Each call creates one activation record. The control link shows who called. The access link shows where the procedure is nested in the source text. Data that outlives its procedure cannot stay on the stack.',
  items: [
    ['Each activation of a recursive procedure has its own activation record.', true, 'Every call needs its own copies of parameters, local variables and return address.'],
    ['The sequence of procedure calls in a run is a preorder traversal of its activation tree.', true, 'A procedure is called before all the procedures that it calls.'],
    ['The access link (static link) of an activation points to the most recent activation of the procedure that immediately encloses it in the source text.', true, 'It is used to find non-local names under static scoping.'],
    ['The control link (dynamic link) of an activation points to the activation record of its caller.', true, 'It is used to restore the stack when the procedure returns.'],
    ['Under dynamic scoping, a non-local name refers to its most recent declaration among the activations that are still active.', true, 'The search follows the control links from the current activation back to its callers.'],
    ['If the storage of every variable is fixed at compile time (static allocation only), recursive procedures cannot be supported in general.', true, 'There would be only one copy of the local variables for all active calls.'],
    ['Data that must stay alive after the procedure that created it returns cannot be kept in the stack record of that procedure.', true, 'The record is removed at the return. Such data goes to the heap.'],
    ['In standard C, access links are not needed, because functions cannot be defined inside other functions.', true, 'A name is either local or global, and globals have fixed addresses.'],
    ['With a display, a non-local variable at any nesting depth can be reached with a fixed number of memory accesses.', true, 'The display holds one pointer per nesting depth, so no chain of links has to be followed.'],
    ['At any moment the activation records on the control stack belong to a path from the root of the activation tree to the current activation.', true, 'These are exactly the activations that have started and not yet ended.'],
    ['The sequence of procedure returns in a run is a preorder traversal of its activation tree.', false, 'It is a postorder traversal, because a procedure returns after everything it called has returned.'],
    ['Under static scoping, a non-local name is looked up in the activation record of the caller.', false, 'That is dynamic scoping. Static scoping uses the enclosing procedure in the source text.'],
    ['The access link and the control link of an activation always point to the same record.', false, 'They differ when the caller is not the enclosing procedure, for example in a recursive call.'],
    ['There can never be two activation records of the same procedure on the control stack.', false, 'With recursion there are many at the same time.'],
    ['Memory obtained with `malloc` in a C function is released automatically when the function returns.', false, 'Heap memory stays allocated until `free` is called or the program ends.'],
    ['A local variable declared `static` in a C function is stored in the activation record of each call.', false, 'It has one fixed location for the whole run and keeps its value between calls.'],
    ['The number of nodes in an activation tree equals the number of procedures defined in the program.', false, 'Each node is one activation. A procedure called five times gives five nodes, and one never called gives none.'],
    ['Under static scoping, the declaration to which a non-local name refers depends on the order in which procedures are called.', false, 'It is fixed by the program text and can be found at compile time.'],
  ],
})
/* A small language with global variables, parameterless procedures and local declarations. */
function runScope(P, mode) {
  const frames = [{ ...P.g }]
  const out = []
  const trace = []
  const cell = (x) => { if (mode === 'static') { const f = frames.at(-1); return x in f ? f : frames[0] } for (let i = frames.length - 1; i >= 0; i--) if (x in frames[i]) return frames[i]; throw new Error(x) }
  const val = (e) => (typeof e === 'number' ? e : typeof e === 'string' ? cell(e)[e] : (([a, o, b]) => { const p = val(a), q = val(b); return o === '+' ? p + q : o === '-' ? p - q : p * q })(e))
  const own = (f) => { const i = frames.indexOf(f); return i ? ` of ${P.on[i - 1]}` : ' (global)' }
  const call = (f) => {
    frames.push({}); P.on.push(f)
    for (const z of P.p[f]) {
      if (z.k === 'decl') { const v = val(z.e); frames.at(-1)[z.v] = v; trace.push(`${f}: a new local ${z.v} = ${v}`) } else if (z.k === 'set') { const v = val(z.e); const c = cell(z.v); c[z.v] = v; trace.push(`${f}: ${z.v}${own(c)} becomes ${v}`) } else if (z.k === 'call') call(z.f)
      else { const v = val(z.v); out.push(v); trace.push(`${f}: print(${z.v}) uses ${z.v}${own(cell(z.v))} and prints ${v}`) }
    }
    frames.pop(); P.on.pop()
  }
  P.on = []
  call('main')
  return { out, trace }
}
/** The same by other means: renamed locals (static) and one saved value per name (dynamic). */
function runScope2(P, mode) {
  const M = new Map(Object.entries(P.g))
  const out = []
  const call = (f, d) => {
    const loc = new Set(), saved = []
    const nm = (x) => (mode === 'static' && loc.has(x) ? `${f}@${d}.${x}` : x)
    const val = (e) => (typeof e === 'number' ? e : typeof e === 'string' ? M.get(nm(e)) : e[1] === '+' ? val(e[0]) + val(e[2]) : e[1] === '-' ? val(e[0]) - val(e[2]) : val(e[0]) * val(e[2]))
    for (const z of P.p[f]) {
      if (z.k === 'decl') { const v = val(z.e); if (mode === 'static') loc.add(z.v); else saved.push([z.v, M.get(z.v)]); M.set(nm(z.v), v) } else if (z.k === 'set') M.set(nm(z.v), val(z.e))
      else if (z.k === 'call') call(z.f, d + 1)
      else out.push(val(z.v))
    }
    for (const [x, v] of saved.reverse()) M.set(x, v)
  }
  call('main', 0)
  return out
}
F({
  id: 'cd-scope-output', s, tp: 'runtime', m: 2, w: 1, lv: 3, tpl: 'cd.runtime', tags: ['static-scoping', 'dynamic-scoping', 'activation-record'], basis: ['cse-2016-1-cs-36', 'cse-2012-cs-36', 'cse-2023-cs-26'],
  gen(r) {
    const [x, y] = r.pick([['x', 'y'], ['a', 'b'], ['m', 'n'], ['p', 'q']])
    const [f, g, h] = r.pick([['f', 'g', 'h'], ['show', 'step', 'work'], ['p1', 'p2', 'p3'], ['A', 'B', 'C']])
    const three = r.bool(0.4)
    const cst = () => r.int(1, 9)
    const ex = () => r.pick([[x, '+', y], [y, '+', r.int(1, 5)], [x, '*', 2], [x, '+', r.int(1, 5)], [y, '-', x], [x, '-', y], [y, '*', 2]])
    const set = (v) => ({ k: 'set', v, e: ex() })
    const print = (v) => ({ k: 'print', v })
    const decl = (v) => ({ k: 'decl', v, e: cst() })
    const p = {
      [f]: [set(r.pick([x, y])), ...(r.bool(0.4) ? [set(r.pick([x, y]))] : []), print(r.pick([x, y]))],
      [g]: [decl(x), ...(r.bool(0.6) ? [set(y)] : []), { k: 'call', f }, ...(r.bool(0.6) ? [print(x)] : [])],
      ...(three ? { [h]: [decl(y), { k: 'call', f: r.pick([g, f]) }, ...(r.bool() ? [print(y)] : [])] } : {}),
      main: [...(r.bool(0.4) ? [decl(y)] : []), { k: 'call', f: three ? h : g }, ...(r.bool(0.4) ? [{ k: 'call', f }] : []), print(r.pick([x, y]))],
    }
    const P = { g: { [x]: cst(), [y]: cst() }, p }
    const S = runScope(P, 'static'), D = runScope(P, 'dynamic')
    const o = (z) => z.out.join(', ')
    if (o(S) === o(D) || S.out.length < 2 || S.out.length > 4 || Math.max(...[...S.out, ...D.out].map(Math.abs)) > 200) return null
    const es = (e) => (Array.isArray(e) ? e.join(' ') : String(e))
    const src = (c) => [`int ${x} = ${P.g[x]}, ${y} = ${P.g[y]};`, ...Object.entries(p).map(([n, b]) => `${c && n === 'main' ? 'int' : 'void'} ${n}() {\n${b.map((z) => `  ${z.k === 'decl' ? `int ${z.v} = ${z.e};` : z.k === 'set' ? `${z.v} = ${es(z.e)};` : z.k === 'call' ? `${z.f}();` : c ? `printf("%d, ", ${z.v});` : `print(${z.v});`}`).join('\n')}${c && n === 'main' ? '\n  return 0;' : ''}\n}`)].join('\n')
    const show = (a, b) => `static: ${o(a)}; dynamic: ${o(b)}`
    const one = r.bool(0.35)
    const lines = (z) => z.trace.map((q) => `- \`${q}\``).join('\n')
    const near = D.out.map((v, i) => (S.out[i] === v ? null : i)).filter((i) => i !== null)[0]
    return {
      t: `Consider the following program in a C-like language. ${k('main')} is called first, and ${k('print')} prints one value.\n\n${code(src(false))}\n\n${one ? 'What are the values printed, in order, if the language uses **dynamic scoping**?' : 'What are the values printed, in order, under static scoping and under dynamic scoping?'}`,
      mcq: one
        ? { c: [o(D), 'Each non-local name is taken from the most recent active declaration.'], w: [[o(S), 'This is the output under static scoping.'], ...[1, -1, 2, 3].map((d) => { const q = [...D.out]; q[near] += d; return [q.join(', '), `The value printed at position ${near + 1} is ${D.out[near]}. Follow the updates of the active declaration.`] })] }
        : { c: [show(S, D), 'The non-local names go to the global variables in the first case and to the most recent active declaration in the second.'], w: [[show(D, S), 'The two rules are exchanged.'], [show(S, S), 'Under dynamic scoping the local declaration of a caller is seen by the called procedure.'], [show(D, D), 'Under static scoping a local declaration of the caller is not visible in the called procedure.']] },
      ap: 'Under static scoping a non-local name means the global variable here, because no procedure is nested in another. Under dynamic scoping it means the most recent declaration among the active calls.', con: ['Static scoping', 'Dynamic scoping'],
      st: [['Dynamic scoping', `Search the active calls from the newest to the oldest, then the globals.\n\n${lines(D)}\n\nOutput: ${o(D)}.`], ['Static scoping', `A name that is not local to the procedure is global.\n\n${lines(S)}\n\nOutput: ${o(S)}.`], ['Compare', 'The two runs differ where a procedure uses a non-local name that one of its callers has declared locally.']],
      pit: ['An assignment follows the same rule as a use. Under dynamic scoping it can change the local variable of a caller, and that change is lost when the caller returns.'],
      run: { src: `#include <stdio.h>\n${src(true)}`, out: S.out.map((v) => `${v}, `).join('') },
      chk: () => runScope2(P, 'static').join() === S.out.join() && runScope2(P, 'dynamic').join() === D.out.join(),
    }
  },
})

/* ══ Precedence and associativity ══════════════════════════════════════════ */
F({
  id: 'cd-prec-eval', s, tp: 'parsing', m: 1, w: 1.6, tpl: 'cd.prec', tags: ['precedence', 'associativity', 'expression-evaluation'], basis: ['cse-2024-1-cs-23', 'cse-2016-1-cs-45', 'cse-2014-2-cs-17', 'cse-2018-cs-38'],
  gen(r) {
    const OP = r.pick([['+', '-', '*'], ['+', '-', '*'], ['-', '*'], ['+', '-', '*', '/']])
    const f = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b }
    const ord = r.shuffle(OP)
    const lev = [] // highest precedence first
    ord.forEach((o) => { if (lev.length && lev.at(-1).ops.length < 2 && r.bool(0.35)) lev.at(-1).ops.push(o); else lev.push({ ops: [o], a: r.pick(['left', 'right']) }) })
    if (lev.length < 2) return null
    const n = r.int(5, 6)
    const nums = range(1, n).map(() => r.int(1, 9))
    const ops = range(1, n - 1).map(() => r.pick(OP))
    if (new Set(ops).size < OP.length) return null
    const L = (o, A = lev) => A.findIndex((x) => x.ops.includes(o))
    // Work outwards: the operator applied last is at the lowest level.
    const ev = (a, b, A, log) => {
      if (a === b) return [nums[a], String(nums[a])]
      const m = Math.max(...range(a, b - 1).map((i) => L(ops[i], A)))
      const at = range(a, b - 1).filter((i) => L(ops[i], A) === m)
      const c = A[m].a === 'left' ? at.at(-1) : at[0]
      const p = ev(a, c, A, log), q = ev(c + 1, b, A, log)
      const v = f[ops[c]](p[0], q[0])
      log?.push([p[0], ops[c], q[0], v])
      return [v, `(${p[1]} ${ops[c]} ${q[1]})`]
    }
    const log = []
    const [v, par] = ev(0, n - 1, lev, log)
    if (log.some((x) => !Number.isInteger(x[3])) || Math.abs(v) > 3000) return null
    const std = ev(0, n - 1, [{ ops: ['*', '/'], a: 'left' }, { ops: ['+', '-'], a: 'left' }])[0]
    const flip = ev(0, n - 1, lev.map((x) => ({ ...x, a: x.a === 'left' ? 'right' : 'left' })))[0]
    if (v === std || v === flip) return null
    const tex = (o) => ({ '*': '\\times', '/': '\\div' })[o] ?? o
    const src = nums.map((x, i) => (i ? `${ops[i - 1]} ${x}` : x)).join(' ')
    const W = ['highest', ...(lev.length === 3 ? ['middle'] : lev.length === 4 ? ['second', 'third'] : []), 'lowest']
    return {
      t: `In a programming language the binary operators have the usual arithmetic meaning, but their precedence and associativity are given by this table.\n\n${tbl(['Precedence', 'Operators', 'Associativity'], lev.map((x, i) => [W[i], x.ops.map((o) => k(o)).join(', '), x.a]))}\n\nThe value of the expression ${k(src)} is ______.`,
      nat: v, ap: 'Put brackets around the operators of the highest level first. Within one level, group from the side named by the associativity.', con: ['Operator precedence', 'Associativity'],
      st: [['Add all brackets', `Following the table, the expression means\n\n${code(par.slice(1, -1), 'text')}`], ['Evaluate', log.map(([a, o, b, c]) => `- $${a < 0 ? `(${a})` : a} ${tex(o)} ${b < 0 ? `(${b})` : b} = ${c}$`).join('\n')], ['Result', `The value is **${v}**.`]],
      pit: [`With the usual school rules the value would be ${Number.isInteger(std) ? std : 'a different number'}. The table must be used instead.`, 'Operators on the same level are grouped together by position, not by kind.'],
      chk: () => {
        const st = [], os = []
        const red = () => { const o = os.pop(); const b = st.pop(), a = st.pop(); st.push(f[o](a, b)) }
        nums.forEach((x, i) => { st.push(x); const o = ops[i]; if (!o) return; while (os.length && (L(os.at(-1)) < L(o) || (L(os.at(-1)) === L(o) && lev[L(o)].a === 'left'))) red(); os.push(o) })
        while (os.length) red()
        return st[0]
      },
    }
  },
})

/* ══ Local and global optimisation ═════════════════════════════════════════ */
const calc = (o, a, b) => (o === '+' ? a + b : o === '-' ? a - b : a * b)
F({
  id: 'cd-local-opt', s, tp: 'optimization', m: 2, w: 1.1, lv: 3, tpl: 'cd.cse', tags: ['common-subexpression-elimination', 'constant-folding', 'dead-code'], basis: ['cse-2021-2-cs-30', 'cse-2014-1-cs-17', 'cse-2026-1-cs-32'],
  gen(r) {
    const In = r.pick([['a', 'b', 'c'], ['p', 'q', 'r'], ['u', 'v', 'w']])
    const [X, Y] = r.pick([['x', 'y'], ['m', 'n'], ['f', 'g']])
    const got = until(() => {
      const n = r.int(8, 10)
      const B = []
      for (let i = 0; i < n; i++) {
        const d = i === n - 1 ? Y : i === n - 2 - (n % 2) ? X : `t${i + 1 - (B.some((z) => z.d === X) ? 1 : 0)}`
        const T = B.map((z) => z.d).filter((z) => z !== X)
        const any = () => (T.length && r.bool(0.6) ? r.pick(T.slice(-5)) : r.bool(0.3) ? r.int(2, 8) : r.pick(In))
        // Now and then the same computation again, written with the same or another name for a constant.
        const old = B.length > 2 && r.bool(0.3) ? r.pick(B.filter((z) => z.o)) : null
        if (i < 2 && r.bool(0.7)) B.push({ d, a: r.int(2, 8) })
        else if (old) { const c = B.find((z) => !z.o && (z.a === old.b || z.d === old.b)); B.push({ d, a: old.a, o: old.o, b: c && r.bool(0.7) ? (c.d === old.b ? c.a : c.d) : old.b }) } else B.push({ d, a: any(), o: r.pick(['+', '-', '*']), b: any() })
      }
      if (B.some((z) => z.o && (z.a === z.b || !(isVar(z.a) || isVar(z.b)) ))) return null
      // Repeat the passes until nothing changes.
      let C = B.map((z) => ({ ...z }))
      const did = { fold: [], prop: [], cse: [], dead: [] }
      for (let ch = true; ch; ) {
        ch = false
        const m = new Map(), ex = new Map()
        for (const z of C) {
          for (const q of ['a', 'b']) if (z[q] !== undefined && m.has(z[q])) { did.prop.push(`${z.d}: ${z[q]} is replaced by ${m.get(z[q])}`); z[q] = m.get(z[q]); ch = true }
          if (z.o && !isVar(z.a) && !isVar(z.b)) { const v = calc(z.o, z.a, z.b); did.fold.push(`${z.d} = ${z.a} ${z.o} ${z.b} = ${v}`); Object.assign(z, { a: v, o: undefined, b: undefined }); ch = true }
          if (z.o) { const e = `${z.a} ${z.o} ${z.b}`; if (ex.has(e)) { did.cse.push(`${z.d} = ${e} is the same as ${ex.get(e)}`); Object.assign(z, { a: ex.get(e), o: undefined, b: undefined }); ch = true } else ex.set(e, z.d) }
          if (!z.o) m.set(z.d, z.a)
        }
        const live = new Set([X, Y])
        const keep = []
        for (const z of [...C].reverse()) if (live.has(z.d)) { keep.unshift(z); uses(z).forEach((u) => live.add(u)) } else { did.dead.push(z.d); ch = true }
        C = keep
      }
      if (C.some((z) => !z.o) || !did.fold.length || !did.cse.length || C.length < 4 || C.length > n - 3) return null
      // Results that an algebraic law could still improve are not used.
      const small = did.fold.some((z) => /= -?[01]$/.test(z)) || C.some((z) => z.a === z.b || (typeof z.a === 'number' && z.a < 2) || (typeof z.b === 'number' && z.b < 2))
      const cm = (z) => (z.o === '-' ? `${z.a} - ${z.b}` : `${[z.a, z.b].map(String).sort().join(` ${z.o} `)}`)
      if (small || new Set(C.map(cm)).size < C.length) return null
      return { B, C, did }
    })
    const { B, C, did } = got
    const li = (a) => uniq(a).map((q) => `- \`${q}\``).join('\n')
    return {
      t: `Consider the following basic block. Only $${X}$ and $${Y}$ are live at its end.\n\n${code(B.map((z, i) => `${i + 1}: ${st1(z)}`).join('\n'), 'text')}\n\nThe optimiser applies constant folding, constant propagation, copy propagation, common subexpression elimination and dead code elimination again and again until nothing changes. No other algebraic law is used. The number of instructions that remain is ______.`,
      nat: C.length, ap: 'Go down the block once and write each name in terms of constants and earlier names. Two instructions with the same operator and the same operands give one value. At the end keep only what is needed for the live names.', con: ['Local optimisation', 'Dead code elimination'],
      st: [['Constant folding and propagation', `Results known at compile time:\n\n${li(did.fold)}\n\nReplacements of names by constants or by equal names:\n\n${li(did.prop)}`], ['Common subexpressions', li(did.cse)], ['Dead code', `These names are no longer read and are not live at the end: ${uniq(did.dead).map((z) => k(z)).join(', ')}.`], ['Code that remains', `${code(C.map(st1).join('\n'), 'text')}\n\nThis has **${C.length}** instructions.`]],
      pit: ['Some common subexpressions appear only after a constant has been put in place of a name.', 'An instruction can become dead only after a later one has been simplified. So repeat the passes.'],
      chk: () => {
        const V = {}
        const at = (q) => (typeof q === 'number' ? q : V[q] ?? q)
        for (const z of B) { const a = at(z.a); if (!z.o) { V[z.d] = a; continue } const b = at(z.b); V[z.d] = typeof a === 'number' && typeof b === 'number' ? calc(z.o, a, b) : { a, o: z.o, b } }
        const seen = new Set()
        const go = (q) => { if (typeof q !== 'object') return String(q); const s = `(${go(q.a)}${q.o}${go(q.b)})`; seen.add(s); return s }
        go(V[X]); go(V[Y])
        const ex = (L) => { const e = Object.fromEntries(In.map((q, i) => [q, 7 * i + 11])); for (const z of L) { const g = (q) => (typeof q === 'number' ? q : e[q]); e[z.d] = z.o ? calc(z.o, g(z.a), g(z.b)) : g(z.a) } return `${e[X]},${e[Y]}` }
        return ex(B) === ex(C) ? seen.size : NaN
      },
    }
  },
})
F({
  id: 'cd-forward-flow', s, tp: 'optimization', m: 2, w: 1, lv: 3, tpl: 'cd.cse', tags: ['data-flow-analysis', 'available-expressions', 'control-flow-graph'], basis: ['cse-2026-1-cs-32', 'cse-2021-2-cs-30', 'cse-2023-cs-27'],
  gen(r) {
    if (r.bool(0.5)) {
      // Constant propagation.
      const V = r.pick([['x', 'y', 'z'], ['a', 'b', 'c'], ['p', 'q', 'r'], ['i', 'j', 'k']])
      const got = until(() => {
        const H = r.pick(SHAPE)
        const st = () => { const d = r.pick(V); const o = V.filter((q) => q !== d); return r.bool(0.45) ? { d, a: r.int(1, 6) } : r.bool(0.7) ? { d, a: r.pick(V), o: r.pick(['+', '-', '*']), b: r.int(1, 3) } : { d, a: o[0], o: r.pick(['+', '*']), b: o[1] } }
        const rd = r.bool(0.4) ? r.pick(V) : null
        const B = range(1, H.n).map((i) => (i === 1 ? V.map((d) => ({ d, a: d === rd ? 'read()' : r.int(1, 6) })) : range(1, r.int(1, 2)).map(st)))
        const ev = (z, e, inp) => { const g = (q) => (q === 'read()' ? inp : isVar(q) ? e[q] : q); const a = g(z.a); if (!z.o) return a; const b = g(z.b); return a === null || b === null ? null : calc(z.o, a, b) }
        // Standard analysis: undefined = not reached yet, null = not a constant.
        const IN = B.map(() => undefined)
        const outOf = (i) => { const e = { ...IN[i] }; for (const z of B[i]) e[z.d] = ev(z, e, null); return e }
        IN[0] = Object.fromEntries(V.map((v) => [v, null]))
        for (let c = 0; c < 40; c++) for (let i = 0; i < B.length; i++) { const p = pred(H, i).filter((j) => IN[j]); if (!p.length) continue; const o = p.map(outOf); IN[i] = Object.fromEntries(V.map((v) => [v, i === 0 ? null : o.every((e) => e[v] === o[0][v]) ? o[0][v] : null])) }
        const last = r.pick(range(1, H.n - 1).filter((i) => pred(H, i).length > 1 || i === H.n - 1))
        const end = r.bool(0.4)
        const S = end ? outOf(last) : IN[last]
        const nC = V.filter((v) => S[v] !== null).length
        if (!nC || nC === 3 || (pred(H, last).length < 2 && !end)) return null
        // All values seen on real paths.
        const real = (v) => {
          const vals = new Set()
          for (const inp of [1009, 2003]) {
            const go = (i, e, d) => { if (i === last && !end) vals.add(e[v]); const n = { ...e }; for (const z of B[i]) n[z.d] = ev(z, n, inp); if (i === last && end) vals.add(n[v]); if (d < 11) succ(H, i).forEach((j) => go(j, n, d + 1)) }
            go(0, {}, 0)
          }
          return vals
        }
        const R = Object.fromEntries(V.map((v) => [v, real(v)]))
        if (V.some((v) => (S[v] === null) !== (R[v].size > 1))) return null
        return { H, B, IN, outOf, last, end, S, R }
      })
      const { H, B, IN, outOf, last, end, S, R } = got
      const where = `the ${end ? 'exit' : 'entry'} of $B_${last + 1}$`
      const val = (v) => (S[v] === null ? 'not constant' : S[v])
      const src = (v) => pred(H, last).map((j) => `${outOf(j)[v] === null ? 'a value that is not constant' : outOf(j)[v]} from $B_${j + 1}$`).join(' and ')
      const why = (v) => (S[v] !== null ? `On every path $${v}$ has the value ${S[v]} at this point.` : end ? `Different runs reach this point with different values of $${v}$.` : `The incoming values of $${v}$ are ${src(v)}, so it is not a constant.`)
      const nc = V.filter((v) => S[v] === null), cs = V.filter((v) => S[v] !== null)
      const o = [...cs.map((v) => [`$${v}$ always has the value ${S[v]}`, true, why(v)]), ...nc.map((v) => [`$${v}$ always has the value ${[...R[v]].filter((q) => Math.abs(q) < 900)[0] ?? 1}`, false, why(v)])]
      const w = r.pick(V)
      o.push([`$${w}$ does not have a constant value`, S[w] === null, why(w)])
      return {
        t: `Consider the control flow graph in the figure, with the basic blocks\n\n${blockText(B)}\n\nand the edges ${edgeText(H)}. Execution starts at $B_1$. Any branch of the graph can be taken, and a loop can run any number of times.${B[0].some((z) => z.a === 'read()') ? ` ${k('read()')} returns an unknown integer.` : ''} Constant propagation is applied to the whole graph. Which of the following statements is/are TRUE at ${where}?`,
        fig: drawCfg(H, B, `Control flow graph with ${H.n} basic blocks`), msq: o,
        ap: 'Constant propagation is a forward analysis. Follow the values block by block. Where paths meet, a variable stays constant only if all incoming values are the same constant.', con: ['Constant propagation', 'Meet over paths'],
        st: [['Rule at a meeting point', 'The same constant from all predecessors stays that constant. Two different constants, or one value that is not constant, give "not constant".'], ['Values at the entry and the exit of each block', `NC means not constant.\n\n${tbl(['Block', 'Entry', 'Exit'], B.map((_, i) => { const f = (e) => V.map((v) => `$${v}$: ${e[v] === null ? 'NC' : e[v]}`).join(', '); return [`$B_${i + 1}$`, i ? f(IN[i]) : 'start', f(outOf(i))] }))}`], ['Read off the point', `At ${where}: ${V.map((v) => `$${v}$ is ${val(v)}`).join(', ')}.`]],
        pit: ['Include the value that comes back along a loop edge. A variable changed in the loop is usually not constant at the loop entry.'],
        chk: () => o.every(([a, b]) => { const v = a.match(/^\$(\w)\$/)[1]; const m = a.match(/value (-?\d+)$/); return b === (m ? R[v].size === 1 && R[v].has(+m[1]) : R[v].size > 1) }),
      }
    }
    // Available expressions.
    const V = r.pick([['a', 'b', 'c', 'd'], ['p', 'q', 'r', 's'], ['u', 'v', 'w', 'x']])
    const got = until(() => {
      const H = r.pick(SHAPE)
      const EX = []
      while (EX.length < 4) { const [a, b] = r.sample(V, 2); const o = r.pick(['+', '-', '*']); if (!EX.some((e) => [e.a, e.b].sort().join() === [a, b].sort().join())) EX.push({ a, o, b }) }
      const tm = ['e', 'f', 'g', 'h']
      const B = range(1, H.n).map((i) => range(1, i === 1 ? r.int(2, 3) : r.int(1, 2)).map(() => (r.bool(0.25) ? { d: r.pick(V), a: r.int(1, 9) } : { d: r.bool(0.7) ? r.pick(tm) : r.pick(V), ...r.pick(EX) })))
      const nm = (e) => `${e.a} ${e.o} ${e.b}`
      const names = EX.map(nm)
      const thru = (S, b) => { let q = new Set(S); for (const z of b) { if (z.o) q.add(nm(z)); q = new Set([...q].filter((n) => !n.split(' ').includes(z.d))) } return [...q] }
      const IN = B.map((_, i) => (i ? [...names] : []))
      for (let c = 0; c < 30; c++) for (let i = 1; i < B.length; i++) { const p = pred(H, i).map((j) => thru(IN[j], B[j])); IN[i] = names.filter((n) => p.every((x) => x.includes(n))) }
      const c = range(1, H.n - 1).filter((i) => pred(H, i).length > 1 && IN[i].length >= 1 && IN[i].length <= 3)
      if (!c.length || names.some((n) => !B.some((b) => b.some((z) => z.o && nm(z) === n)))) return null
      return { H, B, IN, thru, names, at: r.pick(c), nm }
    })
    const { H, B, IN, thru, names, at, nm } = got
    const cs = (a) => (a.length ? a.map((n) => k(n)).join(', ') : 'none')
    // A path on which n is not available at the entry of `at`: states (block, available).
    const badPath = (n) => { const q = [[0, false, [0]]]; const seen = new Set(['0false']); while (q.length) { const [i, a, p] = q.shift(); if (i === at) { if (!a) return p } let x = a; for (const z of B[i]) { if (z.o && nm(z) === n) x = true; if (n.split(' ').includes(z.d)) x = false } for (const j of succ(H, i)) if (!seen.has(`${j}${x}`)) { seen.add(`${j}${x}`); q.push([j, x, [...p, j]]) } } return null }
    const why = (n) => { const p = badPath(n); return p ? `On the path ${p.map((i) => `$B_${i + 1}$`).join(', ')} it is not computed, or one of its operands is assigned after the last computation.` : `On every path to $B_${at + 1}$ it is computed and its operands are not assigned after that.` }
    return {
      t: `Consider the control flow graph in the figure, with the basic blocks\n\n${blockText(B)}\n\nand the edges ${edgeText(H)}. Execution starts at $B_1$, and any branch can be taken. An expression is *available* at a point if every path from the start to that point computes it and no operand is assigned after the last computation on the path. Which of the following expressions is/are available at the entry of $B_${at + 1}$?`,
      fig: drawCfg(H, B, `Control flow graph with ${H.n} basic blocks`), msq: names.map((n) => [k(n), IN[at].includes(n), why(n)]),
      ap: 'Available expressions form a forward analysis with intersection. An expression must survive on every path into the block, including the path along a loop edge.', con: ['Available expressions', 'Global common subexpressions'],
      st: [['Equations', '$$IN[B] = \\bigcap_{P \\in pred(B)} OUT[P], \\qquad OUT[B] = GEN[B] \\cup (IN[B] - KILL[B])$$\n\nAn assignment to a variable kills every expression that uses it. In `a = a + b` the expression is computed and then killed.'], ['Sets for each block', tbl(['Block', 'IN', 'OUT'], B.map((b, i) => [`$B_${i + 1}$`, cs(IN[i]), cs(names.filter((n) => thru(IN[i], b).includes(n)))]))], [`Entry of block ${at + 1}`, names.map((n) => `- ${k(n)}: ${why(n)}`).join('\n')]],
      pit: ['One path without the computation is enough to make the expression unavailable. This is the opposite of liveness, where one path with a use is enough.'],
      chk: () => names.every((n) => IN[at].includes(n) === !badPath(n)),
    }
  },
})

/* ══ Symbol table ══════════════════════════════════════════════════════════ */
pool({
  id: 'cd-pool-symtab', s, tp: 'lexical', m: 1, w: 1.4, tpl: 'cd.symtab', tags: ['symbol-table', 'scope', 'semantic-analysis'], basis: ['cse-2025-1-cs-2', 'cse-2020-cs-9', 'cse-2010-cs-13'],
  stem: 'Which of the following statements about the symbol table of a compiler is/are TRUE?',
  idea: 'The symbol table is a compile-time data structure. It holds the attributes of names (type, scope, storage) and is used by several phases.',
  items: [
    ['It stores information about identifiers, such as their type and scope.', true, 'These attributes are entered when declarations are processed and are looked up at each use.'],
    ['It is used in semantic analysis to check that a name has been declared.', true, 'A use of a name with no visible entry is an error.'],
    ['It can be implemented with a hash table to get lookups in constant time on average.', true, 'With a good hash function and a bounded load factor the expected cost is constant.'],
    ['It can be implemented with a binary search tree that uses the names as keys.', true, 'Names can be compared alphabetically, so a search tree works.'],
    ['For nested scopes, a compiler can keep one table per scope and search from the innermost scope outwards.', true, 'The first entry found is the declaration that is visible at the use.'],
    ['It is still needed after parsing, for example during code generation.', true, 'The code generator needs the sizes and storage locations of variables.'],
    ['Reserved words can be placed in it before scanning starts, so that the lexical analyser can tell them from identifiers.', true, 'A lexeme found as a reserved entry is returned as that keyword.'],
    ['The entry of a function can store the number and the types of its parameters.', true, 'This is needed to check the arguments of each call.'],
    ['Two variables with the same name declared in different scopes have separate entries.', true, 'They are different variables and may have different types and locations.'],
    ['It is not needed once the parsing phase is finished.', false, 'Semantic analysis, intermediate code generation and code generation all use it.'],
    ['It stores the value that each variable has at every moment of the program run.', false, 'It is a compile-time structure. The values are in memory and registers at run time.'],
    ['A new entry is made for every occurrence of an identifier in the program text.', false, 'An entry belongs to a declared name in a scope. Later uses refer to the same entry.'],
    ['With an unsorted list of $n$ names, a lookup takes constant time in the worst case.', false, 'The whole list may have to be searched, so the worst case is $\\Theta(n)$.'],
    ['It is a form of intermediate code, like three-address code.', false, 'It holds facts about names. It does not represent the operations of the program.'],
    ['Only the lexical analyser is allowed to read or change it.', false, 'All phases can use it. Types, for example, are added when declarations are analysed.'],
    ['A plain binary search tree guarantees lookups in $O(\\log n)$ time for every order of insertion.', false, 'Names inserted in sorted order give a chain with height $n - 1$ in edges.'],
  ],
})

/* ══ Static single assignment ══════════════════════════════════════════════ */
F({
  id: 'cd-ssa-count', s, tp: 'icg', m: 1, w: 1.1, tpl: 'cd.ssa', tags: ['ssa', 'three-address-code', 'intermediate-representation'], basis: ['cse-2016-1-cs-19', 'cse-2017-1-cs-12', 'cse-2015-1-cs-55'],
  gen(r) {
    const V = r.pick([['p', 'q', 'r', 's', 't', 'u'], ['a', 'b', 'c', 'd', 'e', 'f'], ['u', 'v', 'w', 'x', 'y', 'z']])
    if (r.bool(0.6)) {
      const D = r.sample(V, 3)
      const B = range(1, r.int(5, 6)).map(() => { const a = r.pick(V); return { d: r.pick(D), a, o: r.pick(['+', '-', '*']), b: r.bool(0.15) ? r.int(2, 9) : r.pick(V.filter((q) => q !== a)) } })
      if (new Set(B.map((z) => z.d)).size === B.length || new Set(B.map(st1)).size < B.length) return null
      const cur = {}, ini = []
      const u = (q) => { if (!isVar(q)) return q; if (!(q in cur)) { cur[q] = 0; ini.push(q) } return `${q}${cur[q]}` }
      const S = B.map((z) => { const a = u(z.a), b = u(z.b); cur[z.d] = (cur[z.d] ?? 0) + 1; return `${z.d}${cur[z.d]} = ${a} ${z.o} ${b}` })
      const v = ini.length + B.length
      const all = uniq(B.flatMap((z) => [z.d, ...uses(z)])).length
      return {
        t: `Consider the following code segment.\n\n${code(B.map((z) => `${st1(z)};`).join('\n'))}\n\nThe code is converted to static single assignment (SSA) form. A variable that holds a value from before the segment also counts as one variable. The minimum total number of variables in the SSA form is ______.`,
        nat: v, ap: 'In SSA form each assignment defines a new variable. So count the assignments, then add the variables whose old value is read.', con: ['Static single assignment'],
        st: [['Rename from top to bottom', `Index 0 stands for a value from before the segment.\n\n${code(S.join('\n'), 'text')}`], ['Values from outside', `These names are read before any assignment to them: ${ini.map((q) => `$${q}$`).join(', ')}. That is ${ini.length}.`], ['Total', `$${ini.length} + ${B.length} = ${v}$`]],
        pit: [`The original code has ${all} names. ${all < v ? 'SSA needs more, because' : 'In SSA'} each new assignment gets its own name.`, 'In `x = x + y` the `x` on the right is the old variable.'],
        chk: () => { const dn = B.map((z) => z.d); const i0 = V.filter((q) => { const f = B.findIndex((z) => uses(z).includes(q)); const g = dn.indexOf(q); return f >= 0 && (g < 0 || f <= g) }); return new Set([...i0.map((q) => `${q}0`), ...S.map((l) => l.split(' ')[0])]).size },
      }
    }
    // One if-else: phi functions at the join.
    const [x, y, z, w] = r.sample(V, 4)
    const E = [x, y, z]
    const st = (d) => { const a = r.pick(E); return { d, a, o: r.pick(['+', '-', '*']), b: r.int(2, 9) } }
    const pre = E.map((d) => ({ d, a: r.int(1, 9) }))
    const T = r.sample(E, r.int(1, 2)).map(st), Fl = r.bool(0.25) ? [] : r.sample(E, r.int(1, 2)).map(st)
    const [p, q] = r.sample(E, 2)
    const post = [{ d: w, a: p, o: r.pick(['+', '*', '-']), b: q }, ...(r.bool(0.4) ? [{ d: E.find((e) => e !== p && e !== q), a: w, o: '+', b: 1 }] : [])]
    const ch = E.filter((e) => [...T, ...Fl].some((a) => a.d === e))
    const phi = ch.filter((e) => [p, q].includes(e))
    if (!phi.length || (phi.length === ch.length && r.bool(0.6))) return null
    const n = pre.length + T.length + Fl.length + post.length
    const v = n + phi.length
    const c = {}
    const nm = (e, m) => (isVar(e) ? `${e}${m[e]}` : e)
    const cnt = {}
    const emit = (L, m) => L.map((a) => { const rhs = a.o ? `${nm(a.a, m)} ${a.o} ${nm(a.b, m)}` : a.a; cnt[a.d] = (cnt[a.d] ?? 0) + 1; m[a.d] = cnt[a.d]; return `${a.d}${m[a.d]} = ${rhs}` })
    const s0 = emit(pre, c)
    const mt = { ...c }, mf = { ...c }
    const s1 = emit(T, mt), s2 = emit(Fl, mf)
    const mj = { ...mt }
    const sp = phi.map((e) => { cnt[e]++; const l = `${e}${cnt[e]} = phi(${e}${mt[e]}, ${e}${mf[e]})`; mj[e] = cnt[e]; return l })
    const s3 = emit(post, mj)
    const ind = (L) => L.map((l) => `  ${l};`).join('\n')
    const sh = (a, b, c2, d) => `${a.join('; ')};\nif (k > 0) {\n${ind(b)}\n}${c2.length ? ` else {\n${ind(c2)}\n}` : ''}\n${d.map((l) => `${l};`).join('\n')}`
    return {
      t: `Consider the following code segment. Only $${w}$ is used after it.\n\n${code(sh(pre.map(st1), T.map(st1), Fl.map(st1), post.map(st1)))}\n\nThe code is converted to static single assignment (SSA) form. A $\\phi$ function is placed after the if statement only for a variable that has different definitions on the two paths and whose value is read later. Counting the $\\phi$ functions as assignments, the number of assignments in the SSA form is ______.`,
      nat: v, ap: 'Every assignment in the source stays one assignment. Then add one phi function for each variable that was changed in a branch and is read after the join.', con: ['Static single assignment', 'Phi functions'],
      st: [['Assignments in the source', `$${pre.length} + ${T.length} + ${Fl.length} + ${post.length} = ${n}$`], ['Phi functions at the join', `Changed in a branch: ${ch.map((e) => `$${e}$`).join(', ')}. Read after the join before a new assignment: $${p}$, $${q}$. Both hold for ${phi.map((e) => `$${e}$`).join(', ')}, so ${phi.length} phi function${phi.length > 1 ? 's are' : ' is'} needed.`], ['SSA form', code(sh(s0, s1, s2, [...sp, ...s3]))], ['Total', `$${n} + ${phi.length} = ${v}$`]],
      pit: ['A variable that is changed in only one branch still needs a phi function if it is read later, because the old value arrives on the other path.'],
      chk: () => { const df = (L) => (e) => { let d = pre.findIndex((a) => a.d === e); L.forEach((a, i) => { if (a.d === e) d = `b${i}` }); return d }; const f1 = df(T), f2 = df(Fl); const rd = new Set(), dn = new Set(); post.forEach((a) => { uses(a).forEach((u) => !dn.has(u) && rd.add(u)); dn.add(a.d) }); const k2 = E.filter((e) => rd.has(e) && !(f1(e) === f2(e) && typeof f1(e) === 'number')).length; const names = [...s0, ...s1, ...s2, ...sp, ...s3].map((l) => l.split(' ')[0]); return new Set(names).size === names.length ? n + k2 : NaN },
    }
  },
})

/* ══ Register allocation ═══════════════════════════════════════════════════ */
const colourable = (V, E, k2) => { const c = {}; const go = (i) => { if (i === V.length) return true; for (let q = 0; q < k2; q++) if (E.every(([a, b]) => !((a === V[i] && c[b] === q) || (b === V[i] && c[a] === q)))) { c[V[i]] = q; if (go(i + 1)) return true; delete c[V[i]] } return false }; return go(0) ? { ...c } : null }
const subsets = (V) => range(0, 2 ** V.length - 1).map((m) => V.filter((_, i) => (m >> i) & 1))
F({
  id: 'cd-regalloc', s, tp: 'optimization', m: 2, w: 1.1, tpl: 'cd.regalloc', tags: ['register-allocation', 'liveness', 'code-generation'], basis: ['cse-2013-cs-48', 'cse-2010-cs-37', 'cse-2011-cs-36', 'cse-2017-1-cs-52'],
  gen(r) {
    const adj = (E, a, b) => E.some(([x, y]) => (x === a && y === b) || (x === b && y === a))
    const cl = (V, E) => subsets(V).filter((q) => q.every((a, i) => q.slice(i + 1).every((b) => adj(E, a, b)))).sort((a, b) => b.length - a.length)[0]
    const groups = (c) => Object.entries(Object.entries(c).reduce((o, [v, q]) => { (o[q] ??= []).push(v); return o }, {})).map(([q, vs]) => `R${+q + 1}: ${vs.sort().map((v) => `$${v}$`).join(', ')}`).join('; ')
    if (r.bool(0.35)) {
      const V = r.pick([['a', 'b', 'c', 'd', 'e', 'f'], ['p', 'q', 'r', 's', 't', 'u'], ['a', 'b', 'c', 'd', 'e', 'f', 'g']])
      const { E, K } = until(() => { const E = []; V.forEach((a, i) => V.slice(i + 1).forEach((b) => r.bool(0.5) && E.push([a, b]))); const K = cl(V, E); return E.length >= V.length + 1 && E.length <= 12 && K.length >= 3 && colourable(V, E, K.length) && V.every((v) => E.filter((e) => e.includes(v)).length > 0) && { E, K } })
      const c = colourable(V, E, K.length)
      return {
        t: `The figure shows the interference graph of the variables of a program. Its edges are ${E.map((e) => `$${e.join('')}$`).join(', ')}. Two variables are joined by an edge if they are live at the same time. Every variable must stay in a register for its whole lifetime. The minimum number of registers needed, without spilling, is ______.`,
        fig: graphFig(circlePts(V), E, { title: `Interference graph on ${V.length} variables` }),
        nat: K.length, ap: 'Variables joined by an edge need different registers. So the answer is the smallest number of colours for the vertices. A clique gives a lower bound, and a colouring with that many colours shows it is enough.', con: ['Interference graph', 'Graph colouring'],
        st: [['Lower bound', `The variables ${K.map((v) => `$${v}$`).join(', ')} are all joined to each other. They need ${K.length} different registers.`], ['An assignment that works', `${groups(c)}. No two variables in one register are joined.`], ['Conclusion', `${K.length} registers are needed and are enough, so the answer is **${K.length}**.`]],
        pit: ['The largest degree of a vertex is not the answer. Neighbours that are not joined to each other can share a register.'],
        chk: () => range(1, V.length).find((q) => q ** V.length > 0 && (() => { for (let m = 0; m < q ** V.length; m++) { const d = V.map((_, i) => Math.floor(m / q ** i) % q); if (E.every(([a, b]) => d[V.indexOf(a)] !== d[V.indexOf(b)])) return true } return false })()),
      }
    }
    const V = r.pick([['a', 'b', 'c', 'd', 'e', 'f', 'g'], ['p', 'q', 'r', 's', 't', 'u', 'v']])
    const got = until(() => {
      const inp = V.slice(0, r.int(2, 3)), rest = V.slice(inp.length, inp.length + r.int(4, 5) - (inp.length - 2))
      const kn = [...inp]
      const B = rest.map((d) => { const a = r.pick(kn.slice(-4)); const o = kn.filter((q) => q !== a); const b = r.bool(0.2) ? r.int(2, 9) : r.pick(o); kn.push(d); return { d, a, o: r.pick(['+', '-', '*']), b } })
      if (r.bool(0.6)) { const d = r.pick(rest.slice(0, 2)); const [a, b] = r.sample(kn.filter((q) => q !== d), 2); B.push({ d, a, o: '+', b }) }
      const end = uniq([B.at(-1).d, ...(r.bool(0.6) ? [r.pick(kn)] : [])]).sort()
      const L = [new Set(end)]
      for (let i = B.length - 1; i >= 0; i--) { if (!L[0].has(B[i].d)) return null; const x = new Set(L[0]); x.delete(B[i].d); uses(B[i]).forEach((q) => x.add(q)); L.unshift(x) }
      if (!eq([...L[0]], inp)) return null
      const mx = Math.max(...L.map((x) => x.size))
      if (mx < 3 || mx > 5) return null
      const U = uniq([...inp, ...B.map((z) => z.d)])
      const E = []
      U.forEach((a, i) => U.slice(i + 1).forEach((b) => L.some((x) => x.has(a) && x.has(b)) && E.push([a, b])))
      const c = colourable(U, E, mx)
      return c && { inp, B, end, L, mx, U, E, c }
    })
    const { inp, B, end, L, mx, U, E, c } = got
    const edges = r.bool(0.35)
    const v = edges ? E.length : mx
    const at = L.findIndex((x) => x.size === mx)
    return {
      t: `Consider the following basic block. The variables ${inp.map((q) => `$${q}$`).join(', ')} are live at its beginning, and only ${end.map((q) => `$${q}$`).join(' and ')} ${end.length > 1 ? 'are' : 'is'} live at its end.\n\n${code(B.map(st1).join('\n'), 'text')}\n\n${edges ? 'In the interference graph the nodes are the variables of the block. Two variables are joined by an edge if there is a program point (the beginning, the end, or a point between two statements) at which both are live. The number of edges in this graph is ______.' : 'Each variable is kept in one register for the whole block, and all operands must be in registers. The result of a statement may use the register of an operand that is not live after the statement. The statements are not reordered. The minimum number of registers needed, without spilling, is ______.'}`,
      nat: v, ap: `Find the live variables at every program point. ${edges ? 'Each pair that is live at the same point gives an edge.' : 'Variables live at the same point need different registers.'}`, con: ['Liveness', 'Interference graph'],
      st: [['Live variables, worked out from the end', tbl(['Point', 'Live variables', 'Number'], L.map((x, i) => [i ? `after \`${st1(B[i - 1])}\`` : 'beginning', setv(x), x.size]))], ...(edges ? [['Edges', `List each pair once: ${E.map((e) => `$${e.join('')}$`).join(', ')}.`], ['Count', `There are **${v}** edges.`]] : [['Lower bound', `${L[at].size} variables, ${setv(L[at])}, are live at the same point. So at least ${mx} registers are needed.`], ['An assignment that works', `${groups(c)}. Variables in the same register are never live at the same point. So the answer is **${mx}**.`]])],
      pit: ['An operand whose last use is in a statement is not live after it, so its register is free for the result.'],
      chk: () => {
        const seen = (a, b) => range(0, B.length).some((i) => [a, b].every((q) => { for (let j = i; j < B.length; j++) { if (uses(B[j]).includes(q)) return true; if (B[j].d === q) return false } return end.includes(q) }))
        const E2 = U.flatMap((a, i) => U.slice(i + 1).filter((b) => seen(a, b)).map((b) => [a, b]))
        return edges ? E2.length : range(1, 7).find((q) => colourable(U, E2, q))
      },
    }
  },
})

/* ══ DAG of a basic block ══════════════════════════════════════════════════ */
F({
  id: 'cd-dag-count', s, tp: 'optimization', m: 2, w: 1.1, tpl: 'cd.dag', tags: ['dag', 'common-subexpression', 'basic-block'], basis: ['cse-2021-1-cs-50', 'cse-2014-3-cs-34'],
  gen(r) {
    const V = r.pick([['a', 'b', 'c', 'd', 'e', 'f', 'g'], ['p', 'q', 'r', 's', 't', 'u', 'v'], ['u', 'v', 'w', 'x', 'y', 'z', 't']])
    const got = until(() => {
      const src = V.slice(0, 3), B = []
      const kn = [...src]
      for (let i = r.int(5, 7); i > 0; i--) {
        const old = B.length > 1 && r.bool(0.4) ? r.pick(B) : null
        const d = r.bool(0.7) ? r.pick(V.slice(3)) : r.pick(V)
        const a = r.pick(kn)
        B.push(old ? { ...old, d } : { d, a, o: r.pick(['+', '-', '*']), b: r.bool(0.2) ? r.int(1, 5) : r.pick(kn.filter((q) => q !== a)) })
        if (!kn.includes(d)) kn.push(d)
      }
      const build = (comm) => {
        const cur = {}, nodes = [], key = new Map(), log = []
        const node = (q) => { if (q in cur) return cur[q]; const s0 = `leaf ${q}`; if (!key.has(s0)) { key.set(s0, nodes.length); nodes.push({ leaf: String(q) }) } if (isVar(q)) cur[q] = key.get(s0); return key.get(s0) }
        for (const z of B) { let a = node(z.a), b = node(z.b); if (comm && z.o !== '-' && a > b) [a, b] = [b, a]; const e = `${z.o} ${a} ${b}`; const is = key.has(e); if (!is) { key.set(e, nodes.length); nodes.push({ o: z.o, a, b }) } const was = [...log].reverse().find((x) => x.n === key.get(e)); cur[z.d] = key.get(e); log.push({ z, n: key.get(e), is, was }) }
        return { nodes, log, cur }
      }
      const D = build(false)
      const re = D.log.filter((x) => x.is).length
      // No operator node may be dead: it is an operand of another node or some variable names it at the end.
      if (D.nodes.some((x, i) => x.o && !D.nodes.some((y) => y.o && (y.a === i || y.b === i)) && !Object.values(D.cur).includes(i))) return null
      // A repeated text that is a new value, because an operand has changed.
      const trap = B.some((z, i) => B.slice(0, i).some((y) => y.a === z.a && y.o === z.o && y.b === z.b) && !D.log[i].is)
      if (!re || re > 3 || build(true).nodes.length !== D.nodes.length || D.nodes.length < 6 || D.nodes.length > 10 || (!trap && r.bool(0.5)) || D.nodes.some((x) => x.o && x.a === x.b) || new Set(B.map(st1)).size < B.length) return null
      return { B, D, trap }
    })
    const { B, D, trap } = got
    const inner = D.nodes.filter((x) => x.o).length, leaf = D.nodes.length - inner
    const q = r.pick(['nodes', 'nodes', 'both', 'inner'])
    const v = { nodes: D.nodes.length, both: D.nodes.length + 2 * inner, inner }[q]
    const nm = (i) => (D.nodes[i].leaf ? `leaf \`${D.nodes[i].leaf}\`` : `n${i}`)
    return {
      t: `Consider the following basic block.\n\n${code(B.map((z) => `${st1(z)};`).join('\n'))}\n\nThe block is represented by a directed acyclic graph (DAG) in which common subexpressions share a node. Each initial value of a variable and each constant is one leaf, and each operator node has an edge to each of its two operands. No algebraic laws are used. ${{ nodes: 'The minimum number of nodes in the DAG, including the leaves, is ______.', both: 'Let $n$ be the minimum number of nodes, including the leaves, and let $e$ be the number of edges of this DAG. The value of $n + e$ is ______.', inner: 'The minimum number of operator (interior) nodes in the DAG is ______.' }[q]}`,
      nat: v, ap: 'Take the statements in order. Look up the nodes that the operands name now. If a node with the same operator and the same two children exists, reuse it. Otherwise make a new node.', con: ['DAG of a basic block', 'Common subexpressions'],
      st: [['Build the DAG', tbl(['Statement', 'Operator node', 'New or reused'], D.log.map((x) => { const n = D.nodes[x.n]; return [`\`${st1(x.z)}\``, `n${x.n}: \`${n.o}\` with children ${nm(n.a)} and ${nm(n.b)}`, x.is ? `reused${x.was ? ` (as in \`${st1(x.was.z)}\`)` : ''}` : 'new'] }))], ['Leaves', `The leaves are ${D.nodes.filter((x) => x.leaf).map((x) => `\`${x.leaf}\``).join(', ')}: ${leaf} in all.`], ['Count', `There are ${inner} operator nodes and ${leaf} leaves, so ${D.nodes.length} nodes.${q === 'both' ? ` Each operator node has two edges, so $e = 2 \\times ${inner} = ${2 * inner}$ and $n + e = ${v}$.` : ''}${q === 'inner' ? ` The answer is **${inner}**.` : ''}`]],
      pit: [trap ? 'Two statements with the same text are not a common subexpression if an operand has been assigned in between.' : 'Compare the nodes that the operands stand for, not only the names of the operands.', 'An assignment to a variable moves its name to another node. The old node stays as long as it is used.'],
      chk: () => { const e = {}; const seen = new Set(), ops = new Set(); const g = (x) => { const y = e[x] ?? `<${x}>`; seen.add(y); return y }; for (const z of B) { const t = `(${g(z.a)}${z.o}${g(z.b)})`; seen.add(t); ops.add(t); e[z.d] = t } return { nodes: seen.size, both: seen.size + 2 * ops.size, inner: ops.size }[q] },
    }
  },
})
