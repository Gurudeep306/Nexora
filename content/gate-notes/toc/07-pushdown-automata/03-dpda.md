---
id: dpda
subject: toc
chapter: pushdown-automata
title: Deterministic PDA and guessing
order: 3
prerequisites: [pda, cfg-and-pda]
pyq_topics: [toc/cfg, toc/tm]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine is worked out by _checks/toc/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg, toc/tm); every key derived again in _checks/toc/ch07_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 2.4, and Hopcroft, Motwani and Ullman, section 6.4."
updated: "2026-12-22"
---

For finite automata, guessing adds nothing. For Turing machines, it adds nothing. For pushdown automata
it does. GATE has asked this one fact seven times, and the languages behind it almost as often.

## One open move at a time

A PDA is **deterministic** when it never has a choice: for one state, one next letter and one top symbol,
at most one move is open.

:::machine{#fig-no-guess spec="toc-07-no-guess" depth="quick"}
:::

This machine accepts $a^n$ and also $a^nb^n$, and it never guesses. Two accepting states do the work.

:::definition{#dpda-def term="DPDA and DCFL" depth="quick"}
A **DPDA** is a PDA with no choice anywhere. If an $\varepsilon$-move is open for a state and a top, then
no letter may be read with the same state and top.

A language is a **DCFL** (deterministic context-free language) when some DPDA accepts it by **final
state**.
:::

:::note{#note-prefix title="Why by final state?" depth="deep"}
Once a DPDA has emptied its stack, it cannot move. So if it accepts `a` by empty stack, it can never
accept `ab`. By empty stack, a DPDA cannot even accept the regular language $a^*$.
:::

## Does guessing add power?

**Spot it:** “which pair has different expressive power?” or “every nondeterministic … has an equivalent
deterministic …”.

A machine without guessing would have to follow all the guesses at once. Ask: does it have the memory
for that?

:::machine{#fig-power spec="toc-07-power" depth="quick"}
:::

**Rule:** $\text{regular} \subsetneq \text{DCFL} \subsetneq \text{CFL}$.

::::example{#ex-power level="gate" title="What if it has only one state?" depth="quick"}
“Every language accepted by a one-state PDA, by empty stack, is accepted by some DPDA.” True or false?

:::step{why="One state sounds weak. But the last lesson turned every grammar into a one-state machine."}
One-state machines accept **all** context-free languages.
:::

:::step{why="So one language that needs a guess is enough."}
$ww^R$ is context-free, and no DPDA accepts it.
:::

:::answer
False. The power is in the stack, not in the number of states.
:::
::::

:::trap{#trap-regular title="Regular languages are included" depth="quick"}
A DFA is a DPDA that ignores its stack. So **every regular language is a DCFL**. A DPDA does not accept
only “languages that need a stack”.
:::

:::pyq{id="cse-2025-2-cs-14" view="row" title="What can a DPDA always accept?" tests="trap-regular" depth="quick"}
:::
:::pyq{id="cse-2011-cs-8" view="row" title="Which pair differs?" tests="fig-power" depth="quick"}
:::
:::pyq{id="cse-2009-cs-16" view="row" title="Find the false statement" tests="fig-power" depth="quick"}
:::
:::pyq{id="cse-2005-cs-54" view="row" title="Equal or proper subset?" tests="fig-power" depth="quick"}
:::
:::pyq{id="it-2004-it-9" view="row" title="Another false statement" tests="fig-power" depth="quick"}
:::
:::pyq{id="cse-1998-a-11" view="row" title="Four pairs of machines" tests="fig-power" depth="quick"}
:::
:::pyq{id="cse-1994-a-16" view="row" title="Which conversion is impossible?" tests="fig-power" depth="quick"}
:::
:::pyq{id="cse-1992-a-2-xx" view="row" title="When can guessing be removed?" tests="fig-power" depth="quick"}
:::
:::practice{id="nx-toc-07-03-q01" view="row" title="Four statements about power" depth="quick"}
:::
:::practice{id="nx-toc-07-03-q02" view="row" title="Which two are equal?" depth="quick"}
:::

## Which language is deterministic?

**Spot it:** three or four languages, and “which of these are deterministic context-free?”

Read the string like the machine, left to right. At each point ask: **do I already know what to do with
the stack?** A letter that tells you is a signal. If the answer comes only later, the machine must guess.

:::machine{#fig-signal spec="toc-07-signal" depth="quick"}
:::

::::example{#ex-signal level="gate" title="Two languages in one machine" depth="quick"}
Is $\{a^nb^n\} \cup \{a^nc^{2n}\}$, with $n \ge 1$, a DCFL?

:::step{why="Both parts begin the same way, so the a's must be stored in a way that suits both."}
Push one X for each a.
:::

:::step{why="The first letter after the a's is the signal."}
On b, pop one X for each b. On c, pop one X for every **second** c, and let the state remember odd or even.
:::

:::answer
Yes. With $a^nb^{2n}$ in place of $a^nc^{2n}$ there is no signal, and the answer becomes no.
:::
::::

:::trap{#trap-closure title="Complement yes, union no" depth="quick"}
DCFLs are closed under **complement**, but not under union or intersection. For general CFLs only union
holds. The three closures are easy to mix up.
:::

:::proof{#proof-two of="the claim that aⁿbⁿ together with aⁿb²ⁿ needs a guess" depth="deep"}
Suppose a DPDA $D$ accepts $\{a^nb^n\} \cup \{a^nb^{2n}\}$, with $n \ge 1$. It has only one run on each
string. So its run on $a^nb^{2n}$ first passes through an accepting state after $a^nb^n$.

Build a new machine. It runs $D$. When $D$ accepts after some b's, the new machine may switch to a second
copy of $D$, where every move that read b now reads **c**.

The strings with a, b and c that it accepts are $a^nb^nc^n$ and nothing else. That language is not
context-free, so $D$ cannot exist.
:::

:::pyq{id="cse-2020-cs-10" view="row" title="Three statements about one language" tests="fig-no-guess" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-36" view="row" title="Three languages over 0, 1 and c" tests="fig-signal" depth="quick"}
:::
:::pyq{id="cse-2007-cs-30" view="row" title="A 2 in the middle" tests="fig-signal" depth="quick"}
:::
:::pyq{id="it-2006-cs-31" view="row" title="Which one needs a guess?" tests="fig-signal,ex-signal" depth="quick"}
:::
:::pyq{id="cse-2005-cs-57" view="row" title="Mirror, marked mirror, copy" tests="fig-signal" depth="quick"}
:::
:::pyq{id="cse-1997-a-46" view="row" title="Four languages over a, b and c" tests="fig-signal" depth="quick"}
:::
:::practice{id="nx-toc-07-03-q03" view="row" title="Pick every deterministic one" depth="quick"}
:::
:::practice{id="nx-toc-07-03-q04" view="row" title="Which moves can live together?" depth="quick"}
:::
:::practice{id="nx-toc-07-03-q05" view="row" title="The signal at the front, or at the end" depth="quick"}
:::

## Now build one

This time Check also looks for a choice. A machine with the right language that has to guess does not
pass.

:::machine{#try-equal spec="toc-07-try-equal" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Deterministic: never two open moves for the same state, letter and top. An open ε-move counts too.
- DFA = NFA. DTM = NTM. **DPDA < NPDA**, and $ww^R$ is the witness.
- Every regular language is a DCFL, and every DCFL is a CFL.
- To decide: does a letter tell the machine when to change from push to pop?
- $wcw^R$, $a^nb^n$, equal a's and b's: yes. $ww^R$, and “$i = j$ or $j = k$”: no.
- DCFLs: closed under complement, not under union or intersection.
:::

Next: [is this language context-free?](lesson:is-it-context-free)
