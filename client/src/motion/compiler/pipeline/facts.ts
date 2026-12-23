/*
  Nexora Motion, compiler, chapter 1: what belongs together, with the reason. Matching figures and their verdicts are
  made from this one list, so no figure can hold a pair the lesson does not explain. The same pairs are in
  _checks/cd/_lib01.py.
*/
export const FACTS: [left: string, right: string, why: string][] = [
  ['Scanner', 'Characters', 'It is the only phase that ever reads single characters.'],
  ['Scanner', 'Tokens', 'It cuts the characters into words and hands them on.'],
  ['Scanner', 'Regular expressions', 'A token is a simple pattern, and a regular expression describes it.'],
  ['Scanner', 'Finite automaton', 'A pattern becomes a DFA, and the scanner runs it.'],
  ['Scanner', 'Smallest DFA', 'The scanner is a DFA, and a smaller one needs a smaller table.'],
  ['Parser', 'Parse tree', 'It shows how the grammar derives the tokens.'],
  ['Parser', 'Context-free grammar', 'Its rules say which orders of tokens are allowed.'],
  ['Parser', 'Stack', 'Brackets inside brackets need a memory without a limit: a pushdown automaton.'],
  ['Parser', 'Leftmost derivation', 'A top-down parser builds exactly this derivation.'],
  ['Type checker', 'Types', 'It asks whether the well formed program also makes sense.'],
  ['Type checker', 'Tree with types', 'It walks over the tree and writes a type at every node.'],
  ['IR generator', 'Three-address code', 'It writes the checked tree as simple steps for no special machine.'],
  ['IR generator', 'Syntax tree', 'A tree without the grammar’s helper nodes is one form of intermediate code.'],
  ['Optimiser', 'Constant folding', 'Work with known numbers is done once, now, and not at every run.'],
  ['Optimiser', 'Data-flow analysis', 'It finds out which values are known or still needed at each point.'],
  ['Code generator', 'Registers', 'Only here the real machine and its few registers matter.'],
  ['Code generator', 'Graph colouring', 'Values alive together need different registers: neighbours, different colours.'],
  ['Runtime', 'Activation records', 'Each call gets one while the program runs.'],
  ['Expression value', 'Post-order walk', 'Both operands are needed before the operator can work.'],
  ['Lex', 'Regular expressions', 'You give Lex patterns and it writes a scanner.'],
  ['Yacc', 'LALR(1) grammar', 'You give Yacc a grammar and it writes a bottom-up parser.'],
  ['Recursive descent', 'LL(1) grammar', 'One function for each variable, and one token must choose the rule.'],
  ['BNF', 'Context-free grammar', 'BNF is only a way of writing one.'],
  ['Assembler', 'Location counter', 'It holds the address of the instruction being translated.'],
  ['Linker', 'External names', 'It finds the file that defines a name used in another file.'],
  ['Loader', 'Relocation', 'It adds the address where the program really starts.'],
  ['Garbage collector', 'Reference counts', 'An object that nobody points to can be thrown away.'],
]
export const fact = (l: string, r: string) => FACTS.find((f) => f[0] === l && f[1] === r)
