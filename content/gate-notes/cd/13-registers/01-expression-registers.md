---
id: expression-registers
subject: cd
chapter: registers
title: Registers for one expression
order: 1
prerequisites: [trees-and-postfix]
pyq_topics: [cd/icg, cd/optimization]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every label, line count and answer is worked out by _checks/cd/ch13_lessons.py, ch13_tricks.py and ch13_practice.py."
  - "PYQs: src/gate/questions.json (cd/icg, cd/optimization); every key derived again in _checks/cd/ch13_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers, section 8.10 (Ershov numbers)."
updated: "2026-12-24"
---

You cook in a tiny kitchen with room for only two bowls on the counter. The recipe needs a dough, a filling and a sauce.

If you start with the easy sauce, it blocks a bowl while the dough needs two. If you start with the dough, everything fits.

A processor is such a kitchen. Its counter is made of **registers**, and there are few. How many do you need, and in which order should you work?

:::why{#why-expression-registers}
- **The problem:** the processor calculates only in registers, and an ordinary one has 16 or 32 of them. Many values want a place.
- **The obvious way:** load everything first, then calculate.
- **Where it hurts:** an expression with 40 variables would need 40 registers. What does not fit goes to memory, and a trip to main memory can take a hundred times as long.
- **The idea:** calculate one part to the end, so that only **one** value is left of it. While you do the next part, only that one value has to wait. Start with the part that needs the most room.
:::

:::viz{#story-bowls-viz spec="cd-story-bowls" mode="animate"}
:::

:::terms{#terms-expression-registers}
- **Register:** a place for one value inside the processor.
- **LOAD and STORE:** bring a value from memory into a register, and back.
- **Load-store machine:** can calculate only with values that are in registers.
- **Subtree:** a part of the tree with everything below it.
- **Label:** here the number of registers a part needs.
- **Two-address instruction:** `ADD R1, R2` puts the result into the place of an operand.
:::

## Do one expression in two orders

Take `d + (a + b) * c`, on a machine that calculates only in registers.

**First order: load d first.**

1. d into R1. It waits.
2. a into R2, b into R3. Add: the result is in R2.
3. c into R3. Multiply: the result is in R2.
4. Add d. Done, with **3 registers**.

**Second order: do the big part first.**

1. a into R1, b into R2. Add: the result is in R1.
2. c into R2. Multiply: the result is in R1.
3. Only now d into R2. Add. Done, with **2 registers**.

It is the same expression with the same operations. The only difference is that d waited for nothing in the first order, and blocked a place all the time.

So the rule of thumb is: **the greedy part first, the modest part last.** And if both parts are equally greedy?

Then one result must wait while the other part needs its full room. That costs one register more. The next section turns this into numbers.

:::world{#world-expression-registers}
- **Your laptop's processor:** has 16 general registers in the usual Intel and AMD design, and 31 in 64-bit ARM, which most phones use.
- **Ershov numbers:** the labels of this lesson are named after Andrei Ershov, who described them in 1958. Sethi and Ullman built the full method in 1970.
- **Your own desk:** you finish the big task and keep one page of results, rather than having three half-done tasks lie open.
:::

## A register is a place to wait

Look at the statement that went through every phase: `position = initial + rate * 60`. The
multiplication is done first, and its result has to wait somewhere while `initial` is loaded.

:::machine{#fig-first spec="cd-13-first" depth="quick"}
:::

Two values stand side by side at the last operation, so two registers are needed and two are
enough. The whole lesson is this count: **how many values wait at the same time?**

:::definition{#spill-def term="Spill" depth="quick"}
When no register is free, a value is put away in memory with a STORE and read back later. That is a
**spill**. “Without spilling” means no such STORE is allowed on the way. Storing the final answer is
not a spill.
:::

## Fewest registers for a tree

**Picture it:** two teams need the same workshop, one after the other. The first leaves one finished piece on the shelf.

If the teams need equal space, that shelf is too much, and you need one place more. If the second team is smaller, it fits beside the piece.

**Spot it:** “load-store architecture”, “operands must be in registers”, “minimum number of registers”.

Write a number at every node, from the leaves up: the registers that part needs on its own.

:::machine{#fig-label spec="cd-13-label" depth="quick"}
:::

**Rule:** a variable needs 1, a number inside the instruction 0. Two **equal** sides $n, n$ need
$n + 1$. Two **different** sides need the larger one, if you do the larger side first.

Different sides cost nothing extra because the larger side finishes first. Its result then waits in one
register, and the smaller side fits in the rest.

::::example{#ex-label level="easy" title="Label it from the bottom" depth="quick"}
A load-store machine takes numbers inside the instruction. How many registers does
$(a * b + c) * (d - 2)$ need?

:::step{why="Both operands are variables, 1 and 1, and equal sides add one."}
$a * b$ needs **2**. Then $+\,c$ has sides 2 and 1, so it stays at **2**.
:::

:::step{why="The 2 sits inside the instruction and takes no register."}
$d - 2$ has sides 1 and 0: it needs **1**.
:::

:::answer
The root has sides 2 and 1, so **2 registers**. Do the first bracket first.
:::
::::

:::machine{#fig-label-task spec="cd-13-label-task" depth="quick"}
:::

:::trick{#trick-chain title="A chain needs 2" depth="quick"}
If every operation has a single variable or number on at least one side, the answer is **2**, however long the expression is.

- **Works when:** the machine is load-store and there are two or more variables.
- **Fails when:** two operations meet at one node. $(a + b) * (c - d)$ needs 3.
- **Example:** $(((a + b) * c) - d) / e$ is a chain: 2 registers.
:::

:::trick{#trick-double title="k registers need 2ᵏ⁻¹ variables" depth="quick"}
A tree that needs 3 has at least 4 variables, and one that needs 4 has at least 8. So count the variables and strike out every larger option.

- **Works when:** you use it as an upper limit on a load-store machine.
- **Fails when:** you take the limit as the answer. $((a + b) + c) + d$ has 4 variables and needs only 2.
- **Example:** with 7 variables, options 4 and above are impossible.
:::

::::example{#ex-label-chain view="row" level="easy" title="A long chain" adds="a chain stays at 2 however long it grows" depth="quick"}
How many registers does $((a + b) * c) - d$ need on a load-store machine?

:::step{why="Only the first operation has two equal sides."}
$a + b$ needs 2. Each later operation has sides 2 and 1, so it stays at 2.
:::

:::answer
**2 registers.** A fifth or a ninth operand added in the same way changes nothing.
:::

:::machine{#fig-ex-chain spec="cd-13-ex-chain" depth="quick"}
:::
::::

::::example{#ex-label-regroup view="row" level="medium" title="The same sum, bracketed twice" adds="another bracketing of the same sum changes the need" depth="quick"}
Compare $((a + b) + c) + d$ with $(a + b) + (c + d)$.

:::step{why="The first is a chain. In the second, two sides of need 2 meet."}
The first needs 2. The second needs $2 + 1 = 3$.
:::

:::answer
**2 against 3.** Trees that lean to one side are cheap, and balanced trees are dear. So draw the tree exactly as the brackets say.
:::

:::machine{#fig-ex-regroup spec="cd-13-ex-regroup" depth="quick"}
:::
::::

::::example{#ex-label-numbers view="row" level="medium" title="Numbers pull a side down" adds="a number can bring a whole side down to 1" depth="quick"}
How many registers does $(a - 1) * (b + 2)$ need when numbers sit inside the instruction? And when they must be loaded?

:::step{why="Each bracket has one variable and one number."}
Inside the instruction, both brackets need 1. Equal sides: $1 + 1 = 2$.
:::

:::step{why="A loaded number needs a register, just as a variable does."}
Loaded, both brackets need 2, and the root needs 3.
:::

:::answer
**2**, or **3** when numbers must be loaded. Look for the word “immediate” in the question.
:::

:::machine{#fig-ex-numbers spec="cd-13-ex-numbers" depth="quick"}
:::
::::

::::example{#ex-label-full view="row" level="gate" title="Asked backwards" adds="a full tree reaches each new need with the fewest variables" depth="quick"}
On a load-store machine an expression over different variables needs exactly 4 registers. What is the smallest number of variables it can have?

:::step{why="Only two equal sides raise the need, so both sides must need 3."}
Let $v(k)$ be the fewest variables for need $k$. Then $v(k) = 2 \cdot v(k - 1)$ and $v(1) = 1$.
:::

:::answer
$v(4) = $ **8**: a full tree such as $((a+b)*(c+d)) - ((e+f)*(g+h))$.
:::
::::

:::pyq{id="cse-2017-1-cs-52" view="row" title="A tree with two constants" tests="fig-label,ex-label" depth="quick"}
:::
:::pyq{id="cse-2011-cs-36" view="row" title="Five variables on a load-store machine" tests="fig-label,trick-double" depth="quick"}
:::
:::practice{id="nx-cd-13-01-q01" view="row" title="Six operands, one number" depth="quick"}
:::
:::practice{id="nx-cd-13-01-q02" view="row" title="Which ones fit in two registers?" depth="quick"}
:::
:::practice{id="nx-cd-13-01-q06" view="row" title="Four claims about the label" depth="quick"}
:::

## Memory operands and two addresses

**Picture it:** some cooks can take flour straight from the bag. Others must first put it into a bowl. The first kind needs a bowl less. Before you count, look at what kind of cook the machine is.

**Spot it:** a list of instructions such as `OP m, Ri`, or “each operand is a register or a memory location”.

Read the machine first. If an operation can take one operand straight from memory, a **leaf on that side**
needs **0** registers, not 1. Everything else stays the same.

:::machine{#fig-memory spec="cd-13-memory" depth="quick"}
:::

The same tree needs 3 registers on the load-store machine and 2 on the others. The names say which operand
may stay in memory: the second in `OP R, m`, the first in `OP m, R`.

**Rule:** label as before, with 0 for a leaf on the memory side.

::::example{#ex-memory level="medium" title="Registers, lines and memory reads" depth="quick"}
On a machine with `OP R, m` (R becomes R OP m), write code for $a * b - c / d$.

:::step{why="b and d are second operands, so they stay in memory. a and c must be loaded."}
Each side needs 1, and equal sides give **2 registers**.
:::

:::step{why="One line for each load and one for each operation."}
`LOAD R1, a` · `MUL R1, b` · `LOAD R2, c` · `DIV R2, d` · `SUB R1, R2`
:::

:::answer
**2 registers, 5 lines, 4 memory reads**: every variable is read exactly once.
:::
::::

:::trick{#trick-count-loads title="Count the loads on the tree" depth="quick"}
Do not write code. Each operation whose **register-side** operand is a leaf costs one LOAD. Nothing else is loaded. Add one STORE if the answer must be in memory.

- **Works when:** the registers are enough, and no operands are swapped.
- **Fails when:** a value is spilled. Each spill adds a STORE and may add a LOAD.
- **Example:** `OP R, m` and $(a + b) - c * d$: a and c are loaded, so 2 LOADs.
:::

:::trick{#trick-swap title="Turn a plus round" depth="quick"}
On `OP R, m`, a leaf before a bracket wastes a register: $a + b * c$ is labelled 2. Swap it to $b * c + a$ and 1 is enough.

- **Works when:** the operation is + or ×, and the question allows operands to be exchanged.
- **Fails when:** it is − or ÷. $a - b * c$ still needs 2.
- **Example:** $a * (b + c * d)$ becomes $(c * d + b) * a$: 1 register.
:::

::::example{#ex-memory-one view="row" level="easy" title="One register is enough" adds="a chain on the register side runs in a single register" depth="quick"}
On `OP R, m`, how many registers does $((a + b) * c) - d$ need?

:::step{why="b, c and d are second operands, and all of them are leaves."}
Only a is loaded. Every later line changes the same register.
:::

:::answer
**1 register**, 4 lines. On a load-store machine the same expression needs 2.
:::

:::machine{#fig-ex-one spec="cd-13-ex-one" depth="quick"}
:::
::::

::::example{#ex-memory-side view="row" level="medium" title="Same tree, other machine" adds="which side may stay in memory changes the answer" depth="quick"}
How many registers does $a - b * c$ need on `OP R, m`, and on `OP m, R`?

:::step{why="On the first machine a is on the register side, so it must be loaded."}
`OP R, m`: the sides need 1 and 1, so **2**.
:::

:::step{why="On the second machine a is on the memory side and needs 0."}
`OP m, R`: the sides need 0 and 1, so **1**.
:::

:::answer
**2** and **1**. Read which operand may be in memory before you label anything.
:::

:::machine{#fig-ex-side spec="cd-13-ex-side" depth="quick"}
:::
::::

::::example{#ex-memory-short view="row" level="gate" title="One register too few" adds="what a missing register costs in lines and in memory accesses" depth="quick"}
$(a + b) * (c + d)$ on `OP R, m`. Count the lines and the memory accesses with 2 registers and with 1.

:::step{why="Both sides need 1, so the root needs 2."}
With 2: two loads and three operations. **5 lines, 4 accesses.**
:::

:::step{why="The first side to finish must leave the only register. It is read back inside the last operation."}
With 1: one more line, the STORE. **6 lines, 6 accesses.** The product may take its operands in either order.
:::

:::answer
The missing register costs **1 line and 2 accesses**: one to write the value and one to read it.
:::

:::machine{#fig-ex-short spec="cd-13-ex-short" depth="quick"}
:::
::::

:::pyq{id="cse-2007-cs-54" view="row" title="Two registers and OP m, Ri" tests="fig-memory,trick-count-loads" depth="quick"}
:::
:::pyq{id="cse-1991-a-1-xi" view="row" title="Registers and memory accesses" tests="fig-memory,ex-memory" depth="quick"}
:::

:::note{#note-91 title="About GATE 1991" depth="quick"}
The answer counts the reads of operands: 6. If the result had to be written to memory too, that would be a
seventh access. The question says “memory accesses **of operands**”, so 6 is the answer.
:::
:::practice{id="nx-cd-13-01-q03" view="row" title="A subtraction inside a product" depth="quick"}
:::
:::practice{id="nx-cd-13-01-q04" view="row" title="Count the MOVs" depth="quick"}
:::

## Which side first?

**Picture it:** you have one hand free. One of two things can lie on the table, the other must be held. So prepare the thing that may lie on the table first, and pick up the other one last.

**Spot it:** “single register”, “E1 should be evaluated first”, “shortest possible code”.

One result has to wait in memory. Let it be the one that the operation can **read from memory**.

:::machine{#fig-race spec="cd-13-race" depth="quick"}
:::

E1 first is longer: E1 is stored, E2 is stored, and E1 is read back.

**Rule:** one register: do the operand that **may stay in memory** first. Enough registers: do the
**needier** side first.

::::example{#ex-side level="medium" title="A leaf on the register side" depth="quick"}
One register and `OP R, m`. How long is the code for $a / (b + c)$ in the two orders?

:::step{why="The divisor may stay in memory, so it can wait there."}
E2 first: `LOAD b` · `ADD c` · `STORE T1` · `LOAD a` · `DIV T1`. **5 lines.**
:::

:::step{why="a is pushed out by b, and then the divisor is in its way."}
E1 first: `LOAD a` · `STORE T1` · `LOAD b` · `ADD c` · `STORE T2` · `LOAD T1` · `DIV T2`. **7 lines.**
:::

:::answer
E2 first saves **2 lines**.
:::
::::

:::trick{#trick-last title="Last in, stays in" depth="quick"}
What you compute last is still in the register. So compute **last** the operand that the operation wants in the register.

- **Works when:** there is one register and the other operand may be read from memory.
- **Fails when:** you assume it is always E1. On `OP m, R` the second operand must be in the register, so E1 goes first.
- **Example:** `SUB R, m` needs E1 in R: do E2 first.
:::

::::example{#ex-side-plus view="row" level="easy" title="When the order costs nothing" adds="for + and × either result may wait" depth="quick"}
One register, `OP R, m`: how long is the best code for $(a + b) + (c + d)$ if E1 goes first?

:::step{why="Addition may take its operands in either order."}
Store $a + b$, compute $c + d$, then add the stored value from memory.
:::

:::answer
**6 lines** in both orders. The order matters only for − and ÷.
:::
::::

::::example{#ex-side-machine view="row" level="medium" title="The rule turned round" adds="on OP m, R the first operand goes first" depth="quick"}
The machine has one register and `OP m, R` (R becomes m OP R). Which side of $(a + b) - (c - d)$ goes first?

:::step{why="Here the second operand must be in the register, so it is computed last."}
E1 may wait in memory: compute it first and store it.
:::

:::answer
**E1 first**: 6 lines against 8. The opposite of the machine above.
:::

:::machine{#fig-ex-machine spec="cd-13-ex-machine" depth="quick"}
:::
::::

::::example{#ex-side-two view="row" level="medium" title="A wrong order costs a register" adds="with enough registers the wrong order costs a register, not a spill" depth="quick"}
Load-store: how many registers does $a - b * c$ need in the best order, and when the first operand always goes first?

:::step{why="b * c needs 2 and a needs 1. The needier side first leaves one register for a."}
Best order: **2**.
:::

:::step{why="a already sits in a register while b and c are loaded."}
First operand first: $1 + 2 =$ **3**.
:::

:::answer
**2 against 3**, with the same number of lines.
:::

:::machine{#fig-ex-two spec="cd-13-ex-two" depth="quick"}
:::
::::

::::example{#ex-side-long view="row" level="gate" title="Three brackets, one register" adds="each further bracket costs exactly one STORE" depth="quick"}
One register and `OP R, m`. What is the length of the shortest code for $((a - b) - (c - d)) - (e - f)$?

:::step{why="Each bracket starts with one LOAD."}
3 LOADs and 5 operations: 8 lines that no order can avoid.
:::

:::step{why="Two of the three brackets must wait, and each is a second operand."}
Do $e - f$, then $c - d$, then $a - b$: 2 STOREs and nothing read back by a LOAD.
:::

:::answer
$8 + 2 =$ **10 lines**.
:::
::::

:::pyq{id="cse-2004-cs-10" view="row" title="One register and a subtraction" tests="fig-race,trick-last" depth="quick"}
:::
:::practice{id="nx-cd-13-01-q05" view="row" title="What does the better order save?" depth="quick"}
:::

:::proof{#why-label of="the label rule" depth="deep"}
**Enough.** Let the sides need $l > r$. Do the first side with $l$ registers. Its result keeps one, so
$l - 1 \ge r$ are free for the other side. With $l = r$ one more register gives the second side its $r$.

**Needed.** Let both sides need $n$, and suppose $n$ registers were enough. Look at the moment when the last side
to reach its full need has all $n$ registers in use. By then the other side is either finished, and its result
waits in one of them, or it has started and holds at least one. Either way more than $n$ are in use.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Label from the leaves: equal sides add **one**, different sides keep the **larger**.
- Load-store: a variable is 1, a number inside the instruction is 0.
- `OP R, m` or `OP m, R`: a leaf on the memory side is 0.
- Do the needier side first. With one register, do first what may wait in memory.
- A chain needs 2. Need $k$ takes at least $2^{k-1}$ variables.
- LOADs: one for each operation with a leaf on the register side.
:::

Next: [registers for a block of code](lesson:register-allocation).
