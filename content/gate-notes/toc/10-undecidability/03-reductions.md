---
id: reductions
subject: toc
chapter: undecidability
title: "Reductions: which way does it go?"
order: 3
prerequisites: [halting]
pyq_topics: [toc/tm]
est_minutes: 50
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count, machine and answer is worked out by _checks/toc/ch10_lessons.py and ch10_practice.py."
  - "PYQs: src/gate/questions.json (toc/tm); every key derived again in _checks/toc/ch10_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, sections 5.1 and 5.3."
updated: "2026-12-22"
---

You want to know how heavy your cat is, and it will not stay on the scales. So you weigh yourself with the cat and then without it. You have turned one question into another, which you can answer. That is a reduction. Now use it the other way round: it can also prove that a question has **no** answer.

:::why{#why-reductions}
- **The problem:** you have proved that halting is undecidable. There are hundreds of other questions about programs. Do you need a new clever proof for each?
- **The obvious way:** build a program that contradicts itself, again and again.
- **Where it hurts:** it gets difficult, and for most questions no such trick is in sight.
- **The idea:** show that **whoever** answers the new question could also answer the halting question. Since nobody can do that, nobody can answer the new one.
:::

:::viz{#story-scales-viz spec="toc-10-story-scales" mode="animate"}
:::

:::terms{#terms-reductions}
- **To reduce A to B:** to turn each question of kind A into one of kind B with the same answer.
- **$A \le B$:** A can be reduced to B. A is no harder than B.
- **$f$:** the translator. It must always come to an end.
- **HALT:** the question whether M stops on w.
- **$N$:** the new machine that we write for the proof.
- **$\le_m$:** the same arrow. The m stands for “many-one”: several questions may get the same translation.
:::

:::world{#world-reductions}
- **Everyday programming:** “find the largest number” becomes “sort, and take the last”. Whoever can sort can also do that.
- **Virus scanners:** “does this program ever do harm?” contains the halting question. Perfect scanners do not exist, so they work with known patterns.
- **Dead code:** “is this line ever reached?” is the same question. A compiler warns only when it is certain.
:::

## A ≤ B in one sentence

**An example without machines:** “is 17 odd?” becomes “is 18 even?”. The translator adds 1. Yes stays yes, and no stays no. If you have a machine for even numbers, you now have one for odd numbers too.

$A \le B$ means: **whoever can answer $B$ can answer $A$.** A computable function $f$ turns each $w$
into $f(w)$, and the answer never changes: $w \in A$ exactly when $f(w) \in B$.

So $B$ is at least as hard as $A$. Read “$\le$” as “is no harder than”.

## What follows from A ≤ B?

**Picture it:** two boxes on scales, and you know only that A is not heavier than B. If B is light, A is light. If A is heavy, B is heavy. If A is light, you know nothing about B.

**Spot it:** “reduces to”, “$\le_m$”, and options that say recursive, RE, undecidable.

Easy facts about $B$ come **back** to $A$. Hard facts about $A$ go **on** to $B$. The other two
directions tell you nothing.

:::machine{#fig-reduce spec="toc-10-reduce" depth="quick"}
:::

**Rule:** easy comes back, hard goes on.

::::example{#ex-direction level="gate" title="Two arrows" depth="quick"}
HALT $\le P$, and $Q \le R$ with $R$ recursive. What do you know about $P$ and $Q$?

:::step{why="Hardness goes from the left side of an arrow to the right side."}
HALT is undecidable, so $P$ is undecidable. It may or may not be RE.
:::

:::step{why="Easiness goes from the right side of an arrow back to the left side."}
$R$ is recursive, so $Q$ is recursive.
:::

:::answer
$P$ is **undecidable** and $Q$ is **recursive**.
:::
::::

:::trick{#complement-both title="Complement both sides" depth="quick"}
$A \le_m B$ gives $\overline{A} \le_m \overline{B}$, with the same $f$. Do it when one side has a bar.

- **Works when:** you put the bar on **both** sides.
- **Fails when:** you put it on one side. HALT $\le_m$ HALT is true, but HALT $\le_m \overline{\text{HALT}}$ is false.
- **Example:** $\overline{K} \le_m W$ becomes $K \le_m \overline{W}$. If $K$ is RE but not recursive, $\overline{K}$ is not RE, so $W$ is not RE.
:::
:::trick{#trick-size title="Read it as sizes" depth="quick"}
Read $A \le B$ as “$A$ is at most as hard as $B$”. Small on the right makes the left small. Big on the left makes the right big. Anything else gives nothing.

- **Works when:** the facts are about being recursive or RE.
- **Fails when:** the fact is regular, finite or context-free. $0^n1^n \le_m \{1\}$ is true, and $\{1\}$ is regular, but $0^n1^n$ is not.
- **Example:** $B$ is undecidable and $A \le B$: big on the right. $A$ may be anything.
:::
::::example{#ex-chain level="easy" title="Three in a row" view="row" adds="arrows can be joined" depth="quick"}
$A \le_m B$ and $B \le_m C$, and $C$ is RE. What do you know about $A$ and $B$?

:::step{why="RE goes from the right side of an arrow back to the left side."}
$C$ is RE, so $B$ is RE.
:::

:::step{why="The same rule holds for the first arrow, now that B is known to be RE."}
$B$ is RE, so $A$ is RE.
:::

:::answer
Both are **RE**. Arrows can be joined: $A \le_m C$.
:::

:::machine{#fig-chain spec="toc-10-ex-chain" depth="quick"}
:::
::::

::::example{#ex-both-halts level="medium" title="Hard from both sides" view="row" adds="two arrows can place both a problem and its complement" depth="quick"}
HALT $\le_m P$ and $\overline{\text{HALT}} \le_m P$. Place $P$ and $\overline{P}$.

:::step{why="“Not RE” goes from the left side of an arrow to the right side."}
So $P$ is not RE.
:::

:::step{why="An arrow stays true when both sides are complemented."}
$\overline{\text{HALT}} \le_m \overline{P}$. So $\overline{P}$ is not RE either.
:::

:::answer
**Neither** $P$ nor $\overline{P}$ is RE.
:::

:::machine{#fig-both-halts spec="toc-10-ex-both-halts" depth="quick"}
:::
::::

::::example{#ex-regular-does-not level="gate" title="What does not come back" view="row" adds="a fact that does not come back: regular" depth="quick"}
Let $f(w) = 1$ when $w$ has the form $0^n1^n$, and $f(w) = 0$ otherwise. Which reduction is this, and does “regular” come back along it?

:::step{why="A reduction needs a computable f that keeps every yes a yes and every no a no."}
$w \in 0^n1^n$ exactly when $f(w) \in \{1\}$. And $f$ can be computed. So $0^n1^n \le_m \{1\}$.
:::

:::step{why="If regular came back along the arrow, the left side would have to be regular too."}
$\{1\}$ is finite, so it is regular. $0^n1^n$ is not regular.
:::

:::answer
**No.** The function may do all the work, so only facts about **any algorithm** come back: recursive and RE.
:::

:::machine{#fig-regular-does-not spec="toc-10-ex-regular-does-not" depth="quick"}
:::
::::

:::pyq{id="cse-2016-1-cs-44" view="row" title="Four languages, two arrows" tests="ex-direction,complement-both" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-16" view="row" title="Which statement is false?" tests="fig-reduce" depth="quick"}
:::
:::pyq{id="cse-2005-cs-45" view="row" title="One easy, one hard, one unknown" tests="ex-direction" depth="quick"}
:::
:::pyq{id="cse-2003-cs-52" view="row" title="A reduction that goes both ways" tests="ex-direction,trick-size" depth="quick"}
:::
:::practice{id="nx-toc-10-03-q01" view="row" title="What does the arrow give you?" depth="quick"}
:::
:::practice{id="nx-toc-10-03-q02" view="row" title="An arrow that cannot exist" depth="quick"}
:::

## Build the machine for a reduction

**Picture it:** you put an alarm bell behind a door that opens only when M has finished. Now ask: “will the bell ever ring?” Whoever can answer that knows whether M finishes.

**Spot it:** “to prove it undecidable, reduce from halting; describe the machine you construct”.

You want to show that a property of machines is undecidable. From $\langle M, w\rangle$ build a new
machine $N$ that has the property **exactly when $M$ halts on $w$**.

:::machine{#fig-assemble spec="toc-10-assemble" depth="quick"}
:::

$N$ is only **written down**, never run. Writing it takes finite time, so the translation always
stops, even when $M$ loops.

::::example{#ex-build level="medium" title="Accepts the string 11" depth="quick"}
Show that “$N$ accepts `11`” is undecidable.

:::step{why="N reaches the accepting line only if M halts on w, so its language depends on that alone."}
On input $x$: run $M$ on $w$. If it stops, accept $x$.
:::

:::step{why="The reduction is right only if the two cases give opposite answers."}
$M$ halts: $N$ accepts everything, `11` too. $M$ loops: $N$ accepts nothing.
:::

:::answer
$N$ accepts `11` exactly when $M$ halts on $w$. So the question is **undecidable**.
:::
::::

:::trick{#trick-two-cases title="Write L(N) twice" depth="quick"}
Write $L(N)$ for “$M$ halts” and for “$M$ loops”. Then put the question to **both** languages. Only different answers prove anything.

- **Works when:** the two answers are different.
- **Fails when:** they are the same. The plain frame gives $\Sigma^*$ and $\emptyset$, both regular, so it says nothing about “is $L(N)$ regular?”. That question needs another $N$.
- **Example:** “Is $L(N)$ empty?” gets no for $\Sigma^*$ and yes for $\emptyset$: proved.
:::
::::example{#ex-one-string level="easy" title="Exactly one string" view="row" adds="one N can prove one question and say nothing about another" depth="quick"}
$N$ on $x$: if $x$ = `1`, accept. Otherwise run $M$ on $w$, and accept if it halts. Which is proved undecidable: “is $L(N)$ empty?” or “does $L(N)$ have exactly one string?”

:::step{why="A question can tell the two cases apart only if it differs on these two languages."}
If $M$ halts, $L(N) = \Sigma^*$. If $M$ loops, $L(N) = \{1\}$.
:::

:::step{why="A question decides halting only if its answer changes from one case to the other."}
“Empty?” gets no and no. “Exactly one string?” gets no and yes.
:::

:::answer
**Exactly one string.** Emptiness gets the same answer twice.
:::

:::machine{#fig-one-string spec="toc-10-ex-one-string" depth="quick"}
:::
::::

::::example{#ex-from-empty level="medium" title="Start from another problem" view="row" adds="starting from a problem other than halting" depth="quick"}
“Is $L(M) = \emptyset$?” is undecidable. Use it to show that “is $L(M_1) = L(M_2)$?” is undecidable.

:::step{why="Hardness moves from left to right, so the known undecidable problem stands on the left."}
From the known problem to the new one: emptiness $\le$ equality.
:::

:::step{why="Equality takes two machines, and a question about emptiness gives only one."}
Take $M_1 = M$, and let $M_2$ be a machine that rejects everything.
:::

:::step{why="The second language is empty, so being equal to it means being empty."}
$L(M_1) = L(M_2)$ exactly when $L(M) = \emptyset$.
:::

:::answer
A decider for equality would decide emptiness. **Undecidable.**
:::

:::machine{#fig-from-empty spec="toc-10-ex-from-empty" depth="quick"}
:::
::::

::::example{#ex-stopwatch level="gate" title="Halts on every input: not even RE" view="row" adds="the length of the input used as a time limit" depth="quick"}
Show that “$N$ halts on every input” is not RE.

:::step{why="“Not RE” moves from left to right, so the arrow must start at a problem that is not RE."}
Use “$M$ loops on $w$”.
:::

:::step{why="“M loops” cannot be seen in a finite run, but “M has not halted within |x| steps” can."}
$N$ on $x$: run $M$ on $w$ for $|x|$ steps. If it has halted by then, loop for ever. Otherwise halt.
:::

:::step{why="Halting on every input must hold in exactly one of the two cases."}
$M$ loops: $N$ halts on every $x$. $M$ halts after $t$ steps: $N$ loops on every $x$ with $|x| \ge t$.
:::

:::answer
“$M$ loops on $w$” $\le_m$ “$N$ halts on every input”, so the second is **not RE**.
:::

:::machine{#fig-stopwatch spec="toc-10-ex-stopwatch" depth="quick"}
:::
::::

:::pyq{id="cse-2002-b-62-a" view="row" title="Always outputs 1: the first step" tests="fig-assemble" depth="quick"}
:::
:::pyq{id="cse-2002-b-62-b" view="row" title="Always outputs 1: the second step" tests="fig-assemble" depth="quick"}
:::
:::pyq{id="cse-2002-b-62-c" view="row" title="Always outputs 1: the key property" tests="ex-build" depth="quick"}
:::
:::practice{id="nx-toc-10-03-q03" view="row" title="Read what N accepts" depth="quick"}
:::
:::practice{id="nx-toc-10-03-q04" view="row" title="A machine with a stopwatch" depth="quick"}
:::

## Does M ever enter state q?

**Picture it:** will a traveller ever come through your village? You would have to know the whole journey. If you ask about the next ten days only, you just watch for ten days.

**Spot it:** a machine, a state and an input: “does the computation visit $q$?”

This is halting in disguise. Send every missing move to a new state $q$. Then “$M$ halts” and “$M$
enters $q$” are one event.

:::machine{#fig-enter spec="toc-10-enter-state" depth="quick"}
:::

::::example{#ex-enter level="easy" title="Place it" depth="quick"}
Is “$M$ on $w$ enters $q$” recursive, RE or neither?

:::step{why="Halting reduces to this question, and hardness goes along the arrow."}
So it is undecidable.
:::

:::step{why="A problem is RE when every yes shows up in some finite run."}
Run $M$ on $w$ and watch for $q$. A yes is seen when it happens.
:::

:::answer
**Undecidable but RE.**
:::
::::

:::trick{#trick-event title="One event in a run" depth="quick"}
“Enters $q$”, “writes #”: can you make $M$ do this **just when it would stop**? Then the question is halting: undecidable, and RE.

- **Works when:** the event can be added at the end of any run without happening earlier.
- **Fails when:** without the event the run is too simple. “Does $M$ on $w$ ever move left?” is decidable.
- **Example:** “Does $M$ on $w$ ever write #?” Use a new symbol # and write it at every stop: halting.
:::
::::example{#ex-five-times level="easy" title="Five visits" view="row" adds="a number of visits is not a number of steps" depth="quick"}
Is “$M$ on $w$ enters $q$ at least 5 times” decidable?

:::step{why="Now the event happens exactly when M halts."}
Send every stop to $q$, and let $q$ go round to itself five times before the machine stops.
:::

:::step{why="A visit that has happened stays counted, so the fifth one is seen at a finite time."}
Run and count the visits.
:::

:::answer
**Undecidable but RE.** A number of visits is not a limit on the steps.
:::
::::

::::example{#ex-first-change level="medium" title="Does M ever change a symbol?" view="row" adds="an event so basic that it is decidable" depth="quick"}
For a machine $M$ and an input $w$: does $M$ ever write a symbol different from the one it reads?

:::step{why="As long as nothing has been changed, the tape holds what it held at the start."}
Then the tape is still $w$ with blanks around it. Outside $w$ only the state matters.
:::

:::step{why="A tape that never changes leaves only the state and the place of the head to differ."}
Inside $w$ there are finitely many pairs of state and place. Outside, moving on through blanks repeats a state.
:::

:::step{why="After a repeat without a change, M goes round for ever and never changes anything."}
Run until a change, a stop or a repeat.
:::

:::answer
**Decidable.** Compare “ever writes #”: there $M$ may use the tape freely first.
:::

:::machine{#fig-first-change spec="toc-10-ex-first-change" depth="quick"}
:::
::::

::::example{#ex-moves-left level="gate" title="Does M ever move left?" view="row" adds="how many steps are enough, with a proof" depth="quick"}
$M$ has $k$ states. Show that “$M$ on $w$ ever moves left” is decidable.

:::step{why="A head that has never moved left gains one cell at every step."}
After $|w|$ steps the head is past the input. From there it reads only blanks.
:::

:::step{why="The head reads a blank every time, so the next step depends on the state alone."}
After $k$ more steps a state has come twice. The machine will go on in the same way.
:::

:::answer
Run $|w| + k + 1$ steps. If no left move has come, none ever will. **Decidable.**
:::

:::machine{#fig-moves-left spec="toc-10-ex-moves-left" depth="quick"}
:::
::::

:::trap{#trap-bounded title="Two versions that are decidable" depth="quick"}
“Enters $q$ **within 100 steps**”: run 100 steps and look. “A **DFA** enters $q$ on $w$”: the run ends with $w$.
:::
:::pyq{id="cse-2001-a-32" view="row" title="Does the run visit q?" tests="ex-enter" depth="quick"}
:::
:::practice{id="nx-toc-10-03-q05" view="row" title="Four questions about a state" depth="quick"}
:::

## Halting on the blank tape

**Picture it:** a cook who needs the shopping list from you. Write the list into the recipe itself, and the cook needs nothing from you any more. The dish is just as hard to cook.

**Spot it:** “started on a blank tape”, “halts on $\varepsilon$”, “halts on some input”, “halts on all inputs”.

No input looks easier. It is not. The input $w$ can be **moved into the machine**: new states write $w$ on the
tape first, and then $M$ runs as before.

:::machine{#fig-blank spec="toc-10-blank" depth="quick"}
:::

**Rule:** halts on $\varepsilon$, or on some input: undecidable but RE. Halts on every input: not even RE.

::::example{#ex-blank level="medium" title="Three questions about halting" depth="quick"}
$N$ erases its input, writes $w$ and runs $M$. What does this prove about “halts on $\varepsilon$”, “halts on some input” and “halts on every input”?

:::step{why="N does the same on every input."}
If $M$ halts on $w$, all three answers for $N$ are yes. If $M$ loops, all three are no.
:::

:::step{why="All three are undecidable, so only a yes that can be seen separates them."}
On $\varepsilon$: run it. On some input: run all inputs in turns. On every input: no finite run shows it.
:::

:::answer
All three are **undecidable**. The first two are RE, and the last is not.
:::
::::

:::trick{#trick-input-inside title="The input is no help" depth="quick"}
Cross out the input. Halting on $\varepsilon$ or on `0110` is as hard as halting on $w$, because the machine can write $w$ itself.

- **Works when:** the machine can write on its tape, and nothing limits its steps.
- **Fails when:** it cannot write. On a blank tape a machine with $k$ states then stops within $k$ steps or never: decidable.
- **Example:** “Does $M$ halt on `0110`?” Undecidable and RE, like halting itself.
:::

::::example{#ex-count-states level="easy" title="How many states does N need?" view="row" adds="the size of the machine you build" depth="quick"}
$M$ has 6 states and $w$ = `011`. $N$ writes $w$, goes back to its first symbol and becomes $M$. The last writing step already moves left. How many states are enough?

:::step{why="The states hold the word, one symbol in each."}
Writing `011` takes 3 states.
:::

:::step{why="Moving back needs no memory: one state repeats the same move until the blank."}
Move left over 0 and 1. At the blank, move right and become $M$.
:::

:::answer
$3 + 1 + 6 =$ **10** states. So $N$ is written down in finite time, whatever $M$ does.
:::

:::machine{#fig-count-states spec="toc-10-ex-count-states" depth="quick"}
:::
::::

::::example{#ex-no-writing level="medium" title="A machine that cannot write" view="row" adds="without writing, the state is the whole memory" depth="quick"}
$M$ has 5 states and never changes a symbol. It starts on the blank tape. Is halting decidable?

:::step{why="A machine that never writes on a blank tape reads a blank at every step."}
It sees only blanks, wherever it goes. So the next state depends on the state alone.
:::

:::step{why="There are only 5 states, and the next state depends on the state alone."}
After 5 steps it has been in 6 states, so one came twice.
:::

:::answer
**Decidable**: run 5 steps. If it is still running, it never stops.
:::

:::machine{#fig-no-writing spec="toc-10-ex-no-writing" depth="quick"}
:::
::::

::::example{#ex-one-does-one-not level="gate" title="One halts, the other does not" view="row" adds="two machines, and neither side is RE" depth="quick"}
$X = \{\langle M_1, M_2\rangle : M_1$ halts on the blank tape and $M_2$ does not$\}$. Is $X$ RE? Is its complement RE?

:::step{why="With M₁ known to halt, only the second machine decides the answer."}
Then $X$ asks whether $M_2$ loops. So “loops on blank” $\le_m X$, and $X$ is not RE.
:::

:::step{why="With M₂ known to loop, only the first machine decides the answer."}
Then $X$ asks whether $M_1$ halts. So HALT $\le_m X$. Complement both sides: $\overline{X}$ is not RE.
:::

:::answer
**Neither** is RE.
:::
::::

:::practice{id="nx-toc-10-03-q06" view="row" title="Which are undecidable?" depth="quick"}
:::
:::practice{id="nx-toc-10-03-q07" view="row" title="Some input, every input" depth="quick"}
:::

## Now assemble it yourself

:::machine{#try-order spec="toc-10-try-order" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $A \le B$: whoever answers $B$ can answer $A$.
- $B$ recursive or RE: so is $A$.
- $A$ undecidable or not RE: so is $B$.
- $A$ easy, or $B$ hard: nothing follows. To prove $B$ hard, start from a known hard problem.
- Frame for $N$: run $M$ on $w$, then do what the property asks. The two cases must get different answers.
- Halting on the blank tape or on some input: undecidable but RE. On every input: not RE.
:::

Next: [Rice’s theorem](lesson:rice), which does all these reductions at once.
