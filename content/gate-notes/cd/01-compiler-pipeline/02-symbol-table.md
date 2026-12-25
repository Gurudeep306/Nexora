---
id: symbol-table
subject: cd
chapter: compiler-pipeline
title: "The symbol table"
order: 2
prerequisites: [phases]
pyq_topics: [cd/runtime, cd/lexical]
est_minutes: 25
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every offset, count and binding is worked out by _checks/cd/ch01_lessons.py and ch01_practice.py."
  - "PYQs: src/gate/questions.json (cd/runtime, cd/lexical); every key derived again in _checks/cd/ch01_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi, Ullman, Compilers: Principles, Techniques, and Tools, sections 1.2 and 2.7."
updated: "2026-12-24"
---

You write `int count;` on line 1 and `count = count + 1;` on line 90. How does the compiler still know on line 90 that `count` is a whole number, and where it lies in memory?

The words themselves do not say it. The scanner sees five letters, the parser sees “a name”. Somebody must have written it down on line 1 and kept the note.

:::why{#why-symbol-table}
- **The problem:** a name is declared once and used in many places, by many phases. Each use needs its type, its size and its address.
- **The obvious way:** when a name turns up, read the program again from the top until its declaration appears.
- **Where it hurts:** a file with 2,000 lines and 5,000 uses of names would be read thousands of times. And two blocks may both declare an `x`: which one did you mean?
- **The idea:** write each declaration into one shared table the moment it is read. After that a single look answers everything.
:::

:::viz{#story-names-viz spec="cd-story-names" mode="animate"}
:::

:::terms{#terms-symbol-table}
- **Declaration:** the line that introduces a name and its type, such as `int count;`.
- **Attribute:** one fact about a name: its type, its size, the line where it was declared.
- **Offset:** how many bytes the variable stands behind the start of its memory area.
- **Block:** the part of a program between `{` and `}`.
- **Scope:** the part of the program in which a declaration counts.
- **Hash table:** a table that computes from the name itself where its row is, so it hardly ever has to search.
:::

## Keep the table by hand

Think of the visitors' book at the gate of an office. A visitor signs once in the morning. Later the canteen, the lift guard and the parking man all look into the same book, and nobody asks the visitor again.

Now do it for this small program:

```
1  int n;
2  char c;
3  n = n + 1;
4  total = n;
```

1. **Line 1** introduces `n`. New row: name `n`, type `int`, size 4, offset 0.
2. **Line 2** introduces `c`. New row: name `c`, type `char`, size 1. The first 4 bytes are taken, so its offset is 4.
3. **Line 3** uses `n`. Look it up: an `int`, so adding 1 is fine. The code generator will read offset 0 from the same row.
4. **Line 4** uses `total`. No declaration ever filled in its type. So the compiler can say “total is not declared”, and it can say it only because it keeps the book.

Notice what is **not** in the book: the value of `n`. The compiler is finished before the program runs, so it cannot know the value. It only knows where the value will be.

:::world{#world-symbol-table}
- **Your editor:** “Go to definition” and “Rename” look the name up in a table of the same kind.
- **A debugger:** shows `count = 7` in place of a bare address, because the compiler can save names, types and places beside the program.
- **Error messages:** “did you mean `count`?” compares your misspelt name with the names in the table.
:::

## What is in it, and who uses it

**Picture it:** a patient's file in a hospital. The reception opens it with a name only. The nurse adds the weight, the doctor the diagnosis, and the pharmacy only reads. One file, many hands, and each adds or needs something else.

**Spot it:** “which statement about the symbol table is false?”, or “which data structure holds the attributes of variables?”.

The table has one row for each name. The phases fill it bit by bit.

:::machine{#fig-table spec="cd-01-table" depth="quick"}
:::

| In the table | Not in the table |
|---|---|
| name, type, size | the value of the variable |
| scope, line of the declaration | how often it is used at run time |
| offset (its place in memory) | the time from its creation to its end |
| for a function: parameters and result | the activation records of its calls |

:::trick{#trick-only title="Mistrust the word only" depth="quick"}
“Only during…” and “not needed after…” are false for the symbol table. Every phase may use it, from the scanner to the code generator.

- **Works when:** a statement limits the table to some phases.
- **Fails when:** it speaks about the time when the table is **created**. That is limited: it begins with lexical analysis.
- **Example:** “not required after parsing” is false, because code generation still reads the offsets.
:::

::::example{#ex-who level="easy" title="One name, four visits" depth="quick"}
`int n; n = n + 1;` Which phases touch the row of `n`, and what do they do?

:::step{why="The scanner is the first one to meet the letter n."}
Lexical analysis: makes the row.
:::

:::step{why="The declaration says int, so 4 bytes are kept for n."}
Declaration: writes the type, the size and the offset.
:::

:::step{why="The type decides whether + is allowed. The offset says where n is in memory."}
Semantic analysis reads the type. Code generation reads the offset.
:::

:::answer
All of them, up to the last phase.
:::
::::

::::example{#ex-offsets view="row" level="easy" title="Where does each variable live?" adds="offsets with alignment, and why the order matters" depth="quick"}
`char` has 1 byte, `int` 4, `double` 8. Each variable starts at a multiple of its size. Give the offsets for `char c; int n; double d;`.

:::step{why="c takes byte 0. The next multiple of 4 is 4."}
c at 0, n at 4
:::

:::step{why="n ends before byte 8, and 8 is a multiple of 8."}
d at 8
:::

:::answer
0, 4 and 8. Three bytes behind c stay empty. In the order d, n, c the offsets are 0, 8 and 12, with no hole.
:::

:::machine{#fig-ex-offsets spec="cd-01-table-offsets" depth="quick"}
:::
::::

::::example{#ex-missing view="row" level="medium" title="A row without a type" adds="how the compiler notices an undeclared name" depth="quick"}
`int a; a = 5; sum = a;` The scanner makes a row for `sum`. Who finds the error, and how?

:::step{why="For the scanner sum is a good name. For the parser id = id ; is a good statement."}
The scanner and the parser go on.
:::

:::step{why="No declaration ever filled the type of sum."}
The type checker reads the row of `sum` and finds no type.
:::

:::answer
Semantic analysis. “Declared before use” is a question to the table, not to the grammar.
:::

:::machine{#fig-ex-missing spec="cd-01-table-missing" depth="quick"}
:::
::::

::::example{#ex-store view="row" level="gate" title="List, tree or hash table?" adds="the cost of one search in each structure" depth="quick"}
The names m, d, t, b, g, p, x come in this order. How many entries are looked at to find p in a list, in a binary search tree, and in a hash table with 5 buckets (place of the letter mod 5)?

:::step{why="In the list p is the sixth."}
List: 6
:::

:::step{why="p comes after m and before t."}
Tree: m, t, p: 3
:::

:::step{why="p is letter 16, and 16 mod 5 is 1. No other name has remainder 1."}
Hash table: 1
:::

:::answer
6, 3 and 1. All three are allowed. Real compilers use hash tables.
:::

:::machine{#fig-ex-store spec="cd-01-store" depth="quick"}
:::
::::

:::pyq{id="cse-2025-1-cs-2" view="row" title="Which statement is false?" tests="trick-only" depth="quick"}
:::
:::pyq{id="cse-2020-cs-9" view="row" title="Table, recursion and declare before use" tests="ex-missing" depth="quick"}
:::
:::pyq{id="cse-2010-cs-13" view="row" title="Where are the attributes of a variable?" tests="ex-who" depth="quick"}
:::
:::practice{id="nx-cd-01-02-q01" view="row" title="True about the symbol table" depth="quick"}
:::
:::practice{id="nx-cd-01-02-q02" view="row" title="Offsets of four variables" depth="quick"}
:::
:::practice{id="nx-cd-01-02-q03" view="row" title="The average search in a list" depth="quick"}
:::

## Find a name through nested blocks

**Picture it:** in your class there is one Ravi, and in the whole school another. Someone in your classroom calls “Ravi!”, and everyone there looks at the near one.

Only if the class has none do you think of the other. Blocks inside blocks work the same way.

**Spot it:** the same name is declared in several blocks, and you say which one is meant.

Each open block has its own table. They lie on a stack.

:::machine{#fig-scopes spec="cd-01-scopes" depth="quick"}
:::

:::definition{#scope-def term="The nearest declaration wins" depth="quick"}
A name means the declaration in the **innermost open block** that has it. The search starts at the newest table and goes outwards. When a block closes, its table goes.
:::

:::trick{#trick-cross-out title="Cross out the closed blocks" depth="quick"}
Cross out every closed block. In what is left, take the last declaration above the use.

- **Works when:** blocks are nested, as in C, Java or Pascal.
- **Fails when:** a function uses a name of its caller and the language has **dynamic** scope. Then the chain of calls decides, not the text.
- **Example:** in `int x; { int x; } x = 2;` the inner block is crossed out: the first x.
:::

::::example{#ex-scopes level="medium" title="Three uses of x" depth="quick"}
Look at the first program of the figure. `y = x;` stands two blocks deep, and the innermost block declares only y. Which x is read?

:::step{why="The newest table holds y only."}
No x here. Go on to the next table.
:::

:::step{why="The middle block declared x in line 3."}
Found. The search stops before the outer x.
:::

:::answer
The x of line 3, after two tables.
:::
::::

Which `x` is meant in line 7?

```
1  int x, y;
2  {
3    int y;
4    {
5      int x;
6    }
7    x = y;
8  }
```

:::machine{#fig-bind spec="cd-01-bind" depth="quick"}
:::

::::example{#ex-hide view="row" level="easy" title="Hidden, not lost" adds="an outer variable comes back when the block closes" depth="quick"}
`int a; { int a; a = 1; } a = 2;` Is it an error to declare a twice? Which a gets 1 and which gets 2?

:::step{why="The two declarations are in two different tables."}
No error. Twice in the **same** block would be one.
:::

:::step{why="Inside, the inner table is searched first. Behind the }, it is gone."}
The inner a gets 1. The outer a gets 2.
:::

:::answer
No error: 1 goes to the inner a, 2 to the outer one.
:::

:::machine{#fig-ex-hide spec="cd-01-scopes-hide" depth="quick"}
:::
::::

::::example{#ex-side view="row" level="medium" title="Two blocks side by side" adds="a table that is closed is never searched again" depth="quick"}
`int n; { int t; t = n; } { n = t; }` Is the last assignment allowed?

:::step{why="The first block has closed, and its table went with it."}
The open tables are the second block, which is empty, and the outer one, which holds n.
:::

:::step{why="t is in neither of them."}
The search ends without a hit.
:::

:::answer
No: t is not declared there. A semantic error.
:::

:::machine{#fig-ex-side spec="cd-01-scopes-side" depth="quick"}
:::
::::

::::example{#ex-late view="row" level="gate" title="Used before it is hidden" adds="a declaration counts only from its own line on" depth="quick"}
`int x; { x = 1; int x; x = 2; }` Do both assignments mean the same variable?

:::step{why="At x = 1 the new table is still empty."}
The search goes outwards: the outer x gets 1.
:::

:::step{why="Now the inner x is in the newest table."}
The inner x gets 2.
:::

:::answer
No. The outer x is 1 when the block ends, and the 2 goes with the inner x.
:::

:::machine{#fig-ex-late spec="cd-01-scopes-late" depth="quick"}
:::
::::

:::practice{id="nx-cd-01-02-q04" view="row" title="Which line is meant?" depth="quick"}
:::
:::practice{id="nx-cd-01-02-q05" view="row" title="What does this program print?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- One row for each name: type, size, scope, offset. Never the value.
- The scanner makes the row, the declaration fills it, and every later phase may read it.
- “Declared before use” is checked with the table, in semantic analysis.
- List: up to $n$ looks. Balanced search tree: about $\log_2 n$. Hash table: about 1.
- One table for each open block. Search from the inside outwards, and stop at the first hit.
:::

Next: [assembler, linker, loader](lesson:after-the-compiler).
