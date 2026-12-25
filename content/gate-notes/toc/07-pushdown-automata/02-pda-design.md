---
id: pda-design
subject: toc
chapter: pushdown-automata
title: Design a PDA, pattern by pattern
order: 2
prerequisites: [pda]
pyq_topics: [toc/cfg]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every machine is checked against its language, string by string, by _checks/toc/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (toc/cfg); every key derived again in _checks/toc/ch07_pyqs.py."
  - "The last four patterns have no design question of their own in the bank. Their languages return in the questions on deterministic and context-free languages."
updated: "2026-12-22"
---

A tea stall lets regular guests pay later. For every cup the owner puts a stone on a pile. For every payment a stone goes away. In the evening the pile must be gone. The owner never writes down a number, and still nobody can cheat.

:::why{#why-pda-design}
- **The problem:** you have a condition such as “twice as many b's as a's” and need a stack machine for it.
- **The obvious way:** draw states and try which pushes and pops might work.
- **Where it hurts:** the machine then works for the strings you tried, and you cannot say why. The next question has a small change, and you begin again.
- **The idea:** decide first **what one symbol on the stack means**. In nearly every case it is a debt: something was promised and is still to come. Then every move follows from the meaning.
:::

:::viz{#story-debt-viz spec="toc-07-story-debt" mode="animate"}
:::

:::terms{#terms-pda-design}
- **Debt:** a symbol on the stack that stands for a letter still to come.
- **To match:** to pay one debt with one letter.
- **Surplus:** letters that are left over after all debts are paid.
- **Mirror $w^R$:** the string w written backwards.
- **$\#a$:** the number of a's in a string.
- **Lead:** by how much one side is ahead.
:::

:::world{#world-pda-design}
- **HTML:** an opened `<ul>` owes a `</ul>`. The browser's checker pushes it and waits.
- **Files and locks:** what a program opens it should close again, best in the opposite order.
- **Undoing a trip through folders:** each step into a folder is pushed, and each “back” pops one.
:::

## One question decides the design

Try it on the stall: “One stone means **one cup that is not yet paid**.” If a cup costs two coins, change only the meaning: “one stone means **one coin still owed**”. Then each cup puts down two stones. No new state is needed.

Before you draw a state, finish this sentence: **“One symbol on the stack means …”**

:::definition{#debt term="A debt" depth="quick"}
A symbol on the stack is a letter that is **still owed**. Reading the first kind of letter makes a debt.
Reading the other kind pays one. Z on top means that nothing is owed.
:::

If you cannot finish the sentence, no number of states will help.

## What is one letter worth?

**Picture it:** the price list of the stall. A cup costs 2 coins, so it makes 2 debts. If the guest may decide between 1 and 2 coins, the machine guesses at every cup.

**Spot it:** “give a PDA for $a^nb^{2n}$”, or a range such as $n \le m \le 2n$.

Let the push do the arithmetic. A range means a **choice** of how much to push.

**On values, $a^nb^{2n}$ with `aabbbb`:** the first a pushes XX, the second a pushes XX. Four X's lie there. Four b's take one each. The pile is empty at the end.

:::machine{#fig-range spec="toc-07-range" depth="quick"}
:::

**Rule:** for $0^n1^m$ with $pn \le m \le qn$, each 0 pushes any number of X’s from $p$ to $q$.

::::example{#ex-ratio level="gate" title="Two a’s for three b’s" depth="quick"}
Design a PDA for $\{a^{2n}b^{3n} \mid n \ge 1\}$.

:::step{why="One a is worth one and a half b's, and half a symbol cannot be pushed."}
Work in pairs. Let the state remember whether the number of a’s is odd or even.
:::

:::step{why="A pair of a's is worth three b's."}
Push nothing on the first a of a pair, and XXX on the second. Each b pops one X.
:::

:::answer
Go to the b’s only after an even number of a’s. Accept when Z shows. Nothing is guessed.
:::
::::

:::trick{#trick-one-zero title="Test the range with one 0" depth="quick"}
Put $n = 1$ and list the possible $m$. Each value is one push move.

- **Works when:** the range is $pn \le m \le qn$, with nothing added.
- **Fails when:** a constant is added, as in $n \le m \le 2n + 1$.
- **Example:** there $n = 1$ gives 1, 2, 3, but three push moves would also accept `00111111`. Push one or two, and allow **one** free 1 at the end.
:::

::::example{#ex-triple view="row" level="easy" title="Three b’s for each a" adds="a larger ratio changes only the push" depth="quick"}
Design a PDA for $\{a^nb^{3n} \mid n \ge 1\}$.

:::step{why="One a owes three b’s."}
Push XXX for each a.
:::

:::step{why="One b pays one X."}
Pop X for each b, and accept when Z shows.
:::

:::answer
Only the push changes from $a^nb^n$.
:::

:::machine{#fig-x-triple spec="toc-07-ex-triple" depth="quick"}
:::
::::

::::example{#ex-plus-two view="row" level="medium" title="Two b’s more than a’s" adds="a constant is one debt at the start, not one for each letter" depth="quick"}
Design a PDA for $\{a^nb^{n+2} \mid n \ge 0\}$.

:::step{why="The two extra b’s are needed once, not for each a."}
Put XX on the stack **once**, before the first letter.
:::

:::step{why="The rest are equal numbers."}
Push X for each a, pop X for each b.
:::

:::answer
Start with two debts. A constant is paid once, a ratio for every letter.
:::

:::machine{#fig-x-plus-two spec="toc-07-ex-plus-two" depth="quick"}
:::
::::

::::example{#ex-at-most view="row" level="medium" title="At most needs no guess" adds="a range that starts at 0 needs no guess" depth="quick"}
Design a **deterministic** PDA for $\{a^nb^m \mid n \ge 1, \; m \le 3n\}$.

:::step{why="There is no lower limit, so nothing has to be guessed."}
Always push the most: XXX.
:::

:::step{why="X’s may be left over."}
Make both states accept, whatever is on top.
:::

:::answer
The b’s get stuck only when all X’s are used up. A range from 0 is a limit, not a choice.
:::

:::machine{#fig-x-at-most spec="toc-07-ex-at-most" depth="quick"}
:::
::::

::::example{#ex-once view="row" level="gate" title="Choose once, not for every letter" adds="a choice made once, against a choice made for every letter" depth="quick"}
Design a PDA for $\{a^nb^m \mid m = n \text{ or } m = 2n, \; n \ge 1\}$.

:::step{why="One a owes 1 and the other owes 2, but 3 is neither 2 nor 4."}
A free choice for each a is wrong: `aabbb` would get in.
:::

:::step{why="The choice is made once, and the state remembers it."}
Use one state that pushes X and one that pushes XX.
:::

:::answer
The guess is in the **first move**. After it, both branches are deterministic.
:::

:::machine{#fig-x-once spec="toc-07-ex-once" depth="quick"}
:::
::::

:::pyq{id="cse-2001-b-54" view="row" title="Two b’s for each a, no guessing" tests="ex-ratio,fig-range" depth="quick"}
:::
:::pyq{id="cse-2000-b-8-b" view="row" title="Between one and two 1s for each 0" tests="fig-range" depth="quick"}
:::
:::practice{id="nx-toc-07-02-q01" view="row" title="How many ways to push?" depth="quick"}
:::

## Mirrors

**Picture it:** put cards on a pile one by one: 1, 2, 3. Take them off: 3, 2, 1. The pile turns the order round without any effort.

**Spot it:** $ww^R$, $wcw^R$, “palindromes”, or blanks to fill in such a machine.

A stack gives letters back in **reverse** order. That is exactly a mirror. The only question is how the
machine learns that the middle has come.

:::machine{#fig-mirror spec="toc-07-mirror" depth="quick"}
:::

::::example{#ex-flip level="medium" title="A mirror that swaps the letters" depth="quick"}
Accept $w\,x$, where $x$ is $w^R$ with every a changed to b and every b to a. So `aabb` and `abab` are in.

:::step{why="The order is still reversed, so the shape of the machine stays."}
Push every letter. Guess the middle without reading.
:::

:::step{why="Only the comparison changes."}
In the second half use `a, b/ε` and `b, a/ε`.
:::

:::answer
The same machine with two labels changed. The stack fixes the order; the pop moves fix the comparison.
:::
::::

:::trick{#trick-middle-arrow title="Read only the arrow to the pop state" depth="quick"}
It reads nothing: even length. It reads one letter: odd length. It reads a mark: no guess.

- **Works when:** every other letter is pushed as itself and popped as itself.
- **Fails when:** different letters push the same symbol. Then the stack holds only a length, not the letters.
- **Example:** if a and b both push X, the even machine accepts `aabb`, which is no palindrome.
:::

::::example{#ex-same-length view="row" level="easy" title="Same length, any letters" adds="comparing lengths needs only one stack symbol" depth="quick"}
Design a PDA for $\{wcx \mid w, x \in \{a, b\}^*, \; |w| = |x|\}$.

:::step{why="The letters are not compared."}
Push the same X for a and for b.
:::

:::step{why="c shows that the second half begins."}
After c, pop one X for every letter.
:::

:::answer
One stack symbol is enough. A second symbol is needed only when the **letters** must agree.
:::

:::machine{#fig-x-same-length spec="toc-07-ex-same-length" depth="quick"}
:::
::::

::::example{#ex-mirror-tail view="row" level="medium" title="The mirror, and then anything" adds="Z on top can mean that the rest is free" depth="quick"}
Design a PDA for $\{wcx \mid x \text{ begins with } w^R\}$ with $w, x \in \{a, b\}^*$.

:::step{why="x starts with the mirror of w."}
After c, each letter must equal the top.
:::

:::step{why="The condition is met, and the rest of x is free."}
When Z shows, go to an accepting state that reads any letter.
:::

:::answer
Z on top means the job is done, not that the string is over.
:::

:::machine{#fig-x-mirror-tail spec="toc-07-ex-mirror-tail" depth="quick"}
:::
::::

::::example{#ex-free-middle view="row" level="medium" title="A free block in the middle" adds="a whole block can be the mark" depth="quick"}
Design a PDA for $\{a^nb^ma^n \mid n, m \ge 1\}$. Must it guess?

:::step{why="The two outer blocks have the same length."}
Push X for each a. After the b’s, pop X for each a.
:::

:::step{why="They only show that the first block is over."}
The b’s leave the stack alone.
:::

:::answer
No guess. The b’s are a **mark**, however many there are.
:::

:::machine{#fig-x-free-middle spec="toc-07-ex-free-middle" depth="quick"}
:::
::::

::::example{#ex-not-mirror view="row" level="gate" title="Every string that is not a palindrome" adds="to show that two things differ, guess one place" depth="quick"}
Design a PDA for all strings over {a, b} with $w \ne w^R$.

:::step{why="One mistake is enough to break the mirror."}
Look for one bad pair: two places equally far from the two ends, with different letters.
:::

:::step{why="The X’s store the distance from the start."}
Push X for each letter before the first place. There, keep the letter in the state.
:::

:::step{why="That makes both distances equal."}
Skip some letters and guess the partner. It must be the other letter, and then one letter for each X must follow.
:::

:::answer
The stack stores a **distance**, not the letters. “Not equal” is often easier than “equal”: guess one mistake.
:::

:::machine{#fig-x-not-mirror spec="toc-07-ex-not-mirror" depth="quick"}
:::
::::

:::pyq{id="cse-2000-b-8-a" view="row" title="Add two edges" tests="fig-mirror" depth="quick"}
:::
:::pyq{id="cse-1996-b-61" view="row" title="Fill the four blanks" tests="fig-mirror" depth="quick"}
:::

:::note{#note-96 title="About GATE 2000 and 1996" depth="quick"}
2000: that stack starts empty, so read strictly the machine also accepts ε. The two edges are still the
answer.

1996: the printed list has no move for a on top of b, or b on top of a. So `abba` gets stuck. The blanks
are still what the question wants.
:::

:::practice{id="nx-toc-07-02-q02" view="row" title="How many strings of length 7?" depth="quick"}
:::

## Equal, more, fewer or different

**Picture it:** dancers pair up, one from each row. When the music stops, look who is left standing. Nobody, somebody from the first row, or somebody from the second: that is all that can happen.

**Spot it:** $a^nb^m$ with $n > m$, $n < m$ or $n \ne m$.

Match the b’s against the a’s as always. Then look at **what is left over**.

:::machine{#fig-endings spec="toc-07-endings" depth="quick"}
:::

::::example{#ex-atleast level="medium" title="At least as many b’s as a’s" depth="quick"}
Change the machine so that it accepts $\{a^nb^m \mid m \ge n\}$.

:::step{why="At least means equal or more."}
Take the ending for Z on top, so equal strings are accepted.
:::

:::step{why="After that, extra b's are welcome."}
Add the loop `b, Z/Z` on the accepting state.
:::

:::answer
Two moves: `ε, Z/Z` into the accepting state and `b, Z/Z` on it.
:::
::::

:::trick{#trick-split title="Split “different” into two" depth="quick"}
Never test $n \ne m$ directly. Write it as $n > m$ **or** $n < m$, and keep both endings.

- **Works when:** there is one ≠, between two blocks.
- **Fails when:** two of them are joined by “and”. A guess gives “or”, never “and”.
- **Example:** $a^ib^jc^k$ with $i \ne j$ and $j \ne k$. Two endings joined by a guess would accept `abbcc`, where $j = k$.
:::

::::example{#ex-one-more view="row" level="easy" title="Exactly one a too many" adds="test an exact difference by looking under the top" depth="quick"}
Accept $\{a^{m+1}b^m \mid m \ge 0\}$.

:::step{why="Exactly one X must be left."}
After matching, pop one X without reading.
:::

:::step{why="If X shows, there were more a’s left."}
Accept only if Z shows now.
:::

:::answer
To test “exactly one”, take it away and look **under** it.
:::

:::machine{#fig-x-one-more spec="toc-07-ex-one-more" depth="quick"}
:::
::::

::::example{#ex-near view="row" level="medium" title="Nearly equal" adds="a small tolerance is a few more endings" depth="quick"}
Accept $\{a^nb^m \mid |n - m| \le 1\}$.

:::step{why="A difference of at most 1 allows nothing else."}
Write three cases: $n = m$, $n = m + 1$ and $m = n + 1$.
:::

:::step{why="Each case ends with its own picture of the stack."}
Accept with Z on top, with one X above Z, or after one more b with Z on top.
:::

:::answer
Three endings after the same matching.
:::

:::machine{#fig-x-near spec="toc-07-ex-near" depth="quick"}
:::
::::

::::example{#ex-state-helps view="row" level="medium" title="Equal, and an even number" adds="a remainder goes into the state, the comparison into the stack" depth="quick"}
Accept $\{a^nb^n \mid n \ge 2 \text{ is even}\}$.

:::step{why="“Even” needs one bit, and a state can keep it."}
Let two states take turns while the a’s are read.
:::

:::step{why="Then the number of a’s is even when matching begins."}
Only the second a of a pair may lead on to the b’s.
:::

:::answer
Conditions about remainders go into the **state**. The stack stays free for the comparison.
:::

:::machine{#fig-x-state-helps spec="toc-07-ex-state-helps" depth="quick"}
:::
::::

::::example{#ex-not-double view="row" level="gate" title="Not twice as many" adds="different endings work for a ratio too" depth="quick"}
Accept $\{a^nb^m \mid m \ne 2n\}$.

:::step{why="This is the machine for exactly twice as many b’s."}
Push XX for each a, pop X for each b.
:::

:::step{why="These are the two ways to be unequal: too few b’s, or too many."}
Accept if an X is left, or if a b comes with Z on top.
:::

:::answer
“Not equal” always reuses the matching for “equal”.
:::

:::machine{#fig-x-not-double spec="toc-07-ex-not-double" depth="quick"}
:::
::::

:::practice{id="nx-toc-07-02-q03" view="row" title="Which last moves are right?" depth="quick"}
:::

## The letters come in any order

**Picture it:** two teams score in any order. You do not need both results, only “A leads by 3”. A goal for B makes it 2. If it is level, the next goal decides who leads.

**Spot it:** “equal number of a’s and b’s”, with no fixed order.

There is no first half to store. Keep only the **lead**: who is ahead, and by how much.

:::machine{#fig-leader spec="toc-07-leader" depth="quick"}
:::

::::example{#ex-double level="gate" title="Twice as many b’s as a’s" depth="quick"}
Accept all strings with $\#b = 2 \cdot \#a$, in any order.

:::step{why="One a is worth two b's."}
An a counts two for the a side. A b counts one for the b side.
:::

:::step{why="An a may meet a lead of one single b."}
Then it pops that B, and its second half starts a lead of one A. An extra state remembers the half.
:::

:::answer
The stack holds A’s or B’s, never both. Accept when Z shows.
:::
::::

:::trick{#trick-weights title="Give every letter a weight" depth="quick"}
Choose weights so that a good string adds up to 0. A push adds, a pop subtracts.

- **Works when:** the condition is one equation, and the order of letters is free.
- **Fails when:** the order matters too.
- **Example:** for $\#b = 2 \cdot \#a$ take $a = +2$, $b = -1$. For brackets take $+1$ and $-1$: `)(` adds up to 0 and is still wrong.
:::

::::example{#ex-plus-one view="row" level="easy" title="One a more, in any order" adds="any order, with a fixed difference" depth="quick"}
Accept all strings with $\#a = \#b + 1$.

:::step{why="The stack holds the lead."}
At the end the stack must hold one A above Z.
:::

:::step{why="A second A below it would mean a lead of two."}
Pop A without reading, and check for Z.
:::

:::answer
The lead machine, with another ending.
:::

:::machine{#fig-x-plus-one spec="toc-07-ex-plus-one" depth="quick"}
:::
::::

::::example{#ex-must-lead view="row" level="medium" title="When the order does matter" adds="the order of the letters returns when one side may not lead" depth="quick"}
Change the lead machine so that it accepts balanced brackets.

:::step{why="A closing bracket may never be ahead."}
Delete the moves that push a lead for “)”.
:::

:::step{why="Z means that no bracket is open."}
Now “)” with Z on top gets stuck.
:::

:::answer
Balanced = equal numbers **and** no beginning with more “)”. Two deleted moves say exactly that.
:::

:::machine{#fig-x-must-lead spec="toc-07-ex-must-lead" depth="quick"}
:::
::::

::::example{#ex-two-kinds view="row" level="gate" title="Two kinds of brackets" adds="the stack must know which symbol is open, not only how many" depth="quick"}
Accept balanced strings over ( ) [ ]. Is one counter for each kind enough?

:::step{why="Two counters would accept it."}
Test `([)]`. It has one pair of each kind, but the pairs cross.
:::

:::step{why="The bracket opened last must close first."}
Push the bracket itself. A closing bracket must meet its own kind on top.
:::

:::answer
No. The stack must remember **which** bracket is open, not only how many.
:::

:::machine{#fig-x-two-kinds spec="toc-07-ex-two-kinds" depth="quick"}
:::
::::

::::example{#ex-unequal view="row" level="gate" title="Different numbers, any order" adds="any order, and the lead must not be zero" depth="quick"}
Accept all strings with $\#a \ne \#b$.

:::step{why="The stack shows who is ahead."}
At the end, A or B must be on top.
:::

:::step{why="Z on top means equal."}
Give Z no way out.
:::

:::answer
Two endings: `ε, A/A` and `ε, B/B`.
:::

:::machine{#fig-x-unequal spec="toc-07-ex-unequal" depth="quick"}
:::
::::

:::practice{id="nx-toc-07-02-q04" view="row" title="Strings of length 8" depth="quick"}
:::

## Three blocks, one equation

**Picture it:** one person pays for two others. That person stands in the middle, or on the outside, and must first settle with the one whose debt lies on top.

**Spot it:** $a^ib^jc^k$ with $j = i + k$, $k = i + j$ or $i = j + k$.

Find the block that is the **sum**. It settles its debts with both others.

:::machine{#fig-blocks spec="toc-07-blocks" depth="quick"}
:::

::::example{#ex-nested level="gate" title="Four blocks, two pairs" depth="quick"}
Design a PDA for $\{a^nb^mc^md^n \mid n, m \ge 1\}$.

:::step{why="The b's are stored last, so they come back first."}
Push X for each a, then Y for each b.
:::

:::step{why="The c's must meet the Y's, which are on top."}
Pop Y for each c, then X for each d.
:::

:::answer
It works because the pairs are **nested**: b with c inside a with d.
:::
::::

:::trick{#trick-arcs title="Draw an arc for each pair" depth="quick"}
Join the blocks that must match. Arcs side by side or nested: one stack is enough. Arcs that cross: it is not.

- **Works when:** each pair is its own equation, as in $a^nb^mc^nd^m$.
- **Fails when:** there is only **one** equation, such as $i + j = k + l$. Arcs from a to c and b to d cross, and still one counter is enough.
- **Example:** push for a and b, pop for c and d.
:::

::::example{#ex-free-c view="row" level="easy" title="The third block is free" adds="a block without a partner" depth="quick"}
Accept $\{a^ib^ic^k \mid i, k \ge 1\}$.

:::step{why="Only the first two blocks are linked."}
Match a with b as always.
:::

:::step{why="Their number is free."}
With Z on top, read the c’s and leave the stack alone.
:::

:::answer
A free block needs a loop, not a counter.
:::

:::machine{#fig-x-free-c spec="toc-07-ex-free-c" depth="quick"}
:::
::::

::::example{#ex-weighted view="row" level="medium" title="Different prices" adds="two letters that owe different amounts" depth="quick"}
Accept $\{a^ib^jc^k \mid k = 2i + j, \; i, j \ge 1\}$.

:::step{why="Each a owes two c’s, each b owes one."}
Push XX for each a, X for each b.
:::

:::step{why="Every c pays one debt."}
Pop X for each c.
:::

:::answer
The c’s do not care who made the debt.
:::

:::machine{#fig-x-weighted spec="toc-07-ex-weighted" depth="quick"}
:::
::::

::::example{#ex-four view="row" level="gate" title="Four blocks, one equation" adds="crossing arcs are harmless when only a sum counts" depth="quick"}
Accept $\{a^ib^jc^kd^l \mid i + j = k + l\}$.

:::step{why="With all terms on one side, the sign is the job."}
Write $i + j - k - l = 0$: two blocks push, two blocks pop.
:::

:::step{why="Only the sum counts, so all debts are alike."}
One symbol X is enough.
:::

:::answer
Arcs from a to c and from b to d would cross. But nobody asks for those pairs: only the **sum** counts.
:::

:::machine{#fig-x-four spec="toc-07-ex-four" depth="quick"}
:::
::::

::::example{#ex-inequality view="row" level="gate" title="More than both together" adds="an inequality between one block and two others" depth="quick"}
Accept $\{a^ib^jc^k \mid i > j + k\}$.

:::step{why="b and c are paid from the same debts."}
Push X for a, pop X for b and for c.
:::

:::step{why="“More” means something is left."}
Accept with X on top.
:::

:::answer
An equation tests for Z. An inequality tests for X.
:::

:::machine{#fig-x-inequality spec="toc-07-ex-inequality" depth="quick"}
:::
::::

:::practice{id="nx-toc-07-02-q05" view="row" title="Count one length" depth="quick"}
:::

## Two rules joined by “or”

**Picture it:** a guest shows a card and says “student **or** senior”. One of the two is enough. So send one checker for each and accept as soon as one nods.

**Spot it:** “$i = j$ **or** $j = k$”, or a union of two languages.

Do not check both. **Guess** which one is true, and check only that.

:::machine{#fig-either spec="toc-07-either" depth="quick"}
:::

::::example{#ex-or level="medium" title="The other “or”" depth="quick"}
Does $\{a^ib^jc^k \mid i = j \text{ or } i = k\}$ have a PDA?

:::step{why="One stack can compare only one pair, so each rule gets its own branch."}
$i = j$: match the b’s, let the c’s pass. $i = k$: let the b’s pass, match the c’s.
:::

:::answer
Yes. The first move guesses the rule, and each branch has an easy job.
:::
::::

:::trick{#trick-or-and title="“Or” is a guess, “and” is not" depth="quick"}
For “or”, build one machine per rule and guess. For “and” of two rules about the same block, expect no PDA.

- **Works when:** both rules need the stack at the same time.
- **Fails when:** the rules use it one after the other, or one of them needs no stack.
- **Example:** $i = j$ **and** $k = l$ in $a^ib^jc^kd^l$ is easy. The stack is empty again before the c’s begin.
:::

::::example{#ex-first-letter view="row" level="easy" title="An “or” without a guess" adds="an “or” that the first letter decides" depth="quick"}
Accept $\{a^nb^n\} \cup \{b^na^n\}$ with $n \ge 1$.

:::step{why="The first letter tells which language it is."}
Push A for a first a, B for a first b.
:::

:::step{why="The symbol on the stack remembers the choice, so nothing is guessed."}
Pop A for each b, and B for each a.
:::

:::answer
“Or” needs a guess only when the beginnings look the same.
:::

:::machine{#fig-x-first-letter spec="toc-07-ex-first-letter" depth="quick"}
:::
::::

::::example{#ex-and-after view="row" level="medium" title="An “and” that works" adds="an “and” that uses the stack twice in a row" depth="quick"}
Accept $\{a^ib^jc^kd^l \mid i = j \text{ and } k = l\}$ with all at least 1.

:::step{why="The first pair is finished before the second begins."}
Match a with b until Z shows.
:::

:::step{why="It is empty again."}
Use the stack a second time for c and d.
:::

:::answer
“And” is a problem only when both rules need the stack **at the same time**.
:::

:::machine{#fig-x-and-after spec="toc-07-ex-and-after" depth="quick"}
:::
::::

::::example{#ex-unequal-pair view="row" level="gate" title="One of two differences" adds="a PDA for almost everything except aⁿbⁿcⁿ" depth="quick"}
Accept $\{a^ib^jc^k \mid i \ne j \text{ or } j \ne k\}$ with $i, j, k \ge 1$. Which strings are left out?

:::step{why="One different pair is enough. The figure shows the half for a and b."}
Guess which pair is different. Use the two unequal endings for it, and let the other block pass.
:::

:::step{why="Then neither pair differs."}
Left out: $i = j$ and $j = k$.
:::

:::answer
It has a PDA. Only $a^nb^nc^n$ is left out, and that language has none. So CFLs are **not closed under complement**.
:::

:::machine{#fig-x-unequal-pair spec="toc-07-ex-unequal-pair" depth="quick"}
:::
::::

:::practice{id="nx-toc-07-02-q06" view="row" title="Count strings that obey “or”" depth="quick"}
:::

## Now build one

Say the sentence first: “One X on the stack means …”.

The a’s make all the debts. Check tries every string up to length 7.

:::machine{#try-blocks spec="toc-07-try-blocks" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Say what one stack symbol means: a letter that is still owed.
- Ratio: push more, or count in the state. Range: a choice of pushes.
- Mirror: push, find the middle, pop. A mark removes the guess.
- $>$, $<$, $\ne$: the same matching, another ending.
- Any order: the stack holds only the lead.
- Three blocks: the sum settles with both others. Pairs must be nested or side by side.
- “Or”: guess the rule first.
:::

Next: [turn a grammar into a machine, and back](lesson:cfg-and-pda).
