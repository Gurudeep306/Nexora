---
id: trees-and-postfix
subject: cd
chapter: intermediate-code
title: Syntax trees and postfix
order: 1
prerequisites: [precedence]
pyq_topics: [cd/icg, cd/sdt]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every tree, postfix form and count is worked out by _checks/cd/ch08_lessons.py and ch08_practice.py."
  - "PYQs: src/gate/questions.json (cd/icg and related questions of data structures); every key derived again in _checks/cd/ch08_lessons.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers: Principles, Techniques, and Tools, 2nd edition, sections 2.3, 2.5, 5.3 and 6.1."
updated: "2026-12-24"
---

An architect does not hand the client's wishes straight to the bricklayer. First there is a plan. It has no colours and no bricks, only what matters: rooms, walls, doors. The same plan works for brick and for wood.

The compiler now knows that your program is correct and what it means. Before it writes orders for one particular machine, it draws such a plan.

This chapter is about plans, and this lesson about the two simplest: a **tree** and a **line without brackets**.

:::why{#why-trees}
- **The problem:** the program must be translated and also improved. Source text is full of brackets and blanks, and machine code is full of registers.
- **The obvious way:** go straight from the parse tree to machine code.
- **Where it hurts:** the parse tree is large and full of helpers such as E, T and F. And every improvement would have to be written again for each machine.
- **The idea:** keep only what is calculated and in which order. A clean form in the middle is easy to improve and fits every machine.
:::

:::viz{#story-plan-viz spec="cd-story-plan" mode="animate"}
:::

:::terms{#terms-trees}
- **Intermediate form:** the program between source and machine code.
- **Parse tree:** shows every grammar rule that was used, helpers included.
- **Syntax tree:** shows only operators and operands. Also called abstract syntax tree, AST.
- **Operand:** what an operator works on.
- **Infix:** the usual way, `a + b`.
- **Postfix:** the operator after its operands, `a b +`.
:::

## From an expression to a plan, by hand

Take `(a + b) * c`. How would you explain to a friend, step by step, what to calculate? “Take a. Take b. Add. Take c. Multiply.” Write down only that:

`a b + c *`

This is **postfix**, and you did not need brackets. In your spoken orders “add” came right after its two numbers, so nobody can mistake what is added.

Now follow the orders for a = 2, b = 3, c = 4, with a pile of cards:

1. `a`: put 2 down. `b`: put 3 on it.
2. `+`: take the top two, 3 and 2. Put 5 back.
3. `c`: put 4 on it.
4. `*`: take 4 and 5. Put 20 back. The one card left is the answer.

The same plan as a picture: a `*` on top, below it a `+` and c, and below the `+` a and b. That is the **syntax tree**. The brackets are gone here as well, because the shape says it: what is deeper is done first.

A tree is good for people and for improving. A postfix line is good for a simple machine with a pile. **Both say the same thing.**

:::definition{#ir-def term="Intermediate form" depth="quick"}
A form of **the program itself**, between the source and the machine code. It keeps what is calculated and in which
order. It drops brackets, spaces and every detail of one machine.
:::

:::world{#world-trees}
- **The Java machine:** runs bytecode with a stack: push a, push b, add. WebAssembly in your browser works in the same style.
- **HP calculators:** many are used in postfix, called RPN: type 2, Enter, 3, then `+`. They have no `=` key for it.
- **Your editor:** when it folds a function or marks a bracket, it often uses a syntax tree of your file.
:::

## Which of these is an intermediate form?

**Picture it:** from a recipe you can cook the dish. From the shopping list you cannot, though it names the same things. The recipe is a form of the dish, the list is only information about it.

**Spot it:** “which of these is NOT an intermediate representation”, over a list of compiler words.

Ask one question of each option: **could I write the program again from this alone?** If yes, it is a form of the
program. If no, it is only information about it.

:::machine{#fig-forms spec="cd-08-forms" depth="quick"}
:::

Trees and DAGs draw the program. Postfix and three-address code write it in a line. A control flow graph joins blocks of
code by arrows. A symbol table lists names, and no list of names tells you what to calculate.

::::example{#ex-judge level="easy" title="Judge four candidates" depth="quick"}
Which are forms of the program: quadruples, a flow graph, the LL(1) table, the list of keywords?

:::step{why="Quadruples are the lines of code. A flow graph is the same lines in blocks, with arrows for the jumps."}
The program can be written again from both.
:::

:::step{why="Both are the same for every program in the language."}
The LL(1) table comes from the grammar, and the keywords from the language. Neither knows your program.
:::

:::answer
Quadruples and the flow graph.
:::
::::

:::trick{#trick-read-back title="Two programs, one test" depth="quick"}
Think of `a - b` and `b - a`. If the option looks the same for both, it is not a form of the program.

- **Works when:** the option is a table or a structure of the compiler.
- **Fails when:** you ask about a **source** or a **target**. Machine code can tell the two apart as well, but it is the end, not the middle.
- **Example:** both programs have the symbol table a, b. Their trees differ.
:::

::::example{#ex-same-symbols view="row" level="easy" title="Two programs, one symbol table" adds="why a symbol table cannot stand for the program" depth="quick"}
`(a - b) * c` and `a - b * c` use the same three integers. In which of tree, postfix and symbol table do they differ?

:::step{why="The operator that is done last stands at the top."}
The trees differ: one has `*` at the root, the other `-`.
:::

:::step{why="The operators stand at different places."}
The postfix forms differ: `a b - c *` and `a b c * -`.
:::

:::answer
In the tree and in the postfix form. The symbol table is a, b, c both times.
:::

:::machine{#fig-ex-same-symbols spec="cd-08-ex-same-symbols" depth="quick"}
:::
::::

::::example{#ex-front-back view="row" level="easy" title="Five languages, four machines" adds="why compilers have a middle form at all" depth="quick"}
A company wants compilers for 5 languages on 4 machines. How many parts must it write, with and without one common intermediate form?

:::step{why="Without a common form every pair needs its own compiler."}
$5 \times 4 = 20$ compilers.
:::

:::step{why="With it, a front end stops at the form and a back end starts from it."}
$5$ front ends and $4$ back ends.
:::

:::answer
$5 + 4 = 9$ parts in place of 20.
:::
::::

::::example{#ex-form-code view="row" level="medium" title="Read the program back" adds="temporaries hide an expression, and it can be found again" depth="quick"}
A compiler wrote `t1 = a - b`, `t2 = a + c`, `t3 = t1 / t2`. Which expression was it?

:::step{why="Start at the last line and replace each temporary by its right side."}
`t3 = t1 / t2` becomes `(a - b) / (a + c)`.
:::

:::answer
`(a - b) / (a + c)`. Nothing was lost, so three-address code is an intermediate form.
:::

:::machine{#fig-ex-form-code spec="cd-08-ex-form-code" depth="quick"}
:::
::::

::::example{#ex-form-dag view="row" level="gate" title="Tree and DAG, node by node" adds="a DAG stores an equal part once" depth="quick"}
How many nodes do the syntax tree and the DAG of `a * b + a * b` have?

:::step{why="The tree has one node for each operator and each operand that is written."}
3 operators and 4 operands: 7 nodes.
:::

:::step{why="In a DAG equal parts share one node."}
One a, one b, one `*`, and the `+` that points at the `*` twice: 4 nodes.
:::

:::answer
7 and 4. Both give the same program back.
:::

:::machine{#fig-ex-form-dag spec="cd-08-ex-form-dag" depth="quick"}
:::
::::

:::pyq{id="cse-2021-2-cs-13" view="row" title="Which one is not a form of the program?" tests="fig-forms" depth="quick"}
:::
:::practice{id="nx-cd-08-01-q01" view="row" title="Pick every form of the program" depth="quick"}
:::
:::practice{id="nx-cd-08-01-q02" view="row" title="One more language" depth="quick"}
:::

## From parse tree to syntax tree

**Picture it:** a finished house without the scaffolding. The scaffolding was needed while building, and nobody wants to live in it. E, T and F were the scaffolding of the parser.

**Spot it:** “draw the syntax tree”, “abstract syntax tree”, or a count of its nodes.

A parse tree shows how the **grammar** read the expression. A syntax tree shows only what is **calculated**:
operators with their operands below them.

:::machine{#fig-shed spec="cd-08-shed" depth="quick"}
:::

**Rule:** one node for each operator and one for each operand. Brackets get no node: the shape of the tree has taken
over their job.

:::trap{#trap-minus title="Two kinds of minus" depth="quick"}
In `a - b` the minus has two children. In `-b` it is another operator, written **uminus**, with one child. Never give
it an empty second child, and never a 0.
:::

::::example{#ex-draw level="medium" title="Draw from the root" depth="quick"}
Draw the syntax tree of `a + b * (c - d)`.

:::step{why="The operator that is done last stands at the root."}
The `+` is last. Its children are a and the rest, `b * (c - d)`.
:::

:::step{why="The same question again, for the smaller part."}
In the rest the `*` is last: b, and `c - d`.
:::

:::answer
`+( a, *( b, -( c, d ) ) )`: 3 operators and 4 operands, 7 nodes.
:::
::::

:::trick{#trick-last title="Look for the last one done" depth="quick"}
Skip everything in brackets. Among the weakest operators that are left, take the one nearest the end. It is the root.

- **Works when:** the weakest operator is left associative, like `+ - * /`.
- **Fails when:** it is right associative. In `a ^ b ^ c` the first `^` is done last.
- **Example:** in `a - b * c + d` the weakest are `-` and `+`. The `+` is nearer the end: the root.
:::

:::trick{#trick-tokens title="Count the tokens" depth="quick"}
Count every token that is not a bracket. That is the number of nodes.

- **Works when:** the expression has only names, numbers and operators.
- **Fails when:** a token is only punctuation. In `f(a, b)` the comma is no node: 3 nodes, not 4.
- **Example:** `(a + b) * -c` has a, +, b, *, -, c: 6 nodes.
:::

::::example{#ex-shed-minus view="row" level="easy" title="A minus with one child" adds="brackets around a single name leave no trace" depth="quick"}
What is left of the parse tree of `-(b)`?

:::step{why="E, T and F with one child only pass the value on."}
The chains go, and the brackets go with them.
:::

:::answer
2 nodes: uminus, and b below it. In `a * -b` this small tree is the second child of the `*`.
:::

:::machine{#fig-ex-shed-minus spec="cd-08-ex-shed-minus" depth="quick"}
:::
::::

::::example{#ex-shed-chain view="row" level="medium" title="Eight variables for two operators" adds="counting what a parse tree wastes" depth="quick"}
With the grammar E → E + T | E - T | T, T → T * F | F, F → id: how many nodes does the parse tree of `a * b - c` have, and how many does the syntax tree have?

:::step{why="Count the variables that the grammar needs on the way down."}
E, E, T, T, F, F, T, F: 8 variables. With the 5 tokens: 13 nodes.
:::

:::step{why="Only operators and operands stay."}
`-`, `*`, a, b, c: 5 nodes.
:::

:::answer
13 and 5.
:::

:::machine{#fig-ex-shed-chain spec="cd-08-ex-shed-chain" depth="quick"}
:::
::::

::::example{#ex-shed-brackets view="row" level="medium" title="Brackets that change nothing" adds="two parse trees, one syntax tree" depth="quick"}
Do `a + (b)` and `(a) + b` have the same parse tree? The same syntax tree?

:::step{why="A parse tree holds every token of the text."}
The brackets stand at different places, so the parse trees differ.
:::

:::step{why="The calculation is the same."}
In both, `+` has the children a and b.
:::

:::answer
Different parse trees, one syntax tree of 3 nodes.
:::

:::machine{#fig-ex-shed-brackets spec="cd-08-ex-shed-brackets" depth="quick"}
:::
::::

::::example{#ex-make-nodes view="row" level="gate" title="Rules that build the tree" adds="the actions run in the order of the parse" depth="quick"}
E → E + T makes `Node('+', E.node, T.node)`, E → T and T → (E) copy the node, T → id makes `Leaf(id)`. How many nodes are made for `(a + b) + c`, and which is made last?

:::step{why="Copying a pointer makes no node."}
Only the rules for `+` and for id make one: 2 inner nodes and 3 leaves.
:::

:::step{why="A synthesized node is made after its children, bottom up."}
Order: a, b, first `+`, c, second `+`.
:::

:::answer
5 nodes. The root is the last one made.
:::

:::machine{#fig-ex-make-nodes spec="cd-08-ex-make-nodes" depth="quick"}
:::
::::

:::pyq{id="cse-1995-b-57-a" view="row" title="Draw the tree with a unary minus" tests="ex-draw" depth="quick"}
:::
:::practice{id="nx-cd-08-01-q03" view="row" title="Count the nodes" depth="quick"}
:::
:::practice{id="nx-cd-08-01-q04" view="row" title="Which operator is the root?" depth="quick"}
:::

## Infix to postfix

**Picture it:** at a kitchen counter the orders “fry” and “mix” must wait until their ingredients lie there. The ingredients go straight on. If a more urgent order comes, the less urgent one waits longer. This waiting place is the stack.

**Spot it:** “the postfix expression for”, or a row of operands and operators to work out with a stack.

Postfix writes each operator directly **after** its operands. It needs no brackets. The operands keep their order, so
only the operators have to wait.

:::machine{#fig-postfix spec="cd-08-postfix" depth="quick"}
:::

**Rule:** a new operator first sends out every waiting operator that is stronger, and every equally strong one if they
are left associative. Then it waits too.

::::example{#ex-wait level="medium" title="Two operators that wait" depth="quick"}
Write the postfix form of `a - b * c + d`.

:::step{why="The * is stronger than the waiting minus."}
a and b go out, `-` waits, `*` waits on it, c goes out: `a b c`
:::

:::step{why="The + is weaker than *, and as strong as - which stands in front of it."}
Both go out, then `+` waits: `a b c * -`
:::

:::answer
`a b c * - d +`
:::
::::

:::trick{#trick-order title="The operands never change places" depth="quick"}
Copy the operands in order. Strike every option that has them in another order. Then check only the **first** operator: it is the one done first.

- **Works when:** the options are postfix forms of this one expression.
- **Fails when:** two options share the first operator, as in `d e ^ f ^` and `d e f ^ ^`. Then look at the associativity.
- **Example:** for `a + b * c` the first operator is `*`, right after c.
:::

:::trick{#trick-brackets title="Bracket all, then drop" depth="quick"}
Put a bracket pair around every operation. Move each operator to its closing bracket. Rub out the brackets.

- **Works when:** you have put in **all** the brackets, by strength and side.
- **Fails when:** a pair is missing. `(a - b - c)` could give `a b c - -`, which is `a - (b - c)`.
- **Example:** `((a + b) * c)` gives `a b + c *`.
:::

::::example{#ex-evaluate view="row" level="easy" title="Work it out with a stack" adds="which operand is first and which is second" depth="quick"}
What is the value of `8 3 2 * -`?

:::step{why="Numbers wait on the stack."}
8, 3, 2 are pushed. `*` takes 3 and 2 and pushes 6.
:::

:::step{why="The top is the second operand. The one below is the first."}
`-` takes 8 and 6: $8 - 6$, not $6 - 8$.
:::

:::answer
2
:::

:::machine{#fig-ex-evaluate spec="cd-08-ex-evaluate" depth="quick"}
:::
::::

::::example{#ex-postfix-left view="row" level="easy" title="Equal operators in a row" adds="the side decides when the strength is equal" depth="quick"}
Write `a - b - c` and `a ^ b ^ c` in postfix.

:::step{why="Minus is left associative, so the first one is done first."}
`(a - b) - c` gives `a b - c -`
:::

:::step{why="The power is right associative, so the second one is done first."}
`a ^ (b ^ c)` gives `a b c ^ ^`
:::

:::answer
`a b - c -` and `a b c ^ ^`.
:::

:::machine{#fig-ex-postfix-left spec="cd-08-ex-postfix-left" depth="quick"}
:::
::::

::::example{#ex-postfix-minus view="row" level="medium" title="A unary minus" adds="an operator that takes one operand" depth="quick"}
Write `a * -b` and `-a + b` in postfix.

:::step{why="It has one operand and stands directly after it."}
`-b` is `b uminus`.
:::

:::step{why="In the second one the minus belongs to a alone, because it is stronger than +."}
`-a` is `a uminus`, and then b and `+` follow.
:::

:::answer
`a b uminus *` and `a uminus b +`
:::

:::machine{#fig-ex-postfix-minus spec="cd-08-ex-postfix-minus" depth="quick"}
:::
::::

::::example{#ex-postfix-prefix view="row" level="medium" title="Postfix and prefix from one tree" adds="only the moment of writing the operator changes" depth="quick"}
Write `a * b - c / d` in postfix and in prefix.

:::step{why="Postfix writes an operator after both children."}
`a b * c d / -`
:::

:::step{why="Prefix writes it before them."}
`- * a b / c d`
:::

:::answer
The operands are a, b, c, d in both. Prefix is **not** postfix read from the end: that is `- / d c * b a`.
:::

:::machine{#fig-ex-postfix-prefix spec="cd-08-ex-postfix-prefix" depth="quick"}
:::
::::

::::example{#ex-postfix-strange view="row" level="gate" title="Plus is stronger than times" adds="the question's own table of strength wins" depth="quick"}
In a language `+` is stronger than `*`, and `*` is stronger than `-`. All are left associative. Write `a - b * c + d` in postfix.

:::step{why="Use the table of the question, not your habit."}
The `+` is first: `c + d`. Then `b * (c + d)`. The `-` is last.
:::

:::step{why="Now write each operator after its operands."}
`c d +`, then `b c d + *`, then the `-`.
:::

:::answer
`a b c d + * -`. With the usual strength it would be `a b c * - d +`.
:::

:::machine{#fig-ex-postfix-strange spec="cd-08-ex-postfix-strange" depth="quick"}
:::
::::

::::example{#ex-stack-size view="row" level="gate" title="How high does the stack get?" adds="the grouping decides the stack that is needed" depth="quick"}
What is the largest number of values on the stack for `a b + c +` and for `a b c + +`? And for n operands grouped in the second way?

:::step{why="An operand adds one value. An operator takes two and gives one back."}
First: 1, 2, 1, 2, 1. The largest is 2.
:::

:::step{why="All operands come before any operator."}
Second: 1, 2, 3, 2, 1. The largest is 3.
:::

:::answer
2 and 3. Grouped from the end, n operands need n places. Grouped from the front, 2 are always enough.
:::

:::machine{#fig-ex-stack-size spec="cd-08-ex-stack-size" depth="quick"}
:::
::::

:::pyq{id="cse-2015-3-cs-12" view="row" title="The value of a postfix form" tests="ex-evaluate" depth="quick"}
:::
:::pyq{id="cse-2007-cs-38" view="row" title="The top of the stack, half way" tests="ex-evaluate" depth="quick"}
:::
:::pyq{id="cse-2004-cs-38" view="row" title="Three left operators and one right" tests="fig-postfix" depth="quick"}
:::
:::pyq{id="cse-1998-b-71-b" view="row" title="A function in the middle" tests="ex-postfix-minus" depth="quick"}
:::
:::pyq{id="cse-1997-a-7" view="row" title="What must wait on a stack?" tests="fig-postfix" depth="quick"}
:::
:::pyq{id="cse-1995-a-46" view="row" title="A sum with two products" tests="trick-order" depth="quick"}
:::

:::note{#note-1995 title="GATE 1995, question 46" depth="quick"}
Worked from the front, the answer is `A B C D + * F / + D E * +`, and no option says so. The key adds the last two terms
first. The value is the same, because `+` is associative.
:::

:::practice{id="nx-cd-08-01-q05" view="row" title="Brackets, a power and a division" depth="quick"}
:::
:::practice{id="nx-cd-08-01-q06" view="row" title="Work it out" depth="quick"}
:::
:::practice{id="nx-cd-08-01-q07" view="row" title="From postfix to prefix" depth="quick"}
:::

## Now write one

:::machine{#try-postfix spec="cd-08-try-postfix" depth="quick"}
:::

:::proof{#proof-postfix of="postfix needs no brackets" depth="deep"}
Read a postfix form from the front and keep a count: each operand adds 1, each operator with two operands takes 1 away.
In a correct form the count never falls below 1 after the first symbol, and it ends at 1.

At an operator, its second operand is the shortest group just before it whose own count is 1, and its first operand is
the shortest such group before that. A shorter group has a count that is not 1, and a longer one contains a complete
operand already. So both operands are found in only one way.

By induction on the length, the whole form has exactly one tree. Two different trees can therefore never share a postfix
form, and no bracket is needed to tell them apart. The strength of the operators plays no part in the reading.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Intermediate form: the program can be written again from it. The symbol table is none.
- Syntax tree: one node for each operator and operand, none for brackets.
- The root is the operator done **last**.
- Postfix: operands in the same order, each operator after its operands.
- Equal strength: `a b - c -` for the minus, `a b c ^ ^` for the power.
- Working it out: the top of the stack is the **second** operand.
:::

Next: the same trees written as lines with one operator each, called [three-address code](lesson:three-address-code).
