@@ placement
Already know how a computer works inside? Answer these eight questions. Get seven right and you can go straight to Module 0, with each lesson of this module open in its short form (worked steps folded; the predictions, the AI check, the check and the drill stay). The lessons whose question you missed are listed for you.

@@ q1
A memory cell holds one byte. What is the largest whole number it can hold?
@@ q1.a
8
@@ q1.a.why
A byte has eight bits, but eight 0s and 1s can write far more than eight numbers.
@@ q1.b
128
@@ q1.b.why
128 numbers fit in seven bits. Eight bits hold twice as many.
@@ q1.c
255
@@ q1.c.why
Right: eight bits give 256 different numbers, 0 to 255.
@@ q1.d
There is no largest: a cell grows to fit.
@@ q1.d.why
A cell has a fixed size. A number that needs more bits must be split over several cells.

@@ q2
In UTF-8, "A" is stored as one byte. How many bytes does UTF-8 use for the Hindi letter "आ"?
@@ q2.a
1
@@ q2.a.why
One byte covers only the first 128 characters, the ones ASCII has.
@@ q2.b
3
@@ q2.b.why
Right: Devanagari letters are numbered from 2,304 (U+0900) up, and UTF-8 writes such numbers in three bytes.
@@ q2.c
2
@@ q2.c.why
Two bytes cover numbers only up to 2,047, and "आ" is 2,310.
@@ q2.d
4
@@ q2.d.why
Four bytes are for numbers from 65,536 up, such as most emoji.

@@ q3
A program adds 200 and 100 in one byte and shows 44. Why?
@@ q3.a
The sum, 300, is more than a byte holds, so it wrapped round past 255 to 44.
@@ q3.a.why
Right: 300 − 256 = 44.
@@ q3.b
The program has a typing mistake.
@@ q3.b.why
The program added exactly as told. 44 is what 300 becomes in one byte.
@@ q3.c
The computer rounded the answer.
@@ q3.c.why
Nothing was rounded. Only the part that fits in eight bits was kept.
@@ q3.d
The computer ran out of memory.
@@ q3.d.why
There was memory for the answer; the answer was too big for one cell.

@@ q4
What does a processor do, over and over, while a program runs?
@@ q4.a
It reads the whole program and works out what it is for.
@@ q4.a.why
It never looks at the whole program, and it never knows what the program is for.
@@ q4.b
It waits for the user to tell it what to do next.
@@ q4.b.why
It runs on its own, one instruction after another, with no one telling it each step.
@@ q4.c
It saves the program's files.
@@ q4.c.why
Saving files is one thing some programs do. The processor's own job is smaller.
@@ q4.d
It looks at the instruction it is on, does it, and moves to the next.
@@ q4.d.why
Right: the fetch, decode, execute cycle.

@@ q5
An interpreter and a compiler both run your code in the end. What does a compiler do first?
@@ q5.a
Runs the program line by line while reading it.
@@ q5.a.why
That is how an interpreter works.
@@ q5.b
Turns the whole program into another program before any of it runs.
@@ q5.b.why
Right: usually into the processor's own numbered instructions.
@@ q5.c
Checks that the program gives the right answers.
@@ q5.c.why
A compiler can catch some mistakes, but it can't know whether your answers are right.
@@ q5.d
Makes the program shorter so it downloads faster.
@@ q5.d.why
Some tools do shrink code, but that is not what makes a compiler.

@@ q6
A function finishes running. What happens to its local variables?
@@ q6.a
They are saved in case the function runs again.
@@ q6.a.why
A new call starts with fresh variables. Nothing is kept from the last one.
@@ q6.b
They stay until the program ends.
@@ q6.b.why
They live only as long as the call that made them.
@@ q6.c
They are gone. Something it handed back, such as a list, can live on.
@@ q6.c.why
Right: the call's own space is freed, but a value it returned is still reachable.
@@ q6.d
They become global variables.
@@ q6.d.why
A local variable never becomes visible to the rest of the program.

@@ q7
Two programs run "at the same time" on a processor with one core. What really happens?
@@ q7.a
Each one runs at half speed, side by side.
@@ q7.a.why
One core does one instruction at a time. It can't run two things side by side.
@@ q7.b
They take turns, many times a second, fast enough that both seem to run at once.
@@ q7.b.why
Right: the operating system switches between them.
@@ q7.c
The second one waits until the first has finished.
@@ q7.c.why
That would make one long program freeze everything else. The system switches long before that.
@@ q7.d
They are joined into one program.
@@ q7.d.why
They stay separate programs, each with its own memory.

@@ q8
You open a website whose server is in another country. What carries your request most of the way?
@@ q8.a
Cables, including ones under the sea, passed along by routers.
@@ q8.a.why
Right: cables on land and under the sea carry almost all of it; between continents, undersea cables carry nearly everything.
@@ q8.b
Satellites.
@@ q8.b.why
Some links use satellites, but they carry only a small share of the traffic.
@@ q8.c
The mobile tower near you sends it straight to the server.
@@ q8.c.why
The tower is only the first step. From there your request travels over cables.
@@ q8.d
A wireless signal that crosses the ocean.
@@ q8.d.why
Radio doesn't carry ordinary web traffic across oceans. Cables do.
