---
id: type-checking
subject: cd
chapter: syntax-directed-translation
title: Type checking and semantic rules
order: 4
prerequisites: [attributes, translation-order, s-and-l-attributed]
pyq_topics: [cd/sdt]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every type and every generated line is worked out twice: by the figure engine and by _checks/cd/_lib07.py."
  - "PYQs: src/gate/questions.json (cd/sdt); every key derived again in _checks/cd/ch07_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, chapters 5 and 6."
updated: "2026-12-24"
---

“The number three is sad.” The grammar of this sentence is perfect. It just means nothing. A program can do the same: `total = name + 1`, where `name` is a text, or `count = 5`, where nobody ever declared `count`.

The parser is content with both. If nobody else looks, the error waits inside the program until a customer finds it.

:::why{#why-types}
- **The problem:** a program may have the right form and still make no sense. To the machine all values are only bits, so it would add a name to a number without a word.
- **The obvious way:** run the program and see whether something strange comes out.
- **Where it hurts:** the bad line may run once a year. In 1996 the rocket Ariane 5 was lost after a number too large for its type was converted.
- **The idea:** let every expression carry its **type** up the tree, as it carried its value. Wherever two types do not fit, say so before the program ever runs.
:::

:::viz{#story-types-viz spec="cd-story-types" mode="animate"}
:::

:::terms{#terms-types}
- **Type:** what kind of thing a value is: a whole number, a real number, a truth value, a text.
- **Declare:** introduce a name with its type, as in `int n;`.
- **Conversion:** turning a value into another type, such as 3 into 3.0. Also called coercion when the compiler does it by itself.
- **Semantic error:** the form is right, the meaning is not.
- **Overloaded operator:** one sign with several meanings, such as `+` for whole and for real numbers.
:::

## Check one expression by hand

The table says: n is an int, x is a real, done is a bool. Check `x + n * 2`, then `n + done`.

1. **The leaves ask.** n: int, from the table. 2: int, a constant knows itself. x: real, from the table.
2. **`n * 2`:** int and int fit. The result is int.
3. **`x + …`:** real and int. They are not the same, but an int can become a real without loss of meaning. So the checker adds a conversion, and the result is real.
4. **Now `n + done`:** int and bool. No rule fits, and no conversion is allowed here. The checker reports an error, with the line and both types.

It is the same walk from the leaves to the root as with values. Only the notes now say “int” or “real” in place of 6 or 7. And notice that nothing was calculated. **The checker knows what kind of result will come, not which.**

:::world{#world-types}
- **Java, C# and Rust:** refuse such a program before it runs. Python checks at the moment the line runs.
- **TypeScript:** exists to add this check to JavaScript. The types are removed again before the program runs.
- **Physics homework:** adding metres to seconds is the same mistake, and checking the units finds it.
:::

## The type is an attribute

A **symbol table** remembers each name with its type. Every expression gets an attribute `type`: a name asks the
table, a constant knows it, and an operator checks its operands and gives its own result.

:::machine{#fig-type spec="cd-07-type" depth="quick"}
:::

## What a grammar cannot check

**Picture it:** a proofreader who reads one sentence at a time and forgets the one before. The spelling is checked well.

But that the hero was called Ravi on page 1 and Rohit on page 90, this reader cannot notice. For that you need a list of names.

**Spot it:** “which of these cannot be captured by a context-free grammar”, or “in which phase is … checked”.

A grammar checks **form**. It has no memory for names. So anything that compares two far places with each other is
left to the semantic rules, which run with the symbol table during syntax-directed translation.

:::machine{#fig-names spec="cd-07-names" depth="quick"}
:::

**Rule:** form belongs to syntax analysis. Declared, same type, right number of arguments belong to semantic analysis.

::::example{#ex-sort-errors level="medium" title="Sort four errors" depth="quick"}
Which phase finds each error in C? `int 9x;`, `x = (a + b;`, `y = 1;` with y not declared, `x = a / b;` with b = 0.

:::step{why="Look at single tokens and their order first."}
`9x` is no token. A missing `)` is wrong form: syntax analysis.
:::

:::step{why="The form is right, but a name has no entry."}
Undeclared y: semantic analysis.
:::

:::step{why="The value of b is known only when the program runs."}
Division by zero: no phase of the compiler.
:::

:::answer
Lexical, syntax, semantic, run time.
:::
::::

:::trick{#trick-two-places title="Must two places agree on a name?" depth="quick"}
If two places must hold the **same name** or the same list of types, a grammar cannot check it. Choose that option.

- **Works when:** names may be of any length and anything may stand between.
- **Fails when:** the places only open and close. Brackets, `begin` and `end`, `if` and `else` are pairs, and a grammar handles pairs.
- **Example:** “declared before use” is the same name twice, like $wcw$: not context-free.
:::

::::example{#ex-twice view="row" level="easy" title="One name, two declarations" adds="the declaration itself is checked too" depth="quick"}
`int a; int b; bool a;` The parser accepts it. Who finds the error, and when?

:::step{why="Each line alone has the right form."}
Not the parser.
:::

:::step{why="Before a name is added, the table is searched."}
At the third line a is already there.
:::

:::answer
The semantic rule of the declaration, at the third line.
:::

:::machine{#mv-twice spec="cd-07-ex-twice" depth="quick"}
:::
::::

::::example{#ex-order-matters view="row" level="medium" title="The same lines in another order" adds="the table knows only what was read before" depth="quick"}
Compare `x = 1; int x;` with `int x; x = 1;`. Both hold the same two lines.

:::step{why="At x = 1 the table is still empty."}
First program: error.
:::

:::step{why="The entry was made one line earlier."}
Second program: correct.
:::

:::answer
“Declared **before** use” depends on order, and the table shows exactly the part read so far.
:::

:::machine{#mv-order-matters spec="cd-07-ex-order-matters" depth="quick"}
:::
::::

::::example{#ex-arguments view="row" level="gate" title="Three calls of one function" adds="number and types of arguments" depth="quick"}
`int f(int, bool)`. Which calls are wrong: `f(1, true)`, `f(1)`, `f(true, 1)`? Can a grammar find them?

:::step{why="The table keeps the list of parameter types with f."}
`f(1)`: one argument, two parameters. `f(true, 1)`: both types differ.
:::

:::step{why="The grammar allows any list, because each function has its own number of parameters."}
The grammar accepts all three.
:::

:::answer
The last two are wrong, and only the semantic rules can say so.
:::

:::machine{#mv-arguments spec="cd-07-ex-arguments" depth="quick"}
:::
::::

:::pyq{id="cse-1998-a-27" view="row" title="Where type checking is done" tests="fig-names" depth="quick"}
:::
:::pyq{id="cse-1994-a-18" view="row" title="What a grammar cannot capture" tests="trick-two-places" depth="quick"}
:::
:::practice{id="nx-cd-07-04-q01" view="row" title="Left to the semantic rules" depth="quick"}
:::

## What does this type checker accept?

**Picture it:** an airport gate that beeps for belts and not for plastic knives. It stops harmless people and lets a danger through. These are two different faults. You find both by sending one simple test person each time.

**Spot it:** a scheme with “check that …” and “set E.type = …”, and options about the programs it handles.

A checker does what its rules **say**, not what they should say. Run it on tiny programs and compare its answer with
the truth.

:::machine{#fig-checker spec="cd-07-checker" depth="quick"}
:::

**Rule:** two kinds of mistake are possible. It **rejects** a correct program, or it **accepts** a wrong one. Test
both.

::::example{#ex-bad-rule level="medium" title="Find the rule that is wrong" depth="quick"}
`E → E1 < E2 { check both int; E.type = int }`, `E → E1 and E2 { check both bool; E.type = bool }`, `E → num { E.type = int }`. Should `1 < 2 and 3 < 4` pass? Does it?

:::step{why="A comparison is true or false."}
It is a correct program: both sides of `and` are bool.
:::

:::step{why="The first rule says int."}
`1 < 2` gets int, and `and` wants bool: error.
:::

:::answer
It should pass and is rejected. The rule for `<` must set **bool**.
:::
::::

:::trick{#trick-tiny-program title="One tiny program per option" depth="quick"}
Start with the rule for a single name. Then try the smallest program of each kind the options name: `a + 1`, `!b`.

- **Works when:** an option says “any” or “all”: one counterexample removes it.
- **Fails when:** you want to **confirm** an option. One passing program is not enough; check that every rule it uses sets the right type.
- **Example:** if each name gets int, then `!b` with bool b is rejected, and “boolean expressions” is out.
:::

::::example{#ex-fits view="row" level="easy" title="A comparison of sums" adds="int operands, bool result" depth="quick"}
a is int, b is bool. `==` checks that both sides have the same type and gives bool. `+` needs ints and gives int. Type of `a + 1 == 4`? Of `a == b`?

:::step{why="+ is lower in the grammar, so it is checked first."}
`a + 1` is int, 4 is int: equal types, so **bool**.
:::

:::step{why="int against bool."}
`a == b`: **error**.
:::

:::answer
bool, and error.
:::

:::machine{#mv-fits spec="cd-07-ex-fits" depth="quick"}
:::
::::

::::example{#ex-pass-on view="row" level="medium" title="The error travels up" adds="one mistake, one error at the root" depth="quick"}
a is int, b is bool, `+` needs two ints and otherwise gives `error`. What is the type of `a + b + 1`?

:::step{why="The tree groups from the left."}
`a + b`: int and bool, so error.
:::

:::step{why="error is not int."}
`error + 1`: error again.
:::

:::answer
**error** at the root. A good compiler reports only the first one and stays silent when an operand is already `error`.
:::

:::machine{#mv-pass-on spec="cd-07-ex-pass-on" depth="quick"}
:::
::::

::::example{#ex-forgot view="row" level="gate" title="The rule that never compares" adds="a checker that accepts too much" depth="quick"}
`E → T1 == T2 { E.type = bool }`. a is int, b is bool. Which mistakes does this checker make?

:::step{why="Every correct comparison gets bool, which is right."}
It rejects no correct comparison.
:::

:::step{why="The types of T1 and T2 are never read."}
`a == b` passes too, although int and bool do not fit.
:::

:::answer
It accepts wrong programs. A true option would say “accepts all correct ones”, a false one “accepts only correct ones”.
:::

:::machine{#mv-forgot spec="cd-07-ex-forgot" depth="quick"}
:::
::::

::::example{#ex-equivalence view="row" level="gate" title="Equal by name or by structure?" adds="two meanings of the same type" depth="quick"}
`struct A { int x; } a;`, `struct B { int x; } b;` The rule for `=` checks that both types are equal. Is `a = b` accepted?

:::step{why="Name equivalence compares the names of the types."}
A is not B: **rejected**. C does this for structs.
:::

:::step{why="Structural equivalence compares what the types are built from."}
Both hold one int called x: **accepted**.
:::

:::answer
It depends on what “equal” means in the checker. Equal names always give equal structure, but not the other way round.
:::
::::

:::pyq{id="cse-2021-1-cs-26" view="row" title="What these actions can check" tests="fig-checker,trick-tiny-program" depth="quick"}
:::
:::practice{id="nx-cd-07-04-q02" view="row" title="Accepted or rejected?" depth="quick"}
:::
:::practice{id="nx-cd-07-04-q03" view="row" title="How far does an error spread?" depth="quick"}
:::

## Choose the operator by the type

**Picture it:** a socket and a plug from another country. You do not rebuild the house, you put an adapter in between. A conversion is such an adapter. The compiler places it exactly where an int meets a real.

**Spot it:** int and real mixed, operators such as `+i` and `+r`, or “insert the conversion”.

The same `+` needs two machine operations. Carry two attributes: `type` says which one, `code` collects the text.

:::machine{#fig-convert spec="cd-07-convert" depth="quick"}
:::

**Rule:** an operator is int only if both operands are int. Otherwise it is real, and an int operand is converted
first.

::::example{#ex-scheme level="medium" title="The rule for one operator" depth="quick"}
Write the action of `E → E1 + T` for `type` and `code`, without conversions. The operators are `+i` and `+r`.

:::step{why="Both children already know their types."}
`E.type = (E1.type == int and T.type == int) ? int : real`
:::

:::step{why="Postfix: both operands, then the operator with its type."}
`E.code = E1.code || T.code || (E.type == int ? '+i' : '+r')`
:::

:::answer
All attributes are synthesized, so a bottom-up parser does it at each reduction.
:::
::::

:::trick{#trick-real-spreads title="Real spreads upwards" depth="quick"}
Mark every real operand. Every operator on the path from it to the root is real. All other operators are int.

- **Works when:** you ask about operators inside the expression.
- **Fails when:** you start from the target. In `x = a / 2` with x real and a int, the division is still `/i`. Only `=` is real.
- **Example:** a, b int and x real: `a + b * x` has `*r` and `+r`, `a * b + x` has `*i` and `+r`.
:::

::::example{#ex-mixed view="row" level="easy" title="One real is enough" adds="where itor goes in postfix" depth="quick"}
a, b are int, x is real. Translate `a + b * x`.

:::step{why="b meets a real x."}
`b itor x *r`
:::

:::step{why="Now a meets a real product, and itor stands straight after a."}
`a itor b itor x *r +r`
:::

:::answer
Two conversions, two real operators. A conversion that the compiler adds is a **coercion**; one that the programmer writes is a **cast**.
:::

:::machine{#mv-mixed spec="cd-07-ex-mixed" depth="quick"}
:::
::::

::::example{#ex-late view="row" level="medium" title="Convert as late as possible" adds="grouping changes the number of conversions" depth="quick"}
Translate `(a + b) * x`, with a, b int and x real. How many conversions?

:::step{why="Both operands of + are int."}
`a b +i`
:::

:::step{why="Only the sum meets x."}
`a b +i itor x *r`
:::

:::answer
**1** conversion. `a * x + b * x` would need two.
:::

:::machine{#mv-late spec="cd-07-ex-late" depth="quick"}
:::
::::

::::example{#ex-divide view="row" level="gate" title="The target does not reach down" adds="why 5 / 2 can end up as 2.0" depth="quick"}
x is real, a is int and holds 5. What does `x = a / 2` store?

:::step{why="Both operands are int, and the type of an expression comes only from below."}
`a 2 /i` gives 2.
:::

:::step{why="The conversion comes after the division."}
`itor`, then `=r`
:::

:::answer
**2.0**, not 2.5. The code is `x a 2 /i itor =r`.
:::

:::machine{#mv-divide spec="cd-07-ex-divide" depth="quick"}
:::
::::

:::pyq{id="cse-1997-b-68" view="row" title="Postfix with typed operators" tests="fig-convert,ex-scheme" depth="quick"}
:::
:::practice{id="nx-cd-07-04-q04" view="row" title="Count the conversions" depth="quick"}
:::
:::practice{id="nx-cd-07-04-q05" view="row" title="Which operators are real?" depth="quick"}
:::

:::summary{title="On one screen" depth="quick"}
- Grammar: form. Semantic rules with the symbol table: declared, same type, right arguments.
- Two far places must agree on a name: not context-free.
- To judge a checker, run one tiny program per option. Look at the rule for a single name first.
- It can reject a correct program or accept a wrong one. They are different mistakes.
- One real operand makes every operator above it real.
- The target of an assignment does not change the types inside the expression.
:::

Next: [syntax trees and postfix](lesson:trees-and-postfix), the first forms of the program after the parser.
