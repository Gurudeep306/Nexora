---
id: pda
subject: toc
chapter: pushdown-automata
title: Read and run a PDA
order: 1
prerequisites: [nfa, grammars]
pyq_topics: [toc/cfg, toc/regular]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine and count is worked out by _checks/toc/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg, toc/regular); every key derived again in _checks/toc/ch07_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, chapter 2."
updated: "2026-12-22"
---

You type `( [ )` in an editor, and it marks the last bracket red. How did it know? It did not count. At the closing bracket it looked at the bracket that was opened **last**, and that was a square one.

:::why{#why-pda}
- **The problem:** many things must be closed in the opposite order in which they were opened: brackets, HTML tags, function calls.
- **The obvious way:** a finite automaton with one state for each situation.
- **Where it hurts:** there is no limit to how deep they go, so any fixed number of states runs out.
- **The idea:** give the machine one simple kind of endless memory: a **pile**. You may put something on top and take something from the top, and nothing else. What was opened last lies on top, exactly where it is needed next.
:::

:::viz{#story-brackets-viz spec="toc-07-story-brackets" mode="animate"}
:::

:::terms{#terms-pda}
- **Stack:** a pile. You see and take only the top one.
- **Push, pop:** put a symbol on top, take the top one away.
- **Z:** a mark at the bottom, so that the machine can see “nothing is left above it”.
- **Label `a, X/YX`:** read a, with X on top. Put YX in its place, so Y now lies above X.
- **Label `b, X/ε`:** read b, take X away.
- **Branch:** one of several runs, each with its own stack.
:::

:::world{#world-pda}
- **Function calls:** when a function calls another, the place to return to goes on a stack. The last call returns first.
- **Undo:** the last change is taken back first.
- **Parsers:** the part of a compiler that understands the structure of a program works with a stack.
- **Not enough for everything:** if you need something from deep inside the pile, you would have to throw away all that lies above. Chapter 8 lives from that weakness.
:::

**Where we are:** a grammar makes nested strings. This chapter builds the machine that **checks** them.

## States, and a stack

Take $a^nb^n$, some a's and then as many b's, and use a pile of plates:

- For every a, put one plate on the pile.
- For every b, take one away.
- At the end the pile must be empty, and it must never be empty too early.

The pile is the count. Three plates mean “three b's are still to come”.

Store one X for each a. Take one X away for each b. If the stack is back to its bottom when the string
ends, the two numbers were equal.

:::machine{#fig-first spec="toc-07-first" depth="quick"}
:::

The states still remember only a fixed amount: are we storing or matching? The **stack does the
counting**, and only its top can be seen.

**Run `aabb`,** with the stack written top first: Z, then XZ, then XXZ, then XZ, then Z. The string is over and only Z is left: accepted. With `aab` one X is left: rejected.

:::definition{#pda-def term="PDA (pushdown automaton)" depth="quick"}
A finite automaton with a stack. One move looks at the state, the next letter (or no letter, written
$\varepsilon$) and the top of the stack. It then changes the state and replaces the top.

Unless a question says *deterministic*, a PDA may **guess**: several moves can be open at once.
:::

:::note{#labels title="Three ways GATE writes one move" depth="quick"}
- `a, X/YX`, or $\delta(p, a, X) \ni (q, YX)$: read a, replace X by YX, with **Y on top**.
- `((p, a, ε), (q, Y))`: an ε in the pop place means “do not look at the top”.
- Some papers keep the top at the **right** end. Read that sentence first.
:::

## Run a string, or complete it

**Picture it:** you play a card game with an open question, “was that the middle?”, and you may play all answers at the same table, each with its own pile. One pile that comes out right wins.

**Spot it:** a list of moves, and “which string is accepted?” or “what must follow 101100?”

A machine that guesses has many branches, each with its own stack. The string is accepted when **one**
branch accepts.

:::machine{#fig-middle spec="toc-07-middle" depth="quick"}
:::

On paper, do not follow every branch. Find the one guess that could work, often the middle, and run
only that.

::::example{#ex-run level="easy" title="One line for one branch" depth="quick"}
Does the machine above accept `baab`?

:::step{why="The length is 4, so only a guess after two letters can match everything."}
Write the unread string and the stack, top first: (push, baab, Z), (push, aab, bZ), (push, ab, abZ).
:::

:::step{why="The guess reads nothing. After it, each letter must equal the top."}
(pop, ab, abZ), (pop, b, bZ), (pop, ε, Z), (end, ε, Z)
:::

:::answer
Accepted. `bab` would fail on every guess, because its length is odd.
:::
::::

:::trick{#trick-length title="Count before you run" depth="quick"}
Compare the letters that push with the letters that pop. If they cannot be equal in number, reject at once.

- **Works when:** every letter pushes or pops exactly one symbol, and only the bottom may be left.
- **Fails when:** some move reads a letter and leaves the stack alone.
- **Example:** with stores and matches only, `babbaab` has 7 letters, so it is rejected. Add a move that skips the middle letter, and odd strings can pass.
:::

:::trap{#trap-epsilon title="An ε-move needs no invitation" depth="quick"}
It can fire **at any time** its state and top fit, also before the first letter and after the last one.
But a string is accepted only when every letter has been read.
:::

::::example{#ex-leftover view="row" level="easy" title="The string ends too early" adds="reading the whole string is not yet accepting it" depth="quick"}
A machine stores X for each a and pops X for each b. It accepts when Z shows. What happens on `aab`?

:::step{why="Two a’s push two X’s, and one b pops one."}
The stack runs Z, XZ, XXZ, XZ.
:::

:::step{why="The string has ended, but the last move needs Z on top."}
X is on top, so the run stops here.
:::

:::answer
Rejected. Reading the whole string is not enough.
:::

:::machine{#fig-x-leftover spec="toc-07-ex-leftover" depth="quick"}
:::
::::

::::example{#ex-no-letter view="row" level="medium" title="Two moves without a letter" adds="a run may have moves and no letters" depth="quick"}
A machine has the moves `a, ε/X` on p, `ε, ε/ε` from p to q, `b, X/ε` on q and `ε, Z/Z` from q to f. Does it accept the empty string?

:::step{why="An ε-move needs no letter, so it can fire at once."}
From p go to q. The stack is still Z.
:::

:::step{why="Z is on top."}
From q go to f.
:::

:::answer
Yes. Two moves, no letter read, and f accepts.
:::

:::machine{#fig-x-no-letter spec="toc-07-ex-no-letter" depth="quick"}
:::
::::

::::example{#ex-all-a view="row" level="medium" title="Many branches, one winner" adds="many guesses, and still only one good run" depth="quick"}
The machine for palindromes of any length reads `aaa`. How many branches accept?

:::step{why="Every stored letter is matched by one letter."}
The part before the middle and the part after it must have the same length.
:::

:::step{why="The length is 3, so one letter must be the middle."}
Only the branch that skips the second a does this.
:::

:::answer
Exactly **one**. All other branches run out of letters or of stack.
:::

:::machine{#fig-x-all-a spec="toc-07-ex-all-a" depth="quick"}
:::
::::

::::example{#ex-push-first view="row" level="gate" title="Pushing before reading" adds="a machine may move for ever without reading, and still accept" depth="quick"}
From p, the machine may push X again and again **without reading**. Then it goes to q, where each a pops one X. It accepts when Z shows. Which strings does it accept?

:::step{why="Nothing limits the number of free pushes."}
For $a^n$, guess: push exactly n X’s first.
:::

:::step{why="There are as many X’s as a’s."}
Pop one X for each a. After the last a, Z shows.
:::

:::answer
All of $a^*$. The machine can run forever without reading, and still accepts, because **one** good run is enough.
:::

:::machine{#fig-x-push-first spec="toc-07-ex-push-first" depth="quick"}
:::
::::

:::pyq{id="cse-2015-1-cs-51" view="row" title="What must follow 101100?" tests="ex-run,trap-epsilon" depth="quick"}
:::
:::pyq{id="it-2004-it-40" view="row" title="Which string is not in the language?" tests="ex-run,labels" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q04" view="row" title="What can happen next?" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q01" view="row" title="How many runs accept it?" depth="quick"}
:::

## Which language does it accept?

**Picture it:** a lift in a tower. You note only its height over time: up, up, level, down, down. From this line you can tell what kind of ride it was.

**Spot it:** a figure or a list of moves, and four languages to choose from.

Draw the **height of the stack** while the string is read. Pushes go up, pops go down. The shape gives
the language.

:::machine{#fig-height spec="toc-07-height" depth="quick"}
:::

Ask three things: how much each letter goes up or down, in what order the letters may come, and what
must be true at the end.

::::example{#ex-language level="medium" title="A letter that leaves the stack alone" depth="quick"}
Each a pushes X. Each b changes nothing. Each c pops X. The states force the order a, b, c, with at
least one of each, and the machine accepts when only Z is left.

:::step{why="A push raises the stack, a pop lowers it, and no change keeps it flat."}
Up on a, flat on b, down on c.
:::

:::step{why="The line must come back to zero, and the flat part can have any length."}
The number of c's equals the number of a's. The number of b's is free.
:::

:::answer
$\{a^n b^m c^n \mid n, m \ge 1\}$
:::
::::

:::trick{#trick-last-arrow title="Read the last arrow first" depth="quick"}
What is on top when the machine enters its accepting state? Z: **equal**. X: **more pushes than pops**.

- **Works when:** each push and each pop is one X, and that arrow is the only way to accept.
- **Fails when:** the machine then empties the stack, or a state on the way accepts too.
- **Example:** make the push state of $a^nb^n$ accepting as well, and `aaa` is accepted with X on top.
:::

::::example{#ex-two-pushers view="row" level="easy" title="Two letters push the same symbol" adds="one symbol for two letters stores a length, not the letters" depth="quick"}
Both a and b push X. Each c pops X. The order is first a’s and b’s mixed, then c’s. What is the language?

:::step{why="a and b push the same symbol, so it knows how many there were, not which ones."}
Before the c’s, the stack holds one X for each letter.
:::

:::step{why="Z must show at the end."}
The number of c’s equals the number of letters before them.
:::

:::answer
$\{wc^n \mid w \in \{a, b\}^*, \; |w| = n\}$
:::

:::machine{#fig-x-two-pushers spec="toc-07-ex-two-pushers" depth="quick"}
:::
::::

::::example{#ex-double-pop view="row" level="medium" title="One b takes two" adds="an ε-move belongs to the slope of the letter before it" depth="quick"}
Each a pushes X. Each b pops X and goes to h. From h, a move without a letter pops one more X. What is the language?

:::step{why="After each b, the machine must pop once more before it can go on."}
a is $+1$. A b together with the ε-move is $-2$.
:::

:::step{why="The height must be back at zero at the end."}
$n - 2m = 0$
:::

:::answer
$\{a^{2m}b^m \mid m \ge 1\}$. An ε-move is part of the letter before it.
:::

:::machine{#fig-x-double-pop spec="toc-07-ex-double-pop" depth="quick"}
:::
::::

::::example{#ex-unchecked view="row" level="gate" title="A stack nobody looks at" adds="a stack that is never tested adds nothing" depth="quick"}
Each a pushes X on p. A move without a letter goes from p to q, and q reads b’s and leaves the stack alone. q accepts. Is the language regular?

:::step{why="Every move has ε in the place of the top."}
Look for a move that needs a special top. There is none.
:::

:::step{why="A stack that no move asks for never stops a run."}
Only the order counts: a’s, then b’s.
:::

:::answer
Yes: $a^*b^*$. A stack that is never **tested** adds nothing.
:::

:::machine{#fig-x-unchecked spec="toc-07-ex-unchecked" depth="quick"}
:::
::::

::::example{#ex-wrong-symbol view="row" level="gate" title="The symbols do not meet" adds="check that everything popped is also pushed" depth="quick"}
Each a pushes X. Each b pops **Y**. The machine starts matching at the first b and accepts when Z shows at the end. What is the language?

:::step{why="A b needs Y on top, and no move ever pushes Y."}
No b can be read.
:::

:::step{why="Without b’s nothing is popped, so one a would keep Z covered."}
No a may be read either.
:::

:::answer
$\{\varepsilon\}$. Before you read a machine, check that everything it pops is also pushed.
:::

:::machine{#fig-x-wrong-symbol spec="toc-07-ex-wrong-symbol" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-30" view="row" title="Three states, accepted by empty stack" tests="ex-language,trap-epsilon" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-43" view="row" title="Two accepting states" tests="ex-language" depth="quick"}
:::
:::pyq{id="it-2006-cs-33" view="row" title="Three letters, four states" tests="fig-height,ex-language" depth="quick"}
:::
:::pyq{id="cse-1998-b-65-a" view="row" title="Read six moves" tests="fig-height" depth="quick"}
:::
:::pyq{id="cse-1998-b-65-b" view="row" title="Say how the same machine works" tests="fig-height" depth="quick"}
:::

:::note{#note-flaws title="About IT 2006 and GATE 1998" depth="quick"}
IT 2006: the machine also needs at least one b and one c, so `abb` fits option C and is still rejected.
The other options are wrong, so mark C.

GATE 1998: as printed, the machine accepts only ε and `01`. The
fifth move was surely meant to have X on top.
:::

:::practice{id="nx-toc-07-01-q02" view="row" title="Two letters push, one pops" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q03" view="row" title="One state, three moves" depth="quick"}
:::

## Final state against empty stack

**Picture it:** two ways to say that a job is finished: “the light is green”, or “the table is empty”. You can arrange any workshop so that both happen together. In a given workshop they may differ.

**Spot it:** $L(P)$ and $N(P)$ in one question, or “accepted by empty stack”.

There are two ways to accept, both only after the whole string is read. $L(P)$: stop in an accepting
state, whatever is on the stack. $N(P)$: stop with nothing on the stack, whatever the state.

:::machine{#fig-accept spec="toc-07-accept" depth="quick"}
:::

So the two ways have the **same power**: each machine can be rebuilt for the other way. But for one
fixed machine, $L(P)$ and $N(P)$ can be very different.

::::example{#ex-accept level="medium" title="One machine, two languages" depth="quick"}
One state, accepting. Moves: `a, Z/XZ`, `a, X/XX` and `b, X/ε`. Find $L(P)$ and $N(P)$.

:::step{why="The state always accepts, so only getting stuck can reject."}
It gets stuck when b comes with Z on top: some prefix has more b's than a's.
:::

:::step{why="For an empty stack, some move must pop Z."}
No move pops Z.
:::

:::answer
$L(P)$ holds the strings where no prefix has more b's than a's. $N(P) = \varnothing$.
:::
::::

:::trick{#trick-pops-z title="Look for the move that pops Z" depth="quick"}
No move removes Z? Then $N(P) = \varnothing$, whatever else the machine does.

- **Works when:** Z is on the stack at the start, and you are asked about the empty stack.
- **Fails when:** such a move exists. That alone does not make $N(P)$ non-empty: the machine must also get there.
- **Example:** add `c, Z/ε` to a state that nothing leads to. $N(P)$ is still empty.
:::

::::example{#ex-same view="row" level="easy" title="Both ways, one language" adds="one machine for which the two ways agree" depth="quick"}
p reads a’s with Z on top and keeps Z. A move `ε, Z/ε` leads from p to q, and q accepts. Find $L(P)$ and $N(P)$.

:::step{why="State q is reached only by the move that removes Z."}
“In q” and “stack empty” happen together.
:::

:::answer
$L(P) = N(P) = a^*$. The two can agree for one machine, but only by design.
:::

:::machine{#fig-x-same spec="toc-07-ex-same" depth="quick"}
:::
::::

::::example{#ex-both-ends view="row" level="medium" title="One machine, a range and an equation" adds="final state gives a range where empty stack gives an equation" depth="quick"}
p pushes X for each a, then goes to q without reading. q pops X for each b and has the move `ε, Z/ε`. q accepts. Find $L(P)$ and $N(P)$.

:::step{why="Being in q after the last letter is enough, so leftover X’s do not matter."}
By final state: $m \le n$.
:::

:::step{why="Z must go too, and Z is under all the X’s."}
By empty stack: $m = n$.
:::

:::answer
$L(P) = \{a^nb^m \mid m \le n\}$ and $N(P) = \{a^nb^n \mid n \ge 0\}$.
:::

:::machine{#fig-x-both-ends spec="toc-07-ex-both-ends" depth="quick"}
:::
::::

::::example{#ex-why-dollar view="row" level="gate" title="Why a new bottom is needed" adds="what the new bottom marker protects from" depth="quick"}
An old machine rejects `a`: it pops Z and stops in p, which does not accept. Someone turns it into an empty-stack machine and forgets the new bottom. What goes wrong?

:::step{why="The old machine pops Z on this letter, so its stack is empty."}
By empty stack, `a` is now accepted.
:::

:::answer
A wrong string gets in. With `$` under Z the stack still holds `$`, so nothing is accepted **by accident**.
:::

:::machine{#fig-x-why-dollar spec="toc-07-ex-why-dollar" depth="quick"}
:::
::::

:::pyq{id="it-2005-cs-38" view="row" title="One state and one stack symbol" tests="ex-accept,trap-epsilon" depth="quick"}
:::
:::pyq{id="cse-1999-a-6" view="row" title="All languages of each kind" tests="fig-accept" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q05" view="row" title="Four claims about L(P) and N(P)" depth="quick"}
:::

## Count the accepted strings of one length

**Picture it:** a train has 100 coaches, first the red ones, then the blue ones. How many different trains are there? You only choose where the colour changes.

**Spot it:** “the number of strings of length 100 accepted by the PDA is…”

Do not run anything 100 times. Read the language first. If it is $a^nb^m$ with a condition, then for one
length **each good value of $m$ gives one string**.

:::machine{#fig-count spec="toc-07-count" depth="quick"}
:::

**Rule:** write $n = \ell - m$, put it in the condition, and count the whole numbers $m$.

::::example{#ex-count level="medium" title="Length 9, at most as many b's as a's" depth="quick"}
How many strings $a^nb^m$ of length 9 have $m \le n$?

:::step{why="One unknown is enough, because n + m = 9."}
$m \le 9 - m$, so $m \le 4.5$.
:::

:::answer
$m = 0, 1, 2, 3, 4$. That is **5** strings.
:::
::::

:::trick{#trick-half title="Half the length" depth="quick"}
For $a^nb^m$ of length $\ell$: $m \le n$ gives $\lfloor \ell/2 \rfloor + 1$ strings, and $m < n$ gives $\lceil \ell/2 \rceil$.

- **Works when:** all the a’s come before the b’s, and both numbers may be 0.
- **Fails when:** the letters may come in any order, or both letters are required.
- **Example:** length 9 gives 5 and 5. Length 10 gives 6 and 5. With at least one b, take one away.
:::

::::example{#ex-both-letters view="row" level="easy" title="Both letters are required" adds="a block that may not be empty changes the first value of m" depth="quick"}
How many strings $a^nb^m$ of length 8 have $1 \le m < n$?

:::step{why="The length ties n to m, so one unknown is left."}
Put $n = 8 - m$. Then $m < 8 - m$, so $m < 4$.
:::

:::step{why="At least one b is required."}
$m = 1, 2, 3$
:::

:::answer
**3** strings.
:::

:::machine{#fig-x-both-letters spec="toc-07-ex-both-letters" depth="quick"}
:::
::::

::::example{#ex-between view="row" level="medium" title="A lower and an upper limit" adds="two limits on m, solved one at a time" depth="quick"}
How many strings $a^nb^m$ of length 12 have $n \le m \le 2n$?

:::step{why="The length leaves only one unknown."}
Put $n = 12 - m$ in the left part: $12 - m \le m$, so $m \ge 6$.
:::

:::step{why="Both limits must hold."}
The right part: $m \le 24 - 2m$, so $m \le 8$.
:::

:::answer
$m = 6, 7, 8$: **3** strings.
:::

:::machine{#fig-x-between spec="toc-07-ex-between" depth="quick"}
:::
::::

::::example{#ex-mirrors view="row" level="medium" title="Free letters only" adds="count the letters you may still choose" depth="quick"}
How many even palindromes over {a, b} have length 10?

:::step{why="The second half copies the first."}
Only 5 letters are free.
:::

:::step{why="Each has 2 choices."}
$2 \cdot 2 \cdot 2 \cdot 2 \cdot 2$
:::

:::answer
$2^5 = 32$. Count the letters that can still be **chosen**.
:::

:::machine{#fig-x-mirrors spec="toc-07-ex-mirrors" depth="quick"}
:::
::::

::::example{#ex-free-tail view="row" level="gate" title="A block that is free" adds="a free block takes whatever length is left" depth="quick"}
How many strings of length 10 are in $\{a^nb^nc^k \mid n, k \ge 0\}$?

:::step{why="n fixes the whole string."}
$2n + k = 10$, so $k = 10 - 2n$.
:::

:::step{why="k may not be negative."}
$n = 0, 1, 2, 3, 4, 5$
:::

:::answer
**6** strings. The free block fills up the length.
:::

:::machine{#fig-x-free-tail spec="toc-07-ex-free-tail" depth="quick"}
:::
::::

:::pyq{id="cse-2021-1-cs-51" view="row" title="Strings of length 100" tests="ex-count,trap-epsilon" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q06" view="row" title="Length 30, two conditions" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q07" view="row" title="Length 9, any order of letters" depth="quick"}
:::

## A stack with a limit

**Picture it:** a shelf with ten places for plates. You could give a name to every possible state of the shelf. There are many names, but the list ends.

**Spot it:** “the stack can hold at most 10 items”.

A limited stack has only finitely many contents. So put **the whole stack into the state**, and no stack
is left.

:::machine{#fig-limit spec="toc-07-limit" depth="quick"}
:::

**Rule:** a PDA with a limited stack accepts only a **regular** language, whatever the limit is.

::::example{#ex-limit level="easy" title="Four places on the stack" depth="quick"}
The machine for $a^nb^n$ gets a stack with 4 places, and Z takes one. What does it accept now?

:::step{why="Every a needs its own place."}
Three places are left for X, so $n \le 3$.
:::

:::answer
Only `ab`, `aabb` and `aaabbb`. A finite language, so it is regular.
:::
::::

:::trick{#trick-fixed-limit title="Is the limit a number?" depth="quick"}
A limit such as 10, 100 or $k$ makes the machine finite. Mark **regular**.

- **Works when:** the limit is the same for every input.
- **Fails when:** the limit grows with the input, such as “at most half its length”.
- **Example:** $a^nb^n$ needs only $n + 1$ places, which is half the length plus one. With that much room it is accepted, and it is not regular.
:::

::::example{#ex-small-mirror view="row" level="easy" title="A mirror in three places" adds="a limit on the stack counted as a number of strings" depth="quick"}
The machine for $ww^R$ over {a, b} gets a stack with 3 places, and Z takes one. How many strings can it still accept?

:::step{why="Every letter of w needs a place, and two are free."}
So $|w| \le 2$.
:::

:::step{why="w has length 0, 1 or 2, with two choices for each letter."}
$1 + 2 + 4 = 7$
:::

:::answer
**7** strings: a finite language, so it is regular. In the figure the limit is built into the stack symbols.
:::

:::machine{#fig-x-small-mirror spec="toc-07-ex-small-mirror" depth="quick"}
:::
::::

::::example{#ex-one-place view="row" level="medium" title="A stack that never grows" adds="changing the top without growing is a finite memory" depth="quick"}
`a, Z/Y` and `a, Y/Z` are the only moves of p. It accepts when Z is on top at the end. What is the language?

:::step{why="Each move replaces one symbol by one symbol."}
The stack always holds one symbol, Z or Y.
:::

:::step{why="One symbol with two values is a state with two values."}
Z means even, Y means odd.
:::

:::answer
An even number of a’s. Replacing the top is **memory of fixed size**.
:::

:::machine{#fig-x-one-place spec="toc-07-ex-one-place" depth="quick"}
:::
::::

::::example{#ex-no-need view="row" level="gate" title="Unlimited, and never used" adds="a machine can limit its own stack" depth="quick"}
Moves of p: `a, Z/XZ` and `b, X/ε`. p accepts when Z shows. No limit is given. Is the language regular?

:::step{why="After one a, X is on top, and no move reads a with X on top."}
A second a in a row gets stuck.
:::

:::step{why="The stack never holds more than X and Z."}
The machine has a limit by itself.
:::

:::answer
Yes: $(ab)^*$. Look at what the moves **allow**, not at the word “stack”.
:::

:::machine{#fig-x-no-need spec="toc-07-ex-no-need" depth="quick"}
:::
::::

::::example{#ex-depth view="row" level="gate" title="Brackets with a limited depth" adds="a limit on the depth of nesting makes brackets regular" depth="quick"}
Brackets are balanced and never nested deeper than 3. Is that language regular?

:::step{why="There is one kind of bracket, so the stack holds nothing else."}
Keep only the depth: 0, 1, 2 or 3.
:::

:::step{why="A fixed number of values fits in states."}
Four states are enough, and a dead state for mistakes.
:::

:::answer
Yes. Balanced brackets of **any** depth are not regular. A fixed depth makes them regular.
:::

:::machine{#fig-x-depth spec="toc-07-ex-depth" depth="quick"}
:::
::::

:::pyq{id="cse-2002-a-7" view="row" title="A stack of 10 items" tests="fig-limit,ex-limit" depth="quick"}
:::
:::practice{id="nx-toc-07-01-q08" view="row" title="The longest accepted string" depth="quick"}
:::

## Now build one

Before you choose the first move, say what one plate on your pile means.

Press a cell to choose what the machine does. Check tries every string up to length 10. If one is
wrong, you get the shortest and can watch it.

:::machine{#try-extra spec="toc-07-try-extra" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- The states remember a fixed amount. The stack counts, and only its **top** can be seen.
- One accepting branch is enough. Run only the guess that can work.
- Language: draw the stack height. Up, flat or down for each letter, then the end condition.
- Final state and empty stack have equal power. For one machine they can differ.
- Counting: find the language, then count the good values of $m$.
- A limited stack is only more states, so the language is regular.
:::

Next: [design a machine for any pattern](lesson:pda-design).
