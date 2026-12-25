---
id: rice
subject: toc
chapter: undecidability
title: "Rice’s theorem and the step-limit trap"
order: 4
prerequisites: [reductions]
pyq_topics: [toc/tm, toc/turing]
est_minutes: 45
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, machine and answer is worked out by _checks/toc/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (toc/tm, toc/turing); every key derived again in _checks/toc/ch10_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 5.1 and problem 5.28."
updated: "2026-12-22"
---

You get a sealed device with a slot. You put in a question, and sometimes a light goes on. You want to know: “will it say yes to **anything** at all?” or “does it say yes to 101?” You may study its wiring as long as you like.

In the early 1950s Henry Rice proved: about what such a device **does**, no such question can be answered for all devices.

:::why{#why-rice-lesson}
- **The problem:** GATE asks about ever new properties of machines. “Is the language empty?”, “is it finite?”, “does it contain 101?”
- **The obvious way:** one reduction from halting for each.
- **Where it hurts:** all of these proofs look the same. Only the last line changes.
- **The idea:** write this one proof for **all** properties at once. Then only two questions are left: is it about the language, and can a yes be seen?
:::

:::viz{#story-device-viz spec="toc-10-story-device" mode="animate"}
:::

:::terms{#terms-rice}
- **$L(M)$:** all strings to which M says yes. It is what M does, not how.
- **Property of the language:** two machines with the same language always get the same answer.
- **Property of the machine:** it is about the wiring, such as the number of states or steps.
- **Nontrivial:** some machines have it and others do not. If all have it, or none, there is nothing to find out.
- **To verify a yes:** to see it after a finite time.
:::

:::world{#world-rice}
- **Marking programs:** “does this solution always give the right result?” is a question about what a program does. So no perfect automatic check exists, and judges use test cases.
- **Counting lines** or looking for a forbidden word is about the text. Any tool can do that.
- **Compilers** cannot always tell whether two functions do the same.
:::

## The two questions

**Try both on two sentences:** “M says yes to `101`” and “M has 5 states”. Add a useless state to M. The first answer stays the same, the second changes. So only the first is about the language.

Underline the condition. If two machines with the **same language** always get the same answer, it is
about $L(M)$. If they can differ, it is about the machine: its steps, states or tape.

- About $L(M)$: Rice’s theorem says undecidable. One question is left: is it RE?
- About a limited number of steps: run it and look. Decidable.

## A property of the language: undecidable, and is it RE?

**Picture it:** a pond. “There is a fish in it” is proved as soon as you see one. “There is no fish in it” is never proved by looking, however long you stand there.

**Spot it:** $L(M)$ is empty, is finite, is regular, contains a given string, has at least 21 members.

**Rice’s theorem:** every **nontrivial** property of $L(M)$ is undecidable. Nontrivial means that some Turing
machines have it and others do not.

:::machine{#fig-sort spec="toc-10-rice-sort" depth="quick"}
:::

**Rule:** RE only if a finite run can prove yes. “Contains” and “at least” can. “Empty”, “finite”,
“infinite”, “regular”, “equal” and “all strings” cannot.

::::example{#ex-rice level="gate" title="Three conditions" depth="quick"}
Place each: $L(M)$ contains `101`; $L(M)$ is finite; $M$ has 5 states.

:::step{why="Rice’s theorem speaks only about properties of the language, never about the machine itself."}
The first two are about $L(M)$, and some machines have them while others do not. Undecidable. The third is about the machine: count.
:::

:::step{why="An undecidable property is RE when every yes shows up in a finite run."}
`101` accepted: yes, by running $M$ on it. Finite: no run can show that nothing more will come.
:::

:::answer
**RE only**, **not RE**, and **decidable**.
:::
::::

:::trick{#trick-empty title="Test the empty language" depth="quick"}
Ask whether $\emptyset$ has the property. If it does, and some other RE language does not, the set of machines is **not RE**. No further work.

- **Works when:** the condition is about $L(M)$ only.
- **Fails when:** you turn it round. $\emptyset$ does not have “$L(M)$ is infinite”, and that set is not RE either.
- **Example:** “$L(M)$ is finite”, “is regular”, “has at most 3 strings”: $\emptyset$ has each, so none is RE.
:::
:::trick{#trick-spare-state title="Add a useless state" depth="quick"}
Add states that are never used, or a few wasted steps. If the answer can change, the condition is about the **machine**, and Rice says nothing.

- **Works when:** you use it only to rule Rice out.
- **Fails when:** you conclude “decidable” from it. “$M$ halts on $\varepsilon$” is not about the language, and it is undecidable all the same.
- **Example:** “$M$ has at least 5 states” changes. Rice is out, and here you just count.
:::
::::example{#ex-nontrivial level="easy" title="Which are nontrivial?" view="row" adds="properties that every machine has" depth="quick"}
(a) $L(M)$ is RE. (b) $L(M)$ has a string of even length. (c) $L(M)$ is a subset of $\Sigma^*$. To which does Rice apply?

:::step{why="Rice’s theorem needs a property that some machines have and others do not."}
(b) A machine that accepts everything has it. One that accepts nothing does not.
:::

:::step{why="When every machine has the property, the answer is always yes, so Rice’s theorem does not apply."}
(a) and (c) hold for every Turing machine.
:::

:::answer
Only **(b)**: undecidable. (a) and (c) are decidable, because the answer is always yes.
:::
::::

::::example{#ex-exactly level="medium" title="Exactly this language" view="row" adds="“exactly” is a contains and a nothing-else" depth="quick"}
Is $\{\langle M\rangle : L(M) = \{01\}\}$ RE? Is its complement RE?

:::step{why="A yes that a longer run can take away is never confirmed by a finite run."}
A machine that accepts `01` may accept one more string later. No finite run rules that out. Not RE.
:::

:::step{why="If the empty language has a property and some RE language does not, the property is not RE."}
$\emptyset$ is different from $\{01\}$, but another RE language, $\{01\}$, is not. Not RE.
:::

:::answer
**Neither** is RE. “Exactly” is two questions in one: contains `01`, and nothing else.
:::

:::machine{#fig-exactly spec="toc-10-ex-exactly" depth="quick"}
:::
::::

::::example{#ex-common-string level="medium" title="Two machines" view="row" adds="a question about two machines" depth="quick"}
“$L(M_1) \cap L(M_2) \ne \emptyset$”: recursive, RE only, or not RE?

:::step{why="Fixing one of the two machines leaves a question about the language of a single machine."}
Let $M_2$ accept everything. Then it asks whether $L(M_1)$ is non-empty: undecidable by Rice.
:::

:::step{why="One common string is enough for a yes, and a finite run can find it."}
Run both machines on all strings in turns. A common string is found if there is one.
:::

:::answer
**RE only.**
:::
::::

::::example{#ex-at-most level="gate" title="At most, at least" view="row" adds="at most and at least are complements" depth="quick"}
Place “$L(M)$ has at most 3 strings” and “$L(M)$ has at least 4 strings”.

:::step{why="Some machines have each property and others do not, so Rice’s theorem applies."}
Both are undecidable, by Rice.
:::

:::step{why="Four accepted strings can be seen in a finite run, and “at most 3” can never be confirmed."}
At least 4: run $M$ on all strings in turns until four are accepted. RE.
:::

:::step{why="A language is recursive as soon as it and its complement are both RE."}
Otherwise both would be decidable. Or use $\emptyset$: it has at most 3 strings.
:::

:::answer
At most 3: **not RE**. At least 4: **RE only**.
:::

:::machine{#fig-at-most spec="toc-10-ex-at-most" depth="quick"}
:::
::::

:::pyq{id="cse-2022-cs-36" view="row" title="Four questions about machines" tests="ex-rice,trick-limit" depth="quick"}
:::
:::pyq{id="cse-2020-cs-26" view="row" title="L1 to L4" tests="ex-rice,trick-limit" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-35" view="row" title="A string of one given length" tests="fig-sort" depth="quick"}
:::
:::practice{id="nx-toc-10-04-q01" view="row" title="Does Rice apply?" depth="quick"}
:::
:::practice{id="nx-toc-10-04-q02" view="row" title="How many are RE?" depth="quick"}
:::

## A property of the first k steps: decidable

**Picture it:** a guest will stay for five minutes at most. In that time they can look at no more than the first few pages of your book. How thick it is does not matter.

**Spot it:** a number next to “steps”: “takes at least 2016 steps on some input”.

In $k$ steps the head reads at most $k$ cells. So $M$ cannot tell a long input from its first $k$
symbols, and **finitely many inputs stand for all of them**. Run each for $k$ steps.

:::machine{#fig-limit spec="toc-10-step-limit" depth="quick"}
:::

**Rule:** “on some input” and “on all inputs” are both decidable when the number of steps is fixed.

::::example{#ex-limit level="medium" title="How many inputs?" depth="quick"}
Over $\{0,1\}$, does $M$ make at least 3 steps on every input?

:::step{why="Only the first 3 cells can matter."}
Try every string of length 0, 1, 2 and 3.
:::

:::step{why="In 3 steps M reads at most 3 symbols, so inputs of length 0 to 3 stand for all others."}
$1 + 2 + 4 + 8 = 15$ runs, each stopped after 3 steps.
:::

:::answer
15 short runs answer it: **decidable**.
:::
::::

:::trick{#trick-limit title="Look for a limit on steps or cells" depth="quick"}
Find a number that stops the clock or fences the tape. If there is one, answer **decidable** and go on.

- **Works when:** the number limits the steps of $M$ or the cells it uses.
- **Fails when:** the number counts something else. “$L(M)$ has at least 21 members” has a number, but no limit on the run: undecidable.
- **Example:** “Reaches $q$ in exactly 100 steps” and “uses at most 50 cells” are decidable. “Accepts $\varepsilon$” is not.
:::
::::example{#ex-cube-steps level="easy" title="A limit that grows" view="row" adds="a limit may depend on the input" depth="quick"}
Is “$M$ halts on $w$ within $|w|^3$ steps” decidable?

:::step{why="A limit makes the question decidable only if it can be computed before the run."}
Compute $|w|^3$ first.
:::

:::step{why="A run with a known limit always ends, so its result can be read off."}
Run $M$ for that many steps, and look.
:::

:::answer
**Decidable.** The limit need not be a constant, but you must know it in advance.
:::
::::

::::example{#ex-three-cells level="medium" title="A fence on the tape" view="row" adds="a limit on cells instead of steps" depth="quick"}
$M$ has 4 states and 2 tape symbols. Is “started on the blank tape, $M$ stays inside 3 given cells” decidable?

:::step{why="Inside a fixed stretch of tape only finitely many configurations are possible."}
Count the configurations: $4 \cdot 3 \cdot 2^3 = 96$.
:::

:::step{why="A run of 96 steps passes through 97 configurations, so one of them has come twice."}
Run 96 steps. Either $M$ leaves the cells, or it stops, or a configuration has come twice and it stays inside for ever.
:::

:::answer
**Decidable.** A limit on cells works like a limit on steps.
:::

:::machine{#fig-three-cells spec="toc-10-ex-three-cells" depth="quick"}
:::
::::

::::example{#ex-some-k level="gate" title="Ten steps, or some number of steps" view="row" adds="“some number of steps” is not a limit" depth="quick"}
(a) $M$ halts on every input within 10 steps. (b) There is a number $k$ such that $M$ halts on every input within $k$ steps. Decidable?

:::step{why="In 10 steps the head cannot get past the 11th cell, so finitely many inputs are enough."}
Run every input of length up to 11 for 10 steps. Longer ones look the same to $M$ for that long.
:::

:::step{why="The value of k is not given, but each single value can be tested in finite time."}
Try $k = 1, 2, 3, \dots$ Each is decidable, as in (a). If some $k$ works, we find it. So (b) is RE.
:::

:::step{why="If halting reduces to (b), then (b) is undecidable."}
Let $N$ leave its input alone and run $M$ on $w$ beside it. $N$ takes the same time on every input: some $k$, or for ever.
:::

:::answer
(a) is **decidable**. (b) is **undecidable but RE**: nobody told you the limit.
:::

:::machine{#fig-some-k spec="toc-10-ex-some-k" depth="quick"}
:::
::::

:::trap{#trap-length title="Length 50 is not 50 steps" depth="quick"}
“Accepts some string **of length 50**” has no limit on steps: undecidable. “Accepts some string **within 50 steps**” has one: decidable.
:::
:::pyq{id="cse-2021-1-cs-39" view="row" title="More than 2021 steps" tests="ex-limit,trick-limit" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-44" view="row" title="At least 2016 steps" tests="ex-limit,trick-limit" depth="quick"}
:::
:::practice{id="nx-toc-10-04-q03" view="row" title="Which ones have a limit?" depth="quick"}
:::
:::practice{id="nx-toc-10-04-q04" view="row" title="Count the runs" depth="quick"}
:::
:::practice{id="nx-toc-10-04-q05" view="row" title="Two conditions with the number 50" depth="quick"}
:::

## Sort six yourself

:::machine{#try-rice spec="toc-10-try-rice" depth="quick"}
:::

::::proof{#why-rice of="Rice’s theorem" depth="deep"}
Let $P$ be a property of RE languages that some have and some do not. Say $\emptyset$ does not have
it; otherwise use the opposite property. Pick a machine $T$ whose language has $P$.

From $\langle M, w\rangle$ build $N$: on input $x$, run $M$ on $w$. If it stops, run $T$ on $x$ and do
what $T$ does.

If $M$ halts on $w$, then $L(N) = L(T)$, which has $P$. If $M$ loops, then $L(N) = \emptyset$, which
does not. So a decider for $P$ would decide halting.
::::

:::summary{#summary title="On one screen" depth="quick"}
- Same language, different answers possible: it is about the machine, and Rice says nothing.
- About $L(M)$ and nontrivial (true for some, false for others): undecidable.
- Then RE only if a finite run can prove yes: “contains”, “at least”.
- Empty, finite, infinite, regular, equal, all strings: not RE.
- A fixed number of steps: decidable, for some input and for all inputs.
- A fixed number of tape cells: decidable, because configurations repeat.
:::

Next: [the full table](lesson:decision-table), with grammars and finite automata beside Turing machines.
