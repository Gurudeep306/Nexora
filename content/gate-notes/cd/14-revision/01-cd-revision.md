---
id: cd-revision
subject: cd
chapter: revision
title: "The whole subject on one page"
order: 1
prerequisites: [tokens, parser-power, attributes, scoping, block-dag, liveness, register-allocation]
pyq_topics: []
est_minutes: 100
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and questions. Every answer is worked out by _checks/cd/ch14_practice.py, ch14_tricks.py and _examples14.py."
  - "Each fact is proved in its own chapter's checks."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers: Principles, Techniques, and Tools, and Cooper and Torczon, Engineering a Compiler."
updated: "2026-12-24"
---

You began with one line, `position = initial + rate * 60`, and a processor that could not read a letter of it. Now you know every step in between.

Go through the story once more, slowly. If you can tell it to a friend without looking, the rules will come back by themselves.

After the story there are first moves for every kind of question, then one grammar, one block of code and one program taken through the whole subject, and two mixed tests.

## The whole story, once more

1. **Letters are not words.** The scanner cuts them by the longest match, with a DFA.
2. **Words need rules.** A grammar says which sentences are allowed. It must give each only one tree, or a line has two meanings.
3. **The tree must be built from one look ahead.** From the top you must choose a rule early, and FIRST and FOLLOW help. From the words up you choose late, and items tell you how far you are.
4. **A tree is not yet a meaning.** Attributes carry values and types through it.
5. **A machine does one thing at a time.** So the tree becomes lines with one operation and jumps.
6. **Data needs a home.** It depends on how long it lives: static, stack or heap. Scope says which variable a name means, and passing rules say what a call hands over.
7. **The lines are clumsy.** Inside a block a DAG finds repeats. Across blocks facts travel along the arrows until they settle.
8. **There are few registers.** Values that are never needed together share one.

Each step exists because the one before left something open. That is the thread to hold on to.

## First moves for grammars

:::table{#first-grammar title="The question is about rules" depth="quick"}
| The question says | First move |
|:--|:--|
| is it ambiguous? | [cut one short string in two ways](lesson:ambiguity) |
| strange operators, a value | [put in brackets, strongest first](lesson:precedence) |
| FIRST, FOLLOW, one LL(1) cell | [find what can vanish](lesson:first-follow) |
| is it LL(1)? | [look at each pair of choices](lesson:is-it-ll1) |
| how many reductions? | [count the inner nodes of the tree](lesson:shift-reduce) |
| items in a set | [add the rules behind each dot](lesson:lr0-items) |
| which conflict? | [look for a dot at the end](lesson:lr0-conflicts) |
| SLR(1) or not? | [test FOLLOW in the doubtful sets](lesson:slr) |
| merge two sets | [compare the items without lookaheads](lesson:clr-lalr) |
| the value at the root | [draw the tree, fill it from the leaves](lesson:attributes) |
| what is printed? | [write the reductions in order](lesson:translation-order) |
| S- or L-attributed? | [ask where each value comes from](lesson:s-and-l-attributed) |
:::

## First moves for code

:::table{#first-code title="The question is about a program" depth="quick"}
| The question says | First move |
|:--|:--|
| how many tokens? | [cut from the front, as long as possible](lesson:tokens) |
| which phase finds it? | [ask what that phase can see](lesson:phases) |
| postfix, quadruples, triples | [find what is done last](lesson:trees-and-postfix) |
| address of an array element | [multiply by what is skipped](lesson:three-address-code) |
| fewest names in SSA | [count lines and outside names](lesson:ssa) |
| heap, stack or static? | [ask when it dies](lesson:storage) |
| records or links | [draw one record for each call](lesson:activation-records) |
| static and dynamic scope | [ask where a missing name is looked up](lesson:scoping) |
| by reference, by name, … | [look for two names of one cell](lesson:parameter-passing) |
| basic blocks | [mark the leaders](lesson:basic-blocks) |
| nodes of a DAG | [count leaves and new operators](lesson:block-dag) |
| live at a point | [walk to the next read](lesson:liveness) |
| redundant expression | [ask every path](lesson:available-expressions) |
| fewest registers | [label the tree](lesson:expression-registers), or [count what is held](lesson:register-allocation) |
:::

## What does the question show?

**Spot it:** every question, in its first ten seconds.

Look at what is **printed** before you read what is asked. Six signs, in a fixed order. The first yes names the topic.

:::machine{#fig-spot spec="cd-14-spot" depth="quick"}
:::

**Rule:** braces, grammar, calls, jumps, a few lines, only words. Stop at the first yes.

::::example{#ex-signs level="easy" title="Three questions, no calculation" depth="quick"}
Name the topic. (1) `E → E1 + T { E.v = E1.v + T.v }` and the input `2 + 3`. (2) `S → a S b | ε`: how many states
has the CLR(1) parser? (3) Eight numbered lines with two `goto`s: how many edges has the flow graph?

:::step{why="Braces come before the grammar in the list."}
(1) Translation: values on a tree.
:::

:::step{why="Rules without braces are about parsing. Jumps are about blocks."}
(2) Parsing. (3) Basic blocks.
:::

:::answer
Translation, parsing, basic blocks.
:::
::::

:::trick{#trick-last-line title="Read the last sentence first" depth="quick"}
It often asks for one cell, one set or one number. Then do not build the table around it.

- **Works when:** the question names one place. A cell of an LL(1) table needs two sets at most.
- **Fails when:** it asks about the whole grammar. One clean cell does not make a grammar LL(1).
- **Example:** `S → A b`, `A → a A | ε`. The rule in `M[A, b]` needs only FOLLOW(A) = {b}: it is `A → ε`.
:::

::::example{#ex-braces view="row" level="easy" title="Is it a parsing question?" adds="braces beat the grammar" depth="quick"}
`E → T + E { print '+' } | T`, `T → id { print id }`. What does a bottom-up parser print for `a + b + c`?

:::step{why="There is a grammar, but also braces. The first sign wins."}
Translation: write the reductions in order.
:::

:::step{why="The rule for + is reduced after the E behind it is complete."}
a, b, c, then the second +, then the first.
:::

:::answer
`a b c + +`
:::

:::machine{#fig-ex-braces spec="cd-14-ex-braces" depth="quick"}
:::
::::

::::example{#ex-registers view="row" level="medium" title="Registers, asked twice" adds="an expression and a block count registers in different ways" depth="quick"}
How many registers does $(a + b) * (c - d)$ need on a load-store machine? And the block `t1 = a + b` ·
`t2 = c - d` · `t3 = t1 * t2` · `return t3`, when a, b, c, d are already in registers?

:::step{why="In the expression, names wait in memory. Two sides that need 2 each give 2 + 1."}
Expression: 3.
:::

:::step{why="In the block all four names are held before the first line."}
Block: 4.
:::

:::answer
**3**, then **4**.
:::

:::machine{#fig-ex-registers spec="cd-14-ex-registers" depth="quick"}
:::
::::

::::example{#ex-one-cell view="row" level="gate" title="One cell of a big table" adds="the place that is asked decides how much you calculate" depth="quick"}
`S → A B d`, `A → a A | ε`, `B → b B | c | ε`. Which rules stand in the cell M[A, d]?

:::step{why="The last sentence names one cell, so only the rules of A matter."}
`A → a A` starts with a: it is not in the column d.
:::

:::step{why="A → ε goes to every token that can follow A."}
After A comes B, which can vanish, and then d. So d is in FOLLOW(A).
:::

:::answer
Only `A → ε`.
:::
::::

:::practice{id="nx-cd-14-01-q01" view="row" title="Which need no parsing table?" depth="quick"}
:::

## One grammar, five methods

**Spot it:** LL(1), SLR(1), LALR(1) and CLR(1) together in the options.

:::table{#methods title="What the methods look at" depth="quick"}
| Method | A finished rule is used on | Number of sets |
|:--|:--|:--|
| LR(0) | every token | n |
| SLR(1) | FOLLOW of its variable | n |
| LALR(1) | its lookaheads, twins united | n |
| CLR(1) | its own lookaheads | n or more |
:::

LL(1) works from the root: one rule for each variable and next token. Each grammar below stands on another border.

:::machine{#fig-ladder spec="cd-14-ladder" depth="quick"}
:::

**Rule:** start at LR(0) and climb only while a set still has a clash.

::::example{#ex-climb level="gate" title="Climb until the clash is gone" depth="quick"}
Which is the weakest LR method for `S → x A y | x B z | w A z`, `A → t`, `B → t`?

:::step{why="After x t, both rules are finished in one set."}
LR(0): no.
:::

:::step{why="FOLLOW(A) = {y, z} and FOLLOW(B) = {z}. Both hold z."}
SLR(1): no.
:::

:::step{why="After x t the lookaheads are y for A and z for B. The set after w t holds only A, so it is no twin."}
LALR(1): yes.
:::

:::answer
**LALR(1)**
:::
::::

:::machine{#fig-ex-climb spec="cd-14-ex-climb" depth="quick"}
:::

:::trick{#trick-yes-climbs title="Yes goes up, no goes down" depth="quick"}
LR(0), SLR(1), LALR(1), CLR(1): a yes holds for all after it, a no for all before it. Test in the middle first.

- **Works when:** the methods stand in this row.
- **Fails when:** LL(1) is in the list. Its yes promises only CLR(1), and its no promises nothing.
- **Example:** SLR(1) is a yes: tick LALR(1) and CLR(1) too, and test LR(0) alone.
:::

::::example{#ex-reduces view="row" level="easy" title="Fewer reduces, same sets" adds="SLR(1) only empties cells" depth="quick"}
`S → a S b | c`. How many reduce entries has the LR(0) table, and how many the SLR(1) table?

:::step{why="Two sets hold a finished rule. LR(0) reduces on all of a, b, c and $."}
LR(0): 2 · 4 = 8.
:::

:::step{why="FOLLOW(S) = {b, $}."}
SLR(1): 2 · 2 = 4.
:::

:::answer
**8** and **4**.
:::

:::machine{#fig-ex-reduces spec="cd-14-ex-reduces" depth="quick"}
:::
::::

::::example{#ex-beside view="row" level="medium" title="LL(1), but not SLR(1)" adds="LL(1) is not a step of the ladder" depth="quick"}
`S → A x A y | B y B x`, `A → ε`, `B → ε`. Is it LL(1)? Is it SLR(1)?

:::step{why="The first choice can only start with x, the second only with y."}
LL(1): yes.
:::

:::step{why="In the start set A → • and B → • are both finished. Both FOLLOW sets are {x, y}."}
SLR(1): no.
:::

:::answer
**Yes**, then **no**.
:::

:::machine{#fig-ex-beside spec="cd-14-ex-beside" depth="quick"}
:::
::::

::::example{#ex-merge view="row" level="gate" title="The merge makes the clash" adds="twins with crossed lookaheads break LALR(1)" depth="quick"}
`S → a A d | b B d | a B e | b A e`, `A → c`, `B → c`. Is it LALR(1)? Is it CLR(1)?

:::step{why="After a c: A before d, B before e. After b c: B before d, A before e."}
CLR(1) keeps the two sets apart: yes.
:::

:::step{why="Without lookaheads the two sets are equal, so LALR(1) unites them."}
Now A and B are both finished before d and before e: no.
:::

:::answer
**CLR(1)** only.
:::

:::machine{#fig-ex-merge spec="cd-14-ex-merge" depth="quick"}
:::
::::

:::practice{id="nx-cd-14-01-q02" view="row" title="Which methods take it?" depth="quick"}
:::

## One block, every count

**Spot it:** a few lines without a jump, and “how many nodes”, “names” or “registers”.

:::table{#counts title="Three counts" depth="quick"}
| Count | What to add up |
|:--|:--|
| nodes of the DAG | start values, numbers, new operations |
| names in SSA | lines, names from outside |
| registers | the most values held at one moment |
:::

:::machine{#fig-block spec="cd-14-block" depth="quick"}
:::

**Rule:** decide first what is counted: values, names or places.

::::example{#ex-block level="medium" title="Three answers for four lines" depth="quick"}
`p = a * b` · `q = p + a` · `p = a * b` · `r = p - q` · `return r`. Count the DAG nodes, the SSA names and the registers.

:::step{why="a and b are leaves. The third line repeats the first, so it adds no node."}
DAG: 2 leaves and `*`, `+`, `-`: 5 nodes.
:::

:::step{why="Each line writes a new name, and a and b come from outside."}
SSA: 4 + 2 = 6 names.
:::

:::step{why="After `q = p + a`, only a, b and q are needed."}
At most 3 values are held.
:::

:::answer
**5**, **6** and **3**.
:::
::::

:::trick{#trick-names-nodes title="Names minus nodes" depth="quick"}
SSA names minus DAG nodes is the number of lines that add no node: copies and repeated operations.

- **Works when:** the lines use only names.
- **Fails when:** a number is used. It is a node, but not a name.
- **Example:** 4 lines, 2 outside names and one repeated line: 6 names, 5 nodes.
:::

::::example{#ex-number view="row" level="easy" title="A block with numbers" adds="a number is a node and not a name" depth="quick"}
`x = a + 1` · `y = x * 2` · `x = a + 1` · `return x + y`. How many DAG nodes and SSA names has the block of the first three lines?

:::step{why="Leaves: a, 1 and 2. The third line repeats the first."}
Nodes: 3 + 2 = 5.
:::

:::step{why="Names: x1, y1, x2 and a."}
Names: 4.
:::

:::answer
**5** nodes, **4** names.
:::

:::machine{#fig-ex-number spec="cd-14-ex-number" depth="quick"}
:::
::::

::::example{#ex-kill view="row" level="medium" title="Two results at the end" adds="what is needed after the block changes only the registers" depth="quick"}
`d = b * c` · `e = a + b` · `b = b * c` · `a = e - d` · `return a + b`. Count the nodes, the names and the registers.

:::step{why="`b = b * c` repeats the first line, because b and c are still the old ones."}
Nodes: a, b, c and 3 operators: 6.
:::

:::step{why="Four lines and three names from outside."}
Names: 7.
:::

:::step{why="After the first line a, b, c and d are all still needed."}
Registers: 4.
:::

:::answer
**6**, **7** and **4**.
:::

:::machine{#fig-ex-kill spec="cd-14-ex-kill" depth="quick"}
:::
::::

::::example{#ex-dead-end view="row" level="gate" title="Which count can fall?" adds="moving a line changes only the registers" depth="quick"}
Two lines of a block that do not depend on each other change places. Which of the three counts can change?

:::step{why="The same operations are done on the same values."}
Nodes: no. Names: no, there are as many lines as before.
:::

:::step{why="A value written later is held for a shorter time."}
Registers: yes.
:::

:::answer
Only the **registers**.
:::
::::

:::practice{id="nx-cd-14-01-q03" view="row" title="Add the three counts" depth="quick"}
:::

## One program, every rule

**Spot it:** one program and two or more rules: static and dynamic, or value, reference, name.

:::machine{#fig-rules spec="cd-14-rules" depth="quick"}
:::

**Rule:** before any number, write down what each parameter **is**: a new box, a second name for a cell, or a piece of text.

::::example{#ex-rules level="gate" title="Value against reference" depth="quick"}
In the program of the figure, what is printed by value and by reference?

:::step{why="By value, x and y are new boxes with 1 and 3. Only `a = a + y` changes something of the caller."}
a = 1 + 3 = 4 and b = 3.
:::

:::step{why="By reference, x is a itself and y is b itself."}
a = 1 + 2 = 3, then a = 3 + 3 = 6, then b = 3 + 6 = 9.
:::

:::answer
`4 3`, then `6 9`.
:::
::::

:::trick{#trick-only-reads title="Nobody writes? All rules agree" depth="quick"}
If no line of the called procedures assigns to anything, every passing rule prints the same.

- **Works when:** the bodies only read and print, and scope is static.
- **Fails when:** an argument itself does something, such as `f(g())` where `g` prints. By name it runs at each use.
- **Example:** `f(g + 1)`, and f prints `x + 1` and `x * 2`: 6 and 10 for g = 4, under every rule.
:::

::::example{#ex-reads view="row" level="easy" title="Five rules, one output" adds="rules differ only when something is written" depth="quick"}
```c
int g = 4;
void f(x) {
  print(x + 1);
  print(x * 2);
}
void main() {
  f(g + 1);
}
```
What is printed by value, and what by name?

:::step{why="f assigns to nothing, so g stays 4."}
x is 5 at every use.
:::

:::answer
**6, 10** both times.
:::

:::machine{#fig-ex-reads spec="cd-14-ex-reads" depth="quick"}
:::
::::

::::example{#ex-both view="row" level="medium" title="Scope and passing together" adds="scope finds a name in the body, passing connects the argument" depth="quick"}
```c
int x = 1;
void show() {
  print(x);
}
void f(y) {
  int x = 5;
  y = y + x;
  show();
}
void main() {
  f(x);
  show();
}
```
What is printed under dynamic scope and call by reference?

:::step{why="The argument x is found in main's surroundings: the global x. So y is the global x."}
y = 1 + 5: the global x is 6.
:::

:::step{why="show is called by f, so it finds the x of f first."}
It prints 5. Called by main, it finds the global x: 6.
:::

:::answer
**5, 6**
:::

:::machine{#fig-ex-both spec="cd-14-ex-both" depth="quick"}
:::
::::

::::example{#ex-need view="row" level="gate" title="Name, but not need" adds="by need the first value stays" depth="quick"}
`int i = 1;` The body of `f(x)` is `i = i + 1; print(x); i = i + 1; print(x);`, and the call is `f(i * 2)`. What is
printed by name, and what by need?

:::step{why="By name, i * 2 is worked out again at each use."}
2 · 2 = 4, then 3 · 2 = 6.
:::

:::step{why="By need, it is worked out at the first use and kept."}
4, then 4 again.
:::

:::answer
**4, 6**, then **4, 4**.
:::
::::

:::practice{id="nx-cd-14-01-q04" view="row" title="Reference or value-result?" depth="quick"}
:::

## Two mixed tests

**Spot it:** nothing here names the chapter. Name it yourself first.

:::machine{#fig-name spec="cd-14-name" depth="quick"}
:::

Each test has 5 questions of 1 mark and 5 of 2 marks, in 27 minutes: GATE's own pace. Go round once for the quick ones.

::::example{#ex-mixed level="medium" title="One string, one count" depth="quick"}
`E → E + T | T`, `T → n`. How many reductions does an LR parser make for `n + n + n`?

:::step{why="Each reduction makes one inner node of the tree. No table is needed."}
`T → n`: 3 times. `E → T`: once. `E → E + T`: twice.
:::

:::answer
**6**
:::
::::

:::machine{#fig-ex-mixed spec="cd-14-ex-steps" depth="quick"}
:::

:::trick{#trick-same-number title="One number with four names" depth="quick"}
Reductions of an LR parser, rules used by an LL parser, steps of a derivation, inner nodes of the tree: all equal.

- **Works when:** it is the same grammar, without ambiguity, and the same string.
- **Fails when:** the grammar was changed in between. Removing left recursion changes the tree.
- **Example:** `S → a S b | c` and `aacbb`: 3 inner nodes, 3 reductions, 3 steps.
:::

::::example{#ex-postfix view="row" level="easy" title="Postfix, from the last operator" adds="the last operator done stands last" depth="quick"}
Write $a - b * (c + d)$ in postfix.

:::step{why="Minus is done last, so it stands at the end."}
a, then the postfix of $b * (c + d)$, then -.
:::

:::step{why="The same again, one level down."}
b, `c d +`, then *.
:::

:::answer
`a b c d + * -`
:::

:::machine{#fig-ex-postfix spec="cd-14-ex-postfix" depth="quick"}
:::
::::

::::example{#ex-paths view="row" level="medium" title="One path is enough to spoil it" adds="available needs every path, live needs one" depth="quick"}
B1: `x = a + b`, to B2 and B3. B2: `a = 1`. B3: `y = 2`. Both go to B4: `z = a + b`. Is the last `a + b` redundant? Is b live after B1?

:::step{why="Through B2 the value of a has changed."}
The old value does not arrive on every path: not redundant.
:::

:::step{why="B4 reads b, and nobody writes b on the way."}
b is live.
:::

:::answer
**No**, then **yes**.
:::

:::machine{#fig-ex-paths spec="cd-14-ex-paths" depth="quick"}
:::
::::

::::example{#ex-changed view="row" level="gate" title="Repair first, count after" adds="a repaired grammar makes another number of steps" depth="quick"}
`E → E + T | T`, `T → n` becomes `E → T R`, `R → + T R | ε`, `T → n`. How many rules does each parser use for `n + n + n`: LR on the
first grammar, LL(1) on the second?

:::step{why="The first grammar: 3 times T → n, once E → T, twice E → E + T."}
LR: 6.
:::

:::step{why="The second: E once, T three times, R once for each + and once for ε."}
LL(1): 1 + 3 + 3 = 7.
:::

:::answer
**6**, then **7**.
:::
::::

::::mock{#test-1 title="Test 1" minutes="27" depth="quick"}
:::practice{id="nx-cd-14-01-q05" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q06" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q07" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q08" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q09" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q10" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q11" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q12" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q13" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q14" view="row" title="Question 10" depth="quick"}
:::
::::

::::mock{#test-2 title="Test 2" minutes="27" depth="quick"}
:::practice{id="nx-cd-14-01-q15" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q16" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q17" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q18" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q19" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q20" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q21" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q22" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q23" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-cd-14-01-q24" view="row" title="Question 10" depth="quick"}
:::
::::

:::summary{#summary title="In the last five minutes" depth="quick"}
- Braces, grammar, calls, jumps, lines, words: the first sign names the topic.
- LR(0), SLR(1), LALR(1), CLR(1): climb while a set has a clash. LL(1) stands beside them.
- SLR(1) and LALR(1) have as many sets as LR(0). Only CLR(1) can have more.
- Nodes are values, SSA names are writes, registers are places.
- Live: some path, backward. Available: every path, forward.
- Reference is a second name. Name is a text. Need is a text, worked out once.
- Reductions, derivation steps and inner nodes are one number.
:::

Next: [every trick on one page](lesson:cd-tricks).
