---
id: dpda
subject: toc
chapter: pushdown-automata
title: Deterministic PDA and guessing
order: 4
prerequisites: [pda, cfg-and-pda]
pyq_topics: [toc/cfg, toc/tm]
est_minutes: 40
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

:::trick{#trick-pda-row title="Only the PDA row has a gap" depth="quick"}
Cross out the finite and the Turing pairs. The pair with “pushdown” is the odd one.

- **Works when:** the question compares **languages**, and the two machines differ only in guessing.
- **Fails when:** it compares size or speed, or two different kinds of machine.
- **Example:** an NFA with 4 states finds “third letter from the end is a”. A DFA needs 8. The same languages, not the same size.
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
:::practice{id="nx-toc-07-04-q01" view="row" title="Four statements about power" depth="quick"}
:::
:::practice{id="nx-toc-07-04-q02" view="row" title="Which two are equal?" depth="quick"}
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

:::trick{#trick-two-futures title="Try two futures" depth="quick"}
Take one prefix that can go on in two ways: once the next letter must be stored, once it must be matched. The machine needs a guess.

- **Works when:** the **same** next letter needs both.
- **Fails when:** a different letter decides, or the state can keep both answers open.
- **Example:** after `aa` in $ww^R$, the next a may be stored or matched. After `aa` in $a^nb^n$ or $a^nc^{2n}$, the letter b or c decides.
:::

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
:::practice{id="nx-toc-07-04-q03" view="row" title="Pick every deterministic one" depth="quick"}
:::
:::practice{id="nx-toc-07-04-q04" view="row" title="Which moves can live together?" depth="quick"}
:::
:::practice{id="nx-toc-07-04-q05" view="row" title="The signal at the front, or at the end" depth="quick"}
:::

## Between regular and context-free

**Spot it:** “LL($k$)”, “LR”, “unambiguous grammar” or “inherently ambiguous” next to “deterministic”.

The less a machine must guess, the simpler the grammar. That gives five classes, one inside the other.

:::machine{#fig-rings spec="toc-07-rings" depth="quick"}
:::

**Rule:** every DCFL has an unambiguous grammar. The reverse is false: $ww^R$ has one too.

::::example{#ex-brackets level="gate" title="A bad grammar for a good language" depth="quick"}
$S \to SS \mid (S) \mid \varepsilon$ is ambiguous. Is its language deterministic?

:::step{why="The class belongs to the language, so look for a better grammar."}
$S \to (S)S \mid \varepsilon$ gives the same strings, and one letter picks the rule.
:::

:::step{why="LL lies inside deterministic."}
It is LL(1), so a DPDA accepts the language.
:::

:::answer
Yes. The grammar is ambiguous, the language is not.
:::
::::

:::trick{#trick-first-letter title="LL decides first, LR decides last" depth="quick"}
Ask when the evidence comes. LL must pick a rule at the first letter. A DPDA (LR) may read first and decide later.

- **Works when:** the question is about a **language**.
- **Fails when:** only one grammar is given.
- **Example:** S → Sa | a is not LL, because both rules start with a. But its language $a^+$ is regular, so another grammar is LL(1).
:::

:::proof{#proof-unambiguous of="the rule that a DCFL has an unambiguous grammar" depth="deep"}
Put an end mark $\#$ after every string. A DPDA can then accept by empty stack: it empties its stack only
after $\#$.

It has one accepting run on each string. The rules with names $[p\,X\,q]$ copy that run move by move, so
each string has exactly one parse tree. Now erase $\#$ from the rules. Every string had exactly one, at its
end, so the trees stay different.
:::

:::pyq{id="cse-2020-cs-10" view="row" title="Three statements about one language" tests="fig-no-guess,fig-rings" depth="quick"}
:::
:::practice{id="nx-toc-07-04-q06" view="row" title="Four statements about grammars" depth="quick"}
:::
:::practice{id="nx-toc-07-04-q07" view="row" title="Which class is it in?" depth="quick"}
:::

## Empty stack without guessing

**Spot it:** “deterministic” and “by empty stack” in the same sentence.

A machine that has emptied its stack **cannot move**. So if a DPDA accepts `a` that way, it can never
accept `aa`.

:::machine{#fig-empty spec="toc-07-empty" depth="quick"}
:::

**Rule:** a DPDA accepts $L$ by empty stack exactly when $L$ is a DCFL in which no string is the
beginning of another.

::::example{#ex-prefix level="medium" title="One string too many" depth="quick"}
Can a DPDA accept $\{a^nb^n \mid n \ge 0\}$ by empty stack?

:::step{why="Look for a string that begins another one."}
$n = 0$ gives $\varepsilon$, and $\varepsilon$ is the beginning of `ab`.
:::

:::answer
No, although $n \ge 1$ would be fine. By final state both are easy. An end mark also helps:
$\{a^nb^n\#\}$ works.
:::
::::

:::trick{#trick-prefix title="Find one string inside another" depth="quick"}
If one accepted string begins another, no DPDA accepts the language by empty stack.

- **Works when:** the machine is deterministic **and** accepts by empty stack.
- **Fails when:** it may guess, or it accepts by final state.
- **Example:** `a` begins `aa`, so no DPDA accepts $a^+$ by empty stack. A PDA that may guess does: it pops Z only when it bets that the string is over.
:::

:::practice{id="nx-toc-07-04-q08" view="row" title="Which can it accept by empty stack?" depth="quick"}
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
- Does a letter say when to pop? $wcw^R$, equal a's and b's: yes. $ww^R$, “$i = j$ or $j = k$”: no.
- DCFLs: closed under complement, not under union or intersection.
- Regular, LL, DCFL = LR, unambiguous, CFL: each class is inside the next.
- A DPDA with empty stack: no accepted string may begin another.
:::

Next: [is this language context-free?](lesson:is-it-context-free)
