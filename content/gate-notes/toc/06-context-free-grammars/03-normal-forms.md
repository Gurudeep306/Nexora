---
id: normal-forms
subject: toc
chapter: context-free-grammars
title: "Simplify a grammar, CNF and GNF"
order: 3
prerequisites: [grammars, ambiguity]
pyq_topics: [toc/cfg]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every cleaned grammar is compared with the original by _checks/toc/ch06_lessons.py and ch06_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg); every key derived again in _checks/toc/ch06_pyq.py."
  - "Facts checked against Hopcroft, Motwani and Ullman, Introduction to Automata Theory, Languages, and Computation, chapter 7."
updated: "2026-12-22"
---

A cook inherits an old recipe book. One recipe says “for the sauce, take the sauce and stir”. It never ends. Another one is fine, but no menu ever asks for it. Before you cook from such a book, you tidy it up.

:::why{#why-normal-forms}
- **The problem:** a grammar written by a person has rules in all shapes and lengths, and sometimes rules that do nothing.
- **The obvious way:** take it as it is, and let every method deal with every shape.
- **Where it hurts:** each proof and each algorithm then needs many cases. And with rules that write nothing, a derivation can run in circles, so you never know when to stop.
- **The idea:** bring every grammar into **one simple shape** first, without changing its strings. In Chomsky's shape a rule splits into exactly two variables, or writes exactly one symbol. Now you can count steps in your head.
:::

:::viz{#story-recipes-viz spec="toc-06-story-recipes" mode="animate"}
:::

:::terms{#terms-normal-forms}
- **ε-rule:** a rule such as $A \to \varepsilon$ that lets a variable vanish.
- **Unit rule:** a rule such as $S \to A$ that only gives a new name.
- **Useless variable:** it never becomes a finished string, or S never leads to it.
- **Normal form:** an agreed shape for all rules.
- **CNF, GNF:** the shapes of Chomsky and of Greibach, explained below.
- **Height of a tree:** the number of steps on the longest way from the top to a leaf.
:::

:::world{#world-normal-forms}
- **Fractions:** you shorten $\frac{6}{8}$ to $\frac{3}{4}$ before you compare it. A normal form does the same for grammars.
- **Testing strings:** the CYK table in the next lesson works only because every rule has at most two parts.
- **Compilers:** a parser generator warns about variables that are never used. They are often typing mistakes.
:::

## First throw out what never helps

Two questions for each variable, and you ask them in this order:

- **Can it finish?** Begin with variables that have a rule with terminals only. Then add those whose rules use only finished ones. Go on until nothing new appears.
- **Can S reach it?** Begin with S, and follow the rules that are left.

A variable is **useful** when it can finish as a string of terminals and can be reached from `S`.
Everything else can go, and the language stays the same.

:::machine{#fig-useless spec="toc-06-useless" depth="quick"}
:::

:::trap{#trap-order title="Finish first, reach second" depth="quick"}
In the figure B looks reachable at first, but only through a rule that dies with A. Test “can it
finish” first. In the other order B would survive.
:::

::::example{#ex-dead-end view="row" level="easy" title="A variable that never ends" adds="a variable that never ends" depth="quick"}
Remove the useless rules from `S → aA |⁠ b`, `A → aA`.

:::step{why="S has b. A always leaves another A."}
Only S can become a string.
:::

:::step{why="Every rule with A is useless."}
Drop `S → aA` and `A → aA`.
:::

:::answer
`S → b`. The language is just {b}.
:::

:::machine{#mv-dead-end spec="toc-06-ex-dead-end" depth="quick"}
:::
::::

::::example{#ex-order view="row" level="medium" title="The order of the two tests" adds="why the order of the two tests matters" depth="quick"}
`S → AB |⁠ a`, `A → b`, `B → bB`. Which rules are left after both tests?

:::step{why="B always leaves another B."}
Ending first: S and A can end, B cannot. Drop `S → AB` and `B → bB`.
:::

:::step{why="The only rule that called A has just gone."}
Then reaching: A is out of reach. Drop `A → b`.
:::

:::step{why="A is still reached through AB when you test for reaching."}
In the other order `A → b` is left over.
:::

:::answer
`S → a`. Test for **ending first**, then for **reaching**.
:::

:::machine{#mv-order spec="toc-06-ex-order" depth="quick"}
:::
::::

::::example{#ex-count-useful view="row" level="gate" title="How many variables are useful?" adds="both tests on a larger grammar" depth="quick"}
`S → AC |⁠ bB`, `A → aA |⁠ b`, `B → bB |⁠ CB`, `C → c |⁠ BA`, `D → AS |⁠ d`. How many of the 5 variables are useful?

:::step{why="b, c and d end three of them, and S has AC. Every rule of B holds B again."}
A, C, D and S can end. B cannot.
:::

:::step{why="S → bB has gone, and no rule calls D."}
From S you reach A and C, but not D.
:::

:::answer
**3**: S, A and C. B never ends, D is never reached.
:::

:::machine{#mv-count-useful spec="toc-06-ex-count-useful" depth="quick"}
:::
::::

## Remove ε-rules and unit rules

**Picture it:** in a company one office only stamps letters “passed on to room 12”. You can close it, if every letter goes straight to room 12 from now on.

**Spot it:** “an equivalent grammar with no ε-productions and no unit productions”.

A **unit rule** has one single variable on the right, such as `S → A`. Work in this order: ε-rules,
unit rules, useless variables. Removing ε-rules can create new unit rules, so ε comes first.

**Why several versions?** In $S \to AbA$ each A may write something or vanish. If vanishing is forbidden from now on, S itself must offer the choice: $AbA$, $bA$, $Ab$, $b$.

:::machine{#fig-simplify spec="toc-06-simplify" depth="quick"}
:::

**Rule:** a right side with $k$ variables that can vanish gives up to $2^k$ versions. Never keep the
empty one, and write equal ones once.

::::example{#ex-epsilon level="gate" title="Every version, once" depth="quick"}
Remove the ε-rule from `S → XbX`, `X → aX |⁠ ε`.

:::step{why="Only X can vanish. Leave out neither, the first, the second or both."}
`S → XbX |⁠ bX |⁠ Xb |⁠ b`
:::

:::step{why="The same in X → aX. Then drop the ε-rule itself."}
`X → aX |⁠ a`
:::

:::answer
`S → XbX |⁠ bX |⁠ Xb |⁠ b`, `X → aX |⁠ a`. No unit rule appeared, so nothing is left to do.
:::
::::

:::trick{#trick-versions title="Equal neighbours: count plus one" depth="quick"}
When $m$ equal variables stand **side by side** and can vanish, only how many you keep matters: $m + 1$ versions, not $2^m$.

- **Works when:** nothing stands between them.
- **Fails when:** something does. `XbX` keeps all 4 versions, because `bX` and `Xb` differ.
- **Example:** `S → AAb` with A vanishing: `AAb`, `Ab`, `b`. Three versions.
:::
:::trap{#trap-start title="When S itself can vanish" depth="quick"}
A grammar with no ε-rule cannot make ε. If ε is in the language, the new grammar makes everything
except ε. Say so in the answer.
:::
::::example{#ex-start-empty view="row" level="easy" title="The empty string is lost" adds="the start symbol itself vanishes" depth="quick"}
Remove the ε-rule from `S → aSb |⁠ ε`. Is the language the same?

:::step{why="S can vanish, so the rule is written with S and without it."}
`S → aSb` gives `S → aSb |⁠ ab`.
:::

:::step{why="The shortest string of the new grammar is ab."}
ε is lost.
:::

:::answer
Everything stays **except ε**. To keep it, add a new start: `T → S |⁠ ε`.
:::

:::machine{#mv-start-empty spec="toc-06-ex-start-empty" depth="quick"}
:::
::::

::::example{#ex-all-vanish view="row" level="medium" title="All three can vanish" adds="a right side where everything can vanish" depth="quick"}
`S → ABC`, `A → a |⁠ ε`, `B → b |⁠ ε`, `C → c |⁠ ε`. How many right sides has S after the ε-rules are removed?

:::step{why="Each of the three variables stays or goes."}
$2 \cdot 2 \cdot 2 = 8$ versions.
:::

:::step{why="The version without any variable would be a new ε-rule."}
$8 - 1 = 7$
:::

:::answer
**7**: `ABC, AB, AC, BC, A, B, C`. Three of them are unit rules, to be removed next.
:::

:::machine{#mv-all-vanish spec="toc-06-ex-all-vanish" depth="quick"}
:::
::::

::::example{#ex-unit-chain view="row" level="medium" title="A chain of unit rules" adds="unit rules that go in a circle" depth="quick"}
Remove the unit rules from `S → A |⁠ ab`, `A → B |⁠ a`, `B → A |⁠ bb`.

:::step{why="S → A and A → B."}
S reaches A and B by unit rules alone.
:::

:::step{why="Copy every right side that is not a single variable."}
S gets `ab`, `a` and `bb`.
:::

:::step{why="They reach each other, so they are the same."}
A and B both get `a` and `bb`.
:::

:::answer
`S → ab |⁠ a |⁠ bb`. A and B get `a | bb` and are now out of reach.
:::

:::machine{#mv-unit-chain spec="toc-06-ex-unit-chain" depth="quick"}
:::
::::

::::example{#ex-new-units view="row" level="gate" title="Removing ε makes new unit rules" adds="why ε-rules go before unit rules" depth="quick"}
`S → AB`, `A → aA |⁠ ε`, `B → bB |⁠ b`. What is left after ε-rules, then unit rules?

:::step{why="A can vanish, in both rules that hold it."}
ε-rules: `S → AB |⁠ B`, `A → aA |⁠ a`
:::

:::step{why="S → B is new. It came from the first stage."}
Unit rules: S takes over `bB` and `b`.
:::

:::answer
`S → AB |⁠ bB |⁠ b`, `A → aA |⁠ a`, `B → bB |⁠ b`. In the other order the unit rule would come back, so do **ε first**.
:::

:::machine{#mv-new-units spec="toc-06-ex-new-units" depth="quick"}
:::
::::

:::pyq{id="cse-2008-cs-50" view="row" title="Four statements about grammars" tests="trap-start,cnf-def" depth="quick"}
:::
:::pyq{id="cse-1996-b-59" view="row" title="S → ABAC, with two that vanish" tests="ex-epsilon,fig-simplify" depth="quick"}
:::
:::practice{id="nx-toc-06-03-q01" view="row" title="How many right sides are left?" depth="quick"}
:::
:::practice{id="nx-toc-06-03-q02" view="row" title="A chain of unit rules" depth="quick"}
:::

## How long is a derivation in CNF?

**Picture it:** a bar of chocolate with $n$ pieces. Each break turns one part into two. To get $n$ single pieces you break $n - 1$ times, in whatever order.

**Spot it:** “G is in Chomsky normal form, $w$ has length $n$: how many steps?”

:::definition{#cnf-def term="CNF (Chomsky normal form)" depth="quick"}
Every rule is `A → BC` (two variables) or `A → a` (one terminal). Only a start symbol that never
appears on a right side may also have `S → ε`.
:::

**By hand for `aab`:** S becomes two variables, one of them becomes two again. Now there are three variables, after 2 splits. Each writes one symbol: 3 more steps. Together $2 + 3 = 5$, which is $2 \cdot 3 - 1$.

:::machine{#fig-cnf-tree spec="toc-06-cnf-tree" depth="quick"}
:::

**Rule:** a string of length $n \ge 1$ takes exactly $2n - 1$ steps: $n - 1$ splits and $n$ steps
that write a terminal. The number of variables and the shape of the tree play no part.

::::example{#ex-length level="easy" title="From steps back to length" depth="quick"}
A derivation in a CNF grammar took 29 steps. How long is the string?

:::step{why="A string of length n always takes 2n − 1 steps, so the count of steps gives n."}
$2n - 1 = 29$
:::

:::answer
$n = 15$: 14 splits and 15 terminals.
:::
::::

:::trick{#trick-odd title="An even number is wrong" depth="quick"}
$2n - 1$ is always **odd**. Strike out every even option before you calculate.

- **Works when:** the grammar is in CNF and the string is not empty.
- **Fails when:** the grammar is in another form. With `S → aB`, `B → b` the string `ab` takes 2 steps.
- **Example:** options 38, 39, 40 and 42 for a string of length 20: only 39 is odd.
:::

::::example{#ex-five view="row" level="easy" title="Count both kinds of rule" adds="splitting the steps into two kinds" depth="quick"}
In CNF, how many steps make a string of length 5? How many of them use a rule `A → BC`?

:::step{why="Each terminal needs one."}
5 steps use `A → a`.
:::

:::step{why="Each adds one variable, and it takes 5 variables to write 5 terminals."}
4 steps use `A → BC`.
:::

:::answer
9 steps in all, 4 of them `A → BC`.
:::

:::machine{#mv-five spec="toc-06-ex-five" depth="quick"}
:::
::::

::::example{#ex-nodes view="row" level="medium" title="Count the nodes" adds="nodes of the tree instead of steps" depth="quick"}
How many nodes has the parse tree of a string of length $n$ in CNF?

:::step{why="One for each step: every step replaces one variable."}
$2n - 1$ variable nodes.
:::

:::step{why="One for each symbol of the string."}
$n$ leaves.
:::

:::answer
$3n - 1$ nodes. For $n = 4$ that is 11.
:::

:::machine{#mv-nodes spec="toc-06-ex-nodes" depth="quick"}
:::
::::

::::example{#ex-three-at-once view="row" level="gate" title="Not CNF, the same idea" adds="the same count for a form that is not CNF" depth="quick"}
`S → SSS |⁠ a`. How many steps make a string of 9 a's?

:::step{why="Each adds two S's. From 1 to 9 is 8 more."}
4 steps use `S → SSS`.
:::

:::step{why="Every S becomes one a."}
9 steps use `S → a`.
:::

:::answer
**13** steps. An even length is impossible: the number of S's stays odd.
:::

:::machine{#mv-three-at-once spec="toc-06-ex-three-at-once" depth="quick"}
:::
::::

:::pyq{id="cse-2024-1-cs-49" view="row" title="Ninety symbols, ten variables" tests="fig-cnf-tree,cnf-def" depth="quick"}
:::
:::pyq{id="cse-1994-b-42" view="row" title="A string of length l" tests="fig-cnf-tree" depth="quick"}
:::
:::pyq{id="cse-1992-a-2-xviii" view="row" title="The same rule with options" tests="fig-cnf-tree" depth="quick"}
:::
:::practice{id="nx-toc-06-03-q03" view="row" title="23 steps" depth="quick"}
:::
:::practice{id="nx-toc-06-03-q04" view="row" title="What must be the same?" depth="quick"}
:::

## How long a string fits in a tree of height h?

**Picture it:** a family where everybody has at most two children. After one generation there are at most 2, then 4, then 8. A thin family with one long branch is possible too.

**Spot it:** “the parse tree of a CNF grammar has height $h$”, or “the smallest possible height”.

Every level down to the last can double. The last step cannot: it only turns a variable into a
terminal.

:::machine{#fig-height spec="toc-06-height" depth="quick"}
:::

**Rule:** a tree of height $h$, counted in steps down, holds from $h$ to $2^{h-1}$ symbols.

::::example{#ex-height level="gate" title="The smallest height for 20 symbols" depth="quick"}
A CNF grammar generates a string of length 20. What is the smallest possible height of its tree?

:::step{why="Height h holds at most 2^(h − 1) symbols."}
$2^4 = 16$ is too small. $2^5 = 32$ is enough.
:::

:::answer
$h - 1 = 5$, so the height is at least **6**.
:::
::::

:::trick{#trick-powers title="Next power of 2, then one more" depth="quick"}
Go up to the next power of 2. Its exponent, **plus 1** for the last step, is the smallest height.

- **Works when:** height means steps from S down to a terminal.
- **Fails when:** the question counts levels of nodes, with S as level 1. Then add one more: `S → a` has height 1 and 2 levels.
- **Example:** length 20: 32 = $2^5$, so height 6. Length 16 is a power itself: height 5.
:::
::::example{#ex-longest view="row" level="easy" title="The longest string for a height" adds="the longest and the shortest string for one height" depth="quick"}
A CNF parse tree has height 4. How long can its string be? How short?

:::step{why="The last step on every path writes a terminal, so 3 levels are left for doubling."}
Longest: $2^3 = 8$.
:::

:::step{why="Only one path is long. Each of its 3 splits adds one more symbol to the first."}
Shortest: 4.
:::

:::answer
Between **4** and **8** symbols. In general from $h$ to $2^{h-1}$.
:::

:::machine{#mv-longest spec="toc-06-ex-longest" depth="quick"}
:::
::::

::::example{#ex-nine view="row" level="medium" title="The smallest height for 9 symbols" adds="one symbol more than a power of 2" depth="quick"}
What is the smallest height of a CNF parse tree for a string of length 9?

:::step{why="A tree of height h carries at most 2ʰ⁻¹ symbols: here 8."}
Height 4 is not enough.
:::

:::step{why="It carries up to 16, so 9 fit."}
Height 5 is.
:::

:::answer
**5**. One symbol more than a power of 2 costs a whole level.
:::

:::machine{#mv-nine spec="toc-06-ex-nine" depth="quick"}
:::
::::

::::example{#ex-repeat view="row" level="gate" title="When must a variable repeat?" adds="the link to the pumping lemma" depth="quick"}
A CNF grammar has 3 variables. From which length on must some path of the parse tree hold a variable twice?

:::step{why="There are only 3 different ones, so one of them comes twice."}
A path must hold 4 variables.
:::

:::step{why="A path of height h holds h variables."}
So the height must be at least 4.
:::

:::step{why="Height 3 carries at most 2² = 4 symbols."}
5 symbols force that.
:::

:::answer
From length **5** on. In general $2^{p-1} + 1$ for $p$ variables. This is where the pumping lemma for context-free languages comes from.
:::

:::machine{#mv-repeat spec="toc-06-ex-repeat" depth="quick"}
:::
::::

:::practice{id="nx-toc-06-03-q07" view="row" title="The smallest tree for 100 symbols" depth="quick"}
:::
:::practice{id="nx-toc-06-03-q08" view="row" title="Which lengths fit in height 6?" depth="quick"}
:::

## Convert to CNF, and know GNF

**Picture it:** a table for six people, but every bench holds two. You put three benches in a row. A long right side is seated in the same way, with a helper variable for “all the rest”.

**Spot it:** “convert to Chomsky normal form”, or “which rules are allowed in CNF or GNF?”

Clean the grammar first. Then give each terminal inside a longer right side its own variable, and
cut long right sides into pairs.

:::machine{#fig-to-cnf spec="toc-06-to-cnf" depth="quick"}
:::

**Rule:** a right side of $k \ge 3$ symbols becomes $k - 1$ rules, with $k - 2$ new variables.

::::example{#ex-cnf level="medium" title="Three symbols on the right" depth="quick"}
Convert `S → aSa |⁠ b` to CNF.

:::step{why="A terminal may stand only alone. The rule S → b is already fine."}
Add `A → a`. Now `S → ASA |⁠ b`.
:::

:::step{why="Three symbols: one new variable for the last two."}
`S → AX`, `X → SA`
:::

:::answer
`S → AX |⁠ b`, `X → SA`, `A → a`. Four rules.
:::
::::

:::trick{#trick-count-rules title="Count the rules without converting" depth="quick"}
Add $k - 1$ for every right side of $k \ge 2$ symbols, 1 for every single terminal, and 1 for **each different** terminal that stands inside a longer side.

- **Works when:** the grammar is clean, and you add new variables only.
- **Fails when:** an old variable can do the job. In `S → aA`, `A → a` the count is 3, but `S → AA`, `A → a` has 2 rules.
- **Example:** `S → aSa |⁠ b`: 2 + 1 + 1 = 4 rules.
:::

:::machine{#try-cnf spec="toc-06-try-cnf" depth="quick"}
:::

**Greibach normal form (GNF):** every right side is **one terminal, then only variables**.

:::machine{#fig-gnf spec="toc-06-gnf" depth="quick"}
:::

Each step writes one symbol, so a string of length $n$ takes $n$ steps. This form turns directly into
a pushdown automaton.

::::example{#ex-ab view="row" level="easy" title="Convert the best-known grammar" adds="terminals inside longer rules" depth="quick"}
Convert `S → aSb |⁠ ab` to CNF. How many rules are there?

:::step{why="A terminal may stand only alone, so each gets a variable."}
`S → ASB |⁠ AB`, `A → a`, `B → b`
:::

:::step{why="Three variables are cut into two pairs."}
`S → AX`, `X → SB`
:::

:::answer
5 rules: `S → AX |⁠ AB`, `X → SB`, `A → a`, `B → b`.
:::

:::machine{#mv-ab spec="toc-06-ex-ab" depth="quick"}
:::
::::

::::example{#ex-full view="row" level="medium" title="All the stages in order" adds="all stages in one conversion" depth="quick"}
Convert `S → aAb`, `A → cA |⁠ ε` to CNF.

:::step{why="A can vanish. There are no unit rules after this."}
ε-rules: `S → aAb |⁠ ab`, `A → cA |⁠ c`
:::

:::step{why="Only a terminal in a longer rule needs a variable."}
Terminals: X for a, Z for b, C for c. `A → c` stays.
:::

:::step{why="XAZ has three symbols."}
Cut: `S → XY`, `Y → AZ`
:::

:::answer
`S → XY |⁠ XZ`, `Y → AZ`, `A → CA |⁠ c`, `X → a`, `Z → b`, `C → c`: 8 rules.
:::

:::machine{#mv-full spec="toc-06-ex-full" depth="quick"}
:::
::::

::::example{#ex-gnf view="row" level="gate" title="Left recursion to Greibach form" adds="from left recursion to a terminal at the front" depth="quick"}
Bring `S → Sa |⁠ b` to Greibach normal form.

:::step{why="The b is written last, but it stands in front."}
Read the language: $ba^*$.
:::

:::step{why="In Greibach form each rule starts with a terminal."}
Write the b first: `S → bA |⁠ b`, `A → aA |⁠ a`
:::

:::answer
`S → bA |⁠ b`, `A → aA |⁠ a`. Now every step writes one symbol, so length $n$ takes $n$ steps.
:::

:::machine{#mv-gnf spec="toc-06-ex-gnf" depth="quick"}
:::
::::

:::practice{id="nx-toc-06-03-q05" view="row" title="Count the rules after cutting" depth="quick"}
:::
:::practice{id="nx-toc-06-03-q06" view="row" title="Allowed in Greibach form?" depth="quick"}
:::

## Is the language empty, finite or infinite?

**Picture it:** a road map with one-way streets. If you can drive in a circle and collect something on every round, there is no end to what you can bring home.

**Spot it:** “L(G) is finite”, “L(G) is empty”, or “how many strings does it generate?”

Remove the useless variables. If S goes, the language is **empty**. Then draw an arrow from each
variable to the variables in its right sides, and look for a way back.

:::machine{#fig-loops spec="toc-06-loops" depth="quick"}
:::

**Rule:** a loop that writes something on the way means **infinite**. No such loop means finite.

::::example{#ex-loops level="gate" title="Two rules that call each other" depth="quick"}
`S → aA |⁠ b`, `A → Sc |⁠ B`, `B → bB`. Finite or infinite?

:::step{why="Useless first. B calls itself and never ends."}
Remove B. Left: `S → aA |⁠ b`, `A → Sc`.
:::

:::step{why="S calls A and A calls S."}
One round writes a and c: S, `aA`, `aSc`.
:::

:::answer
Infinite: `b`, `abc`, `aabcc`, …
:::
::::

:::trick{#trick-loop title="Look for the loop, not for strings" depth="quick"}
Do not list strings. Find one variable that comes back to itself with a symbol beside it, and **stop**: infinite.

- **Works when:** that variable is useful.
- **Fails when:** the loop never ends or is never reached. In `S → a |⁠ A`, `A → bA` the loop is real, but the language is only `a`.
- **Example:** `S → AB`, `A → aS |⁠ a`, `B → b`: S, `AB`, `aSB`. Infinite.
:::
::::example{#ex-self view="row" level="easy" title="A loop that writes nothing" adds="a loop that adds nothing" depth="quick"}
Is the language of `S → S |⁠ aA`, `A → a |⁠ b` infinite?

:::step{why="No symbol is written on the way."}
`S → S` leads back, but adds nothing.
:::

:::step{why="S calls A, and A only ends."}
There is no other way back.
:::

:::answer
**Finite:** `aa` and `ab`. A loop must **add** something.
:::

:::machine{#mv-self spec="toc-06-ex-self" depth="quick"}
:::
::::

::::example{#ex-count-finite view="row" level="medium" title="How many strings?" adds="counting strings that are made twice" depth="quick"}
`S → AB |⁠ b`, `A → a |⁠ ab`, `B → b |⁠ bb`. How many strings are in the language?

:::step{why="No variable leads back to itself. AB gives 4 ways, b one."}
The language is finite, with $2 \cdot 2 + 1 = 5$ ways to derive a string.
:::

:::step{why="a·bb and ab·b are the same string."}
Two of the ways give `abb`.
:::

:::answer
**4** strings: `b, ab, abb, abbb`. The choices give 5, but one string comes twice.
:::

:::machine{#mv-count-finite spec="toc-06-ex-count-finite" depth="quick"}
:::
::::

::::example{#ex-hidden-dead view="row" level="gate" title="A loop that does not count" adds="a loop that useless rules make harmless" depth="quick"}
`S → aAb |⁠ c`, `A → SB`, `B → bB`. Empty, finite or infinite?

:::step{why="Every rule of B holds B again."}
B never ends, so `A → SB` goes.
:::

:::step{why="A has no rule left."}
Then `S → aAb` goes too.
:::

:::step{why="The loop S, A, S has disappeared with the useless rules."}
Only `S → c` is left.
:::

:::answer
**Finite:** only `c`. The loop S, A, S is real but can never finish.
:::

:::machine{#mv-hidden-dead spec="toc-06-ex-hidden-dead" depth="quick"}
:::
::::

:::practice{id="nx-toc-06-03-q09" view="row" title="Which of these are infinite?" depth="quick"}
:::
:::practice{id="nx-toc-06-03-q10" view="row" title="How many different strings?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Order: ε-rules, unit rules, useless variables (finish first, reach second), then CNF.
- ε-rules: write every version with and without. The new grammar never makes ε.
- CNF: `A → BC` or `A → a`. A string of length $n$ takes $2n - 1$ steps.
- GNF: one terminal, then variables. A string of length $n$ takes $n$ steps.
- Height $h$ in CNF holds from $h$ to $2^{h-1}$ symbols.
- A useful loop that writes something: infinite. No such loop: finite.
:::

Next: [CYK, a table that answers “is it generated?”](lesson:cyk).
