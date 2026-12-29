---
id: program-runs
subject: coa
chapter: the-whole-computer
title: A program runs
order: 3
prerequisites: [instruction-cycle]
pyq_topics: [coa/isa]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The machine N16 is ours; every step of it is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 2, and Patterson and Hennessy, Computer Organization and Design, chapter 2."
updated: "2026-12-28"
---

You have seen one instruction run. Each of them does very little: it adds two numbers, or copies a word. How can thousands of such tiny steps become something useful, and how do you find out by hand **what a program does**?

:::why{#why}
- **The problem:** In the exam you get eight lines of a strange language and the question: what is in R2 at the end?
- **The obvious way:** Read it like a text and guess what it means.
- **Where it hurts:** One wrong guess about a jump, and everything after it is wrong. You do not even notice.
- **The idea:** Be the machine. Write a table, one line for each instruction, and change only what the instruction changes. Slow, but never wrong.
:::

:::terms{#terms}
- **Assembly language:** Instructions written with names, such as ADD, instead of bits.
- **Label:** A name for an address, such as `loop:`. A jump can use it.
- **Branch:** A jump that happens only if something is true.
- **Loop:** A piece of program that a jump leads back to.
- **Body:** What is done in each pass of the loop.
- **Trace:** The table of a run, line by line.
:::

## Look, then work

:::machine{#fig-buckets spec="coa-02-buckets" depth="quick"}
:::

Three buckets, but **four looks**. The last look finds nothing and is still needed, because without it Asha would not know that she is done. A loop in a program behaves in just this way.

## The language of our machine

These are the instructions of N16 that you need here. R0 always holds 0.

| Instruction | What it does |
|---|---|
| `LI R1, 5` | put the number 5 into R1 |
| `ADD R3, R1, R2` | R3 = R1 + R2; `SUB` in the same way |
| `ADDI R1, R1, -1` | add a small number that stands in the instruction |
| `SLT R3, R1, R2` | R3 = 1 if R1 < R2, otherwise 0 |
| `LOAD R1, 2(R4)` | R1 = the word at the address R4 + 2 |
| `STORE R1, 6` | write R1 into box 6 |
| `BEQ R1, R2, end` | go to `end` if R1 = R2; `BNE` if they differ |
| `JUMP loop`, `OUT R1`, `HALT` | go to `loop`; show R1; stop |

:::intuition{#picture title="Keep this picture" depth="quick"}
A program is a board game. PC is your piece and moves one field forward. Some fields say “write down a number”, others “if your number is 0, go to field 7”. You need the board, the piece and a sheet of paper.
:::

:::world{#world}
- **Debuggers:** The tool with which programmers search for mistakes does exactly this: one step at a time, and a table of all registers.
- **Every game and every film:** A loop runs for each picture, another inside it for each row, and one more for each dot in the row.
- **When it is not so orderly:** Fast processors begin the next instruction before the last one has ended, and even change the order. But they must always leave the result that your table shows.
:::

## What does the program leave behind?

**Picture it:** a cashier writes each payment on a new line and never rubs anything out. Whoever wants to know the end looks at the last line.

:::machine{#fig-trace spec="coa-02-trace" depth="quick"}
:::

- One line for each instruction **that runs**, not for each that is written. A line that was jumped over does not appear.
- A dot means: as before. The value is found by going up in the column.
- `ADD R1, R2, R0` is simply a copy, because R0 is 0.

**Rule:** read the old values first, then write the new one. So `ADD R1, R1, R1` uses the old R1 twice and then replaces it.

Now the same on the whole machine, with a word from memory:

:::machine{#fig-run spec="coa-02-run" depth="quick"}
:::

::::example{#ex-larger level="easy" title="What does the first program do?" depth="quick"}
R1 = 7 and R2 = 12. Then SLT R3, R1, R2 and BEQ R3, R0, end. Between them and `end` stands ADD R1, R2, R0. What does OUT R1 show?

:::step{why="7 < 12 is true."}
R3 = 1
:::

:::step{why="BEQ jumps only if R3 = 0. It is 1."}
No jump: the next line runs.
:::

:::step{why="R2 is copied to R1."}
R1 = 12
:::

:::answer
**12**, the larger number. If R1 had been larger, the copy would have been jumped over. So for any two numbers R1 ends as the **larger** one.
:::
::::

**Spot it:** “the contents of R2 after the program has run”, “what does the program compute?”.

:::trick{#trick-two-inputs title="Try small numbers, then name it" depth="quick"}
“What does this program compute?” Run it with one pair of small, different numbers, and then with the pair exchanged. Cross out every answer that does not fit.

- **Works when:** the options differ for the numbers you chose.
- **Fails when:** you take 0, 1 or two equal numbers: then sum, product and maximum often agree.
- **Example:** (2, 5) and (5, 2) both give 3: it is the difference without a sign, neither the maximum nor the sum.
:::

::::example{#ex-swap view="row" level="easy" title="The lost number" adds="the order of two copies" depth="quick"}
R1 = 3 and R2 = 8 are to be exchanged. Somebody writes: R1 = R2, then R2 = R1. What goes wrong?

:::step{why="The first copy replaces the 3."}
R1 = 8, and the 3 is gone.
:::

:::step{why="The second copy brings back what was already there."}
R2 = 8
:::

:::answer
Both hold **8**. Save the 3 in R3 first. Then the three copies work.
:::

:::machine{#fig-ex-swap spec="coa-02-ex-swap" depth="quick"}
:::
::::

::::example{#ex-array view="row" level="medium" title="A register that points" adds="an address in a register" depth="quick"}
Boxes 6 and 7 hold 15 and 40. R1 = 6. Then LOAD R2, 0(R1), LOAD R3, 1(R1), SUB R2, R3, R2. What is in R2?

:::step{why="0 + 6 = 6 and 1 + 6 = 7."}
R2 = 15, R3 = 40
:::

:::step{why="SUB reads both, then replaces R2."}
$40 - 15 = 25$
:::

:::answer
**25.** Add 1 to R1, and the same lines work on the next pair. That is how programs walk through a list.
:::

:::machine{#fig-ex-array spec="coa-02-ex-array" depth="quick"}
:::
::::

::::example{#ex-ten view="row" level="gate" title="Multiply without multiplying" adds="find the general formula" depth="quick"}
R1 = x. The program is R2 = R1 + R1, R3 = R2 + R2, R3 = R3 + R1, R3 = R3 + R3. What does it compute?

:::step{why="Write the letter in place of a number."}
R2 = 2x, R3 = 4x, R3 = 5x
:::

:::step{why="The last line doubles."}
R3 = 10x
:::

:::answer
**10x**, with four additions. N16 has no instruction for multiplying, and a compiler finds such chains by itself.
:::
::::

:::practice{id="nx-coa-02-03-q01" view="row" title="Four lines and two registers" depth="quick"}
:::
:::practice{id="nx-coa-02-03-q02" view="row" title="A word that is an address" depth="quick"}
:::
:::practice{id="nx-coa-02-03-q03" view="row" title="Name the function" depth="quick"}
:::

## How often does the loop run?

**Picture it:** Asha again. She may look **before** she carries, or carry first and look **afterwards**. With three buckets both work. With no bucket at all only one of them does.

:::machine{#fig-loop spec="coa-02-loop" depth="quick"}
:::

- **Test at the top:** for n passes there are n + 1 tests. The last one jumps out.
- **Test at the bottom:** n tests for n passes, and the body runs at least once, even if there is nothing to do.
- Start R1 at 0 with the test at the bottom, and see what happens.

**Rule:** count tests and passes separately. All instructions = what stands before the loop + passes × lines of one pass + the last test, if it is at the top + what stands behind.

::::example{#ex-count level="easy" title="Count every instruction" depth="quick"}
The loop with the test at the top starts with R1 = 3. How many instructions are carried out?

:::step{why="Two LI stand before the loop."}
2
:::

:::step{why="One pass is BEQ, ADDI, ADDI, JUMP: 4 instructions, and there are 3 passes."}
$3 \cdot 4 = 12$
:::

:::step{why="The last BEQ jumps out. Then come OUT and HALT."}
$1 + 2 = 3$
:::

:::answer
$2 + 12 + 3 = 17$. In general $4n + 5$.
:::
::::

**Spot it:** “how many times is the branch executed?”, “total number of instructions executed”, and later every question about the time of a program.

:::trick{#trick-values title="Count the values, not the passes" depth="quick"}
Write down the values with which the body begins. Their number is the number of passes: (first − last) ÷ step + 1.

- **Works when:** the counter changes by the same step each time and really reaches the end.
- **Fails when:** it steps over the end. From 10 down by 3 it is 10, 7, 4, 1, −2 and never 0.
- **Example:** 20, 18, …, 2 are $(20 - 2) \div 2 + 1 = 10$ passes.
:::

::::example{#ex-bottom view="row" level="easy" title="The test at the bottom" adds="as many tests as passes" depth="quick"}
The same loop with the test at the bottom starts with R1 = 4. How often does BNE run, and how often does it jump?

:::step{why="It stands behind the body and runs with each pass."}
4 times
:::

:::step{why="In the last pass R1 is 0, so there is no jump."}
3 jumps
:::

:::answer
**4 tests, 3 jumps.** One pass is one instruction shorter, because no JUMP is needed. Compilers like this form.
:::

:::machine{#fig-ex-loop spec="coa-02-ex-loop" depth="quick"}
:::
::::

::::example{#ex-over view="row" level="medium" title="The end that is never reached" adds="a counter that steps over 0" depth="quick"}
R1 starts at 10. The body takes away 3, then BNE R1, R0, loop. How often does the loop run? What changes with “go on while 0 < R1”?

:::step{why="7, 4, 1, −2, −5 … R1 is never 0 on the way down."}
It does not stop as planned.
:::

:::step{why="With SLT R3, R0, R1 the test asks whether 0 < R1."}
It stops at −2, after 4 passes.
:::

:::answer
With “not equal 0” it runs **far too long**; with “greater than 0” **4 times**.
:::
::::

::::example{#ex-nested view="row" level="gate" title="A loop inside a loop" adds="multiply the passes" depth="quick"}
Outer loop 3 passes, inner loop 4 passes, both with the test at the bottom. How often does the inner body run, and how many branches in all?

:::step{why="The inner loop starts afresh in each outer pass."}
$3 \cdot 4 = 12$
:::

:::step{why="One inner branch for each inner pass, one outer branch for each outer pass."}
$12 + 3 = 15$
:::

:::answer
**12** times and **15** branches.
:::

:::machine{#fig-ex-nested spec="coa-02-ex-nested" depth="quick"}
:::
::::

:::practice{id="nx-coa-02-03-q04" view="row" title="Instructions in a loop" depth="quick"}
:::
:::practice{id="nx-coa-02-03-q05" view="row" title="What does the loop add up?" depth="quick"}
:::
:::practice{id="nx-coa-02-03-q06" view="row" title="Two loops, one screen" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-written title="Written is not executed" depth="quick"}
Eight lines can be a million steps. “Size of the program” means lines written, “instructions executed” means steps of the run.
:::

:::trap{#trap-old title="The old value first" depth="quick"}
In SUB R2, R3, R2 the old R2 is taken away, and only then R2 changes. Do not write the new value too early.
:::

:::trap{#trap-one title="One more, one less" depth="quick"}
The most common mistake in this topic is the last test. Always ask: does it stand before or behind the body?
:::

:::summary{#summary}
- Be the machine: one line of a table for each instruction that runs.
- Read the old values, then replace one.
- “What does it compute?”: try two different numbers, then exchange them.
- Test at the top: n passes, n + 1 tests. At the bottom: n and n, and at least one pass.
- Passes = the number of values the counter takes.
- Nested loops multiply.
:::
