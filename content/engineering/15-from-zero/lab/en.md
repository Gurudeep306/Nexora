@@ task
Write two programs for the toy machine, the small computer of this module. Each is plain text in its own file: one cell per line, starting at cell 0, at most 16 lines. A line is a plain number from 0 to 255, or an instruction with its cell, written in the machine's short words: `load` (take), `store` (put in), `add`, `subtract` (take away), `jump` (go to), `ifzero` (if 0 go to), `print` (show) and `stop`, as in `load 14`. Anything after `#` is a note for you, not a cell.

**Part one, `sum.txt`: add up 1 to n.** Before your program runs, a number n from 1 to 22 is put in cell 14. Show 1 + 2 + … + n once, then stop. For n = 10 that is 55. 22 is the largest n whose total, 253, fits in one cell.

**Part two, `multiply.txt`: multiply by adding.** Before it runs, a is put in cell 14 and b in cell 15. Show a × b once, then stop. The machine has no "multiply": add a to a total, b times, the same kind of loop as part one. Every number on the machine is kept to one byte, so a result past 255 wraps round: 16 × 16 shows 0. When you see that happen, say to yourself why.

Each program must stop by itself, at a `stop`. The machine cuts off any program after 1,000 steps, and that counts as a failure.

This is the module's lab. Lesson 15-01 shows every instruction at work; lesson 15-02 shows why numbers wrap.

@@ test sum-of-ten
Part one with n = 10 shows 55.

@@ test three-times-four
Part two with 3 and 4 shows 12.

@@ test sum-of-one
Part one with n = 1 shows 1: the loop must work when it runs only once.

@@ test sum-any
Part one with a hidden n shows its total.

@@ test sum-largest
Part one with n = 22 shows 253, the largest total that fits in one cell.

@@ test multiply-any
Part two with a hidden a and b shows their product.

@@ test multiply-by-one
Part two with 1 and 1 shows 1.

@@ test multiply-largest
Part two with 15 and 17 shows 255, the largest number a cell holds.

@@ test multiply-past-255
Part two with 16 and 16 shows 0: 256 does not fit in one byte, so it wraps round to 0.
