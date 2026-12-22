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

Two grammars can make the same strings while one of them is far easier to work with. By the end of
this lesson you can clean any grammar in a fixed order, bring it to Chomsky normal form, and say how
long every derivation is before you see it.

## First throw out what never helps

A variable is **useful** when it can finish as a string of terminals and can be reached from `S`.
Everything else can go, and the language stays the same.

:::machine{#fig-useless spec="toc-06-useless" depth="quick"}
:::

:::trap{#trap-order title="Finish first, reach second" depth="quick"}
In the figure B looks reachable at first, but only through a rule that dies with A. Test “can it
finish” first. In the other order B would survive.
:::

## Remove ε-rules and unit rules

**Spot it:** “an equivalent grammar with no ε-productions and no unit productions”.

A **unit rule** has one single variable on the right, such as `S → A`. Work in this order: ε-rules,
unit rules, useless variables. Removing ε-rules can create new unit rules, so ε comes first.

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
:::pyq{id="cse-2008-cs-50" view="row" title="Four statements about grammars" tests="trap-start,cnf-def" depth="quick"}
:::
:::pyq{id="cse-1996-b-59" view="row" title="S → ABAC, with two that vanish" tests="ex-epsilon,fig-simplify" depth="quick"}
:::
:::practice{id="nx-toc-06-03-q01" view="row" title="How many right sides are left?" depth="quick"}
:::
:::practice{id="nx-toc-06-03-q02" view="row" title="A chain of unit rules" depth="quick"}
:::

## How long is a derivation in CNF?

**Spot it:** “G is in Chomsky normal form, $w$ has length $n$: how many steps?”

:::definition{#cnf-def term="CNF (Chomsky normal form)" depth="quick"}
Every rule is `A → BC` (two variables) or `A → a` (one terminal). Only a start symbol that never
appears on a right side may also have `S → ε`.
:::

:::machine{#fig-cnf-tree spec="toc-06-cnf-tree" depth="quick"}
:::

**Rule:** a string of length $n \ge 1$ takes exactly $2n - 1$ steps: $n - 1$ splits and $n$ steps
that write a terminal. The number of variables and the shape of the tree play no part.

::::example{#ex-length level="easy" title="From steps back to length" depth="quick"}
A derivation in a CNF grammar took 29 steps. How long is the string?

:::step{why="Turn the rule round."}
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
:::practice{id="nx-toc-06-03-q07" view="row" title="The smallest tree for 100 symbols" depth="quick"}
:::
:::practice{id="nx-toc-06-03-q08" view="row" title="Which lengths fit in height 6?" depth="quick"}
:::

## Convert to CNF, and know GNF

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

:::practice{id="nx-toc-06-03-q05" view="row" title="Count the rules after cutting" depth="quick"}
:::
:::practice{id="nx-toc-06-03-q06" view="row" title="Allowed in Greibach form?" depth="quick"}
:::

## Is the language empty, finite or infinite?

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
