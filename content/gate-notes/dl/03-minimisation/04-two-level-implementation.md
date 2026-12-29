---
id: two-level-implementation
subject: dl
chapter: minimisation
title: "From minimal forms to gates: cost, NAND/NOR, hazards"
order: 4
prerequisites: [prime-implicants, universal-gates]
pyq_topics: [dl/minimization, dl/gates]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and diagrams; every literal count, gate count, hazard and shared cover is checked in content/gate-notes/_checks/dl/l3_04_two_level.py (exhaustive gate search, adjacent-pair hazard check, multi-output search)."
  - "Coverage checklist only (internal digests, never copied): set B pp. 117–118 and 129, set C pp. 259 and 276–278, set D p. 402, set E p. 407. Hazards are only summarised in the sets and are written here from textbooks."
  - "Facts checked against: M. Morris Mano, Digital Design (NAND and NOR implementation, hazards); S. H. Unger, Asynchronous Sequential Switching Circuits (static hazards and the consensus cover)."
  - "PYQs: src/gate/questions.json (cse-2003-cs-45, cse-2006-cs-38, cse-2017-1-cs-21, cse-2019-cs-50); keys re-derived in l3_04_two_level.py. cse-2006-cs-38 is corrected through src/gate/fixes/cse-2006.json (see _errata/dl.md)."
updated: "2026-10-18"
---

A gate must be guarded day and night. Two guards are the cheapest plan: one until 8:00, the other from
8:00. On paper nothing is missing. But the day guard needs a minute to walk to the gate, and for that
minute **nobody is there**. The cheapest plan was correct, and still it had a hole.

Circuits have the same trouble. So far you made expressions as short as possible. Now you build them,
count what they cost, and find out when the shortest one is not the one you want.

:::why{#why-two-level title="Why the short form is not the end" depth="quick"}
- **The problem:** You have the minimal expression $AB + A'C$. It has to become real gates, from the parts you have, and it must behave.
- **The obvious way:** Draw one AND per term, one OR at the end, and stop thinking.
- **Where it hurts:** The parts may be NANDs only. The 0s might have given a cheaper circuit. And when $A$ changes, one term lets go before the other takes hold, so the output can dip for a moment.
- **The idea:** Count the cost of both forms, move bubbles to fit the parts, and add one overlapping term wherever two terms hand over.
:::

:::viz{#world-guards spec="world-guards-at-shift-change" mode="animate" depth="standard"}
:::

:::terms{#terms-two-level depth="quick"}
- **Two-level circuit:** a row of gates that feeds one final gate.
- **Literal count:** how many variable letters the expression uses. It is the number of input wires.
- **Fan-in:** how many inputs one gate has.
- **Static hazard:** the output should stay the same, but may flicker once while an input changes.
- **Consensus term:** the extra term that covers a hand-over. For $AB + A'C$ it is $BC$.
:::

By the end of this lesson you can:

- compare an SOP and a POS by literals and gates, and count the fewest 2-input NANDs or NORs;
- find a hazard on the map, as two touching 1s with no loop in common, and remove it;
- share a term between two outputs, so that both become cheaper together.

## Where this fits

[Lesson 2](lesson:prime-implicants) produced minimal covers; [Chapter 2, Lesson 5](lesson:universal-gates)
showed that NAND and NOR are universal. Here the two meet. GATE asks for literal counts (2003),
minimum NOR-gate counts (2017, 2019) and hazard-free covers (2006).

:::table{#radar title="GATE radar: cost, NAND/NOR and hazards" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 4 (2003, 2006, 2017, 2019) |
| Marks | 1 one-mark, 3 two-mark |
| Pattern 1 | Minimum literal counts of SOP and POS from a map with don't-cares: 2003 |
| Pattern 2 | Fewest 2-input NOR gates, complements available: 2017, 2019 |
| Pattern 3 | Which cube cover is free of static hazards: 2006 |
| What examiners test | That SOP and POS minima can differ, that complemented inputs are free, that a single literal or a single gate may suffice, and that every adjacent pair of 1s must share a cube for a hazard-free cover |
:::

## What does a circuit cost?

:::intuition{#what-cost title="Wires and boxes" depth="standard"}
A two-level circuit is a row of AND gates feeding one OR gate (or ORs feeding an AND). Every
literal is a wire into an AND gate; every term is one AND gate and one wire into the OR gate. So
fewer literals means fewer wires, and fewer terms means fewer gates.

A one-literal term needs no AND gate at all: the input wire goes straight to the OR. Minimisation
is simply buying the fewest boxes and wires that still compute $f$.
:::

:::definition{#cost-measures term="Cost measures" depth="standard"}
- **Literal count:** the number of literal occurrences in the expression ($xy + xz'$ has 4). GATE 2003
  defines exactly this.
- **Term count:** the number of product (or sum) terms.
- **Gate count / gate inputs:** for a two-level AND–OR circuit, one AND gate per term with at least two
  literals plus one OR gate (if there are at least two terms); gate inputs = literals in the AND gates +
  terms entering the OR gate.

"Minimal" in this chapter means fewest literals, then fewest terms. The measures usually agree; when
they do not, a question will say which one counts.
:::

:::theorem{#sop-vs-pos name="SOP and POS minima can differ" depth="standard"}
The minimal POS literal count of $f$ equals the minimal SOP literal count of $f'$ (with the same
don't-cares). In general this differs from the minimal SOP literal count of $f$, in either direction.
:::

:::proof{#proof-sop-vs-pos of="the SOP/POS cost relation" depth="standard"}
**Idea first:** a POS of $f$ is De Morgan's image of an SOP of $f'$, literal for literal.

A POS $\prod_i (\ell_{i1} + \dots)$ of $f$ is the complement of the SOP $\sum_i \ell_{i1}' \cdots$ of $f'$, and
the two have the same number of literals. So the cheapest POS of $f$ and the cheapest SOP of $f'$ cost the
same. The 1s and 0s of $f$ form different patterns on the map, so nothing forces their cheapest covers to
cost the same: $A' + BC$ (3 literals) has POS $(A' + B)(A' + C)$ (4 literals), while $D(A' + C')$ (3) has
SOP $A'D + C'D$ (4).
:::

:::definition{#min-literal-count term="Method: minimum literal counts" depth="standard"}
1. SOP: loop the 1s (Xs as helpers) for a minimal cover; add its literals.
2. POS: loop the 0s (Xs as helpers, chosen independently of step 1); add the literals of the sum terms.
3. Report each count; do not make the POS agree with the SOP on the don't-cares.
:::

:::trap{#trap-dc-shared title="Reusing the SOP's don't-care choices for the POS" depth="standard"}
After finding the SOP, students often fix the Xs to the values the SOP used and then derive the
POS of that completed function. That POS can cost more: the POS is allowed to choose the Xs
again.

In the GATE-level example below the SOP sets $X_1 = 1$; with that choice frozen the best POS is
$(B + D)(A + B' + C)$, 5 literals, instead of the true minimum 4, so the student answers "POS 5".

In GATE 2003 it depends on which minimal SOP you froze: one leaves the POS at 9, the other
($\dots + xy\overline{z}$, with $X_{13} = 1$) pushes it to the wrong value 10.
:::

### Worked examples: literal counts

::::example{#ex-lit-easy level="easy" title="SOP versus POS for a 3-variable function" depth="quick"}
Compare the minimal SOP and POS literal counts of $f(A, B, C) = \Sigma m(0, 1, 2, 3, 7)$.

:::step{why="A quad keeps only one of three literals, so the full row is the cheapest possible loop; the leftover 1 takes its biggest pair."}
SOP: row $A = 0$ is a quad ($A'$); $m_7$ pairs with $m_3$ ($BC$). $f = A' + BC$: 3 literals.
:::

:::step{why="The POS comes from looping the 0s; three 0s in an L-shape cannot form one quad, so two pairs are needed."}
The 0s are $m_4, m_5, m_6$: $m_4, m_5$ give $(A' + B)$; $m_4, m_6$ give $(A' + C)$. $f = (A' + B)(A' + C)$: 4 literals.
:::

:::answer
SOP 3, POS 4. (Distributivity confirms it: $(A' + B)(A' + C) = A' + BC$.)
:::
::::

::::example{#ex-lit-medium level="medium" title="Don't-cares make the POS cheaper" depth="standard"}
Find the minimal literal counts of $f = \Sigma m(1, 3, 5, 7, 9) + d(6, 12, 13)$.

:::step{why="Xs are used only where they enlarge a loop; m9's best loop needs X13."}
SOP: $A'D$ covers 1, 3, 5, 7; $m_9$ joins $m_1, m_5$ and $X_{13}$ in $C'D$. $f = A'D + C'D$: 4 literals.
:::

:::step{why="The POS chooses the Xs for itself: here X6 and X12 complete an octet of 0s, which an SOP never uses."}
With $X_6$ and $X_{12}$ the whole $D = 0$ half is an octet of 0s, $(D)$; $m_{10}, m_{11}, m_{14}, m_{15}$ give $(A' + C')$.
$f = D(A' + C')$: 3 literals.
:::

:::answer
SOP 4, POS 3.
:::
::::

::::example{#ex-lit-gate level="gate" title="A 2003-style pair of literal counts" depth="standard"}
For $f = \Sigma m(3, 6, 7, 9, 11, 12, 13, 14, 15) + d(0, 1)$, find the minimum literal counts of the POS
and the SOP.

:::step{why="Cover the 1s with the fewest 2-literal quads; each 1 that lies in only one useful quad forces it."}
$B'D$ (1, 3, 9, 11 with $X_1$) takes $m_3$ and $m_9$ at once ($CD$ would also hold $m_3$, but $m_9$ would then need
another term); $m_6$ needs $BC$ (6, 7, 14, 15); $m_{12}$ needs $AB$. SOP: $B'D + BC + AB$: 6 literals.
:::

:::step{why="Loop the 0s, choosing the Xs again: here both Xs are better as 0s."}
The 0s are 2, 4, 5, 8, 10: $m_2, m_8, m_{10}$ with $X_0$ give the quad $(B + D)$; $m_4, m_5$ with $X_0, X_1$ give
$(A + C)$. POS: $(A + C)(B + D)$: 4 literals.
:::

:::answer
(POS, SOP) = (4, 6). Note that the POS uses X1 as a 0 inside $(A + C)$, while the SOP uses X1 as a 1 inside $B'D$.
:::
::::

::::example{#ex-lit-edge level="gate" title="Edge case: equal counts, different functions" depth="standard"}
For $f(A, B, C) = \Sigma m(1, 2, 4, 5, 6) + d(7)$, compare the minimal SOP and POS.

:::step{why="SOP: X7 makes row A = 1 a quad (A); m1 needs B′C, m2 needs BC′."}
$A + B'C + BC'$: 5 literals, with X7 = 1.
:::

:::step{why="POS: 0s at m0 and m3; m3 pairs with X7 into (B′ + C′); m0 stands alone, (A + B + C)."}
$(A + B + C)(B' + C')$: 5 literals, with X7 = 0.
:::

:::answer
Both cost 5 literals, yet they are different functions on row 7. Each is a correct minimal answer for its
own form.
:::
::::

:::note{#recap-cost title="Recap" depth="quick"}
Count literals (or gate inputs). POS cost of $f$ = SOP cost of $f'$; it can be higher or lower than the SOP
cost of $f$. With don't-cares, SOP and POS choose the Xs independently.
:::

:::world{#world-two-level depth="quick"}
- **Programmable logic arrays:** these chips have one row of ANDs and one row of ORs, and every OR can use any AND. A shared term is paid for once.
- **Wires that count or reset:** a flicker on a counter's clock wire counts one too many. A flicker on a reset wire clears what you wanted to keep. Such wires need hazard-free logic.
- **When a hazard is harmless:** in most of a processor, results are read only at the clock tick, after everything has settled. There designers keep the cheap form and do not add the extra term.
:::

## Two-level NAND and NOR circuits

:::intuition{#nand-intuition title="Two bubbles cancel" depth="standard"}
Factories prefer one kind of gate, and NAND (or NOR) can do everything. Take an AND–OR circuit
and draw two inversion bubbles on every wire between the levels: nothing changes, because two
inversions cancel.

But now each AND carries a bubble at its output (a NAND), and the OR has bubbles at its inputs,
which by De Morgan is also a NAND. The minimal SOP you looped on the map is, gate for gate, a
NAND–NAND circuit.
:::

:::theorem{#nand-nand-min name="AND–OR = NAND–NAND, OR–AND = NOR–NOR" depth="standard"}
Every SOP $T_1 + \dots + T_k$ (each $T_i$ a product) is computed by NAND gates for the terms feeding one
NAND gate: $f = \overline{\overline{T_1}\cdots\overline{T_k}}$. Dually, every POS is computed by NOR gates
for the sums feeding one NOR gate.
:::

:::proof{#proof-nand-nand-min of="the two-level NAND/NOR forms" depth="standard"}
**Idea first:** two inversions on a wire cancel, and De Morgan turns a bubbled-input OR into a NAND.

De Morgan: $\overline{\overline{T_1}\,\overline{T_2}\cdots\overline{T_k}} = T_1 + T_2 + \dots + T_k$. Each
$\overline{T_i}$ is a NAND of $T_i$'s literals, and the outer complement of a product is one more NAND. For
POS: $\overline{\overline{S_1} + \dots + \overline{S_k}} = S_1 \cdots S_k$, with each $\overline{S_i}$ a NOR.
:::

:::definition{#nor-nor-min term="Which form for which gate" depth="standard"}
- **NAND–NAND** comes from a **minimal SOP**: one NAND per term (with at least two literals) plus one
  output NAND.
- **NOR–NOR** comes from a **minimal POS**: one NOR per sum term (with at least two literals) plus one output
  NOR; a single-literal factor enters the output NOR complemented.
- A **single-literal term** needs no first-level gate, but it must enter the output gate **complemented**
  (the output NAND expects $\overline{T_i}$). With complements available that is free; without them it costs an
  inverter.
:::

:::definition{#complements-available term="When complemented inputs are available" depth="quick"}
GATE often says "inputs and their complements are available". Then $A'$ is a free wire, inverters on
inputs cost nothing, and every literal is equally cheap. Without that sentence, an inverter on an input is
a gate and must be counted.
:::

:::viz{#nand-viz spec="nand-nand-from-kmap" mode="animate" depth="standard"}
:::

**Try it: the same map, four circuits.** Change the form and compare the gates and the transistors. A gate is counted with all that is inside it.

:::machine{#fig-levels spec="dl-03-levels" depth="quick"}
:::

- **AB + CD:** AND-OR and NAND-NAND have the same 3 gates in the same places. But an AND is a NAND with a NOT behind it, so 18 transistors become 12.
- **Go into an AND gate** of the first form and look for the NOT. The two that cancel each other are the ones you save.
- **Four 0 pairs:** here the 0s are cheaper. OR-AND takes 3 gates, and as NOR-NOR 12 transistors.
- **One 0 row:** $A'$ is a term alone. In NAND-NAND it enters the last gate as plain $A$, so even the inverter is gone.

:::definition{#min-gate-count term="Method: the fewest 2-input NAND or NOR gates" depth="standard"}
1. Find the minimal SOP (for NAND) or POS (for NOR); a two-level form gives an upper bound: one
   gate per two-literal term plus one output gate.

   With 2-input gates, wider terms cost more, because NAND is not associative: a 3-literal NAND
   term $\overline{xyz}$ needs NAND(AND($x$, $y$), $z$), and AND($x$, $y$) itself costs two
   NANDs, so the term costs 3 gates (and a 3-input output NAND costs 3 more in the same way).
2. Look for shortcuts: a single literal or a single gate ($\overline{A + B}$ is one NOR; $A'C = \text{NOR}(A, C')$
   with complements).
3. For a lower bound, use the two-gate theorem below (or an exhaustive search on small functions). The
   table was found by trying every circuit of 1, 2, 3, … gates and agrees with the theorem.

Without complements (each inverter costs a gate): XOR needs 4 NANDs or 5 NORs, XNOR 5 NANDs or 4 NORs
(Chapter 2).

| Function (complements free) | 2-input NAND | 2-input NOR |
|:--|:--|:--|
| $A'C$ | 2 | 1 |
| $AB + CD$ | 3 | 4 |
| $(A + B)(C + D)$ | 4 | 3 |
| $B \oplus D$ or $\overline{B \oplus D}$ | 3 | 3 |
| $AB + A'C$ | 3 | 3 |
:::

:::theorem{#two-gate-lemma name="What one or two 2-input NAND gates can compute" depth="standard"}
With every literal available, one 2-input NAND computes exactly the functions $\ell_1' + \ell_2'$, and two NANDs
compute, in addition, exactly $\ell_1 \ell_2$ and $\ell_1 \ell_2 + \ell_3$ (each $\ell$ a literal). Dually, one NOR computes
$\ell_1'\ell_2'$, and two NORs add exactly $\ell_1 + \ell_2$ and $(\ell_1 + \ell_2)\ell_3$.
:::

:::proof{#proof-two-gate-lemma of="the two-gate theorem" depth="standard"}
**Idea first:** with two gates, the output gate can only see literals and the first gate.

One gate: NAND($\ell_1$, $\ell_2$) $= \ell_1' + \ell_2'$. Two gates: let $G = $ NAND($\ell_1$, $\ell_2$) and let the second gate be the
output. If it ignores $G$ it is a one-gate function. If both its inputs are $G$, it gives $G' = \ell_1\ell_2$. If its
inputs are $G$ and a literal $\ell$, it gives $G' + \ell' = \ell_1\ell_2 + \ell_3$ with $\ell_3 = \ell'$. The NOR case is the dual.

**Use.** $AB + CD$, $AB + C'D$ and $B \oplus D$ are none of these forms (count minterms: the forms have 4, 8, 10 or 12
over four variables, or are a single literal or a constant; $AB + CD$ has 7, and the 8-minterm forms are single literals,
which $B \oplus D$ is not), so they need at least 3 NANDs, and the NAND–NAND circuits show 3 suffice.
:::

:::trap{#trap-literal-term title="Counting gates for a term that is a single literal" depth="quick"}
In $f = A + BC$ built NAND–NAND, the term $A$ needs no first-level NAND, but the output NAND needs $A'$,
not $A$. With complements available the count is 2 gates (NAND(B, C) and NAND(A′, NAND(B, C))); without
them it is 3. Writing "one gate per term plus one" gives 3 either way and is wrong in the first case.
:::

### Worked examples: NAND and NOR counts

::::example{#ex-gate-easy level="easy" title="NAND–NAND for a two-term SOP" depth="quick"}
How many 2-input NAND gates implement $f = AB + CD$?

:::step{why="Each 2-literal term becomes one NAND."}
NAND(A, B) and NAND(C, D).
:::

:::step{why="The output NAND of the two gives (AB)′′ + (CD)′′ = AB + CD by De Morgan."}
One output NAND.
:::

:::answer
3 gates; an exhaustive search confirms that 2 cannot do it.
:::
::::

::::example{#ex-gate-medium level="medium" title="NOR–NOR for a two-factor POS" depth="standard"}
How many 2-input NOR gates implement $f = (A + B)(C + D)$?

:::step{why="Each sum term becomes a NOR, giving its complement."}
NOR(A, B) $= \overline{A + B}$, NOR(C, D) $= \overline{C + D}$.
:::

:::step{why="A NOR of the two complements is the AND of the sums."}
$\overline{\overline{A + B} + \overline{C + D}} = (A + B)(C + D)$.
:::

:::answer
3 NOR gates (the same function needs 4 NAND gates).
:::
::::

::::example{#ex-gate-gate level="gate" title="XOR from 2-input NANDs with complements available" depth="standard"}
How many 2-input NAND gates compute $f = B \oplus D$ if $B'$ and $D'$ are available?

:::step{why="Minimal SOP: B′D + BD′ (the anti-diagonal pattern)."}
Two 2-literal terms.
:::

:::step{why="NAND–NAND: NAND(B′, D), NAND(B, D′), and a NAND of the two."}
3 gates.
:::

:::step{why="Two gates cannot work: the last gate would have to combine two signals that are each a single literal or one NAND of literals, and no such pair gives XOR (exhaustive search)."}
Lower bound 3.
:::

:::answer
3 NAND gates (without complements XOR needs 4, as Chapter 2 showed).
:::
::::

::::example{#ex-gate-edge level="gate" title="Edge case: a whole map in one gate" depth="standard"}
A map simplifies to $f = a'c$ (with don't-cares). How many 2-input NOR gates are needed if complements are
available?

:::step{why="De Morgan: a′c = (a + c′)′."}
$f = \text{NOR}(a, c')$.
:::

:::step{why="Zero gates would require f to be a single literal or a constant, and a′c is neither."}
So one gate is also the minimum.
:::

:::answer
1 NOR gate. Always simplify fully (using the don't-cares) before counting: GATE 2017 is exactly this.
:::
::::

:::note{#recap-gates title="Recap" depth="quick"}
Minimal SOP → NAND–NAND, minimal POS → NOR–NOR. Single-literal terms skip the first level but enter the
output gate complemented. With complements free, check for one-gate answers before counting.
:::

## Static hazards

:::intuition{#hazard-intuition title="A hand-over between two terms" depth="standard"}
Suppose $f$ stays 1 while one input changes, but the term that held $f$ at 1 before the change is
not the term that holds it afterwards. During the change one term switches off and the other
switches on.

Real gates have delays, so for a moment both can be off, and the output dips to 0 and comes back:
a **glitch**. If some single term is 1 both before and after, it holds $f$ up throughout and
nothing can dip.
:::

:::definition{#static-hazard-def term="Static hazards" depth="quick"}
A **static-1 hazard** is a possible momentary 0 on an output that should stay 1 while one input changes; a
**static-0 hazard** is a momentary 1 on an output that should stay 0. Two-level SOP (AND–OR) circuits can
have static-1 hazards; two-level POS (OR–AND) circuits static-0 hazards.
:::

:::theorem{#hazard-adjacent name="Hazard-free two-level SOP" depth="standard"}
For arbitrary gate and wire delays, a two-level AND–OR circuit for $f$ is free of static-1 hazards for every
single-input change if and only if **every pair of adjacent 1-cells** of $f$ lies together in at least one
product term of the cover.
:::

:::proof{#proof-hazard-adjacent of="the hazard criterion" depth="standard"}
**Idea first:** a term containing both cells does not involve the changing variable, so it stays 1.

Let the input change from cell $u$ to the adjacent cell $v$ (one variable $x$ flips), with $f(u) = f(v) = 1$.
If a term $T$ contains both $u$ and $v$, then $T$ does not depend on $x$ and keeps all its other literals, so
$T = 1$ throughout the change and the OR output stays 1 whatever the delays. If no term contains both, then
every term that is 1 at $u$ contains the literal of $x$ that $u$ satisfies (otherwise it would contain $v$
too), so all of them turn off when $x$ changes, and the terms that are 1 at $v$ turn on. If the turn-on is
slower (for example through an extra inverter), there is an interval where all terms are 0: for some
choice of delays the output glitches. (With fixed, known delays a split pair need not glitch, which is why
the criterion is stated for arbitrary delays.)
:::

:::definition{#hazard-fix term="The consensus fix" depth="standard"}
For each adjacent pair of 1-cells that no term shares, add a product term containing both: the
**consensus** of the two terms that cover them ($xy + x'z$ gets $yz$). The added term is redundant
logically (it is the consensus) but not electrically. On the map: add a loop bridging every boundary
between two loops where 1s touch.
:::

:::viz{#hazard-viz spec="hazard-glitch" mode="animate" depth="standard"}
:::

**Try it: see the dip, then close the gap.** B and C are 1, and A goes up and down. The red mark on the map shows where two groups only touch.

:::machine{#fig-flicker spec="dl-03-flicker" depth="quick"}
:::

- **A falls:** AB is off at once, but A'C has to wait for the inverter. For one gate time both are 0, and F dips.
- **A rises:** AB comes on before A'C goes off, so nothing is seen. In this model one direction is safe; with other delays it could be the other one.
- **Close the gap:** tap $m_3$ and $m_7$. The new group BC does not hear A at all, and F stays at 1.
- **Four inputs:** the lamp may flicker in two places, between $m_5$ and $m_7$ and between $m_1$ and $m_9$ (round the edge). One pair for each closes them.

:::definition{#static-0 term="Static-0 hazards in POS circuits" depth="standard"}
Dually, a two-level OR–AND circuit is free of static-0 hazards iff every pair of adjacent 0-cells lies in
one sum term. The fix is the dual consensus: $(x + y)(x' + z)$ gets the extra factor $(y + z)$.

**Why (proof by duality).** Complement every signal of the OR–AND circuit: by De Morgan it becomes an
AND–OR circuit for $f'$ whose product terms cover exactly the 0-cells that the sum terms covered. A momentary
1 on $f$ is a momentary 0 on $f'$, so the SOP theorem applied to $f'$ gives the rule.

**Example.** $f = (A + B)(A' + C)$ with $B = C = 0$: $f = A \cdot A' = 0$, but if $A$ falls and the factor $(A' + C)$
switches on before $(A + B)$ switches off, $f$ pulses to 1. On the map the 0-cells $m_0$ ($A = 0$) and $m_4$ ($A = 1$)
are adjacent but in different factors; the consensus factor $(B + C)$ contains both, and
$f = (A + B)(A' + C)(B + C)$ is hazard-free.
:::

:::aside{#dynamic-hazard title="Dynamic hazards" depth="deep"}
A **dynamic hazard** is an output that should change once (0 → 1) but changes three or more times
(0 → 1 → 0 → 1). It needs the changing signal to reach the output along three or more paths with
different delays, which is typical of multi-level circuits.

In a two-level AND–OR circuit where no AND gate receives a variable together with its complement,
a single input change cannot cause one. Suppose the output should rise when $x$ changes.

Before the change every term is 0; a term whose $x$-literal becomes false was already 0 and stays
0, so the only AND outputs that move are terms turning on, and the OR output rises exactly once.

A falling output is the mirror case. Such a circuit also has no static-0 hazard: a term that is 0
at both cells has a fixed 0 literal and stays 0. So removing the static-1 hazards (as above)
makes it hazard-free for single-input changes.

**Function hazards.** If two inputs change at once, the output can glitch for a reason no cover can fix:
the intermediate cell visited first may be a 0. That is why hazard questions, like GATE 2006, say that only
one input changes at a time.
:::

### Worked examples: hazards

::::example{#ex-hz-easy level="easy" title="The classic hazard" depth="quick"}
Find the static-1 hazard of $f = AB + A'C$ and remove it.

:::step{why="The 1s are m1, m3 (A′C) and m6, m7 (AB). Adjacent pairs: 1–3 and 6–7 (inside loops) and 3–7 (between loops)."}
The pair $m_3, m_7$ ($A$ changes with $B = C = 1$) is in no single term: a hazard.
:::

:::step{why="The consensus of AB and A′C is BC, which contains m3 and m7."}
Add $BC$.
:::

:::answer
$f = AB + A'C + BC$ is hazard-free (one gate more than the minimal SOP).
:::
::::

::::example{#ex-hz-medium level="medium" title="Two hazards in a 4-variable cover" depth="standard"}
The cover $A'C'D + BC + AB'C'$ implements $f = \Sigma(1, 5, 6, 7, 8, 9, 14, 15)$. Find its hazards and a fix.

:::step{why="List adjacent 1-pairs and check each against the three terms."}
$A'C'D$ = {1, 5}; $BC$ = {6, 7, 14, 15}; $AB'C'$ = {8, 9}. Uncovered pairs: 1–9 ($A$ changes) and 5–7 ($C$ changes).
:::

:::step{why="Add a term for each: m1, m9 form B′C′D; m5, m7 form A′BD."}
Add $B'C'D$ and $A'BD$.
:::

:::answer
$A'C'D + BC + AB'C' + B'C'D + A'BD$ has no static-1 hazard; every adjacent pair now shares a term.
:::
::::

::::example{#ex-hz-gate level="gate" title="Which cover is hazard-free?" depth="standard"}
$f(A, B, C) = AB' + BC$. Which of (i) $AB' + BC$, (ii) $AB' + BC + AC$, (iii) $AB' + A'BC + ABC$ is free of
static-1 hazards?

:::step{why="f = Σ(3, 4, 5, 7). Adjacent 1-pairs: 4–5, 3–7, 5–7."}
Three pairs must each lie in one term.
:::

:::step{why="(i): 4–5 in AB′, 3–7 in BC, but 5–7 in neither. (iii): 3–7 is split between A′BC and ABC, and 5–7 too."}
(i) and (iii) have hazards.
:::

:::step{why="(ii) adds AC = {5, 7}, the consensus of AB′ and BC."}
All three pairs covered.
:::

:::answer
Only (ii). (GATE 2006 asks the same question with six 1-cells; its answer is the cover containing the
consensus cube for every adjacent pair.)
:::
::::

::::example{#ex-hz-edge level="gate" title="Edge case: a hazard through the wrap-around" depth="standard"}
$f = \Sigma(0, 2, 8, 10)$ is built as $A'B'D' + AB'D'$. Is it hazard-free?

:::step{why="The cells m0 and m8 (and m2 and m10) are adjacent through the top/bottom border: they differ only in A."}
Pairs 0–8 and 2–10 are adjacent.
:::

:::step{why="Neither term contains both cells of either pair (A′B′D′ has A = 0, AB′D′ has A = 1)."}
Two static-1 hazards (when $A$ changes).
:::

:::answer
Not hazard-free. The minimal SOP $B'D'$ (the corner quad) contains all four cells and has no hazard: here
minimising also removes the hazard. Do not forget pairs that touch only across the map's edges.
:::
::::

:::note{#recap-hazards title="Recap" depth="quick"}
A static-1 hazard is a pair of adjacent 1-cells in different loops. Add the consensus term for each such
pair. POS circuits: the same with 0-cells and sum terms. Check wrap-around pairs too.
:::

## Multiple outputs sharing terms

:::intuition{#multi-intuition title="One gate, several customers" depth="standard"}
A circuit with two outputs has two OR gates, but its AND gates can feed both. A product term that
is useful to both outputs costs one AND gate instead of two.

Sometimes the best shared term is not the best term for either output alone: a slightly smaller
loop that both outputs can use beats two bigger loops that each output uses alone.
:::

:::definition{#multi-output term="Multiple-output minimisation" depth="standard"}
Minimise the **total** cost of all outputs, where an AND gate used by several outputs is paid for
once.

Candidate terms are implicants of at least one output (including products of outputs, such as
implicants of $f_1 f_2$, which may be non-prime for each output). Cost: AND gates (terms with at
least two literals, counted once) and gate inputs (AND inputs plus OR inputs).
:::

:::viz{#multi-viz spec="multi-output-sharing" mode="animate" depth="standard"}
:::

**Try it: one AND gate for two lamps.** Compare the two circuits. Both give the same F and the same G.

:::machine{#fig-shared spec="dl-03-shared" depth="quick"}
:::

- **Each lamp alone:** four products with two literals each. Nothing is shared.
- **With a shared gate:** $ABC$ is larger than either lamp needs, but both use it. 8 gates become 7, and 40 transistors become 36.
- **Set A = B = C = 1:** the shared gate lights both lamps.

### Worked examples: multiple outputs

::::example{#ex-mo-easy level="easy" title="Sharing an essential term" depth="quick"}
Build $f_1 = \Sigma(1, 3, 7)$ and $f_2 = \Sigma(3, 6, 7)$ over $(A, B, C)$ together.

:::step{why="Separately: f₁ = A′C + BC, f₂ = AB + BC."}
4 AND gates, 2 OR gates, 12 gate inputs.
:::

:::step{why="BC appears in both: build it once."}
3 AND gates, 2 OR gates, 10 gate inputs.
:::

:::answer
Shared: $BC$ feeds both OR gates; cost 3 ANDs and 10 inputs instead of 4 and 12.
:::
::::

::::example{#ex-mo-medium level="medium" title="Sharing a term that is prime for neither output" depth="standard"}
Build $f_1 = \Sigma(4, 5, 7)$ and $f_2 = \Sigma(1, 3, 7)$ together.

:::step{why="Separately: f₁ = AB′ + AC, f₂ = A′C + BC; four different AND gates."}
4 ANDs, 12 gate inputs.
:::

:::step{why="Both outputs contain m7 = ABC. Using the minterm ABC in both covers: f₁ = AB′ + ABC, f₂ = A′C + ABC."}
3 ANDs (one with 3 inputs), 11 gate inputs.
:::

:::answer
Cheaper together with the non-prime term $ABC$ (it is inside $AC$ for $f_1$ and inside $BC$ for $f_2$, but
neither of those is useful to the other output).
:::
::::

::::example{#ex-mo-gate level="gate" title="Three outputs" depth="standard"}
Build $f_1 = \Sigma(1, 3, 5)$, $f_2 = \Sigma(3, 6, 7)$, $f_3 = \Sigma(1, 3, 7)$ together.

:::step{why="Minimal SOPs: f₁ = A′C + B′C, f₂ = BC + AB, f₃ = A′C + BC."}
Separately: 6 AND gates, 18 gate inputs.
:::

:::step{why="Distinct terms used: A′C (f₁, f₃), B′C, BC (f₂, f₃), AB."}
4 AND gates, 3 OR gates; $8 + 6 = 14$ gate inputs.
:::

:::answer
Shared cost: 4 ANDs, 14 inputs (against 6 and 18).
:::
::::

::::example{#ex-mo-edge level="gate" title="Edge case: nothing to share" depth="standard"}
Build $f_1 = \Sigma(1, 3, 6, 7)$ and $f_2 = \Sigma(4, 5, 6, 7)$ together.

:::step{why="f₁ = A′C + AB; f₂ = A, a single literal: no AND gate and no OR gate at all."}
$f_2$ is a wire.
:::

:::step{why="Using AB for f₂ as well would only add cost; nothing can be shared."}
Cost: 2 ANDs, 6 gate inputs, the same as building $f_1$ alone.
:::

:::answer
Sharing saves nothing here; multi-output design pays off only when the outputs overlap on terms that cost
gates.
:::
::::

:::note{#recap-multi title="Recap" depth="quick"}
Count gates once across outputs. Shared terms can be EPIs of both outputs or even non-prime terms; check
the total cost, not each output's own minimum.
:::

## Try it

Use the K-map Solver to compare the minimal SOP and POS of a function (toggle between them) and read their
literal counts.

:::lab{#lab-cost lab="kmap-solver" tab="map" depth="standard"}
:::

## GATE questions on this lesson

:::pyq{id="cse-2003-cs-45" tests="min-literal-count,sop-vs-pos,trap-dc-shared" depth="standard"}
:::

:::pyq{id="cse-2006-cs-38" tests="hazard-adjacent,hazard-fix" depth="standard"}
:::

:::pyq{id="cse-2017-1-cs-21" tests="min-gate-count,complements-available" depth="standard"}
:::

:::pyq{id="cse-2019-cs-50" tests="min-gate-count,nor-nor-min" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions, then two that need care.

:::practice{id="nx-dl-03-04-q01" depth="standard"}
:::

:::practice{id="nx-dl-03-04-q02" depth="standard"}
:::

:::practice{id="nx-dl-03-04-q03" depth="standard"}
:::

:::practice{id="nx-dl-03-04-q04" depth="standard"}
:::

:::practice{id="nx-dl-03-04-q05" depth="standard"}
:::

:::practice{id="nx-dl-03-04-q06" depth="standard"}
:::

:::practice{id="nx-dl-03-04-q07" depth="standard"}
:::

:::practice{id="nx-dl-03-04-q08" depth="standard"}
:::

:::practice{id="nx-dl-03-04-q09" depth="standard"}
:::

:::practice{id="nx-dl-03-04-q10" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Cost, NAND/NOR and hazards on one card" depth="quick"}
| Idea | Rule |
|:--|:--|
| Cost | literals (GATE's "literal count"), terms, gates, gate inputs |
| SOP vs POS | POS cost of $f$ = SOP cost of $f'$; either can be cheaper; Xs chosen independently |
| NAND / NOR | minimal SOP → NAND–NAND; minimal POS → NOR–NOR; single literals enter complemented |
| Complements free | $A'$ costs nothing; look for one-gate answers ($a'c$ = NOR(a, c′)) |
| Static-1 hazard | adjacent 1-cells in no common term; fix with the consensus term |
| Static-0 hazard | the dual, for POS circuits and adjacent 0-cells |
| Multi-output | pay once for a shared AND gate; shared terms may be non-prime |
:::
