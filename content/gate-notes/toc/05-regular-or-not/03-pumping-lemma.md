---
id: pumping-lemma
subject: toc
chapter: regular-or-not
title: "The pumping lemma as a game"
order: 3
prerequisites: [is-it-regular]
pyq_topics: [toc/pumping]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every verdict is worked out by _checks/toc/ch05_lessons.py and ch05_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/toc/ch05_pyqs.py."
  - "Facts checked against Sipser, Introduction to the Theory of Computation, section 1.4 and problem 1.54; Hopcroft, Motwani and Ullman, section 4.1."
updated: "2026-12-22"
---

A town has four places. You take a walk of four steps, so you stand at five places, one after another. Then you have been somewhere twice. You walked in a circle, and nobody could stop you from walking it again.

:::why{#why-pumping-lemma}
- **The problem:** you feel that $a^nb^n$ has no DFA. A feeling is not a proof, and an exam wants the proof.
- **The obvious way:** show for every DFA that it fails.
- **Where it hurts:** there are infinitely many DFAs. You cannot test them one by one.
- **The idea:** find something that **every** DFA has in common. It has finitely many states, so a long string must visit one of them twice. The piece in between can be repeated or left out, and the machine does not notice. If the language does notice, the machine is wrong.
:::

:::viz{#story-walk-viz spec="toc-05-story-walk" mode="animate"}
:::

:::terms{#terms-pumping-lemma}
- **Lemma:** a small proved statement that is used as a tool.
- **Pigeonhole:** if five letters go into four boxes, some box gets two.
- **Pumping length $p$:** from this length on, a string must contain a repeatable piece. The number of states is always large enough.
- **To pump:** to repeat a piece, or to leave it out.
- **$y^i$:** the piece y written i times. $i = 0$ means that it is gone.
:::

:::world{#world-pumping-lemma}
- **Limits of tools:** it shows that no finite automaton checks matching brackets, so compilers need something stronger there.
- **Same thought elsewhere:** in any program with finitely many configurations, a run that is long enough repeats one of them.
- **Not for “yes”:** the lemma never proves that a language **is** regular. For that you give a machine.
:::

## Why long strings repeat

**On a small machine:** it has $p = 3$ states and reads `abb`, three symbols. It stands on four states: the start, and one after each symbol. Three names for four places, so one name comes twice.

The string is now in three parts: $x$ leads to the repeated state, $y$ goes round, $z$ goes on to the end.

A DFA with $p$ states reads $p$ symbols and stands on $p + 1$ states along the way. So some state comes
**twice**. The part read in between is a loop: leave it out or walk it again, and the string still ends
in the same state.

:::machine{#fig-loop spec="toc-05-loop" depth="quick"}
:::

:::theorem{#pumping name="Pumping lemma for regular languages" depth="quick"}
If $L$ is regular, there is a $p$ such that every $s \in L$ with $|s| \ge p$ can be cut as $s = xyz$ with

1. $|xy| \le p$,
2. $y \ne \varepsilon$,
3. $xy^iz \in L$ for every $i \ge 0$.
:::

**Read the three conditions in plain words:**

1. The circle comes early, within the first $p$ symbols, because by then a state has repeated.
2. The circle is real: at least one symbol long.
3. You may walk it 0, 1, 2 or any number of times, and the string stays accepted.

## Prove that a language is not regular

**Picture it:** a seller says: “my machine recognises your language.” You ask how many states it has, and give it a string.

- The seller shows where the machine goes round. You repeat that piece.
- Now you have a string that the machine accepts and your language does not contain. The claim is finished.

**Spot it:** “use the pumping lemma”, “prove that $L$ is not regular”.

:::table{#moves title="Who chooses what" depth="quick"}
| Move | Who | What |
|:--|:--|:--|
| 1 | opponent | the length $p$ |
| 2 | **you** | a string $s$ in $L$ with $\lvert s\rvert \ge p$ |
| 3 | opponent | the cut $x$, $y$, $z$ |
| 4 | **you** | a number $i$ that breaks it |
:::

You must beat **every** legal cut.

:::pattern{#fig-game spec="toc-05-game" depth="quick"}
:::

**The whole proof for $a^nb^n$, slowly:**

- The seller says $p$. You answer with $s = a^pb^p$, so that the first $p$ symbols are all a.
- The seller cuts. Wherever that is, $y$ lies in the first $p$ symbols, so it is a few a's.
- You write $y$ twice. Now there are more a's than b's, and the string is not in the language.

**Rule:** pick $s$ so that its first $p$ symbols are all the same letter. Then $y$ can hold only that
letter.

::::example{#ex-prove level="gate" title="More a’s than b’s" depth="quick"}
Prove that $\{a^nb^m : n > m\}$ is not regular.

:::step{why="This string is close to the border, so a small change breaks the rule."}
Pick $s = a^{p+1}b^p$.
:::

:::step{why="xy lies inside the first p symbols, and these are all a."}
So $y = a^k$ with $k \ge 1$.
:::

:::step{why="More a’s would keep the string in L. Fewer will not."}
Take $i = 0$: at most $p$ a’s and $p$ b’s. Out.
:::

:::answer
Every cut breaks with $i = 0$: **not regular**. Repeating $y$ would prove nothing here.
:::
::::

:::trick{#trick-direction title="Which way should you pump?" depth="quick"}
Start on the border of the condition. Then pump the way that crosses it: fewer of the first letter for $n > m$, more for $n < m$.

- **Works when:** the condition compares two blocks, and $y$ lies in the first one.
- **Fails when:** you use $i = 0$ out of habit. For $n < m$ and $s = a^pb^{p+1}$, removing a’s keeps the string in $L$. Take $i = 2$.
- **Example:** $n \ge m$: take $s = a^pb^p$ and $i = 0$.
:::

::::example{#ex-prove-pal view="row" level="easy" title="One b in the middle" adds="the marker b splits the string" depth="quick"}
Prove that $\{a^nba^n : n \ge 0\}$ is not regular.

:::step{why="The first p symbols are all a, so y holds only a’s."}
Pick $s = a^pba^p$.
:::

:::step{why="y stands before the b, so only the front block changes."}
Repeat it: more a’s before the b than after it.
:::

:::answer
Every cut breaks: **not regular**.
:::

:::pattern{#fig-x-prove-pal spec="toc-05-x-game-pal" depth="quick"}
:::
::::

::::example{#ex-prove-less view="row" level="medium" title="Fewer a’s than b’s" adds="a proof that needs i = 2" depth="quick"}
Prove that $\{a^nb^m : n < m\}$ is not regular.

:::step{why="This string lies on the border: one more a and it is out."}
Pick $s = a^pb^{p+1}$.
:::

:::step{why="Repeating y adds at least one a. Removing it would keep the string inside."}
$i = 2$: at least $p + 1$ a’s and only $p + 1$ b’s. Out.
:::

:::answer
**Not regular**, and $i = 0$ would have proved nothing.
:::

:::pattern{#fig-x-prove-less spec="toc-05-x-game-less" depth="quick"}
:::
::::

::::example{#ex-prove-powers view="row" level="gate" title="Lengths that double" adds="squeeze the new length between two members" depth="quick"}
Prove that $\{a^{2^n} : n \ge 0\}$ is not regular.

:::step{why="With one letter only the length changes."}
Pick $s = a^{2^p}$, and let $|y| = k$ with $1 \le k \le p$.
:::

:::step{why="Repeating y once adds k, and that is too little to reach the next power."}
$2^p < 2^p + k \le 2^p + p < 2^{p+1}$, because $p < 2^p$.
:::

:::answer
The new length lies strictly between two powers of 2: **not regular**.
:::

:::pattern{#fig-x-prove-powers spec="toc-05-x-game-powers" depth="quick"}
:::
::::

::::example{#ex-prove-ww view="row" level="gate" title="A good and a bad choice for ww" adds="a bad choice of s proves nothing" depth="quick"}
Prove that $\{ww : w \in \{a,b\}^*\}$ is not regular. Why does $s = a^{2p}$ not work?

:::step{why="With only a’s the opponent takes y = aa."}
$s = a^{2p}$ is a bad pick: every even number of a’s is in the language.
:::

:::step{why="The marker b keeps the two halves from sliding."}
Pick $s = a^pba^pb$. Now y changes only the first block of a’s.
:::

:::answer
$a^pba^pb$ wins against every cut, $a^{2p}$ does not.
:::

:::pattern{#fig-x-prove-ww spec="toc-05-x-game-ww" depth="quick"}
:::
::::

:::practice{id="nx-toc-05-03-q01" view="row" title="Choose the winning move" depth="quick"}
:::
:::practice{id="nx-toc-05-03-q02" view="row" title="How many legal cuts?" depth="quick"}
:::

## The smallest pumping length

**Picture it:** how long must a walk be before it is **certain** to contain a circle that you may repeat? Not every language needs as many steps as its machine has states.

**Spot it:** “which can be a pumping length?”, usually for $\{a^{r+sk}\} \cup \{b^{t+uk}\}$.

Test a candidate $p$ against the strings of length at least $p$. One stuck string rules it out.

:::pattern{#fig-lengths spec="toc-05-lengths" depth="quick"}
:::

**Rule:** for lengths $f, f + s, f + 2s, \ldots$ of one letter, the smallest pumping length is
$\max(f + 1,\ s)$. For a union of two letters take the larger one. Every larger $p$ works too.

::::example{#ex-length level="gate" title="Two loops" depth="quick"}
Smallest pumping length of $\{a^{4+2k}\} \cup \{b^{3+7k}\}$, $k \ge 0$?

:::step{why="The shortest string of each letter has nothing to remove, so p must be longer than it."}
$a^4$ and $b^3$ are stuck: $p \ge 5$.
:::

:::step{why="In a longer string y must be whole loops, and y has at most p symbols."}
$b^{10}$ needs $|y| = 7$, so $p \ge 7$.
:::

:::answer
$\max(5, 2, 4, 7) =$ **7**.
:::
::::

:::trick{#trick-largest title="Take the largest option" depth="quick"}
If $p$ works, every larger number works too. So when just one option can be a pumping length, it is the largest.

- **Works when:** the question asks which one **can** be a pumping length, with a single answer.
- **Fails when:** it asks for the **smallest** one. For $\{a^{4+2k}\}$, 6 works, but the smallest is 5.
- **Example:** $\{a^{1+5k}\}$ with options 2, 3, 4, 7: only 7 can be right. Check: $\max(2, 5) = 5 \le 7$.
:::

::::example{#ex-len-astar view="row" level="easy" title="The smallest possible case" adds="the smallest value there is" depth="quick"}
Smallest pumping length of $a^*$? (p is at least 1.)

:::step{why="Already the string a can be pumped: with y = a you get every number of a’s."}
$p = 1$ works, and p cannot be smaller.
:::

:::answer
**1.**
:::
::::

::::example{#ex-len-ab view="row" level="medium" title="One fixed letter first" adds="the loop may come after a fixed start" depth="quick"}
Smallest pumping length of $ab^*$?

:::step{why="The string a is stuck: remove it and nothing legal is left."}
So $p \ge 2$.
:::

:::step{why="Longer strings have a b among the first two symbols."}
y = b works.
:::

:::answer
**2.**
:::

:::machine{#fig-x-len-ab spec="toc-05-x-len-ab" depth="quick"}
:::
::::

::::example{#ex-len-loop view="row" level="gate" title="The loop is longer than the start" adds="the loop decides, not the shortest string" depth="quick"}
Smallest pumping length of $\{a^{3+5k}\}$, $k \ge 0$?

:::step{why="The shortest string is stuck."}
$a^3$: $p \ge 4$.
:::

:::step{why="y must be a whole loop of 5."}
$a^8$ needs $|y| = 5 \le p$.
:::

:::answer
$\max(3 + 1, 5) =$ **5**.
:::

:::pattern{#fig-x-len-loop spec="toc-05-x-len-loop" depth="quick"}
:::
::::

::::example{#ex-len-finite view="row" level="gate" title="A finite language" adds="no string is long enough" depth="quick"}
Smallest pumping length of $\{a, bb, abab\}$?

:::step{why="In a finite language nothing can be repeated for ever."}
Every string of the language is stuck.
:::

:::step{why="p must be larger than the longest one."}
Then no string is long enough, and the lemma holds without any work.
:::

:::answer
**5**, one more than the longest string.
:::
::::

:::trap{#trap-states title="p is not the number of states" depth="quick"}
A DFA with $n$ states shows that $p = n$ **works**. A smaller $p$ may work as well. For a finite language the smallest is (longest length) + 1.
:::

:::pyq{id="cse-2019-cs-15" view="row" title="Can this be a pumping length?" tests="fig-lengths,ex-length" depth="quick"}
:::
:::practice{id="nx-toc-05-03-q03" view="row" title="Two loops, find the smallest" depth="quick"}
:::
:::practice{id="nx-toc-05-03-q04" view="row" title="A finite language" depth="quick"}
:::

## Passing the lemma proves nothing

**Picture it:** every dog has four legs. This animal has four legs. Is it a dog? No legs at all would prove that it is not one. Four legs prove nothing.

**Spot it:** “$L$ satisfies the pumping lemma. Then $L$ is…”

The lemma says: regular **implies** pumpable. The arrow does not turn round.

:::pattern{#fig-survive spec="toc-05-survive" depth="quick"}
:::

**Rule:** fails the lemma: not regular. Passes the lemma: no conclusion.

::::example{#ex-direction level="medium" title="Four short claims" depth="quick"}
True or false? (i) Regular languages can fail the lemma. (ii) Some non-regular languages pass it. (iii) $a^nb^n$ passes it.

:::step{why="Regular implies pumpable, without exception."}
(i) is false.
:::

:::step{why="The language in the figure passes and is not regular."}
(ii) is true.
:::

:::step{why="Every cut of aᵖbᵖ breaks."}
(iii) is false.
:::

:::answer
Only **(ii)** is true.
:::
::::

:::trick{#trick-one-way title="Strike out “satisfies, so”" depth="quick"}
Any option that concludes something from “$L$ satisfies the pumping lemma” is wrong, whichever way it concludes.

- **Works when:** passing the lemma is the only fact you have.
- **Fails when:** the text says $L$ does **not** satisfy it. Then “$L$ is not regular” is a correct conclusion.
- **Example:** “$L$ satisfies the lemma, so $L$ is infinite” is wrong as well: every finite language satisfies it.
:::

::::example{#ex-finite-passes view="row" level="easy" title="Do finite languages satisfy the lemma?" adds="finite languages pass without any pumping" depth="quick"}
$L = \{ab\}$. Is there a pumping length?

:::step{why="The lemma speaks only about strings of length at least p."}
Take $p = 3$. There are none.
:::

:::answer
**Yes.** Every finite language is regular, so it has to satisfy the lemma.
:::

:::pattern{#fig-x-finite-passes spec="toc-05-x-finite-passes" depth="quick"}
:::
::::

::::example{#ex-shield view="row" level="medium" title="A shield of c’s" adds="build a language that fools the lemma" depth="quick"}
$L = \{c^ia^nb^n : i \ge 1\} \cup \{a,b\}^*$. Does it satisfy the lemma? Is it regular?

:::step{why="Pumping a c never touches the a’s and b’s."}
With a c in front, pump one c. If no c is left, the string is in $\{a,b\}^*$. Without c’s anything may be pumped.
:::

:::step{why="Cutting with `ca*b*` leaves exactly one c, and the shield is gone."}
$L \cap ca^*b^* = \{ca^nb^n\}$: not regular.
:::

:::answer
It **passes the lemma and is not regular**.
:::

:::pattern{#fig-x-shield spec="toc-05-x-shield" depth="quick"}
:::
::::

::::example{#ex-contra view="row" level="gate" title="Which argument is correct?" adds="failing can be carried over to the complement" depth="quick"}
(i) “$L$ fails the lemma, so $L$ is not regular.” (ii) “$\overline{L}$ fails the lemma, so $L$ is not regular.” (iii) “$L$ passes, so $L$ is regular.”

:::step{why="Every regular language passes, so one that fails is not regular."}
(i) is correct.
:::

:::step{why="Regular languages are closed under complement."}
(ii) $\overline{L}$ is not regular, so $L$ is not either. Correct.
:::

:::step{why="Some languages that are not regular pass as well."}
(iii) is wrong.
:::

:::answer
**(i) and (ii).** When $L$ passes, try its complement.
:::
::::

::::example{#ex-choose-tool view="row" level="gate" title="When the lemma is stuck" adds="two tools for when the lemma is stuck" depth="quick"}
$L = \{c^ia^nb^n : i \ge 1\} \cup \{a,b\}^*$ passes the lemma. Name two other ways to show that it is not regular.

:::step{why="The cut allows one c only, and that takes the shield away."}
Intersect with $ca^*b^*$ and use that $ca^nb^n$ is not regular.
:::

:::step{why="Each start wants its own number of b’s, so the classes never end."}
$x_i = ca^i$ with the ending $b^i$.
:::

:::answer
**Intersection** with a regular language, or **Myhill–Nerode**.
:::
::::

:::pyq{id="it-2005-cs-40" view="row" title="It satisfies both pumping lemmas" tests="fig-survive" depth="quick"}
:::
:::practice{id="nx-toc-05-03-q05" view="row" title="Which claims about the lemma hold?" depth="quick"}
:::

## Empty, finite or infinite?

**Picture it:** if your walk may contain a circle, you can make it as long as you like. If no way to the goal has a circle, there are only finitely many ways.

**Spot it:** “a DFA with $n$ states accepts a string of length…”, “is $L$ infinite?”

The same loop answers this too. A language is infinite when an accepted string can use a loop.

**Why those numbers?**

- Without a circle, a run visits each of the $n$ states at most once, so it reads fewer than $n$ symbols.
- A longer string has a circle. Take circles out one at a time, each at most $n$ long, and you land between $n$ and $2n - 1$.

:::pattern{#fig-endless spec="toc-05-endless" depth="quick"}
:::

**Rule:** for a DFA with $n$ states, $L$ is not empty exactly when some accepted string is **shorter than**
$n$. $L$ is infinite exactly when some accepted string has length $n$ to $2n - 1$.

::::example{#ex-endless level="gate" title="Read the lengths" depth="quick"}
A DFA with 4 states accepts exactly one string of length 3 and no string of length 4, 5, 6 or 7. Is $L$ finite? How long is its longest string?

:::step{why="With n = 4 states, an infinite language has a string of length 4 to 7."}
None is accepted, so $L$ is finite.
:::

:::step{why="In a finite language no accepted string has n or more symbols."}
The longest possible length is 3, and one such string is accepted.
:::

:::answer
**Finite**, and the longest string has length 3.
:::
::::

:::trick{#trick-cross-out title="Cross out useless states" depth="quick"}
Cross out states that the start cannot reach, and states that cannot reach a double ring. If any loop is left, $L$ is infinite.

- **Works when:** every arrow reads a symbol.
- **Fails when:** the loop reads only ε. Going round it adds nothing, so the language can still be finite.
- **Example:** in the figure, choose *Loop in the dead state*: the loop is crossed out, so $L$ is finite.
:::

::::example{#ex-one-long view="row" level="easy" title="One long string is enough" adds="a single string can prove “infinite”" depth="quick"}
A DFA with 5 states accepts a string of length 9. What do you know about $L$?

:::step{why="9 symbols visit 10 states, and there are only 5: some state comes twice."}
Walk that loop again and again.
:::

:::answer
**$L$ is infinite.**
:::
::::

::::example{#ex-unreachable view="row" level="medium" title="A loop that does not count" adds="a loop on an accepting state may not count" depth="quick"}
A DFA has a loop on an accepting state, but the start cannot reach that state. Is $L$ infinite?

:::step{why="No string ever arrives at that state."}
The state can be crossed out, and the loop goes with it.
:::

:::answer
**Not because of that loop.** Check the states that are left.
:::

:::pattern{#fig-x-unreachable spec="toc-05-x-unreachable" depth="quick"}
:::
::::

::::example{#ex-how-many view="row" level="gate" title="How many strings must be tested?" adds="count the strings of the test" depth="quick"}
A DFA over $\{a,b\}$ has 3 states. How many strings must be tested at most to decide (i) whether $L$ is empty, (ii) whether $L$ is infinite?

:::step{why="L is not empty exactly when a string of length 0 to 2 is accepted."}
$1 + 2 + 4 = 7$.
:::

:::step{why="L is infinite exactly when a string of length 3 to 5 is accepted."}
$8 + 16 + 32 = 56$.
:::

:::answer
**7 and 56.**
:::
::::

::::example{#ex-same-language view="row" level="gate" title="Are two DFAs equal?" adds="decide whether two DFAs are equal" depth="quick"}
$M_1$ has 3 states and $M_2$ has 4. They differ on some string. How long is the shortest such string at most, by the product machine?

:::step{why="Both machines run side by side, and a state accepts when exactly one of them does."}
That is a product DFA with $3 \cdot 4 = 12$ states.
:::

:::step{why="It is not empty, so it accepts something shorter than its number of states."}
At most $12 - 1$ symbols.
:::

:::answer
**11.** So comparing two DFAs is a finite job.
:::

:::machine{#fig-x-same-language spec="toc-05-x-same" depth="quick"}
:::
::::

:::practice{id="nx-toc-05-03-q06" view="row" title="A long string in an infinite language" depth="quick"}
:::
:::practice{id="nx-toc-05-03-q07" view="row" title="Four claims about lengths" depth="quick"}
:::

## Your turn

Before you cut, look for a piece whose number of repeats nobody checks.

Now sit on the other side. For which language can you save the string?

:::pattern{#try-cut spec="toc-05-cut" depth="quick"}
:::

:::proof{#why-lemma of="the pumping lemma" depth="deep"}
Let a DFA with $p$ states accept $s$, $|s| \ge p$. The first $p$ symbols visit $p + 1$ states, so two of them are equal: after $j$ and after $k$ symbols, with $j < k \le p$.

Let $x$ be the first $j$ symbols, $y$ the next $k - j$, and $z$ the rest. Then $|xy| = k \le p$ and $y \ne \varepsilon$. Reading $y$ leads from that state back to itself, so $xy^iz$ ends in the same accepting state for every $i \ge 0$.
:::

:::proof{#why-smallest of="the smallest length for one loop" depth="deep"}
Let the lengths be $f, f+s, f+2s, \ldots$ with $s \ge 1$. The string of length $f$ is stuck: removing anything leaves a length below $f$. So $p \ge f + 1$. In any longer string $|y|$ must be a multiple of $s$, because $i = 2$ must land in the language. So the string of length $f + ts$ is stuck whenever $p < s$.

Now let $p \ge \max(f+1, s)$. Every tested string has length at least $f + s$, and $|y| = s$ is legal and works.
:::

:::proof{#why-lengths of="the length tests" depth="deep"}
**Not empty.** The shortest accepted string visits no state twice. Otherwise cut out the loop and get a shorter one. So it has fewer than $n$ symbols.

**Infinite.** A string of length at least $n$ contains a loop, and repeating the loop gives endlessly many. The other way round, take the shortest accepted string of length at least $n$. If it had $2n$ or more symbols, remove one loop from its first $n$ symbols. At most $n$ symbols go, so at least $n$ stay: a shorter one, which cannot be.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Opponent: $p$ and the cut. You: $s$ and $i$.
- Pick $s$ whose first $p$ symbols are one letter.
- Often $i = 0$ is the move that breaks.
- You must beat every cut, not one.
- Smallest $p$ for one loop: $\max(f + 1, s)$. Every larger $p$ works.
- Failing proves “not regular”. Passing proves nothing.
- $n$ states: infinite exactly when a length from $n$ to $2n-1$ is accepted.
:::

Next: [count the states before you draw](lesson:myhill-nerode).
