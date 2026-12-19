@@ title
What is a program, and how does code become something running?

@@ question
In the last two lessons the computer held only numbers, and its processor
did one small numbered instruction at a time. But nobody writes programs as
numbers. People write words, like `show(price + 2)`. So how do words become
something the computer runs?

On the stage is a program of five lines, written in JavaScript, the language
of web pages. A real JavaScript engine runs it inside this page and records
every step it takes.

By the end of this lesson you will be able to say what source code is, how a
program is read before it runs, what an interpreter and a compiler each do,
and why some mistakes stop a program before its first line while others
wait until their own line.

@@ explore-1
Step through the program from the start.

1. **Words.** The Reading view first shows each line as a row of words.
   Under each word is what kind of word it is: a *keyword* the language owns
   (`function`, `let`), a *name* the programmer chose (`show`, `price`), a
   *number*, a piece of *text* in quotes, or a *symbol* (`(`, `+`, `=`).
2. **The tree.** Next the words are grouped into small trees, one for each
   statement. Look at line 5: `+` sits under `show( )`, and `price` and `2`
   sit under `+`.
3. **Running.** Then the program runs. The statement running now is
   highlighted, the parts it has worked out show their values (`price → 40`),
   the variables appear under the stage, and the Code view lights the line.

Notice what lines 1 to 3 do when the program starts: nothing. They only
describe what `show` should do. They run when line 5 calls `show`.

@@ predict-1
The stage has stopped just before line 5, `show(price + 2)`, starts. What
happens first?

@@ predict-1.a
`show` starts, and works out `price + 2` inside itself.
@@ predict-1.a.why
`show` never sees `price + 2`. It is handed a finished value, which it
calls `amount`. Watch the step where `show` is called: `amount` is already
42.
@@ predict-1.b
`price + 2` is worked out first, giving 42; then `show` is called with 42.
@@ predict-1.b.why
Right. The tree says so: `+` is under `show( )`, so it has to have its
value before `show` can be called. A call's inputs are worked out first.
@@ predict-1.c
The line runs left to right: first `show`, then `price`, then `+`, then `2`.
@@ predict-1.c.why
The order of the words on the line is not the order of the work. The tree
decides it: the parts lower down are worked out before the part above them.
@@ predict-1.d
Lines 1 to 3 run first, because they come first in the file.
@@ predict-1.d.why
Lines 1 to 3 only describe the function `show`. They did not run at the
start (the steps went straight to line 4), and they run only when `show` is
called.

@@ explain-reading
### From words to a running program

**Source code** is a program as a person writes it: text, in a language
with strict rules, saved in a file. The processor cannot run text. Before
anything can run, the text has to be read, in two stages.

**Splitting into words.** First the text is cut into its words, called
*tokens*: `let`, `price`, `=`, `40`. Spaces between words are dropped, and
each word is given its kind (Lexical analysis, the Wikipedia article). This
is the first step on the stage.

**Grouping into a tree.** Next the words are matched against the
language's grammar, the rules for which words may follow which. This is
called *parsing*. Its result is a tree for each statement, showing what
belongs to what (Parse tree, the Wikipedia article). In `show(price + 2)`,
`+` joins `price` and `2`, and the whole sum is what `show` is given. A
program whose words fit no rule of the grammar has no tree, and the reading
stops there.

**Running the tree.** An *interpreter* is a program that runs another
program: it reads the source and carries out what it says itself, with no
separate program made first
(Interpreter (computing), the Wikipedia article). Running a tree means working from the inside out: a part can only
be worked out once the parts below it have their values.

**Worked example: line 5.** The stage worked it out in this order:

1. `price` gives 40 (the variable set by line 4), and `2` is just 2.
2. `+` adds them: `price + 2 → 42`.
3. `show` is called with 42, so inside it, `amount` is 42.
4. Line 2 runs inside `show`: `'You pay ' + amount` joins the text and the
   number into `'You pay 42'`, and `console.log` prints it.

The steps went 4, 5, then 2: the order the program runs in is not the order
of its lines.

@@ explore-2
Now the same small sum, `price + 2`, as the toy machine from lesson 15-01
would need it. Someone has translated it by hand into the machine's cells:

- cell 0 is `load 13`, cell 1 `add 14`, cell 2 `print` and cell 3 `stop`;
- cell 13 holds 40 (the price) and cell 14 holds 2.

Step through it in the Machine view. It shows 42 in four steps. Notice what
the machine did not do: no words, no tree, no names. All the reading was
done before it ran, when the sum was turned into numbers.

@@ explain-compiler
### Compilers and interpreters

There are two ways to get a program written as text to run.

**A compiler** reads the whole program first and translates it into
another program, usually one in the numbered instructions a processor runs,
called *machine code* (Compiler, the Wikipedia article). Then that new
program runs, as many times as you like, and the source is not needed any
more. C and Rust programs are usually compiled. What you did by hand in the
Machine view was a compiler's job: `price + 2` became `load 13`, `add 14`.

**An interpreter** runs the program itself, part by part, while it is
reading it. Nothing is made first for the processor to run on its own.

| Compared on | Compiler | Interpreter |
|---|---|---|
| Reads the program | all of it, once, before it runs | as it goes |
| Gives you | a new program in machine code | the program's results |
| Grammar mistakes found | before anything runs | depends on how much it reads first |

Real languages mix the two. A JavaScript engine first reads the whole file
into a tree, as the stage did. V8, the engine in Chrome, then turns the
tree into a compact list of simple instructions of its own, called
*bytecode*, interprets that, and compiles the parts that run most often
into machine code while the program runs
(V8 (JavaScript engine), the Wikipedia article). CPython, the usual Python, also compiles a file into
bytecode first and then interprets the bytecode
(CPython, the Wikipedia article). So "compiled or interpreted" describes how
a language is usually run, not the language itself.

What matters for you is how much is read before the first line runs. In
JavaScript, Python and C, the whole file is read first. A shell script, run
by `bash` or `sh`, is read and run one command at a time.

@@ predict-2
A new program is on the stage. Line 4 uses `taks`, a name the program never
gave a value (it meant `tax`). The stage has stopped just before line 4
runs. What happens next?

@@ predict-2.a
"Hello" has already been printed; line 4 stops the program with an error about `taks`.
@@ predict-2.a.why
Right. The grammar of line 4 is fine, so the program was read and started.
Only when line 4 runs does the engine look for `taks` and find nothing, so
the program stops there.
@@ predict-2.b
Nothing at all is printed: JavaScript checks every name before it runs anything.
@@ predict-2.b.why
Look at "What the program printed": Hello is already there. Reading checks
the grammar, which `price + taks` obeys. Whether a name has a value is found
out only when the line runs.
@@ predict-2.c
Line 4 counts `taks` as 0, and line 5 prints 40.
@@ predict-2.c.why
A name that was never given a value is not 0. Using it stops a JavaScript
program with an error.
@@ predict-2.d
JavaScript sees that you meant `tax`, and line 5 prints 42.
@@ predict-2.d.why
A language never guesses what you meant. `taks` and `tax` are just two
different names to it.

@@ explain-errors
### Syntax errors and runtime errors

A mistake is found at one of two moments.

**A syntax error** breaks the grammar: the words cannot be grouped into a
tree, such as `price tax` with no `+` between them. It is found while
reading. In JavaScript it is a `SyntaxError`, thrown when the engine meets
words in an order the grammar does not allow (SyntaxError, MDN). Since the
whole file is read first, no line runs at all, not even line 1.

**A runtime error** happens to a statement whose grammar is fine but which
cannot be done when it runs. Here, line 4 asks for `taks`, which has no
value, so JavaScript stops with a `ReferenceError`, "taks is not defined"
(ReferenceError: "x" is not defined, MDN). Python stops in the same way with
a `NameError`, and dividing by zero is another runtime error there.

| Compared on | Syntax error | Runtime error |
|---|---|---|
| What is wrong | the words break the grammar | a step cannot be done |
| Found | while the program is read | when that line runs |
| Lines before it | none of them run | they have already run |
| A line that never runs | still reported | never reported |

The last row matters. A runtime error on a line that runs only on some days,
or only for some users, hides until that day. A syntax error cannot hide.

@@ break-1
### Break it: a missing bracket

The stage has the first program again, with one change: line 2 has lost the
`)` that closes `console.log(`. Step through.

The reader stops at step 2, before any line runs: "Hello" and "You pay"
never appear, and `price` is never set. Look at which word is marked. It is
the `}` on line 3, not anything on line 2. At the end of line 2 the call
could still be continuing on the next line, so the reader does not know yet
that the bracket is missing. It finds out only at `}`, which cannot come
inside a call. It reports the line where it noticed, which is often just
after the mistake.

A C compiler would refuse the same mistake in the same way and make no
program. A shell script would run every command before the broken one and
then stop.

@@ indepth real-engines
### In depth: what runs on this stage

The engine on this stage is called jsrun. It reads the program twice.
First it reads it with a JavaScript parser of its own (acorn), which gives
the words and trees you saw, and it adds a small recording call before every
statement so that each step can be shown. Then it hands the program to
QuickJS, a complete JavaScript engine compiled to run inside the page, which
reads it again into its own bytecode and runs it.

Engines in browsers do more. V8 builds a syntax tree with its own parser,
turns it into bytecode with its interpreter, Ignition, and compiles the
busiest parts into machine code with its optimising compiler, TurboFan, while
the program runs (V8 (JavaScript engine), the Wikipedia article).
This is called *just-in-time compilation*. It is why a JavaScript loop can run
much faster the thousandth time than the first.

So "is JavaScript compiled or interpreted?" has a two-part answer: it is
read in full first, then interpreted, and its busiest parts are compiled
while it runs.

@@ ai-check
### AI check

A learner shows a free AI model (gpt-oss-20b, on Groq's free tier, on
17 December 2026) the program now on the stage and asks: "What does this
JavaScript program print when I run it with node? Short answer." Its
answer, unchanged:

> It prints
>
> ```
> Hello
> ```
>
> and then stops with a syntax error (e.g., "SyntaxError: Unexpected
> identifier" because `price tax` is invalid).

Step through the stage. Is the answer right?

@@ ai-check.a
Yes: line 1 runs, and the program stops at line 4.
@@ ai-check.a.why
That is what happens with a runtime error, such as `taks`. Look at "What
the program printed" on this stage: it never appears.
@@ ai-check.b
Yes, but the error is a ReferenceError, not a SyntaxError.
@@ ai-check.b.why
The error is a SyntaxError, as the answer says: `price tax` breaks the
grammar. The mistake is in what is printed before it.
@@ ai-check.c
No: nothing is printed. The reader stops at line 4 before line 1 runs.
@@ ai-check.c.why
Right. The stage shows the words, then the reader stopping at `tax` on
line 4, and no line ever running.
@@ ai-check.d
No: it prints Hello and then 40, skipping the broken part.
@@ ai-check.d.why
JavaScript never skips a broken part. A program with a syntax error does
not run at all.

@@ ai-check.answer
The answer is half right. The error is a SyntaxError, at `price tax`. But
nothing is printed first: JavaScript reads the whole file before it runs
line 1, and the reading fails, so `console.log('Hello')` never runs. The
model described a runtime error, or a shell script, which runs commands
until it reaches the broken one.

The mistake is an easy one: the error is on line 4, so it sounds natural
that lines 1 to 3 run first. Running the program, as the stage does, settles
it in a second.

@@ ai-check.prompt
A prompt that would have caught it: "…Is this a syntax error or a runtime
error, and does JavaScript read the whole file before it runs line 1?"

@@ mistakes
### Common mistakes

**"A program runs from the top line to the bottom line."** Statements run
in the order the program says, which is not the order of the lines: a
function's lines run when it is called, wherever they are written. The first
program ran lines 4, 5, then 2.

**"A line runs left to right, like reading."** A line is worked out from
the inside of its tree out: in `show(price + 2)` the sum comes before the
call, though `show` is written first.

**"Errors only show up when their line is reached."** That is true of
runtime errors. A syntax error anywhere in a JavaScript, Python or C file
stops it before its first line runs.

**"The line in the error message is where the mistake is."** It is where
the reader noticed. A missing bracket is often reported on the next line.

**"Python is interpreted, so it is slow; C is compiled, so it is fast."**
How a language is usually run affects speed, but it is not the whole story:
JavaScript engines compile their busiest code to machine code while it
runs, and a slow method is slow in any language.

@@ check
### Check

@@ c1
What is source code?
@@ c1.a
The numbers in memory that the processor runs.
@@ c1.a.why
Those are machine code. Source code has to be translated or interpreted
before the processor can do anything with it.
@@ c1.b
A program as a person writes it, as text in a programming language.
@@ c1.b.why
Right. It is text, read by a compiler or an interpreter before it runs.
@@ c1.c
The tree a parser builds.
@@ c1.c.why
The tree is built from the source code. The source is the text it was
built from.
@@ c1.d
A program's output.
@@ c1.d.why
Output is what a program prints. Source code is the program itself, as
written.

@@ c2
What does parsing do?
@@ c2.a
It runs the program one line at a time.
@@ c2.a.why
Running is the interpreter's job, after parsing.
@@ c2.b
It checks that every name has a value.
@@ c2.b.why
Whether a name has a value is found only when the line runs, as `taks`
showed.
@@ c2.c
It turns the program into machine code.
@@ c2.c.why
That is what a compiler does, after it has parsed the program.
@@ c2.d
It groups the program's words into a tree, following the grammar.
@@ c2.d.why
Right. A program whose words break the grammar cannot be parsed, which is
a syntax error.

@@ c3
In `total = price * (tax + 1)`, which part is worked out first?
@@ c3.a
`tax + 1`
@@ c3.a.why
Right. It is the deepest part of the tree: `*` needs its value, and `=`
needs the value of `*`.
@@ c3.b
`total =`
@@ c3.b.why
Storing into `total` comes last, once the right side has a value.
@@ c3.c
`price *`
@@ c3.c.why
`*` cannot work until both of its sides have values, and one side is
`tax + 1`.
@@ c3.d
Whichever is written first, `total`.
@@ c3.d.why
The order of the words is not the order of the work; the tree decides it.

@@ c4
What does a compiler do?
@@ c4.a
It runs the program's statements one at a time, itself.
@@ c4.a.why
That describes an interpreter.
@@ c4.b
It fixes the program's mistakes.
@@ c4.b.why
A compiler reports mistakes in the grammar; it does not fix them.
@@ c4.c
It translates the whole program into another program, usually machine
code, before anything runs.
@@ c4.c.why
Right. The new program can then run without the source.
@@ c4.d
It splits the program into words and stops there.
@@ c4.d.why
That is only the first stage of reading, done by every compiler and
interpreter.

@@ c5
A JavaScript file has a syntax error on line 30. Line 1 prints "Start".
What do you see when you run it?
@@ c5.a
"Start", then the syntax error.
@@ c5.a.why
That is what a shell script would do. JavaScript reads the whole file
first.
@@ c5.b
Only the syntax error: nothing runs.
@@ c5.b.why
Right. The whole file is read before line 1 runs, and the reading fails.
@@ c5.c
Lines 1 to 29 run, line 30 is skipped, and the rest runs.
@@ c5.c.why
A broken line is never skipped. The whole program does not start.
@@ c5.d
Nothing, and no error either.
@@ c5.d.why
The engine reports the SyntaxError with its line.

@@ c6
Which mistake is a runtime error?
@@ c6.a
A missing closing bracket.
@@ c6.a.why
That breaks the grammar: it is a syntax error, found while reading.
@@ c6.b
Two names side by side with nothing between them, like `price tax`.
@@ c6.b.why
That also breaks the grammar, so it is found before anything runs.
@@ c6.c
A misspelled keyword, like `lett price = 40`.
@@ c6.c.why
`lett` is just a name to the reader, so `lett price` is two names side
by side, which breaks the grammar.
@@ c6.d
Using a name that was never given a value, like `taks`.
@@ c6.d.why
Right. The grammar is fine; the error comes when that line runs and the
name has no value.

@@ drill
### Interview drill

Answer each in your own words, out loud or typed, then compare with the
model answer.

@@ drill d1
What is the difference between a compiled and an interpreted language?
@@ drill d1.model
A compiler translates the whole program into another program, usually
machine code, before it runs; the result runs on its own. An interpreter
runs the program itself, part by part. Most real languages mix the two:
CPython, the usual Python, and V8, Chrome's JavaScript engine, both
compile the program into bytecode first and then interpret it, and V8
compiles the busiest code to machine code while it runs. So the words describe how a language is usually run,
not the language.

@@ drill d2
What happens between writing code and the code running?
@@ drill d2.model
The text is split into words (tokens), then grouped by the language's
grammar into a tree (parsing). Then either a compiler turns that tree into
machine code that runs later, or an interpreter runs it directly, working
each statement out from the inside: the parts of an expression before the
part that uses them, and a function's inputs before the call.

@@ drill d3
What is the difference between a syntax error and a runtime error?
@@ drill d3.model
A syntax error breaks the language's grammar, so the program cannot be
read; in JavaScript, Python and C it is reported before anything runs. A
runtime error is in a statement that reads fine but cannot be done when it
runs, such as using a name with no value; the lines before it have already
run, and if that line never runs, the error is never seen.

@@ deeper model
### Go deeper

*Optional. What a strong university course adds to this lesson. Nothing
below is needed to finish the lesson.*

**Grammars.** A language's grammar is written as rules, each saying how a
part may be made of smaller parts: a sum is a value, `+`, and a value; a
call is a name, `(`, and the values it is given, then `)`. A parser follows
the rules to build the tree, and a parse tree is exactly the record of which
rules it used (Parse tree, the Wikipedia article). University courses on
programming languages write these rules down precisely and build parsers
from them.

**A whole compiler, by hand.** Nand to Tetris builds, in its second half, an
assembler that turns readable instructions into machine numbers, a virtual
machine that runs a simple stack language, and a compiler for a small
object-based language that translates into that stack language
(Nand to Tetris, the course). It is the same path as this lesson, from words to a
tree to numbers, built one stage at a time.

**Where the stages are.** A compiler is usually built as a front end that
reads and checks the program, a middle that improves it, and a back end that
writes machine code for one kind of processor
(Compiler, the Wikipedia article). The same front end can then serve several
processors.

@@ deeper p1
*Routine.* Three numbers are in cells 13, 14 and 15 of the toy machine.
Write cells that add all three and show the sum, then stop. Write one cell
per line, starting at cell 0, as in lesson 15-01. Your cells are checked
with two different sets of numbers.
@@ deeper p1.model
```
load 13
add 14
add 15
print
stop
```

This is `a + b + c` compiled by hand. The tree of `a + b + c` is
`(a + b) + c`: the first sum is worked out, then `c` is added to it, which
is exactly the order of the instructions.

@@ deeper p2
*Harder.* A shell script has five commands. Command 1 prints "Start" and
command 4 has a syntax error. A JavaScript file has the same five lines.
Which is true?
@@ deeper p2.a
Both print "Start" and then report the error.
@@ deeper p2.b
Neither prints anything.
@@ deeper p2.c
The shell script prints "Start" and then reports the error; the JavaScript
file only reports the error.
@@ deeper p2.d
The JavaScript file prints "Start"; the shell script only reports the error.
@@ deeper p2.model
c. A shell reads and runs one command at a time, so commands 1 to 3 run
before it reaches the broken one (we checked it with `bash` and `dash`).
JavaScript reads the whole file first, and the reading fails.

@@ deeper p3
*Hard.* In what order are the parts of `show(price + 2)` worked out?
Write the four parts in order, separated by commas: `show`, `price`, `+`
and `2`.
@@ deeper p3.model
price, 2, +, show. In the tree, `+` is under `show` and has `price` and `2`
under it. Each part needs the values of the parts under it, so the leaves
come first, left to right, then `+`, then the call. This order, children
before their parent, is called *post-order*.

@@ sources
### Sources

@@ source lexer-wiki
Lexical analysis, the Wikipedia article: splitting source text into tokens.
@@ source parse-tree-wiki
Parse tree, the Wikipedia article.
@@ source interpreter-wiki
Interpreter (computing), the Wikipedia article.
@@ source compiler-wiki
Compiler, the Wikipedia article: what a compiler does and how it is built.
@@ source v8-wiki
V8 (JavaScript engine), the Wikipedia article: its parser, the Ignition interpreter and the TurboFan compiler.
@@ source cpython-wiki
CPython, the Wikipedia article: Python compiled to bytecode, then interpreted.
@@ source mdn-syntaxerror
SyntaxError, MDN Web Docs (JavaScript reference).
@@ source mdn-not-defined
ReferenceError: "x" is not defined, MDN Web Docs (JavaScript reference).
@@ source nand2tetris-course
Nand to Tetris, the course (nand2tetris.org): projects 6 to 11, the assembler, virtual machine and compiler.
