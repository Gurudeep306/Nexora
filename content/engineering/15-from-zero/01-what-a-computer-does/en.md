@@ title
What does a computer actually do?

@@ question
Your phone does billions of small things every second. Opening an app,
showing a photo and playing a song are all made of them. So what is *one*
of those things?

On the stage is a very small computer: 16 numbered boxes of numbers and one
part that works through them. It is a model we built for this course, much
smaller than a real one, but it works the same way. It holds a program that
adds 2 and 3 and shows the answer.

By the end of this lesson you will be able to say what the two main parts of
every computer do, what one "step" of a computer is, and why a program is
nothing more than numbers.

@@ explore-1
Step through the program one step at a time and watch three places:

1. **The "Runs next" column.** The word "now" marks the box the computer is
   working on.
2. **The working number**, on the right. It is the one number the computer
   is holding in its hands.
3. **The screen**, under it, which shows a number when the program says so.

The boxes are numbered from 0. Box 6 holds 2 and box 7 holds 3. Boxes 0 to 4
hold the program, written out in words in the "As an instruction" column:
take 6, add 7, put in 8, show, stop. Before each step, read what the box
under "now" says, and guess what will change. Then step and check.

@@ explain-loop
### One step, over and over

Here is everything the computer did, step by step:

1. **Box 0 says "take 6".** It copied the number in box 6, which is 2, into
   its hands. The working number became 2. Box 6 still holds 2: taking a
   number copies it.
2. **Box 1 says "add 7".** It added the number in box 7, which is 3. The
   working number became 5.
3. **Box 2 says "put in 8".** It copied the working number into box 8. Box 8
   now holds 5.
4. **Box 3 says "show".** The screen showed the working number, 5.
5. **Box 4 says "stop".** It stopped.

Every step was the same three moves: **look** at the box it is on, **do**
what that box says, and **move on** to the next box. That is all a computer
ever does. It repeats those three moves, very fast, until a box tells it to
stop. (Some instructions choose which box comes next instead of the one
after. You will meet one later in this lesson.)

Now the names. The part that repeats the three moves is the
[processor](#glossary-processor), also called the CPU (central processing
unit). The numbered boxes are the [memory](#glossary-memory), and each box is
called a *cell*. Each thing a cell tells the processor to do is an
[instruction](#glossary-instruction), and the list of instructions, here the
five in cells 0 to 4, is a [program](#glossary-program).

Every computer is built from these parts: a processor that works through
instructions, and a memory that holds them along with the numbers they work
on. Nand to Tetris builds a whole computer like this from the ground up, and
its first test program adds the same 2 and 3 (Nand to Tetris, project 5).

@@ predict-1
The program has finished and shown 5. Now someone puts 10 in cell 7 instead
of 3. Nothing else changes, and the processor starts again from cell 0. What
does the screen show when it reaches "show"?
@@ predict-1.a
5, because the answer is already stored in cell 8.
@@ predict-1.a.why
Cell 8 does still hold the old 5, but no instruction reads it. The program
takes cell 6 and adds cell 7 again, and cell 7 now holds 10.
@@ predict-1.b
12.
@@ predict-1.b.why
Right. It takes 2 from cell 6, adds the 10 now in cell 7, and shows 12. The
program did not change, only a number it reads.
@@ predict-1.c
10, because that is the number that just changed.
@@ predict-1.c.why
The screen shows only what a "show" instruction gives it: the working
number at that moment. It doesn't follow the last change made to memory.
@@ predict-1.d
Nothing, until the program is written again.
@@ predict-1.d.why
The program is still in cells 0 to 4, unchanged. Changing a number in cell 7
doesn't touch it, so it runs again at once.

@@ explain-again
### The program stays, the numbers change

Step through the second run. The processor went back to cell 0, took the 2
from cell 6, added the 10 now in cell 7, put 12 in cell 8 and showed it. The old answer in cell
8 was simply written over.

The program worked out the answer again from what was in memory at that
moment. It keeps no record of having run before. The only thing that carries
from one run to the next is what is left in the cells. This is also why the
same app gives you different results on different days: the instructions
stay the same, and the numbers they read change.

@@ explore-2
So far the cells have been shown with words like "add 7". The computer
doesn't have the words. Open the **Bytes** view: it shows each cell's number
again, and next to it the same number written with only 0s and 1s.

Step through the program again and look at cell 1, the one that says "add
7". What number is really stored there?

@@ explain-numbers
### An instruction is a number

Cell 1 holds the number **55**. Written with 0s and 1s it is `0011 0111`.
That number *is* the instruction "add 7". Here is how this machine turns an
instruction into a number:

- It has eight kinds of instruction, numbered 0 to 7: stop (0), take (1),
  put in (2), add (3), take away (4), go to (5), if 0 go to (6) and
  show (7).
- An instruction's number is **16 × its kind + its cell**. "Add 7" is
  16 × 3 + 7 = 55. "Take 6" is 16 × 1 + 6 = 22. "Show" is 16 × 7 = 112.

So in the "As an instruction" column, the words are only our way of reading
the numbers. The processor never sees words. When it arrives at a cell, it
splits the number into the kind of instruction and the cell, and does it.

Each cell holds eight 0s and 1s. Each 0 or 1 is called a bit, and eight of
them make a byte, which can hold any whole number from 0 to 255. The next
lesson is all about them.

Look at what that means. The program and the numbers it works on sit in the
**same memory**, as the same kind of thing. Cell 6 holds 2, which is just a
number. Cell 4 holds 0, which is the instruction "stop", and cell 5 holds the
same 0. The processor never arrives at cell 5, so there it is only a number
(the stage shows "–" for it). A number becomes an instruction only when the
processor arrives at it. Keeping the program in memory with its data
is called the stored-program idea (Stored-program computer). John von
Neumann described a computer built this way in 1945
(First Draft of a Report on the EDVAC), and computers have kept programs in
memory ever since.

Real processors work the same way with bigger numbers. A phone's
instructions are 32 bits each (a "64-bit" phone is named after the size of
the numbers it works on, not of its instructions), and there are hundreds of
kinds instead of eight.
Nand to Tetris's own computer, Hack, uses 16-bit instructions (Nand to
Tetris, project 4). That is why the stage says **Model**: the idea is exact,
and the sizes are made small so that you can see every cell.

@@ predict-2
Back to the first program. This time cell 4 holds "go to 0" instead of
"stop". The processor has just shown 5 and is about to do cell 4. What
happens?
@@ predict-2.a
It stops, because the sum is done.
@@ predict-2.a.why
The processor doesn't know what the program is for. Cell 4 no longer says
stop, so it doesn't stop.
@@ predict-2.b
It goes back to cell 0 and does the program again and again, showing 5 each
time, until something outside the program stops it.
@@ predict-2.b.why
Right. "Go to 0" makes cell 0 the next cell, so the same five steps repeat
forever. The toy machine stops any program after 1,000 steps, and that is
what ends this one.
@@ predict-2.c
It shows an error, because every program must end with stop.
@@ predict-2.c.why
Nothing checks whether a program makes sense. "Go to 0" is a valid
instruction, so the processor simply does it.
@@ predict-2.d
It shows 5, then 10, then 15, and so on.
@@ predict-2.d.why
Each time round, "take 6" puts 2 back in its hands, replacing whatever it
held. So it adds 2 and 3 again and shows 5 every time.

@@ explain-limit
### The processor doesn't know when it is done

Step to the end. After cell 4, the processor went back to cell 0, took the 2
from cell 6, added 3, put 5 in cell 8, showed 5, and went back to cell 0 again. It did this
200 times. Then it was cut off: the toy machine stops any program at 1,000
steps, and 200 rounds of five steps is exactly 1,000.

The processor didn't notice that it was repeating itself, because it notices
nothing. It looks, does and moves on. Only a "stop" instruction ends a
program. A program that never reaches one runs until something outside it
steps in. On your phone, that "something" is the system asking whether to
close an app that has stopped responding (lesson 15-05 shows how).

A "go to" that sends the processor back is also very useful. It is how one
short program can do a job many times. The next part shows one.

@@ break-1
### Break it: a count-down that never ends

This program should show 3, 2, 1 and stop. Cell 9 holds the number to show,
3, and cell 10 holds 1, the amount to take away each time. Read its
instructions in cells 0 to 6:

- take 9, show, take away 10 (now 3 − 1 = 2),
- put in 8, if 0 go to 6, go to 0,
- and in cell 6, stop.

Step through the first round, then let it run. It shows 3, 3, 3, 3 … until
the step limit. Watch cell 9 while it runs: the number it starts from never
changes. Which one cell is wrong?

@@ fix-1
### The fix: one cell

Cell 3 said "put in 8". It put the new number, 2, into cell 8, but the next
round starts with "take 9", so the 2 was never used and the count started
from 3 every time.

Changing cell 3 to **"put in 9"** fixes it. That is the number 41 (16 × 2 +
9) instead of 40 (16 × 2 + 8).
Step through it now. After the first round, cell 9 holds 2. The next round
shows 2 and puts 1 in cell 9. In the third round, 1 − 1 is 0, so "if 0 go to
6" sends the processor to cell 6, which says stop. The screen showed 3, 2, 1
in 18 steps.

The program was one number wrong, and the whole result was wrong. A computer
does exactly what its instructions say, so a mistake in a program is a
mistake in what it says. This is what a *bug* is, and finding the one wrong
instruction is what fixing a bug means.

@@ indepth real-processors
### In depth: real processors

**The same loop, much faster.** A real processor also fetches the
instruction it is on, works out what it means, and does it. This is called
the fetch, decode, execute cycle. It runs it billions of times a second. Even
an older phone processor, Nvidia's Tegra 3 from 2011, is listed at 13,800
million instructions per second (Instructions per second). That is about 14
billion instructions a second. A real processor also works on several
instructions at once, each at a different stage, and some of its instructions
do much more than the toy machine's, such as multiplying in one go. The
idea underneath stays the same: one instruction after another, as the
memory says.

**What "the box it is on" is called.** The processor keeps the number of the
next cell in a small store of its own called the *program counter*. Moving on
means adding 1 to it. "Go to 0" means putting 0 in it. In the Machine view,
the "Runs next" column shows the program counter's value.

**The working number** is kept in a *register*, a store inside the processor
itself. The toy machine has one. Hack has two, called A and D (Nand to
Tetris, project 4). Real processors have a few dozen. A register is much
faster to reach than memory, which is why a program takes numbers into the
processor, works on them there, and puts the results back in memory.

**Not every computer keeps its program in the same memory as its data.**
Hack keeps the program in a separate memory that can only be read
(Nand to Tetris, project 5), and some small chips do the same. This is called
the Harvard design. Most computers, including your phone and laptop, keep
programs and data together, as the toy machine does (Stored-program
computer).

@@ ai-check
### AI check

A learner asks a free AI model (gpt-oss-120b, on Groq's free tier, on
17 December 2026): "i have never programmed. in a few short sentences, what
does a computer's CPU actually do, and what does memory do?" Its answer,
unchanged:

> **CPU (Central Processing Unit):** Think of it as the computer’s “brain"
> or a very fast factory worker. It fetches the instructions from memory,
> decodes what they mean, and carries out the calculations or actions those
> instructions specify—doing the actual “thinking’’ and processing.
>
> **Memory (RAM – Random‑Access Memory):** This is the computer’s short‑term
> workspace. It holds the program code and the data the CPU needs right now,
> so the CPU can read and write them quickly. When you turn the computer off,
> RAM’s contents disappear, just like a whiteboard that’s erased when you’re
> done.

Most of it is right. On the stage is the program whose "stop" became "go to
0". Which part of the answer does that run show to be wrong?

@@ ai-check.a
"It fetches the instructions from memory."
@@ ai-check.a.why
That is exactly what the stage shows: every step starts by reading the cell
the processor is on.
@@ ai-check.b
That the CPU does "the actual thinking".
@@ ai-check.b.why
Right. A processor that was thinking would have noticed it was showing the
same 5 for the 200th time. It only looks, does and moves on.
@@ ai-check.c
"It holds the program code and the data."
@@ ai-check.c.why
That is right: the program and its numbers share memory, as the toy
machine's cells show.
@@ ai-check.d
That it "decodes what they mean".
@@ ai-check.d.why
That is right too: the processor splits each number into a kind of
instruction and a cell, as 55 becomes "add 7".

@@ ai-check.answer
The run went round the same five steps 200 times, showing 5 every time,
until the step limit cut it off. Nothing in the processor noticed. It
followed each instruction exactly as written, and "go to 0" says to go round
again.

"Brain" and "thinking" are common ways to describe a CPU, and they mislead in
just the way the stage shows. A CPU doesn't understand the program, its
goal, or when the work is finished. Everything a computer seems to "know"
was written into a program by a person, as instructions it carries out
without understanding them. When a program goes wrong, the question to ask
is "which instruction did it follow?", never "what was it thinking?". The
rest of the answer is accurate, including the point that ordinary memory
forgets everything when the power goes off.

@@ ai-check.prompt
A prompt that would have avoided it: "…Explain it without comparing the CPU
to a brain or saying it thinks. Describe what it does in one step, and what
happens when a program never says stop."

@@ mistakes
### Common mistakes

**"The computer understands words."** It holds only numbers. Words like "add
7" are how people read and write those numbers. Lesson 15-03 shows how a
program written in words becomes numbers the processor can do.

**"Memory is where my files are kept."** Memory is the fast store the
processor works in while a program runs, and it is usually emptied when the
power goes off. Your photos and files are kept in *storage* (the phone's
flash chip or a laptop's drive), which keeps them with the power off and is
much slower. A program and its files are copied from storage into memory
when it opens.

**"The screen is part of memory."** The screen shows only what a "show"
instruction sends it. Changing a cell doesn't change the screen.

**"A program remembers its last answer."** It works the answer out again,
each time, from what is in memory then.

**"The computer knows when the job is done."** It stops only at a "stop"
instruction, or when something outside the program stops it.

@@ check
### Check

@@ c1
The processor is on a cell that says "add 7". Its working number is 2, and
cell 7 holds 3. What is the working number after this step?
@@ c1.a
3
@@ c1.a.why
That would be "take 7", which replaces the working number. "Add" adds to it.
@@ c1.b
5
@@ c1.b.why
Right: 2 + 3. "Add 7" adds the number *in* cell 7.
@@ c1.c
9
@@ c1.c.why
That adds 7, the cell's number, to 2. The instruction adds what is *in*
cell 7.
@@ c1.d
7
@@ c1.d.why
7 is which cell to read, not a number to keep.

@@ c2
The working number is 5, and the processor does "put in 8". What changes?
@@ c2.a
Cell 8 now holds 5.
@@ c2.a.why
Right. "Put in" copies the working number into the cell; the working number
stays 5.
@@ c2.b
The working number becomes 8.
@@ c2.b.why
That would be "take 8", and it would take the number in cell 8, not 8
itself.
@@ c2.c
Cell 5 now holds 8.
@@ c2.c.why
The cell named in the instruction is the one that changes: cell 8.
@@ c2.d
The screen shows 5.
@@ c2.d.why
Only "show" changes the screen.

@@ c3
A cell holds 39. On this machine an instruction's number is 16 × its kind +
its cell, and the kinds are stop (0), take (1), put in (2), add (3), take
away (4), go to (5), if 0 go to (6) and show (7). Which instruction is 39?
@@ c3.a
take 7
@@ c3.a.why
"Take 7" is 16 × 1 + 7 = 23.
@@ c3.b
put in 7
@@ c3.b.why
Right: 39 = 16 × 2 + 7, and kind 2 is "put in".
@@ c3.c
add 9
@@ c3.c.why
"Add 9" is 16 × 3 + 9 = 57.
@@ c3.d
It isn't an instruction, only a number.
@@ c3.d.why
Any number becomes an instruction when the processor arrives at it. 39 is
"put in 7".

@@ c4
The processor does "take 6", and cell 6 holds 2. What do the working number
and cell 6 hold afterwards?
@@ c4.a
The working number is 6.
@@ c4.a.why
6 names the cell to read. The working number gets what is *in* cell 6.
@@ c4.b
The working number is 2, and cell 6 is now empty.
@@ c4.b.why
Taking a number copies it. A cell is never empty; it always holds a number.
@@ c4.c
The working number is 2, and cell 6 still holds 2.
@@ c4.c.why
Right. "Take" copies the number into the processor and leaves the cell as it
was.
@@ c4.d
Nothing changes until an "add" comes.
@@ c4.d.why
"Take" changes the working number at once.

@@ c5
The processor is on cell 5, which says "go to 0". Which cell does it look at
next?
@@ c5.a
Cell 6
@@ c5.a.why
That is where it would go after an ordinary instruction. "Go to" chooses
the next cell itself.
@@ c5.b
Cell 0
@@ c5.b.why
Right. "Go to 0" makes cell 0 the next cell.
@@ c5.c
Cell 5 again
@@ c5.c.why
It goes to the cell the instruction names, which is 0.
@@ c5.d
None: it stops, because the program has ended.
@@ c5.d.why
Only "stop" ends a program.

@@ c6
Where does the toy machine keep the instructions of its program?
@@ c6.a
Inside the processor.
@@ c6.a.why
The processor holds only the working number and which cell is next. The
instructions are in memory.
@@ c6.b
In the same memory cells as the numbers they work on.
@@ c6.b.why
Right. Instructions are numbers too, and they share memory with the data.
@@ c6.c
In a separate store just for programs.
@@ c6.c.why
Some chips do that, but this machine, like your phone and laptop, keeps them
together.
@@ c6.d
On the screen.
@@ c6.d.why
The screen only shows numbers. The program is in memory.

@@ drill
### Interview drill

Answer each in your own words, out loud or typed, then compare with the
model answer.

@@ drill d1
What does a processor do in one step?
@@ drill d1.model
It reads the instruction in the memory cell it is on, does what it says (for
example, adds a number or copies one into a cell), and moves on to the next
cell, unless the instruction told it to go somewhere else. It repeats this
until an instruction says stop. A real processor does the same, billions of
times a second, and calls it the fetch, decode, execute cycle.

@@ drill d2
Why do people say "a program is just numbers"?
@@ drill d2.model
Each instruction is stored as a number in memory. On the toy machine, "add
7" is 55: 16 times the kind of instruction (3 for add) plus the cell (7).
The program sits in the same memory as its data, and a number becomes an
instruction only when the processor arrives at it. The words we read
instructions with are only for people.

@@ drill d3
What do the processor and memory each do?
@@ drill d3.model
Memory holds numbered cells of numbers: the program's instructions and the
data they work on. The processor works through the instructions one at a
time, keeping the number it is working on and which cell is next, and reads
and writes cells as the instructions say. Memory is fast and usually
forgets everything when the power goes off; files are kept in storage
instead.

@@ deeper model
### Go deeper

*Optional. What a strong university course adds to this lesson. Nothing
below is needed to finish the lesson.*

**The machine as rules.** Write the machine's state as the memory *M* (16
numbers), the working number *a* and the next cell *p*. One step reads
*v = M[p]*, splits it into the kind *k = v ÷ 16* (rounded down) and the cell
*c = v mod 16*, and then:

```
take c       a ← M[c]           p ← p + 1
put in c     M[c] ← a           p ← p + 1
add c        a ← a + M[c]       p ← p + 1
take away c  a ← a − M[c]       p ← p + 1
go to c                         p ← c
if 0 go to c                    p ← c if a = 0, else p + 1
show         show a             p ← p + 1
stop         stop
```

Every result is kept to one byte (0 to 255), and a number of 128 or more is
not an instruction, which also stops the machine. That table is the whole
machine. A real instruction set is the same kind of table, only longer, and
Nand to Tetris's projects 4 and 5 build one, Hack's, from logic gates and
program it (Nand to Tetris, project 4).

**Programs that change themselves.** Since instructions are numbers in
memory, a "put in" can write over an instruction, and the program then does
something its author never wrote. Early computers used this on purpose. Today
it is mostly a danger, and problem p3 asks why.

**Read the source.** Nand to Tetris, projects 4 (machine language) and 5 (the
computer that runs it), and the account of von Neumann's 1945 report
(First Draft of a Report on the EDVAC).

@@ deeper p1
*Routine.* Using the rule 16 × kind + cell, which number is the instruction
"add 9"?
@@ deeper p1.model
57: add is kind 3, and 16 × 3 + 9 = 57.

@@ deeper p2
*Harder.* Write a program for the toy machine that shows 1, 2, 3 … 9 in that
order and then stops by itself, before the step limit. Write one cell per
line, starting at cell 0, at most 16 lines. A line is a plain number such as
`9`, or an instruction in the machine's short words: `load` (take), `store`
(put in), `add`, `subtract` (take away), `jump` (go to), `ifzero` (if 0 go
to), `print` (show) and `stop`, followed by the cell, as in `load 13`.
@@ deeper p2.model
One answer keeps the number to show in cell 13, the step 1 in cell 14, and
how many are left in cell 15:

```
load 13
add 14
store 13
print
load 15
subtract 14
store 15
ifzero 9
jump 0
stop
0
0
0
0
1
9
```

Each round adds 1 to cell 13 and shows it, then takes 1 from the count in
cell 15. After the ninth round the count is 0, and "if 0 go to 9" reaches
stop.

@@ deeper p3
*Hard.* A program can change its own instructions, because they are numbers
in memory. Explain how, using one "put in", and why it is dangerous when the
number written comes from outside the program, such as something a user
typed.
@@ deeper p3.model
A "put in c" where cell c holds one of the program's own instructions
replaces that instruction with the working number. When the processor
reaches cell c, it does whatever that number means. If the number came from
a user, the user has chosen an instruction the program will run, so they can
make it do things its author never wrote. This is the idea behind real
attacks that write data past the end of a store into the program's code, and
it is why modern systems mark which memory may hold code and refuse to run
anything else.

@@ sources
### Sources

@@ source nand2tetris-4
Nand to Tetris, project 4, "Machine Language" (nand2tetris.org).
@@ source nand2tetris-5
Nand to Tetris, project 5, "Computer Architecture" (nand2tetris.org): the Hack computer and its test program Add.hack.
@@ source edvac-wiki
First Draft of a Report on the EDVAC, the Wikipedia article on John von Neumann's 1945 report.
@@ source stored-program
Stored-program computer, the Wikipedia article.
@@ source ips
Instructions per second, the Wikipedia article and its table of processors.
