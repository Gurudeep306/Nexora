---
id: control-flow-code
subject: cd
chapter: intermediate-code
title: Conditions, loops and backpatching
order: 3
prerequisites: [three-address-code]
pyq_topics: [cd/icg, cd/sdt]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. All code in the lesson was generated and run by _checks/cd/ch08_lessons.py and ch08_practice.py."
  - "PYQs: src/gate/questions.json (cd/icg, cd/sdt); every key derived again in _checks/cd/ch08_lessons.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers: Principles, Techniques, and Tools, 2nd edition, sections 6.6 to 6.8."
updated: "2026-12-24"
---

In an adventure book you read: “If you open the door, turn to page 52. If not, turn to page 17.” The pages lie in one row, 1, 2, 3 and so on. Still the story has branches and even circles, only by such little notes.

A program in memory is such a row of lines. Your `if` and `while` must be told with nothing but “go to line 52”.

:::why{#why-control-flow}
- **The problem:** source code has blocks inside blocks: `while`, `if`, `else`. A machine has only a row of orders and the jump.
- **The obvious way:** write the lines from top to bottom, and for each jump write down where it goes.
- **Where it hurts:** at `if (a < b)` you must jump **over** a part that is not written yet. You cannot know its last line number.
- **The idea:** leave the target open, note where the gap is, and fill it as soon as the place is known. It is a promise with a list of who is waiting.
:::

:::viz{#story-pages-viz spec="cd-story-pages" mode="animate"}
:::

:::terms{#terms-control-flow}
- **Label:** a name for a place in the code, such as `L1`.
- **`goto L1`:** go on at that place, always.
- **Conditional jump:** `if x < y goto L1`. Go there only if the test is true, else simply read on.
- **Fall through:** reading on in the next line, without any jump.
- **Backpatching:** going back to fill the open targets.
:::

## Write a loop with nothing but jumps

The program: `while (i < 3) i = i + 1;`. Number the lines from 100.

1. The test comes first. If it is true, the body must run, and the body will stand somewhere below: `100: if i < 3 goto ___`.
2. If it is false, the loop is over. Where does the loop end? Unknown: `101: goto ___`.
3. Now the body begins, at 102. **So the first gap is known: 102.** Go back and fill it.
4. The body: `102: t1 = i + 1` and `103: i = t1`.
5. After the body the test must run again. That place is known already: `104: goto 100`.
6. The loop is finished, and the next free line is 105. **So the second gap is 105.** Fill it.

Check it with i = 2. Line 100: true, go to 102. i becomes 3. Back to 100: false. Line 101 leads out to 105. Right.

Notice the difference. A jump **back** never has a gap, since you have been there. Only a jump **forward** must wait.

:::definition{#jump-def term="Two ways to translate a condition" depth="quick"}
**As a number:** every part is calculated to 1 or 0, like arithmetic. **As jumps** (short circuit): the code leaves as
soon as the result is certain.
:::

:::world{#world-control-flow}
- **`if (p != 0 && p->x > 5)`:** is safe in C only because `&&` jumps away as soon as the first part is false.
- **Forms on paper:** “If no, go on to question 14.” Whoever wrote question 9 had to come back and fill in the 14.
- **`goto` in C:** still exists. Dijkstra's letter of 1968 against using it freely is one reason why we write `while`.
:::

## Boolean expressions as numbers

**Picture it:** a judge who gives points: 1 for yes, 0 for no, for every question on the sheet, even when the first answer has already settled the case. At the end the points are combined. Nothing is skipped.

**Spot it:** “partial evaluation is not permitted”, “without short circuit”, or a condition that must be stored in a
variable.

Treat the condition as arithmetic. A comparison gives 1 or 0 in a temporary. Then `and`, `or` and `not` are ordinary
operators on these numbers.

:::machine{#fig-condition spec="cd-08-condition" depth="quick"}
:::

**Rule:** strength from high to low: arithmetic, comparisons, `not`, `and`, `or`. Each operator is one line.

::::example{#ex-full level="medium" title="Every operator is a line" depth="quick"}
Write the code of `x < y + 1 and z > 0` without short circuit.

:::step{why="Arithmetic is stronger than a comparison."}
`t1 = y + 1`, then `t2 = x < t1`
:::

:::step{why="The second comparison is calculated even if t2 is 0."}
`t3 = z > 0`, then `t4 = t2 and t3`
:::

:::answer
4 operators, 4 lines, 4 temporaries.
:::
::::

:::trick{#trick-all-operators title="Count every operator" depth="quick"}
Count arithmetic, comparison and logical operators together. That is the number of lines, and the last line is the weakest operator.

- **Works when:** partial evaluation is not permitted.
- **Fails when:** comparisons are written with jumps that set 0 or 1. Then each comparison takes **4** lines.
- **Example:** `a < b or c < d and e < f`: 3 comparisons, `and`, `or`: 5 lines, and `or` is last.
:::

::::example{#ex-mixed view="row" level="easy" title="Arithmetic inside a comparison" adds="three levels of strength in one line" depth="quick"}
Write the code of `a + b > c and d < e` without short circuit.

:::step{why="The + is the strongest, then the comparisons, then and."}
`t1 = a + b`, `t2 = t1 > c`, `t3 = d < e`, `t4 = t2 and t3`
:::

:::answer
4 lines. Change the values in the figure and watch the numbers.
:::

:::machine{#fig-ex-mixed spec="cd-08-ex-mixed" depth="quick"}
:::
::::

::::example{#ex-not view="row" level="medium" title="How far does not reach?" adds="not is weaker than a comparison and stronger than and" depth="quick"}
With a = 1, b = 2, c = 1, d = 2: what is `not a < b and c < d`? And `not (a < b and c < d)`?

:::step{why="not takes the whole comparison a < b, and nothing after it."}
First: `not 1` is 0, and `0 and 1` is 0.
:::

:::step{why="The brackets make the and go first."}
Second: `1 and 1` is 1, and `not 1` is 0.
:::

:::answer
Both give 0 here. With a = 2, b = 1, c = 2, d = 1 they give 0 and 1.
:::

:::machine{#fig-ex-not spec="cd-08-ex-not" depth="quick"}
:::
::::

::::example{#ex-guard view="row" level="medium" title="When every part must not run" adds="short circuit can change what a program does" depth="quick"}
`i < 10 and x[i] > 0` guards an array of 10 elements. What happens at i = 10 in the two translations?

:::step{why="As numbers, both comparisons are always calculated."}
`x[10]` is read, and it is outside the array.
:::

:::step{why="As jumps, a false first part leaves at once."}
`x[10]` is never read.
:::

:::answer
C, C++ and Java promise short circuit for `&&` and `||`. A compiler for them may not calculate every part here.
:::

:::machine{#fig-ex-guard spec="cd-08-ex-guard" depth="quick"}
:::
::::

::::example{#ex-early view="row" level="gate" title="How many comparisons run?" adds="the work of short circuit depends on the values" depth="quick"}
`a < b and c < d and e < f` is translated with short circuit. How many comparisons run at least, and at most?

:::step{why="One false part decides an and."}
If a < b is false, 1 comparison runs.
:::

:::step{why="A true part decides nothing, so the next one must run."}
If the first two are true, all 3 run.
:::

:::answer
1 at least and 3 at most. Without short circuit it is always 3.
:::

:::machine{#fig-ex-early spec="cd-08-ex-early" depth="quick"}
:::
::::

::::example{#ex-four-lines view="row" level="gate" title="A comparison in four lines" adds="numbers on a machine with no comparison operator" depth="quick"}
Some books write `t1 = a < b` with jumps. How many lines does `a < b or c < d and e < f` take in this style?

:::step{why="The value 0 is written first and jumped over, or 1 is written."}
```
100: if a < b goto 103
101: t1 = 0
102: goto 104
103: t1 = 1
```
:::

:::step{why="Three comparisons, and one line each for and, or."}
$3 \times 4 + 2 = 14$
:::

:::answer
14 lines. The next free number is 114. It still calculates every part.
:::
::::

:::pyq{id="cse-1992-b-11-b" view="row" title="Quadruples with no partial evaluation" tests="ex-full" depth="quick"}
:::
:::practice{id="nx-cd-08-03-q01" view="row" title="Lines without short circuit" depth="quick"}
:::

## Statements with labels

**Picture it:** a walk through a museum. Mostly you just go into the next room. An arrow on the floor is needed only where the way does **not** go to the next room. Each such arrow is a jump.

**Spot it:** “a syntax directed definition for the while statement”, `newlabel()`, or code with gaps after `goto`.

Every statement is a few blocks in a fixed order, joined by jumps. Going on to the next line is free. Every other arrow
costs one jump.

:::machine{#fig-shapes spec="cd-08-shapes" depth="quick"}
:::

**Rule:** `while` has two labels, before the test and after the loop. `if else` has two, at the else part and at the end.
`repeat until` and `do while` need only one, before the body.

::::example{#ex-while-code level="medium" title="A while loop in four lines" depth="quick"}
Translate this loop.

```
while (i < n) {
  s = s + i;
  i = i + 1;
}
```

:::step{why="Turn the test round, so that the body is simply the next line."}
`L1: if i >= n goto L2`
:::

:::step{why="The body, and then back to the test."}
```
s = s + i
i = i + 1
goto L1
```
:::

:::step{why="The place after the loop gets the second label."}
`L2:` and whatever follows.
:::

:::answer
4 lines and 2 labels. For n turns, the test runs $n + 1$ times.
:::
::::

:::trick{#trick-turn-round title="Turn the test round" depth="quick"}
Write the opposite test and jump **over** the body. The `goto` after the test disappears.

- **Works when:** the test is one comparison: `<` and `>=`, `>` and `<=`, `==` and `!=` are opposites.
- **Fails when:** you turn `<` into `>`. For equal values both are false.
- **Example:** `if (a < b) x = 1;` is `if a >= b goto L1`, `x = 1`, `L1:`.
:::

:::trick{#trick-dry-run title="Run it for no turn and one turn" depth="quick"}
Take values for which the condition is false at once, then values for one turn. A wrong label shows up.

- **Works when:** the options differ in where a label stands or in which way a jump goes.
- **Fails when:** the jump back is missing. No turn and one turn look right without it. Run two turns.
- **Example:** a `while` that writes its test after the body changes s even when i >= n.
:::

::::example{#ex-repeat view="row" level="easy" title="Repeat until, and while" adds="the body runs before the first test" depth="quick"}
x = 7. What is x after `repeat x = x + 1; until (x > 2);`? After `while (x <= 2) x = x + 1;`?

:::step{why="Repeat has its test at the end."}
The body runs once: x = 8. Now x > 2 is true, and the loop stops.
:::

:::step{why="While asks first."}
7 <= 2 is false, so nothing happens.
:::

:::answer
8 and 7. Repeat until goes back while its test is **false**, do while goes back while it is **true**.
:::

:::machine{#fig-ex-repeat spec="cd-08-ex-repeat" depth="quick"}
:::
::::

::::example{#ex-for view="row" level="medium" title="Unfold a for loop" adds="the step stands after the body" depth="quick"}
Translate `for (i = 0; i < n; i = i + 1) s = s + i;`.

:::step{why="A for loop is a while loop with two more parts."}
The start comes once, before the test. The step comes after the body, before the jump back.
:::

:::step{why="Write it as the while loop."}
```
    i = 0
L1: if i >= n goto L2
    s = s + i
    i = i + 1
    goto L1
L2:
```
:::

:::answer
5 lines and 2 labels.
:::

:::machine{#fig-ex-for spec="cd-08-ex-for" depth="quick"}
:::
::::

::::example{#ex-and-or view="row" level="medium" title="A test with and, a test with or" adds="or needs a label at the start of the body" depth="quick"}
Translate `if (a < b and c < d) x = 1;`. Then the same with `or`.

:::step{why="For and, each false part leaves at once."}
```
    if a >= b goto L1
    if c >= d goto L1
    x = 1
L1:
```
:::

:::step{why="For or, a true first part goes straight to the body."}
```
    if a < b goto L1
    if c >= d goto L2
L1: x = 1
L2:
```
:::

:::answer
3 lines each. No line calculates `and` or `or`: the jumps do their work.
:::

:::machine{#fig-ex-and-or spec="cd-08-ex-and-or" depth="quick"}
:::
::::

::::example{#ex-while view="row" level="gate" title="An if else inside a while" adds="jumps that lead from one statement into another" depth="quick"}
Translate this loop. How many jumps and labels are there?

```
while (a > b) {
  if (a > c) a = a - c;
  else a = a - 1;
}
```

:::step{why="The loop has a test and a jump back."}
`L1: if a <= b goto L4`, and `goto L1` at the end.
:::

:::step{why="The if else has a test, and a jump over the else part."}
```
    if a <= c goto L2
    a = a - c
    goto L3
L2: a = a - 1
L3: goto L1
```
:::

:::answer
4 jumps and 4 labels. A better compiler sends `goto L3` straight to L1 and saves a label.
:::

:::machine{#fig-ex-while spec="cd-08-ex-while" depth="quick"}
:::
::::

::::example{#ex-labels-down view="row" level="gate" title="Which labels does while hand down?" adds="labels as inherited attributes" depth="quick"}
In the rules for `S → while (B) S1`, B jumps to `B.true` or `B.false`, and every statement knows the label `S.next` that follows it. What are `B.true`, `B.false` and `S1.next`?

:::step{why="The loop has to come back to its test, so the test needs a label."}
`begin = newlabel()`, and after the body the program goes on at the test: `S1.next = begin`
:::

:::step{why="True leads into the body. False leaves the loop, to whatever follows it."}
`B.true = newlabel()` and `B.false = S.next`
:::

:::answer
A new label, `S.next`, and `begin`. The code is `begin:`, B, `B.true:`, S1, `goto begin`.
:::

:::machine{#fig-ex-labels-down spec="cd-08-ex-labels-down" depth="quick"}
:::
::::

::::example{#ex-switch view="row" level="gate" title="A switch with n cases" adds="tests in a row, or a table of jumps" depth="quick"}
A switch has the cases 1 to 50. How many tests run at most, if the tests stand in a row? And with a jump table?

:::step{why="The tests are written together, one `if t == value goto Li` for each case."}
At most 50 tests run.
:::

:::step{why="The value is an index into a list of labels."}
One check that the value is in the range, and one indexed jump.
:::

:::answer
50, or no comparison with a case at all. The table is good when the values are close together.
:::
::::

:::pyq{id="cse-2001-b-65" view="row" title="Rules for repeat until" tests="ex-repeat" depth="quick"}
:::
:::practice{id="nx-cd-08-03-q02" view="row" title="Which loop is it?" depth="quick"}
:::
:::practice{id="nx-cd-08-03-q03" view="row" title="Fill the two targets" depth="quick"}
:::

## Backpatching

**Picture it:** you invite friends before you have found a restaurant. “I will send you the address.” You keep a list of who is waiting. Once the place is booked, one message goes to everybody on the list.

**Spot it:** truelist, falselist, nextlist, `backpatch(…)`, or “code generation in one pass”.

When a jump forward is written, its target does not exist yet. So write the jump with a **blank**, and keep its number
on a list. When the target is known, fill in the whole list.

:::machine{#fig-backpatch spec="cd-08-backpatch" depth="quick"}
:::

**Rule:** for `B1 or B2` fill the false list of B1 with the start of B2, and join the true lists. For `B1 and B2` fill
the true list of B1, and join the false lists.

::::example{#ex-lists level="medium" title="Two lists at the end" depth="quick"}
`p < q and r < s` is translated from line 100 on. Each comparison writes `if … goto _` and `goto _`. What are the lists?

:::step{why="Two lines for each comparison. The first is taken when it is true."}
p < q: true {100}, false {101}. r < s: true {102}, false {103}.
:::

:::step{why="p < q being true decides nothing, so go on with the second part at 102."}
Fill line 100 with 102.
:::

:::answer
True list {102}, false list {101, 103}.
:::
::::

:::trick{#trick-who-waits title="Which list is filled?" depth="quick"}
Ask which result of the first part decides **nothing**: true for `and`, false for `or`. That list is filled with the start of the second part.

- **Works when:** you do it for one `and` or `or` at a time, the strongest first.
- **Fails when:** a `not` stands before the first part. It swaps the two lists first.
- **Example:** in `a < b or c < d` line 101, the false exit of a < b, gets 102.
:::

:::trick{#trick-exits title="Count the exits" depth="quick"}
n comparisons write $2n$ lines. Each `and` or `or` fills some of them. The rest are the two lists.

- **Works when:** each comparison writes two jumps.
- **Fails when:** you want “one filled for each operator”. In `(a < b and c < d) or e < f` the `or` fills two lines at once.
- **Example:** `a < b and c < d and e < f`: 6 lines, 2 filled, true list 1, false list 3.
:::

::::example{#ex-patch-or view="row" level="easy" title="One or" adds="the true lists are joined" depth="quick"}
Translate `a < b or c < d` from line 100 on. Which lines stay blank?

:::step{why="a < b being false decides nothing for or."}
Line 101 is filled with 102.
:::

:::step{why="Either comparison being true makes the whole true."}
True list {100, 102}, false list {103}.
:::

:::answer
100, 102 and 103.
:::

:::machine{#fig-ex-patch-or spec="cd-08-ex-patch-or" depth="quick"}
:::
::::

::::example{#ex-patch-not view="row" level="medium" title="Not writes nothing" adds="an operator that costs no line" depth="quick"}
Translate `not (a < b or c < d)`. What are the lists, and how many lines does the `not` add?

:::step{why="The inside is the last example."}
True {100, 102}, false {103}.
:::

:::step{why="What was true is now false."}
The lists change places: true {103}, false {100, 102}.
:::

:::answer
It adds 0 lines.
:::

:::machine{#fig-ex-patch-not spec="cd-08-ex-patch-not" depth="quick"}
:::
::::

::::example{#ex-patch-if view="row" level="medium" title="The body is the target of true" adds="when the statement fills the lists of its test" depth="quick"}
`if (a < b and c < d) S` starts at line 100. When are the true list and the false list filled?

:::step{why="The test takes the lines 100 to 103. The body starts right after it."}
The true list {102} is filled with 104, when the body begins.
:::

:::step{why="False must jump past the body, whose length is not known yet."}
The false list {101, 103} joins the **next list** of the statement.
:::

:::answer
True at the start of S. False when the next statement begins.
:::

:::machine{#fig-ex-patch-if spec="cd-08-ex-patch-if" depth="quick"}
:::
::::

::::example{#ex-patch-while view="row" level="gate" title="A while loop in one pass" adds="a jump back needs no list" depth="quick"}
`while (a < b or c < d) S` starts at 100. Which jumps are written with a known target, and which list is left at the end?

:::step{why="The first line of the test is already written when the end of the body is reached."}
`goto 100` after S is complete at once.
:::

:::step{why="The test takes 100 to 103, so the body starts at 104."}
The true list {100, 102} is filled with 104.
:::

:::answer
Only the jump back is known at once. The false list {103} is left and becomes the next list of the loop.
:::

:::machine{#fig-ex-patch-while spec="cd-08-ex-patch-while" depth="quick"}
:::
::::

::::example{#ex-patch-else view="row" level="gate" title="The jump over the else" adds="a marker that writes a line of its own" depth="quick"}
`if (a < b) S1 else S2` starts at 100, and S1 and S2 are one line each. Give every line and the next list.

:::step{why="The test is at 100 and 101. S1 is at 102."}
Line 100 is filled with 102.
:::

:::step{why="After S1 the else part must be skipped, so a blank `goto _` is written at 103."}
S2 is at 104, and the false exit 101 is filled with 104.
:::

:::answer
Lines 100 to 104, and the next list is {103}. It is filled with 105 when the next statement starts.
:::

:::machine{#fig-ex-patch-else spec="cd-08-ex-patch-else" depth="quick"}
:::
::::

:::pyq{id="cse-2025-2-cs-11" view="row" title="What can be done in one pass?" tests="fig-backpatch" depth="quick"}
:::
:::practice{id="nx-cd-08-03-q04" view="row" title="The false list" depth="quick"}
:::
:::practice{id="nx-cd-08-03-q05" view="row" title="What is true of backpatching?" depth="quick"}
:::

## Now send the jumps

:::machine{#try-targets spec="cd-08-try-targets" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- As numbers: every operator is a line, every part is calculated.
- Strength: arithmetic, comparisons, not, and, or.
- As jumps: leave as soon as the result is certain.
- `while` tests first, `repeat until` tests last and goes back when the test is **false**.
- Backpatching: write a blank, keep the line on a list, fill the list when the target is known.
- `or` fills the false list of its first part, `and` the true list, `not` swaps the two.
:::

Next: [giving every value its own name](lesson:ssa), which makes the code easy to improve.
