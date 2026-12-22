---
id: halting
subject: toc
chapter: undecidability
title: "The halting problem"
order: 2
prerequisites: [countability, decidable-recognisable]
pyq_topics: [toc/tm]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, machine and answer is worked out by _checks/toc/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (toc/tm); every key derived again in _checks/toc/ch10_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, sections 4.2 and 5.1."
updated: "2026-12-22"
---

Some programs stop and some run for ever. No program can tell the two apart in every case, and you
can prove it in six lines. Every other undecidable problem in GATE is this one in different clothes.

## One question, two sides

Given a machine $M$ and an input $w$: does $M$ halt on $w$? The **universal machine** reads the pair
$\langle M, w\rangle$ and runs $M$ on $w$ step by step, the way your computer runs any program.

If $M$ halts, the universal machine sees it and says yes. If $M$ loops, it waits for ever. So the
yes side can be confirmed, and that is exactly what **RE** means.

:::trap{#trap-halt-re title="Undecidable does not mean “not RE”" depth="quick"}
Halting is **RE**: run $M$ and wait. It is not recursive. Only the no side is out of reach.
:::

## The proof by contradiction

**Spot it:** “suppose a function HALTS exists”, a function applied to itself, “show a contradiction”.

Suppose a judge $H$ answers correctly for every machine. Build $D$: it asks $H$ about a machine
running on its own code, and then **does the opposite**. Now give $D$ its own code.

:::machine{#fig-halt spec="toc-10-halt" depth="quick"}
:::

::::example{#ex-halt level="medium" title="The four lines to write in the exam" depth="quick"}
Prove that no $H$ decides halting.

:::step{why="State what is supposed."}
Suppose $H(M, w)$ always stops and says correctly whether $M$ halts on $w$.
:::

:::step{why="Build the machine that disagrees."}
Let $D(M)$ loop if $H(M, M)$ says halts, and halt if it says loops.
:::

:::step{why="Feed it to itself."}
$D$ halts on $D$ exactly when $H$ says that it loops.
:::

:::answer
So $H$ is wrong about the pair $(D, D)$. No such $H$ exists.
:::
::::

:::trick{#trick-own-code title="Give it its own name, then try both answers" depth="quick"}
A function is defined with the supposed judge inside. Give it its own name as input, and follow **both** answers of the judge.

- **Works when:** it does the opposite of what the judge says about it.
- **Fails when:** it agrees with one answer. If $D$ loops when $H$ says “loops”, that answer fits, and nothing is proved.
- **Example:** “if $H$ says halts, loop; otherwise halt”. Both answers fail: no $H$.
:::
::::example{#ex-copycat level="easy" title="A machine that obeys" view="row" adds="why the machine must do the opposite, not the same" depth="quick"}
$E(M)$ halts if $H(M, M)$ says halts, and loops if it says loops. Does feeding $E$ to itself give a contradiction?

:::step{why="Try the answer “halts”."}
Then $E$ halts. $H$ was right.
:::

:::step{why="Try the answer “loops”."}
Then $E$ loops. $H$ was right again.
:::

:::answer
**No.** The proof needs the machine that does the opposite.
:::

:::machine{#fig-copycat spec="toc-10-ex-copycat" depth="quick"}
:::
::::

::::example{#ex-hello level="medium" title="A judge for printing" view="row" adds="the proof works for printing as well as for halting" depth="quick"}
Suppose $P(M, w)$ always tells correctly whether $M$ on $w$ ever prints `hello`. Show that $P$ cannot exist, with the same plan.

:::step{why="Build the program that disagrees."}
$D(M)$: if $P(M, M)$ says “prints”, stop without printing. If it says “does not”, print `hello`.
:::

:::step{why="Feed it to itself."}
$D$ on its own code prints `hello` exactly when $P$ says that it does not.
:::

:::answer
$P$ is wrong about $(D, D)$, so it **cannot exist**. The plan works for anything a program can do or not do.
:::

:::machine{#fig-hello spec="toc-10-ex-hello" depth="quick"}
:::
::::

::::example{#ex-refuses-self level="gate" title="Leaving out the bad case" view="row" adds="leaving out the bad case does not save the judge" depth="quick"}
$H’$ answers correctly for all pairs $(M, w)$ except when $w$ is the code of $M$ itself. There it says nothing. Can $H’$ exist?

:::step{why="Can we still ask about the pair (M, own code)?"}
Build $M’$: it erases its input, writes the code of $M$ and runs $M$. Now $M’$ on $\varepsilon$ does what $M$ does on its own code.
:::

:::step{why="Ask the allowed question."}
$\varepsilon$ is not the code of $M’$, so $H’(M’, \varepsilon)$ must answer. That decides the case we left out.
:::

:::answer
**No.** A hole in one place does not help: the same question can be asked in another way.
:::
::::

:::note{#note-1999-58 title="About GATE 1999" depth="quick"}
Its function FUNNY does not loop. It returns the opposite **value** instead. The plan is the same: feed FUNNY to itself, and its value must equal its own opposite.
:::
:::pyq{id="cse-1999-b-58-a" view="row" title="FUNNY, part one" tests="ex-halt,note-1999-58" depth="quick"}
:::
:::pyq{id="cse-1999-b-58-b" view="row" title="FUNNY, part two" tests="ex-halt,note-1999-58" depth="quick"}
:::
:::practice{id="nx-toc-10-02-q01" view="row" title="A judge that may stay silent" depth="quick"}
:::

## “Loops for ever” is not even RE

**Spot it:** the opposite question: “does $M$ loop on $w$?”, “never halts”, “is it partially decidable?”

If a problem and its complement are both RE, run the two recognisers **in turns**. One of them must
say yes, so the problem is decidable.

:::machine{#fig-turns spec="toc-10-turns" depth="quick"}
:::

**Rule:** RE but undecidable means that the complement is **not RE**.

::::example{#ex-loops level="gate" title="Place the complement" depth="quick"}
$X$ = “$M$ loops on $w$”. Is $X$ recursive, RE or neither?

:::step{why="A recursive set has a recursive complement: swap yes and no."}
If $X$ were recursive, halting would be too. So $X$ is undecidable.
:::

:::step{why="Halting is RE. Test whether X can be RE as well."}
If $X$ were RE, both sides would be RE, and halting would be decidable again.
:::

:::answer
$X$ is **not RE**.
:::
::::

:::trick{#trick-yes-event title="What would you see?" depth="quick"}
Watch the run. If yes is **something that happens**, the problem is RE. If yes means that something **never** happens, it is not.

- **Works when:** the thing that happens is as hard to predict as halting, and nothing limits time or memory.
- **Fails when:** there is a limit. “Never halts within 100 steps” also says never, and is decidable.
- **Example:** “$M$ on $w$ prints 1” is RE. “$M$ on $w$ never prints 1” is not RE.
:::
::::example{#ex-never-prints level="easy" title="Never prints a 1" view="row" adds="“never” is the complement of an event" depth="quick"}
“$M$ on $w$ prints a 1 at some time” is undecidable. Is “$M$ on $w$ never prints a 1” RE?

:::step{why="Place the positive question."}
Run $M$ and watch: a 1 is seen when it is printed. So it is RE.
:::

:::step{why="If its complement were RE too, it would be decidable."}
It is not decidable.
:::

:::answer
**Not RE.**
:::

:::machine{#fig-never-prints spec="toc-10-ex-never-prints" depth="quick"}
:::
::::

::::example{#ex-not-re-side level="medium" title="Starting from the bad side" view="row" adds="what the complement can be when a language is not RE" depth="quick"}
All you know is that $L$ is not RE. What can $\overline{L}$ be: recursive, RE but not recursive, or not RE?

:::step{why="Test recursive."}
A recursive complement would make $L$ recursive, and then RE. Impossible.
:::

:::step{why="Test the other two with examples."}
$L$ = “loops on $w$”: the complement is RE. $L$ = “halts on every input”: the complement is not RE either.
:::

:::answer
**RE but not recursive, or not RE.** Being not RE on one side says nothing more about the other.
:::
::::

::::example{#ex-loop-in-8 level="gate" title="Loops, inside 8 cells" view="row" adds="with a fence on the tape even “loops” can be decided" depth="quick"}
$M$ has 5 states and 3 tape symbols, and never leaves 8 given cells. Is “$M$ loops on $w$” decidable? After how many steps can you be sure?

:::step{why="Count the configurations."}
State, head place and contents: $5 \cdot 8 \cdot 3^8 = 262440$.
:::

:::step{why="A repeated configuration means a loop."}
If $M$ is still running after 262440 steps, some configuration came twice.
:::

:::answer
**Decidable**, after 262440 steps. “Loops” is only hard when memory has no limit.
:::

:::machine{#fig-loop-in-8 spec="toc-10-ex-loop-in-8" depth="quick"}
:::
::::

:::pyq{id="cse-2001-b-55-a" view="row" title="Problem X, part one" tests="ex-loops" depth="quick"}
:::
:::pyq{id="cse-2001-b-55-b" view="row" title="Problem X, part two" tests="ex-loops,fig-turns" depth="quick"}
:::
:::practice{id="nx-toc-10-02-q02" view="row" title="Sort four sets of pairs" depth="quick"}
:::
:::practice{id="nx-toc-10-02-q03" view="row" title="How long the pair must run" depth="quick"}
:::

## Which language features make halting hard?

**Spot it:** a list of constructs, and “which must be left out so that termination can be decided?”

A program can run for ever only if some line can run without a limit. Go through the constructs and
ask that of each one.

:::machine{#fig-features spec="toc-10-features" depth="quick"}
:::

**Rule:** remove unbounded loops, backward jumps and recursion. What is left always ends.

::::example{#ex-features level="easy" title="A small language" depth="quick"}
A language has assignment, if, forward goto and while. What must go?

:::step{why="Ask of each: can it make a line run again and again without a limit?"}
Assignment and if run once. A forward goto only skips. A while can go round for ever.
:::

:::answer
Only **while**.
:::
::::

:::trick{#trick-safe-out title="Cross out the options with a safe construct" depth="quick"}
Assignment, `if`, a fixed `for`, forward goto and calls without recursion are harmless. An option that removes one of them is not the answer.

- **Works when:** the question asks what **must** go, and each option is a list of constructs.
- **Fails when:** it asks what is **enough** to remove. Removing a harmless construct as well still leaves a language that always ends.
- **Example:** (if, while), (while, recursion), (for, recursion): only the middle one is left.
:::
::::example{#ex-loop-variable level="easy" title="A for loop that never ends" view="row" adds="a for loop is dangerous when the body changes its variable" depth="quick"}
`for i = 1 to 10 { i = i − 1 }`. The language lets the body change i. Does every program end?

:::step{why="Follow the loop variable."}
i starts at 1, becomes 0, then the loop adds 1. It is 1 again.
:::

:::step{why="What went wrong?"}
The number of rounds is no longer fixed before the loop starts.
:::

:::answer
**No.** A `for` is safe only when the body cannot change its variable or its limit.
:::

:::machine{#fig-loop-variable spec="toc-10-ex-loop-variable" depth="quick"}
:::
::::

::::example{#ex-ten-values level="medium" title="while with small variables" view="row" adds="finite memory beats unlimited loops" depth="quick"}
A program has 20 lines, `while` loops and three variables that hold a digit from 0 to 9. There is no other memory. Is halting decidable?

:::step{why="Count the configurations."}
20 lines and $10^3$ values: $20000$.
:::

:::step{why="Run and count."}
A program still running after 20000 steps has repeated a configuration, and will never stop.
:::

:::answer
**Decidable**, in spite of the `while`. The danger is unlimited memory together with unlimited loops.
:::
::::

::::example{#ex-total-language level="gate" title="What a safe language cannot do" view="row" adds="a language that always ends cannot compute everything" depth="quick"}
In language $S$ every program ends. Can every computable function that always gives an answer be written in $S$?

:::step{why="List the programs of S that read a number: P₀, P₁, P₂ and so on."}
Programs are strings, so there is such a list.
:::

:::step{why="Use the diagonal."}
$f(n) = P_n(n) + 1$. Every $P_n$ ends, so $f$ can be computed and always gives an answer.
:::

:::step{why="Is f in the list?"}
$f$ differs from $P_n$ at the input $n$. So no program of $S$ computes it.
:::

:::answer
**No.** A language that cannot loop always misses some function. That is the price of safety.
:::

:::machine{#fig-total-language spec="toc-10-ex-total-language" depth="quick"}
:::
::::

:::trap{#trap-memory title="Finite memory changes the answer" depth="quick"}
With a fixed number of bits a program has finitely many configurations. If one repeats, the program loops. So halting is decidable for it, whatever its loops are.
:::
:::pyq{id="cse-1999-a-30" view="row" title="Eight constructs" tests="ex-features" depth="quick"}
:::
:::practice{id="nx-toc-10-02-q04" view="row" title="Pick the safe language" depth="quick"}
:::
:::practice{id="nx-toc-10-02-q05" view="row" title="Five lines and three bits" depth="quick"}
:::

## Now you be the judge

:::machine{#try-judge spec="toc-10-try-judge" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Halting is RE and not recursive.
- The proof: build $D$ that does the opposite of what $H$ says about it.
- “Loops on $w$” is not RE.
- A set and its complement both RE: the set is recursive.
- Bounded loops, forward jumps and calls without recursion always end.
- A fixed amount of memory makes halting decidable: look for a repeated configuration.
:::

Next: [reductions](lesson:reductions), which carry this result to other problems.
