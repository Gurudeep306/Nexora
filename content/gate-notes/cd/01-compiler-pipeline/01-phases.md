---
id: phases
subject: cd
chapter: compiler-pipeline
title: "One statement through every phase"
order: 1
prerequisites: []
pyq_topics: [cd/lexical, cd/icg, cd/sdt]
est_minutes: 40
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every output and verdict is worked out by _checks/cd/ch01_lessons.py and ch01_practice.py."
  - "PYQs: src/gate/questions.json (cd/lexical, cd/icg, cd/sdt, cd/parsing); every key derived again in _checks/cd/ch01_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi, Ullman, Compilers: Principles, Techniques, and Tools, chapter 1."
updated: "2026-12-23"
---

A compiler is a chain of small translators. Each one takes a form of the program and hands on a simpler
one. By the end of this lesson you can name the phase that does any job, and the phase that reports any
error. GATE asks one of the two nearly every year.

## Which phase does this job?

**Spot it:** “during which phase…”, or a list of inputs and outputs to match with phases.

Remember the **forms**, not the names. Each phase reads what the phase before it wrote.

:::machine{#fig-phases spec="cd-01-phases" depth="quick"}
:::

| Phase | Reads | Writes |
|---|---|---|
| Lexical analyzer (scanner) | characters | tokens |
| Syntax analyzer (parser) | tokens | parse tree |
| Semantic analyzer (type checker) | tree | checked tree |
| Intermediate code generator | checked tree | intermediate code (IR) |
| Code optimizer | IR | better IR |
| Code generator | IR | machine code |

:::trick{#trick-forms title="Follow the form, not the phase" depth="quick"}
Write one chain: characters, tokens, tree, IR, machine code. The phase that reads a form is the one after it in the chain.

- **Works when:** the question matches phases with what they read or write.
- **Fails when:** it says **abstract syntax tree** beside **parse tree**. Then the parse tree belongs to the parser, and the abstract tree counts as intermediate code.
- **Example:** “token stream” is read by the phase behind the scanner: the parser.
:::

::::example{#ex-forms level="easy" title="Four outputs, four phases" depth="quick"}
For `x = y + 2 * 3` a compiler shows four outputs: `t1 = 2 * 3`, a tree with `=` at the root, `x = y + 6`, and the list `x`, `=`, `y`, `+`, `2`, `*`, `3`. Which phase wrote each?

:::step{why="Only the scanner writes a plain list of words."}
The list is from the lexical analyzer. The tree is from the parser.
:::

:::step{why="One operator on each line and a name t1 that the programmer never wrote: three-address code."}
`t1 = 2 * 3` is from the intermediate code generator.
:::

:::step{why="The product 6 was worked out before the program ever runs."}
`x = y + 6` is from the code optimizer. This move is called **constant folding**.
:::

:::answer
In the order of the question: IR generator, parser, optimizer, scanner.
:::
::::

::::example{#ex-comment view="row" level="easy" title="Who throws comments away?" adds="the parser never sees blanks or comments" depth="quick"}
How many tokens of `x = 1; /* one */ y = 2;` reach the parser, and which phase removed the rest?

:::step{why="The scanner reads every character, but hands on only tokens."}
`x`, `=`, `1`, `;`, `y`, `=`, `2`, `;`
:::

:::answer
8 tokens. The lexical analyzer removed the comment and the blanks.
:::

:::machine{#fig-ex-comment spec="cd-01-comment" depth="quick"}
:::
::::

::::example{#ex-convert view="row" level="medium" title="Where the conversion comes from" adds="the tree itself is changed by the type checker" depth="quick"}
`area` and `side` are real. For `area = side * 4` the machine code multiplies by 4.0. Which phase first decided that 4 must be converted?

:::step{why="The scanner knows that 4 is a number. The parser knows that it is an operand of *."}
The scanner and the parser do not compare types.
:::

:::step{why="The type of side is in the symbol table, and the type of 4 is int."}
The semantic analyzer sees real times int, and puts a conversion into the tree.
:::

:::answer
The semantic analyzer. For `area = side * side` the tree stays as it was.
:::

:::machine{#fig-ex-convert spec="cd-01-convert" depth="quick"}
:::
::::

::::example{#ex-fold view="row" level="gate" title="Lines before and after the optimizer" adds="counting the lines that each phase leaves" depth="quick"}
Real variables, one operator on each line. How many lines of three-address code does `x = y + 2 * 3` give, and how many are left when known values are worked out and useless copies removed?

:::step{why="Each operator, the conversion and the final assignment take one line each."}
`t1 = 2 * 3`, `t2 = real(t1)`, `t3 = y + t2`, `x = t3`: 4 lines.
:::

:::step{why="2 * 3 and its conversion are known now, and t3 is only a copy."}
`x = y + 6.0`: 1 line.
:::

:::answer
4 lines before, 1 line after.
:::

:::machine{#fig-ex-fold spec="cd-01-fold" depth="quick"}
:::
::::

:::trap{#trap-type-order title="Type checking needs the tree" depth="quick"}
Types are checked **after** parsing. A type rule speaks about an operator and its operands, and only the parser says which operands belong to it.
:::

:::pyq{id="cse-2024-2-cs-11" view="row" title="Four phases and four products" tests="ex-forms" depth="quick"}
:::
:::pyq{id="cse-2018-cs-8" view="row" title="Which statement is false?" tests="trap-type-order" depth="quick"}
:::
:::pyq{id="cse-2017-2-cs-5" view="row" title="Which phase reads this input?" tests="ex-forms" depth="quick"}
:::
:::pyq{id="cse-2011-cs-1" view="row" title="Who recognises keywords?" tests="ex-forms" depth="quick"}
:::
:::practice{id="nx-cd-01-01-q01" view="row" title="Put the forms in order" depth="quick"}
:::
:::practice{id="nx-cd-01-01-q02" view="row" title="Which statements are true?" depth="quick"}
:::

## Match each phase with its theory or tool

**Spot it:** two lists. One has phases or tools, the other has words such as automaton, stack or graph.

Each phase needs just as much memory as its job asks for. Open them one by one.

:::machine{#fig-inside spec="cd-01-inside" depth="quick"}
:::

| Phase | Theory behind it | Tool |
|---|---|---|
| Scanner | regular expression, DFA | Lex |
| Parser | context-free grammar, pushdown automaton | Yacc (LALR(1)) |
| Semantic analyzer | attributes on a tree | |
| Optimizer | data-flow analysis | |
| Register allocation | graph colouring | |
| Running program | activation records on a stack | |

:::trick{#trick-one-sure title="Strike with the surest pair" depth="quick"}
Begin with the pair you cannot get wrong, and strike every option without it. Two sure pairs usually leave one option.

- **Works when:** you must choose one full matching out of four.
- **Fails when:** all options left share your sure pair. Then look only at the pair where they differ.
- **Example:** “activation records” goes with run time. In GATE 2016 this pair alone leaves two options.
:::

::::example{#ex-inside level="medium" title="Why not a stronger machine?" depth="quick"}
Why does a compiler use a finite automaton for names and numbers, but a stack for expressions?

:::step{why="After the first letter of a name, every further letter or digit is treated alike."}
A name needs no counting. A few states are enough.
:::

:::step{why="Every open bracket waits for its own closing bracket, and there may be any number of them."}
Brackets must be counted, and a finite automaton cannot count without a limit.
:::

:::answer
Each phase gets the weakest machine that can do its job, because that one is the fastest.
:::
::::

::::example{#ex-pairs view="row" level="easy" title="Two claims, one is wrong" adds="one wrong pair is enough to drop an option" depth="quick"}
Claim A: scanner with finite automaton, parser with registers, type checker with tree, code generator with stack. Claim B is the same with registers and stack exchanged. Which is right?

:::step{why="Registers belong to a real machine, and only the code generator knows it."}
Claim A gives registers to the parser: out.
:::

:::answer
Claim B.
:::

:::machine{#fig-ex-pairs spec="cd-01-match" depth="quick"}
:::
::::

::::example{#ex-tools view="row" level="medium" title="Tools and the grammars they take" adds="Yacc builds bottom-up, recursive descent works top-down" depth="quick"}
Match Lex, Yacc and a recursive-descent parser with LL(1) grammars, regular expressions and LALR(1) grammars.

:::step{why="Lex makes a scanner, and tokens are regular."}
Lex: regular expressions.
:::

:::step{why="Yacc makes a table for a bottom-up parser. A recursive-descent parser must choose a rule from one token, before it has read the rest."}
Yacc: LALR(1). Recursive descent: LL(1).
:::

:::answer
Lex: regular expressions. Yacc: LALR(1). Recursive descent: LL(1). That is claim B in the figure.
:::

:::machine{#fig-ex-tools spec="cd-01-tools" depth="quick"}
:::
::::

::::example{#ex-calls view="row" level="medium" title="Who remembers the way back?" adds="run-time support is not a phase" depth="quick"}
`main` calls `fact(2)`, and `fact(2)` calls `fact(1)`. How many activation records are on the stack at most, and which phase makes them?

:::step{why="Each call needs its own parameters and its own way back."}
main, fact(2) and fact(1): 3 records at most.
:::

:::step{why="All phases are over when the program runs."}
No phase makes them. The compiler only writes the code that does.
:::

:::answer
3, made at run time. They belong to the **runtime environment**.
:::

:::machine{#fig-ex-calls spec="cd-01-calls" depth="quick"}
:::
::::

::::example{#ex-colours view="row" level="gate" title="Registers are a colouring problem" adds="where graph colouring enters a compiler" depth="quick"}
a and b are needed at the same time, and so are b and c. a and c never are. How many registers do they need, and which graph problem is this?

:::step{why="Two values that are needed at the same time cannot share a register."}
Draw an edge a – b and an edge b – c.
:::

:::step{why="Neighbours need different registers, just as neighbours in a graph need different colours."}
a and c may share R1. b takes R2.
:::

:::answer
2 registers. It is graph colouring, and it belongs to code generation.
:::

:::machine{#fig-ex-colours spec="cd-01-colours" depth="quick"}
:::
::::

:::pyq{id="cse-2016-2-cs-19" view="row" title="Analysis, parsing and run time" tests="trick-one-sure" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-19" view="row" title="Graph colouring and post-order" tests="ex-colours" depth="quick"}
:::
:::pyq{id="cse-2009-cs-17" view="row" title="Automata, data flow, registers" tests="trick-one-sure" depth="quick"}
:::
:::pyq{id="cse-1994-a-3-5" view="row" title="BNF, Yacc, recursive descent" tests="ex-tools" depth="quick"}
:::
:::practice{id="nx-cd-01-01-q03" view="row" title="Four jobs, four machines" depth="quick"}
:::
:::practice{id="nx-cd-01-01-q04" view="row" title="Which pairs are correct?" depth="quick"}
:::

## Front end, back end and the code in between

**Spot it:** “intermediate code is useful because…”, “machine independent”, “front end”, “portability”.

The **front end** knows the source language. The **back end** knows the target machine. Between them stands a code that knows neither.

:::machine{#fig-bridge spec="cd-01-bridge" depth="quick"}
:::

**Rule:** $m$ languages on $n$ machines need $m \cdot n$ whole compilers, or $m$ front ends and $n$ back ends: $m + n$ parts.

:::trick{#trick-two-words title="Two words decide" depth="quick"}
Front end goes with source language, back end goes with target machine. Any sentence that crosses the pairs is false.

- **Works when:** a statement says what a phase depends on.
- **Fails when:** it speaks about the **optimizer**. The part that works on intermediate code depends on neither. The part that works on machine code belongs to the back end.
- **Example:** “the back end depends on the source language” crosses the pairs: false.
:::

::::example{#ex-bridge level="easy" title="Four languages, three machines" depth="quick"}
How many parts must be written, with and without intermediate code?

:::step{why="Without it, every language needs its own compiler for every machine."}
$4 \cdot 3 = 12$ compilers
:::

:::step{why="With it, each language and each machine is met once."}
$4 + 3 = 7$ parts
:::

:::answer
7 parts in place of 12. The optimizer between them is written once and shared.
:::
::::

:::machine{#fig-ex-bridge spec="cd-01-bridge-43" depth="quick"}
:::

::::example{#ex-new-machine view="row" level="easy" title="The company buys a new machine" adds="which phases survive a change of machine" depth="quick"}
A C compiler must now also produce code for another processor. Which phases are written again?

:::step{why="Characters, tokens, grammar and types all belong to C, and C has not changed."}
Scanner, parser, type checker and IR generator stay.
:::

:::step{why="Instructions and registers are different now."}
The code generator is written again.
:::

:::answer
Only the code generator. This is what **portability** means.
:::

:::machine{#fig-ex-new-machine spec="cd-01-ends" depth="quick"}
:::
::::

::::example{#ex-break-even view="row" level="medium" title="When does the middle pay?" adds="the smallest case where m + n beats m times n" depth="quick"}
For which $m$ and $n$ is $m + n$ smaller than $m \cdot n$?

:::step{why="Move everything to one side and factor."}
$mn - m - n = (m-1)(n-1) - 1$. It must be positive, so $(m-1)(n-1) > 1$.
:::

:::step{why="Two and two gives exactly 1, one below what is needed."}
$2 \cdot 2 = 2 + 2$: no gain. $2 \cdot 3 = 6 > 5$: gain.
:::

:::answer
Both must be at least 2, and one of them at least 3.
:::

:::machine{#fig-ex-break-even spec="cd-01-bridge-22" depth="quick"}
:::
::::

::::example{#ex-passes view="row" level="medium" title="Phases are not passes" adds="a pass is one reading of the program, and several phases share it" depth="quick"}
The parser asks the scanner for one token at a time and builds the IR as it goes. The optimizer reads the IR twice, the code generator once. How many passes are made?

:::step{why="Scanner, parser, type checker and IR generator work during the same reading."}
The front end is 1 pass.
:::

:::step{why="A pass is one reading of the whole program or of its IR, from start to end."}
Optimizer 2, code generator 1.
:::

:::answer
4 passes, for 6 phases. A phase is a job. A pass is a reading.
:::
::::

::::example{#ex-extend view="row" level="gate" title="Add to what is there" adds="the extra cost, not the total" depth="quick"}
A company supports 5 languages on 4 machines. It adds 1 language and 2 machines. How many new parts are written with intermediate code, and how many without?

:::step{why="Old front ends and back ends are used again."}
With it: $1 + 2 = 3$.
:::

:::step{why="Without it, count all pairs after the change and take away the pairs that exist."}
$6 \cdot 6 - 5 \cdot 4 = 36 - 20 = 16$
:::

:::answer
3 parts against 16 compilers.
:::
::::

::::example{#ex-interpreter view="row" level="gate" title="Compiler or interpreter?" adds="an interpreter pays for the translation again and again" depth="quick"}
A line inside a loop runs 100 times. To translate it costs 20 units, to run it costs 1 unit. What does the line cost with a compiler, and with an interpreter that keeps nothing?

:::step{why="A compiler translates the line once, before the program runs."}
Compiler: $20 + 100 \cdot 1 = 120$
:::

:::step{why="An interpreter meets the source line at every round, and translates it each time."}
Interpreter: $100 \cdot (20 + 1) = 2100$
:::

:::answer
120 against 2100. For a line that runs once, both cost 21.
:::
::::

:::pyq{id="cse-2023-cs-1" view="row" title="Three statements on front and back end" tests="trick-two-words" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-17" view="row" title="What is intermediate code good for?" tests="ex-bridge" depth="quick"}
:::
:::pyq{id="cse-2008-cs-12" view="row" title="Why optimize the code in between?" tests="ex-new-machine" depth="quick"}
:::
:::pyq{id="cse-1994-a-12" view="row" title="An abstract machine in the middle" tests="ex-new-machine" depth="quick"}
:::
:::practice{id="nx-cd-01-01-q05" view="row" title="Parts to write" depth="quick"}
:::
:::practice{id="nx-cd-01-01-q06" view="row" title="What depends on the machine?" depth="quick"}
:::

## Which phase reports this error?

**Spot it:** a wrong line of C, and “which phase detects the error?”.

The **first** phase that cannot accept the line reports the error.

:::machine{#fig-fault spec="cd-01-fault" depth="quick"}
:::

| Ask in this order | If not |
|---|---|
| Is every piece a token? | lexical error |
| Is their order allowed? | syntax error |
| Names declared, types right? | semantic error |
| Every function defined? | link error |

:::trick{#trick-replace title="Put id in place of every name" depth="quick"}
Replace every name by `id`. If the line now looks like good C, the parser accepts it: the error is semantic, or there is none.

- **Works when:** a line looks wrong because of an unknown word.
- **Fails when:** a character fits no token, such as `@` or an open quote. Then the scanner stops first.
- **Example:** `Integer x;` becomes `id id;`, the form of a declaration. The parser accepts it.
:::

::::example{#ex-fault level="medium" title="A misspelt while" depth="quick"}
Which phase reports the error in `whle (1) { }`?

:::step{why="whle is letters only, so it is a good name."}
The scanner finds six tokens and no error.
:::

:::step{why="id ( num ) is a function call, and a call must be followed by an operator or a semicolon."}
The parser meets `{` where it needs `;`.
:::

:::answer
The parser: a syntax error. The scanner never knows which word you meant.
:::
::::

:::machine{#fig-who spec="cd-01-who" depth="quick"}
:::

::::example{#ex-order view="row" level="easy" title="Good words, bad order" adds="a missing operand is always the parser's business" depth="quick"}
Which phase reports the error in `int x = ;`?

:::step{why="int, x, = and ; are all tokens."}
The scanner is content.
:::

:::step{why="After = the grammar needs an expression."}
The parser meets `;` in its place.
:::

:::answer
The parser: a syntax error.
:::

:::machine{#fig-ex-order spec="cd-01-fault-shape" depth="quick"}
:::
::::

::::example{#ex-names view="row" level="medium" title="Good shape, bad meaning" adds="three different errors that only the type checker sees" depth="quick"}
Which phase reports the error in each: `int a; a = b + 1;`, then `int a; int a;`, then `int a; a();`?

:::step{why="With id for every name, all three have the form of good C."}
The parser accepts all three.
:::

:::step{why="The symbol table shows that b is unknown, that a is there already, and that a is no function."}
Not declared, declared twice, wrong kind of name.
:::

:::answer
The semantic analyzer, three times. A context-free grammar cannot say “declared before use”.
:::

:::machine{#fig-ex-names spec="cd-01-fault-names" depth="quick"}
:::
::::

::::example{#ex-quotes view="row" level="gate" title="Three lines that look alike" adds="one quote or one star moves the error to another phase" depth="quick"}
Classify the lines `char *s = "ab;`, `char *s = "ab;";` and `int *s = "ab";`.

:::step{why="The first string never ends, so no token can be made."}
Line 1: lexical error.
:::

:::step{why="The semicolon inside the quotes is only a character of the string."}
Line 2: no error.
:::

:::step{why="A string is a char *, and it is stored in an int *."}
Line 3: semantic error.
:::

:::answer
Lexical, none, semantic.
:::

:::machine{#fig-ex-quotes spec="cd-01-fault-quote" depth="quick"}
:::
::::

:::pyq{id="cse-2026-1-cs-17" view="row" title="Three string declarations" tests="ex-quotes" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-3" view="row" title="Integer in place of int" tests="trick-replace" depth="quick"}
:::
:::pyq{id="cse-2005-cs-61" view="row" title="fro in place of for" tests="ex-fault" depth="quick"}
:::

:::note{#note-fro title="GATE 2005: the answer is disputed" depth="quick"}
Many books mark “only syntactic errors”. But `fro(I=0, I<N, I++);` is a well formed **call**.

Old C allows undeclared functions, so our key is “no compilation error”.
:::

:::pyq{id="cse-2005-cs-32" view="row" title="The declaration of foo is deleted" tests="ex-names" depth="quick"}
:::
:::practice{id="nx-cd-01-01-q07" view="row" title="First phase to complain" depth="quick"}
:::
:::practice{id="nx-cd-01-01-q08" view="row" title="Sort five faulty lines" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Characters, tokens, tree, checked tree, IR, better IR, machine code: each phase reads what the one before wrote.
- Scanner: regular, DFA. Parser: context-free, stack. Registers: graph colouring. Calls: activation records.
- Front end: source language. Back end: target machine. IR: neither, so $m + n$ parts replace $m \cdot n$.
- Error: not a token, lexical. Bad order, syntax. Unknown name or wrong type, semantic. Nobody defines the function, linker.
- A misspelt keyword is a good name to the scanner.
:::

Next: [the symbol table](lesson:symbol-table), which every phase reads.
