---
id: three-address-code
subject: cd
chapter: intermediate-code
title: Three-address code, quadruples and triples
order: 2
prerequisites: [trees-and-postfix]
pyq_topics: [cd/icg, cd/sdt]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every line of code, table and address is worked out by _checks/cd/ch08_lessons.py and ch08_practice.py."
  - "PYQs: src/gate/questions.json (cd/icg, cd/sdt); every key derived again in _checks/cd/ch08_lessons.py."
  - "Facts checked against Aho, Lam, Sethi and Ullman, Compilers: Principles, Techniques, and Tools, 2nd edition, sections 6.2, 6.4 and 8.6."
updated: "2026-12-24"
---

Ask a small child to bring “the blue book from the shelf behind the door that is next to the kitchen”. Nothing will happen. Say “Go to the kitchen. Go to the next door. Look behind it. Take the blue book.” Now it works.

A processor is this child. It does one small thing at a time. The tree of the last lesson is still one big sentence, and this lesson cuts it into such small orders.

:::why{#why-tac}
- **The problem:** a processor has no order for `(a + b) * (c - d)`. It can add two values, or multiply two values.
- **The obvious way:** write real machine orders for each part of the expression.
- **Where it hurts:** machine A has 8 registers, machine B has 32, and their orders differ. You would do all the thinking again for each.
- **The idea:** write lines with **one operation each**, and invent as many names for the results in between as you like. How to fit them into registers is a later worry.
:::

:::viz{#story-steps-viz spec="cd-story-steps" mode="animate"}
:::

:::terms{#terms-tac}
- **Temporary:** a name the compiler invents for a result in between, such as `t1`.
- **Address:** here it means anything a line can name: a variable, a constant or a temporary.
- **Field:** one column of a table row, such as “operator” or “first operand”.
- **Row major:** an array is stored one full row after the other.
- **Offset:** the number of bytes from the start of the array to the element.
:::

## Cut an expression into lines

Take `x = (a + b) * (c - d)`. Say it as orders, and give every result a name so that you can speak about it later.

1. Add a and b. Call it t1: `t1 = a + b`.
2. Subtract d from c. Call it t2: `t2 = c - d`.
3. Now both parts have names. Multiply them: `t3 = t1 * t2`.
4. Put the result where the program wants it: `x = t3`.

The names t1, t2, t3 are scrap paper. Without them line 3 could not say **which** two numbers it means.

Count what came out. Three operators gave three lines with an operator, and the `=` gave one more. That is always so, because every line does exactly one job.

How does the compiler keep such a line? As a row in a table: `+`, a, b, t1. If the result has its own column, that is a **quadruple**.

If you save that column and say “the result of line 1”, it is a **triple**. You will see what this saving costs.

:::definition{#tac-def term="Three-address code" depth="quick"}
Lines with **at most one operator** and at most three addresses: two operands and one result, as in `t1 = a + b`. An
address is a name, a constant or a **temporary** made by the compiler.
:::

:::world{#world-tac}
- **GCC:** turns every function into a three-address form named GIMPLE and does much of its improving there.
- **LLVM, used by Clang, Rust and Swift:** has its own such language. A line looks like `%3 = add i32 %1, %2`.
- **Images and tables in C:** `img[y][x]` becomes a multiplication and an addition. C stores row by row, Fortran column by column.
:::

## Translate an expression

**Picture it:** a relay race. Nobody runs before the baton is in the hand. Each operator waits for its two values, does its short piece, and passes on one new value. The baton has a name: t1, then t2.

**Spot it:** “the three-address code generated for”, `newtemp()`, `gen(…)`, or a translation scheme with an attribute
called place.

Walk the syntax tree. A leaf writes nothing: its place is its own name. An operator waits until its children have a
place, asks for a new temporary, and writes **one** line.

:::machine{#fig-translate spec="cd-08-translate" depth="quick"}
:::

**Rule:** one line and one temporary for each operator. The `=` adds one line that copies, and no temporary.

::::example{#ex-position level="medium" title="The statement from chapter 1" depth="quick"}
It went through [every phase](lesson:phases). Translate `position = initial + rate * 60`. All three variables are real, and 60 is an integer.

:::step{why="The operands of * have different types, so the integer is converted first."}
`t1 = inttoreal 60`
:::

:::step{why="Now both operands have a place."}
`t2 = rate * t1`, then `t3 = initial + t2`
:::

:::step{why="The = copies the last place into the variable."}
`position = t3`
:::

:::answer
4 lines and 3 temporaries: two operators, one conversion, one copy.
:::
::::

:::trick{#trick-count-lines title="Count the operators" depth="quick"}
Count the operators in the source. The code needs exactly that many temporaries. Strike the options with more or fewer.

- **Works when:** every operator calls `newtemp` and a name passes its own place on.
- **Fails when:** the question asks for the **fewest** temporaries and lets you use a name again. `a + b + c + d` then needs 1, not 3.
- **Example:** `x = a * b - c / d` has 3 operators: t1, t2, t3, and the copy `x = t3`.
:::

:::trick{#trick-number title="Number the operators" depth="quick"}
Write 1, 2, 3 over the operators in the order they are done. Operator number n is `tn`. Now each line can be read off the source.

- **Works when:** operands are worked out from the front, each operator directly after its operands.
- **Fails when:** you number by strength alone. In `a + b - c * d` the `+` is number 1, because it is complete before the `*` is reached.
- **Example:** `a * (b + c)`: `+` is 1 and `*` is 2, so t2 = a * t1.
:::

::::example{#ex-copy view="row" level="easy" title="One plus and one copy" adds="a statement with no operator makes no temporary" depth="quick"}
Translate `X = Y + Z` and `X = Y`.

:::step{why="Y and Z are leaves. Only the + makes a temporary."}
`t1 = Y + Z`, then `X = t1`
:::

:::step{why="There is no operator in the second one."}
`X = Y`
:::

:::answer
2 lines with 1 temporary, and 1 line with none.
:::

:::machine{#fig-ex-copy spec="cd-08-ex-copy" depth="quick"}
:::
::::

::::example{#ex-kinds view="row" level="easy" title="Is it one line?" adds="every kind of three-address line" depth="quick"}
Which of these are single three-address lines: `x = y + z * w`, `a[i] = b[j]`, `x = &y`, `*p = x`, `if a < b goto L`?

:::step{why="Count the operators, and count the times memory is reached through an index or a pointer. One in all is allowed."}
`y + z * w` has two operators. `a[i] = b[j]` reaches into two arrays.
:::

:::step{why="Taking an address, using a pointer once, and a jump with one comparison are kinds of their own."}
The other three are single lines.
:::

:::answer
`x = &y`, `*p = x` and `if a < b goto L`. The others need a temporary first.
:::
::::

::::example{#ex-call view="row" level="medium" title="A function call" adds="lines of the kinds param and call" depth="quick"}
Translate `x = f(a + b, c)`.

:::step{why="An argument is worked out before it is handed over."}
`t1 = a + b`
:::

:::step{why="Each argument has a param line. The call says how many there are."}
`param t1`, `param c`, `t2 = call f, 2`
:::

:::answer
5 lines with the copy `x = t2`. The number 2 is needed when calls stand inside calls.
:::

:::machine{#fig-ex-call spec="cd-08-ex-call" depth="quick"}
:::
::::

::::example{#ex-reuse view="row" level="medium" title="Use the names again" adds="a temporary is free after it was read" depth="quick"}
How many temporaries does `(a + b) * (c + d) - e` need, if a name may be used again after its value was read?

:::step{why="Both sums must wait for the *, so two names are needed at once."}
`t1 = a + b`, `t2 = c + d`
:::

:::step{why="Reading t1 and t2 sets both names free."}
`t1 = t1 * t2`, then `t1 = t1 - e`
:::

:::answer
2 in place of 4.
:::

:::machine{#fig-ex-reuse spec="cd-08-ex-reuse" depth="quick"}
:::
::::

::::example{#ex-register view="row" level="gate" title="A machine with one register" adds="the same rules can write machine code" depth="quick"}
Translate `x = a + (b + c)` for a machine that has only LOAD, ADD and STORE, by the fixed rule “LOAD, ADD, STORE for each +”. What could be saved?

:::step{why="Every + leaves its result in a new temporary."}
LOAD b, ADD c, STORE t1, LOAD a, ADD t1, STORE t2
:::

:::step{why="The assignment loads the place and stores it."}
LOAD t2, STORE x
:::

:::answer
8 lines. The `LOAD t2` can go: the value is still in the register. That leaves 7.
:::

:::machine{#fig-ex-register spec="cd-08-ex-register" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-59" view="row" title="Follow the rules for one plus" tests="ex-copy" depth="quick"}
:::
:::pyq{id="cse-1994-b-45" view="row" title="Write rules for a one-register machine" tests="ex-register" depth="quick"}
:::
:::practice{id="nx-cd-08-02-q01" view="row" title="Lines and temporaries" depth="quick"}
:::
:::practice{id="nx-cd-08-02-q02" view="row" title="What does t3 hold?" depth="quick"}
:::

## Quadruples, triples, indirect triples

**Picture it:** in a book you can refer to “the chapter on trees” or to “page 42”. The number is shorter. But insert two pages at the front, and every number is wrong. Triples refer by number, quadruples by name.

**Spot it:** a table with op, arg1, arg2, with or without a result column, often with gaps to fill.

The question is how a line **names its result**. A quadruple stores a name. A triple stores none: other lines point at
it by its number. Indirect triples add a list that holds the order.

:::machine{#fig-tables spec="cd-08-tables" depth="quick"}
:::

**Rule:** quadruples have 4 fields and can be moved. Triples have 3 and cannot. Indirect triples can: only the list of
the order changes.

::::example{#ex-write-triples level="medium" title="Write the triples" depth="quick"}
Write the triples of `x = a * (b - c)`.

:::step{why="The bracket is done first. Its line gets the number (0)."}
(0) `- b c`
:::

:::step{why="The value of b - c has no name, so point at its line."}
(1) `* a (0)`
:::

:::step{why="The = has the variable first and the value second."}
(2) `= x (1)`
:::

:::answer
3 triples. The quadruples are `- b c t1`, `* a t1 t2`, `= t2 _ x`.
:::
::::

:::trick{#trick-brackets-equal title="= before or after the brackets" depth="quick"}
Read the statement aloud. In `y = x[i]` the `=` comes first: `=[]` reads. In `x[i] = y` the brackets come first: `[]=` writes.

- **Works when:** you look at the array reference itself.
- **Fails when:** an index holds another reference. In `a[b[i]] = y` the `b[i]` stands before the `=`, and it is still a read: `=[] b i`.
- **Example:** a term `-s[i]` needs `=[] s i` first, and then the minus.
:::

:::trick{#trick-gap title="Ask who uses the gap" depth="quick"}
To fill gap (n), find the later line that points at (n). It tells you what the gap must give.

- **Works when:** some line uses (n), which is true for every value.
- **Fails when:** the gap is the last `=`. Nobody points at it. It has the place first and the value second.
- **Example:** a line `uminus (1)` and the source `-s[i]` say that (1) gives `s[i]`.
:::

::::example{#ex-fields view="row" level="easy" title="A field that stays empty" adds="unary operators and copies leave arg2 empty" depth="quick"}
Write the quadruples of `x = -b * c`.

:::step{why="The unary minus has one operand."}
`minus b _ t1`
:::

:::step{why="Now the product, and then the copy, which also has one operand."}
`* t1 c t2`, then `= t2 _ x`
:::

:::answer
3 quadruples, and arg2 is empty in two of them.
:::

:::machine{#fig-ex-fields spec="cd-08-ex-fields" depth="quick"}
:::
::::

::::example{#ex-move view="row" level="medium" title="Change the order" adds="what an optimizer has to touch in each table" depth="quick"}
`(a + b) - c * d` is stored in indirect triples. The optimizer wants the product first. What does it change?

:::step{why="The triples point at each other by number, so they must stay."}
(0) `+ a b`, (1) `* c d`, (2) `- (0) (1)`
:::

:::step{why="The separate list holds the order in which they run."}
It changes from (0), (1), (2) to (1), (0), (2).
:::

:::answer
Only two entries of the list. With plain triples, line (2) would now subtract in the wrong order.
:::

:::machine{#fig-ex-move spec="cd-08-ex-move" depth="quick"}
:::
::::

::::example{#ex-common view="row" level="medium" title="The same value twice" adds="plain translation does not notice equal parts" depth="quick"}
How many triples does `b * -c + b * -c` take? How many are enough, if equal lines are kept once?

:::step{why="Each operator writes its own line."}
minus, `*`, minus, `*`, `+`: 5 triples.
:::

:::step{why="(2) is equal to (0). Then (3) is equal to (1)."}
Keep `minus c`, `* b (0)`, `+ (1) (1)`.
:::

:::answer
5, and 3 are enough. The three lines are the inner nodes of the DAG.
:::

:::machine{#fig-ex-common spec="cd-08-ex-common" depth="quick"}
:::
::::

::::example{#ex-space view="row" level="gate" title="Which table is smaller?" adds="space against freedom to move" depth="quick"}
A program has 100 lines. Each field takes one word. How many words do quadruples, triples and indirect triples need?

:::step{why="Count the fields of a line."}
Quadruples: $100 \times 4 = 400$. Triples: $100 \times 3 = 300$.
:::

:::step{why="Indirect triples are triples and one list entry for each line that runs."}
$300 + 100 = 400$
:::

:::answer
400, 300, 400. If the same triple runs at several places, indirect triples store it once and win.
:::
::::

::::example{#ex-indexed view="row" level="gate" title="Read one array, write another" adds="a store into an array takes two triples" depth="quick"}
How many triples does `x[i] = -s[j]` take, and which two operators with brackets appear?

:::step{why="The value on the other side of = comes first."}
(0) `=[] s j`, (1) `minus (0)`
:::

:::step{why="A triple has room for two arguments, and a store has three: x, i and the value."}
(2) `[]= x i`, (3) `= (2) (1)`
:::

:::answer
4 triples, with `=[]` for the read and `[]=` for the write.
:::

:::machine{#fig-ex-indexed spec="cd-08-ex-indexed" depth="quick"}
:::
::::

:::pyq{id="cse-2024-2-cs-33" view="row" title="Fill three missing triples" tests="ex-indexed" depth="quick"}
:::
:::practice{id="nx-cd-08-02-q03" view="row" title="Which table can be reordered?" depth="quick"}
:::
:::practice{id="nx-cd-08-02-q04" view="row" title="Count the triples" depth="quick"}
:::

## Array addresses

**Picture it:** a cinema with 20 seats in each row. Your seat is row 3, place 5, both counted from 0. Walking along all seats in order, you pass 3 full rows, 60 seats, and then 5 more: 65. The computer finds an array element in the same way.

**Spot it:** lines like `t1 = i * 60`, and options that declare arrays. Or: “row major”, and the address of one
element.

Memory is one long row. To reach `A[i][j]`, skip i full rows, then j elements. So each index is multiplied by the
**bytes it skips**.

:::machine{#fig-place spec="cd-08-place" depth="quick"}
:::

**Rule:** for `X[n1][n2][n3]` with elements of $w$ bytes, i is multiplied by $n_2 n_3 w$, j by $n_3 w$ and k by $w$.
The size $n_1$ never appears.

::::example{#ex-two-index level="medium" title="From the declaration to the code" depth="quick"}
`int A[10][20]` with 4-byte integers. Write the code for `x = A[i][j]`.

:::step{why="One step in i skips a row of 20 integers. One step in j skips one integer."}
`t1 = i * 80` and `t2 = j * 4`
:::

:::step{why="Add the two distances and read at that place."}
`t3 = t1 + t2`, `t4 = A[t3]`, `x = t4`
:::

:::answer
5 lines. The 10 is needed to reserve memory, not to find an element.
:::
::::

:::trick{#trick-divide title="Divide neighbours" depth="quick"}
Sort the multipliers from large to small. The smallest is the element size. Each one divided by the next is an array size, from the second size on.

- **Works when:** the array is stored row by row.
- **Fails when:** it is stored by columns. In `A[10][20]` by columns, j has the larger multiplier, and the quotient is the size 10.
- **Example:** 60, 20, 4 gives 4-byte elements, $20/4 = 5$ and $60/20 = 3$: `int X[?][3][5]`.
:::

::::example{#ex-access view="row" level="easy" title="Three indexes" adds="three products and two sums" depth="quick"}
`int X[4][3][5]`, 4 bytes each. Which numbers are multiplied by i, j and k?

:::step{why="Start with the last index: it skips one element."}
k: 4. j skips 5 elements: 20.
:::

:::step{why="i skips 3 rows of 5 elements."}
i: $3 \times 5 \times 4 = 60$
:::

:::answer
60, 20 and 4. With `X[9][3][5]` they are the same.
:::

:::machine{#fig-ex-access spec="cd-08-ex-access" depth="quick"}
:::
::::

::::example{#ex-low view="row" level="medium" title="Indexes that start at 1" adds="take the lower bound away first" depth="quick"}
`A[1..3][1..4]` holds 4-byte elements, row by row, from address 1000. Where is `A[2][3]`?

:::step{why="Only full rows before row 2, and elements before column 3, are skipped."}
$2 - 1 = 1$ row and $3 - 1 = 2$ elements: $1 \times 4 + 2 = 6$ elements.
:::

:::step{why="Six elements of 4 bytes."}
$1000 + 24$
:::

:::answer
1024
:::

:::machine{#fig-ex-low spec="cd-08-ex-low" depth="quick"}
:::
::::

::::example{#ex-column view="row" level="medium" title="Column by column" adds="the other index gets the larger step" depth="quick"}
A has 3 rows and 4 columns of 2-byte elements, stored by columns from address 100. Rows and columns are counted from 0. Where is `A[1][2]`?

:::step{why="Two full columns come before column 2, and each holds 3 elements."}
$2 \times 3 + 1 = 7$ elements are skipped.
:::

:::step{why="Each takes 2 bytes."}
$100 + 14$
:::

:::answer
At 114. Row by row it would be $100 + (1 \times 4 + 2) \times 2 = 112$.
:::

:::machine{#fig-ex-column spec="cd-08-ex-column" depth="quick"}
:::
::::

::::example{#ex-constant view="row" level="gate" title="What is known before the program runs?" adds="all constants are joined into one" depth="quick"}
`A[1..3][1..4]` holds 4-byte elements, row by row, from address 1000. Write the address of `A[i][j]` as one constant plus two products.

:::step{why="Take the lower bounds away, as before."}
$1000 + ((i - 1) \times 4 + (j - 1)) \times 4$
:::

:::step{why="i and j are known only at run time. Everything else is known to the compiler."}
$1000 - 16 - 4 = 980$, and what is left is $16i + 4j$.
:::

:::answer
$980 + 16i + 4j$. Lower bounds cost no time at run time. For `A[2][3]`: $980 + 32 + 12 = 1024$.
:::

:::machine{#fig-ex-constant spec="cd-08-ex-constant" depth="quick"}
:::
::::

::::example{#ex-sizes view="row" level="gate" title="Find the declaration" adds="from the constants back to the sizes" depth="quick"}
The code for `X[i][j][k]` multiplies i by 240, j by 24 and k by 8. What do you know about the declaration?

:::step{why="The last index skips one element."}
Elements of 8 bytes, such as double.
:::

:::step{why="Each quotient is the size of the next index."}
$24 / 8 = 3$ and $240 / 24 = 10$
:::

:::answer
`double X[?][10][3]`. The first size cannot be known from this code.
:::

:::machine{#fig-ex-sizes spec="cd-08-ex-sizes" depth="quick"}
:::
::::

:::pyq{id="cse-2014-2-cs-34" view="row" title="Which declaration fits the code?" tests="ex-sizes" depth="quick"}
:::
:::practice{id="nx-cd-08-02-q05" view="row" title="The multiplier of i" depth="quick"}
:::
:::practice{id="nx-cd-08-02-q06" view="row" title="Which declarations fit?" depth="quick"}
:::

## Now fill a table

:::machine{#try-triples spec="cd-08-try-triples" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- One operator, one line, one temporary. The `=` adds a line, not a temporary.
- Quadruples: 4 fields, a name for each result, lines can move.
- Triples: 3 fields, results are line numbers, lines cannot move.
- Indirect triples: triples and a list of the order. Only the list moves.
- `=[]` reads an element. `[]=` names a place, and a second triple stores into it.
- Multipliers are the bytes that are skipped. The first array size never appears.
:::

Next: [conditions and loops](lesson:control-flow-code), where the code has to jump.
