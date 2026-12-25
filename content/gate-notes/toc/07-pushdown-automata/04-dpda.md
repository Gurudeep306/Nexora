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

Somebody reads you a row of letters: a, a, … You are to say “stop” exactly in the middle. You cannot. You do not know yet how long the row will be. If the reader says “now!” in the middle, it is easy. This small word divides stack machines into two kinds.

:::why{#why-dpda}
- **The problem:** a PDA may guess. A real computer cannot, it does one thing after another.
- **The obvious way:** for finite automata we carried the set of all possible states along. Do the same here.
- **Where it hurts:** each guess has its **own stack**. The machine would need many stacks of any height at the same time, and it has only one.
- **The idea:** ask which languages need no guess, because the string itself **says when** to change from pushing to popping. These are the ones a compiler can read quickly, in one pass.
:::

:::viz{#story-middle-viz spec="toc-07-story-middle" mode="animate"}
:::

:::terms{#terms-dpda}
- **Deterministic:** in no situation is there more than one possible move.
- **Situation:** the state, the next letter and the top of the stack.
- **Signal:** a letter that tells the machine what to do from now on.
- **End mark $\#$:** an extra sign after the last letter that says “that was all”.
- **LL and LR:** two kinds of grammars that can be read without guessing. Compiler Design explains them.
- **$\subsetneq$:** contained in it, and not equal.
:::

:::world{#world-dpda}
- **Programming languages:** their designers choose words such as `while`, `(` and `;` so that the parser always knows what comes. Each of them is a signal.
- **Human language:** a sentence often becomes clear only at its last word. We guess and correct ourselves, and a deterministic machine cannot.
- **HTML:** `</p>` tells the reader at once: now something is closed.
:::

## One open move at a time

Remember the plates. For $a^nb^n$ the change from putting on to taking off comes with the first b. Nobody has to guess, the letter says it. For $ww^R$, a string and its mirror, the letters after the middle look like those before it.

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

**Picture it:** three ways to search for a key. With a map of finitely many rooms you can mark all places at once. With endless paper you can write down every try. With one single pile you can keep only one try.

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

::::example{#ex-dfa-inside view="row" level="easy" title="A DFA in disguise" adds="how a DFA is written as a DPDA" depth="quick"}
Turn the DFA for “an odd number of a’s” into a DPDA.

:::step{why="A DPDA move must name the top symbol."}
Keep the states and arrows. Every move sees Z and puts Z back.
:::

:::step{why="A DFA has one arrow for each letter, so there is never a choice."}
Add nothing else.
:::

:::answer
Every DFA becomes a DPDA in this way, so every regular language is a DCFL.
:::

:::machine{#fig-x-dfa-inside spec="toc-07-ex-dfa-inside" depth="quick"}
:::
::::

::::example{#ex-unneeded-guess view="row" level="medium" title="A guess that was not needed" adds="removing a guess that the letters make unnecessary" depth="quick"}
A PDA pushes X for each a and may go to the matching state at any time without reading. Does its language $a^nb^n$, $n \ge 1$, need a guess?

:::step{why="The move to the matching state reads nothing."}
Find what is guessed: the end of the a’s.
:::

:::step{why="The first b already shows that the a’s are over."}
Move to the matching state **on** the first b: `b, X/ε`.
:::

:::answer
No. A machine that guesses proves nothing about the language. In the figure you see the version without a guess.
:::

:::machine{#fig-x-unneeded-guess spec="toc-07-ex-unneeded-guess" depth="quick"}
:::
::::

::::example{#ex-complement view="row" level="gate" title="Turn yes into no" adds="exchange yes and no, and why a guess would break it" depth="quick"}
A DPDA accepts $\{a^nb^m \mid n \ge m\}$: it stores the a’s, pops for the b’s, and both states accept. Build one for **all other** strings over {a, b}.

:::step{why="The new machine must read each string to its end."}
Send every missing move to a dead state that reads everything: a b with Z on top, or an a after a b.
:::

:::step{why="Each string has one run, so it ends in exactly one of the two groups."}
Exchange accepting and other states. Only “dead” accepts now.
:::

:::answer
It works because a DPDA has exactly **one** run. With a guess, a string may have a good run and a bad one, and the exchange fails.
:::

:::machine{#fig-x-complement spec="toc-07-ex-complement" depth="quick"}
:::
::::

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

**Picture it:** you drive with a navigator. A good one says “turn left **now**”. A bad one says after the crossing “that would have been it”.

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

::::example{#ex-zero-one view="row" level="easy" title="The first 1 is the signal" adds="two different letters are their own signal" depth="quick"}
Is $\{0^n1^n \mid n \ge 1\}$ a DCFL?

:::step{why="While 0s come, there is nothing else to do."}
Store X for each 0.
:::

:::step{why="The new letter says: match now."}
From the first 1 on, pop X for each 1.
:::

:::answer
Yes. Two blocks of different letters always carry their own signal.
:::

:::machine{#fig-x-zero-one spec="toc-07-ex-zero-one" depth="quick"}
:::
::::

::::example{#ex-more-b view="row" level="medium" title="More is allowed" adds="a deterministic machine with a free end" depth="quick"}
Is $\{a^nb^m \mid m \ge n \ge 1\}$ a DCFL?

:::step{why="Then there are at least as many b’s as a’s."}
Match b’s until Z shows.
:::

:::step{why="More b’s are allowed."}
Read the other b’s with the loop `b, Z/Z`.
:::

:::answer
Yes. When Z shows, go to an accepting state and stay there.
:::

:::machine{#fig-x-more-b spec="toc-07-ex-more-b" depth="quick"}
:::
::::

::::example{#ex-two-marks view="row" level="medium" title="Two marks, two jobs" adds="a signal in the middle that chooses the job" depth="quick"}
Is $\{a^ncb^n\} \cup \{a^ndb^m\}$ with $n, m \ge 1$ a DCFL? After d the number of b’s is free.

:::step{why="Before the mark, both parts look the same."}
Store one X for each a, in case it is needed.
:::

:::step{why="The mark tells which job to do."}
After c, each b pops an X. After d, the b’s leave the stack alone.
:::

:::answer
Yes. The signal may come late, as long as it comes **before** the first different action.
:::

:::machine{#fig-x-two-marks spec="toc-07-ex-two-marks" depth="quick"}
:::
::::

::::example{#ex-no-mark view="row" level="gate" title="The mark comes too late" adds="a signal that comes after it is needed" depth="quick"}
Is $\{a^nb^nc\} \cup \{a^nb^{2n}d\}$, $n \ge 1$, a DCFL?

:::step{why="The mark is the last letter, after all the b’s."}
While the b’s are read, the machine does not know whether to match one or two b’s with each a.
:::

:::step{why="After n b’s, one needs an empty stack and the other needs n more."}
The state cannot keep both possibilities open.
:::

:::answer
No. It is context-free, because a PDA may guess first. A mark at the end does not help a machine that reads from the left.
:::

:::machine{#fig-x-no-mark spec="toc-07-ex-no-mark" depth="quick"}
:::
::::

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

**Picture it:** a row of schools, each harder than the one before. Whoever passes a harder one would have passed the easier ones. Your question is always: which is the easiest one that is hard enough?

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

::::example{#ex-ab-star view="row" level="easy" title="It looks like matching" adds="equal numbers can still be regular" depth="quick"}
Where does $\{(ab)^n \mid n \ge 0\}$ stand?

:::step{why="Each a is answered at once, so no count has to be kept."}
Two states are enough.
:::

:::answer
It is **regular**. Equal numbers alone do not make a language hard; the distance between the partners does.
:::

:::machine{#fig-x-ab-star spec="toc-07-ex-ab-star" depth="quick"}
:::
::::

::::example{#ex-plus-tail view="row" level="medium" title="Matching, then a free block" adds="joining two LL parts" depth="quick"}
Where does $\{a^nb^nc^m \mid n, m \ge 0\}$ stand?

:::step{why="The a’s must be counted."}
It is not regular.
:::

:::step{why="One part follows the other, and one letter always picks the rule."}
Write an LL grammar: S → AC, A → aAb | ε, C → cC | ε.
:::

:::answer
It has an **LL(1)** grammar, so it is deterministic and unambiguous too.
:::

:::machine{#fig-x-plus-tail spec="toc-07-ex-plus-tail" depth="quick"}
:::
::::

::::example{#ex-dangling view="row" level="gate" title="More a’s than b’s" adds="the “else” of programs: deterministic, but not LL" depth="quick"}
Where does $\{a^nb^m \mid n \ge m \ge 0\}$ stand? It is the pattern of “if … else” in programs.

:::step{why="No move needs a guess."}
A DPDA is easy: push the a’s, pop for the b’s, accept with anything left.
:::

:::step{why="At each a it must decide whether a b will answer it, and that b can be any distance away."}
An LL parser fails for every fixed $k$.
:::

:::answer
It is a **DCFL** with no LL($k$) grammar. That is why parsers treat “else” with a special rule.
:::

:::machine{#fig-x-dangling spec="toc-07-ex-dangling" depth="quick"}
:::
::::

::::example{#ex-palindromes view="row" level="gate" title="All palindromes" adds="one tree for each string, and still a guess" depth="quick"}
Where do all palindromes over {a, b} stand?

:::step{why="No letter marks the middle."}
No DPDA accepts them.
:::

:::step{why="The outer letters fix the rule, from outside to inside."}
S → aSa | bSb | a | b | ε gives one tree for each string.
:::

:::answer
**Unambiguous, but not deterministic**, like $ww^R$.
:::

:::machine{#fig-x-palindromes spec="toc-07-ex-palindromes" depth="quick"}
:::
::::

:::pyq{id="cse-2020-cs-10" view="row" title="Three statements about one language" tests="fig-no-guess,fig-rings" depth="quick"}
:::
:::practice{id="nx-toc-07-04-q06" view="row" title="Four statements about grammars" depth="quick"}
:::
:::practice{id="nx-toc-07-04-q07" view="row" title="Which class is it in?" depth="quick"}
:::

## Empty stack without guessing

**Picture it:** a shop that closes as soon as the shelf is empty. It cannot be open for a customer who comes later. So no customer may be the beginning of a longer queue.

**Spot it:** “deterministic” and “by empty stack” in the same sentence.

Every move of a DPDA needs a symbol on top. With an empty stack it **cannot move**. So if a DPDA accepts `a` that way, it can never
accept `aa`.

:::machine{#fig-empty spec="toc-07-empty" depth="quick"}
:::

**Rule:** a DPDA accepts $L$ by empty stack exactly when $L$ is a DCFL in which no string is the
beginning of another.

::::example{#ex-prefix level="medium" title="One string too many" depth="quick"}
Can a DPDA accept $\{a^nb^n \mid n \ge 0\}$ by empty stack?

:::step{why="A machine that stops on an empty stack cannot accept a string and a longer one that begins with it."}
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

::::example{#ex-last-letter view="row" level="easy" title="A last letter saves it" adds="a last letter works as an end mark" depth="quick"}
Can a DPDA accept $\{a^nc \mid n \ge 0\}$ by empty stack?

:::step{why="An empty stack cannot go on reading."}
Check whether one string begins another. No: c comes only at the end.
:::

:::step{why="The c tells the machine when to empty the stack."}
Use `a, Z/Z` and `c, Z/ε`.
:::

:::answer
Yes. The c works as an end mark.
:::

:::machine{#fig-x-last-letter spec="toc-07-ex-last-letter" depth="quick"}
:::
::::

::::example{#ex-finite view="row" level="medium" title="Even two strings can be too many" adds="even a finite language can fail" depth="quick"}
Which can a DPDA accept by empty stack: {a, ab} or {aa, ab}?

:::step{why="“a” begins “ab”. After a, the stack must be empty, and then b cannot be read."}
{a, ab} is impossible.
:::

:::step{why="Both strings have length 2, so neither begins the other."}
For {aa, ab}, empty the stack after the second letter.
:::

:::answer
Only {aa, ab}. So a DPDA with empty stack fails even on some **finite** languages.
:::

:::machine{#fig-x-finite spec="toc-07-ex-finite" depth="quick"}
:::
::::

::::example{#ex-closed-last view="row" level="gate" title="Closed at the last letter" adds="two bracket languages, one possible and one not" depth="quick"}
Accept by empty stack, without guessing: (a) all balanced strings except ε, (b) those where the first bracket closes at the very end.

:::step{why="“()” begins “()()”, and both are balanced."}
(a) is impossible.
:::

:::step{why="The depth is 0 only at the end, so no string begins another."}
(b) is possible. Pop the last symbol together with the last bracket.
:::

:::answer
Only (b). In the figure the symbol 1 is the first bracket. When it is popped, the stack is empty.
:::

:::machine{#fig-x-closed-last spec="toc-07-ex-closed-last" depth="quick"}
:::
::::

:::practice{id="nx-toc-07-04-q08" view="row" title="Which can it accept by empty stack?" depth="quick"}
:::

## Now build one

At each state, ask for each letter: is there really only one move?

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
