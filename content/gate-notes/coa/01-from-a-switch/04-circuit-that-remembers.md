---
id: circuit-that-remembers
subject: coa
chapter: from-a-switch
title: A circuit that remembers
order: 4
prerequisites: [adding-with-gates]
pyq_topics: [coa/isa]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The figures work out every value themselves; _checks/coa/ch01_circuit_that_remembers.py does it a second time."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, appendix A, and Hamacher, Vranesic and Zaky, Computer Organization, appendix A."
updated: "2026-12-28"
---

Press the start button of a water pump and let go. The pump keeps running. Your finger is gone, the button is open again, and still something in the machine **knows** that you pressed it. What is it that knows?

:::why{#why}
- **The problem:** To add three numbers you must keep the first sum until the third number comes. Somewhere it has to wait.
- **The obvious way:** Use the gates we have.
- **Where it hurts:** A gate forgets at once. Take the inputs away and the answer is gone. It knows only the present moment.
- **The idea:** Lead the output of a gate **back** to its own input. Then the answer holds itself, even after the finger is gone.
:::

:::terms{#terms}
- **Set, reset:** Two wires: one makes the bit 1, the other makes it 0.
- **Q:** The bit that is kept, and the wire on which it stands.
- **Latch:** Keeps one bit. While its door is open, Q follows the input.
- **Clock:** A wire that goes up and down by itself, always at the same pace.
- **Rising edge:** The short moment when the clock goes from 0 to 1.
- **Flip-flop:** Keeps one bit, and takes a new one only at the edge.
- **Register:** Many flip-flops side by side with one clock: they keep a whole word.
:::

## Press once, and it keeps running

:::machine{#fig-motor spec="coa-01-motor" depth="quick"}
:::

- The same buttons (0 and 0) are seen twice: once with the motor on, once with the motor off.
- So the output cannot be worked out from the inputs alone. It depends on what happened **before**.
- No circuit of the last lessons could do that.

## How can a wire hold itself?

Take two NOT gates and lead the end back to the beginning:

:::machine{#fig-loop spec="coa-01-loop" depth="quick"}
:::

The loop is content with a 1, and just as content with a 0. It keeps either of them for as long as the power is on.

:::intuition{#picture title="Keep this picture" depth="quick"}
Two people lean against each other, back to back. Neither can fall, because the other one holds. They could just as well lean the other way. But somebody from outside has to push once.
:::

:::world{#world}
- **Inside the processor:** Each register and each cache is made of such loops. One cell of a cache is two NOT gates in a ring and two more transistors to reach it: six in all.
- **Power gone, bit gone:** The gates need power to hold each other. That is why the work you did not save is lost when the power fails.
- **When it is done differently:** Main memory keeps its bits as small electrical charges, which leak away. They must be refreshed again and again. A chapter of its own is about this.
:::

## Two gates that hold a bit

**Picture it:** in the ring of two NOT gates there is no place to push. So take gates with a second input: NOR. One input belongs to the ring, the other one to us.

- A NOR with one input at 0 is simply a NOT for the other input. So with set = reset = 0 we have exactly our ring.
- A 1 on one of our wires forces that gate to 0, whatever the ring says. This is the push.

:::machine{#fig-latch spec="coa-01-latch" depth="quick"}
:::

**Rule:** set = 1 makes Q = 1, reset = 1 makes Q = 0, and with both at 0 the bit **stays**. Both at 1 is forbidden.

::::example{#ex-push level="easy" title="One push, step by step" depth="quick"}
Q is 0. Set goes to 1 for a moment and then back to 0. What happens?

:::step{why="Set is an input of the lower gate. One 1 is enough for a NOR to give 0."}
The lower gate gives 0.
:::

:::step{why="Now both inputs of the upper gate are 0."}
The upper gate gives 1, so Q = 1.
:::

:::step{why="Set falls back to 0. But Q = 1 also goes into the lower gate."}
The lower gate stays at 0, and so Q stays 1.
:::

:::answer
**Q = 1**, also after set is 0 again. The push has done its work and is needed no more.
:::
::::

**Spot it:** two gates whose outputs cross over to the other's input, or the question “what is Q after this sequence of set and reset?”.

:::trick{#trick-last title="The last push decides" depth="quick"}
Read the sequence from the end. Find the last moment at which one of the wires was 1. Was it set, then Q = 1; was it reset, then Q = 0. Ignore everything before.

- **Works when:** set and reset are never 1 together.
- **Fails when:** both were 1 and fall to 0 at the same moment. Then nobody can say what Q is.
- **Example:** set, reset, set, set, nothing: the last push was set, so Q = 1.
:::

::::example{#ex-hold view="row" level="easy" title="Both wires at 0" adds="the same inputs, two possible outputs" depth="quick"}
Set and reset are both 0. Which value has Q?

:::step{why="Suppose Q = 1: the lower gate gives 0, so the upper one gives 1."}
That fits.
:::

:::step{why="Suppose Q = 0: the lower gate gives 1, so the upper one gives 0."}
That fits, too.
:::

:::answer
**The value it had before.** Both are possible, and that is just what memory means.
:::

:::machine{#fig-ex-hold spec="coa-01-ex-hold" depth="quick"}
:::
::::

::::example{#ex-sequence view="row" level="medium" title="Five moments in a row" adds="a whole sequence" depth="quick"}
(set, reset) is (1, 0), (0, 0), (0, 1), (0, 1), (0, 0). Write down Q each time.

:::step{why="Set, then nothing."}
1, 1
:::

:::step{why="Reset. A second reset changes nothing, and then it holds."}
0, 0, 0
:::

:::answer
**1, 1, 0, 0, 0.** At (0, 0) Q was once 1 and once 0.
:::
::::

::::example{#ex-both view="row" level="gate" title="Set and reset together" adds="why this case is forbidden" depth="quick"}
Both wires are 1. What are the two outputs, and what happens when **only** reset falls to 0?

:::step{why="Each NOR has a 1 at its input."}
Both outputs are 0, although they should be opposites.
:::

:::step{why="Set is still 1 and holds the lower gate at 0. The upper gate now has 0 and 0."}
Q becomes 1.
:::

:::answer
Both outputs **0**, and then **Q = 1**: the wire that stays up longer wins. Only if both fall together is the end unknown.
:::

:::machine{#fig-ex-latch spec="coa-01-ex-latch" depth="quick"}
:::
::::

:::practice{id="nx-coa-01-04-q01" view="row" title="How often is Q equal to 1?" depth="quick"}
:::
:::practice{id="nx-coa-01-04-q02" view="row" title="The same with NAND gates" depth="quick"}
:::

## The clock says when

**Picture it:** an adder needs some time, and until then its lamps show nonsense. We want to keep the answer only when it is finished. So we need a signal that says **now**: a clock, and a circuit that looks only at its tick.

One latch is not enough. It listens as long as its door is open, and the wrong values would run straight through. So take **two**, one behind the other, like the two doors at the entrance of a bank. They are never open at the same time.

:::machine{#fig-doors spec="coa-01-doors" depth="quick"}
:::

- Clock 0: the first door is open, the second is shut. The bit walks in and waits.
- Clock 1: the first shuts, the second opens. Q shows what was waiting.
- So Q changes only when the clock **rises**, and shows what D was at just that moment.

Now watch both side by side. Write your own values for D: two bits for each cycle, one at the edge and one that comes a little later.

:::machine{#fig-edges spec="coa-01-edges" depth="quick"}
:::

**Rule:** a flip-flop copies D to Q at the rising edge and at no other moment. A latch copies all the time while its enable is 1.

::::example{#ex-look level="easy" title="Where do you have to look?" depth="quick"}
In the figure D is 10 01 11. The first bit of a pair stands at the edge, the second comes while the clock is still 1. What do latch and flip-flop show at the end of each cycle?

:::step{why="The flip-flop looks only at the edge, so only the first bit of each pair counts."}
1, 0, 1
:::

:::step{why="The latch stays open while the clock is 1, so it also takes the second bit and keeps it."}
0, 1, 1
:::

:::answer
Flip-flop **1, 0, 1**; latch **0, 1, 1**. They differ wherever D changed while the clock was 1.
:::
::::

**Spot it:** a drawing with a clock and D over time, words such as “edge triggered” or “level triggered”, or a Q that is led back to D.

:::trick{#trick-edges title="Draw lines at the edges" depth="quick"}
Draw a vertical line wherever the clock rises. Read D only where the lines cross it. That is Q until the next line.

- **Works when:** the circuit is a flip-flop that takes D at the rising edge.
- **Fails when:** it is a latch: then look at the whole time in which the enable is 1. For a falling edge, draw the lines there.
- **Example:** D is 1, 0, 1, 1 at four lines: Q is 1, 0, 1, 1.
:::

::::example{#ex-edges view="row" level="easy" title="Four edges" adds="short changes in between do not count" depth="quick"}
D is 01 10 11 01, two bits for each cycle as before. What does Q show?

:::step{why="Only the bit at the edge counts, the first of each pair."}
0, 1, 1, 0
:::

:::answer
**0, 1, 1, 0.** That D became 1 in the first cycle was never noticed.
:::

:::machine{#fig-ex-edges spec="coa-01-ex-edges" depth="quick"}
:::
::::

::::example{#ex-period view="row" level="medium" title="How fast may the clock be?" adds="the adder has to be ready before the edge" depth="quick"}
Between two flip-flops stands a circuit that needs 8 ns. The flip-flop needs 1 ns to show its new Q, and D must stand still 1 ns before the next edge. What is the shortest cycle?

:::step{why="All three times come one after the other, from edge to edge."}
$1 + 8 + 1 = 10$ ns
:::

:::answer
**10 ns**, that is 100 million ticks each second, 100 MHz.
:::
::::

::::example{#ex-toggle view="row" level="gate" title="Q comes back turned round" adds="a flip-flop that feeds itself" depth="quick"}
“Not Q” is led to D. The clock runs at 100 MHz. What does Q do?

:::step{why="At each edge D is the opposite of Q."}
Q changes at every rising edge.
:::

:::step{why="To go up once more, Q needs two edges."}
Its cycle is twice as long.
:::

:::answer
Q goes up and down with **50 MHz**. With a latch this would not work: while it is open, Q would run round and round.
:::

:::machine{#fig-ex-toggle spec="coa-01-ex-toggle" depth="quick"}
:::
::::

:::practice{id="nx-coa-01-04-q03" view="row" title="How long is Q equal to 1?" depth="quick"}
:::
:::practice{id="nx-coa-01-04-q04" view="row" title="Two flip-flops divide the clock" depth="quick"}
:::

## A word: the register

**Picture it:** a row of lockers with one common handle. When the handle is pulled, each locker takes what lies in front of it, all at the same moment. In between they stay shut.

- One flip-flop for each bit, and the same clock for all.
- But the clock ticks all the time, and we want to keep a word for longer than one cycle. So there is one more wire, **load**.
- load = 1: at the next edge the cells take D. load = 0: they take their own bit once more, so nothing changes.

:::machine{#fig-register spec="coa-01-register" depth="quick"}
:::

**Rule:** at each edge, the next Q is D if load = 1, and the old Q if load = 0.

::::example{#ex-keep level="easy" title="Keep a word for three cycles" depth="quick"}
A register shall take the 9 now and keep it for the next three edges. How do you set load?

:::step{why="At the first edge the 9 stands on D, and the register has to listen."}
load = 1
:::

:::step{why="After that other numbers may pass on D. They must not get in."}
load = 0, 0, 0
:::

:::answer
**1, 0, 0, 0.** The clock itself is never stopped. Only the load wire says who listens.
:::
::::

**Spot it:** “register with load enable”, “after k clock pulses”, or registers that feed each other.

:::trick{#trick-load title="Look for the last load" depth="quick"}
Go back from the end to the last edge with load = 1. The word on D at that edge is what the register holds.

- **Works when:** D comes from outside.
- **Fails when:** D is made from Q itself, as in a counter. Then every edge with load = 1 counts.
- **Example:** D is 5, 9, 3, 7 and load is 1, 1, 0, 0: the register holds 9.
:::

::::example{#ex-words view="row" level="easy" title="Four words pass by" adds="a wave with whole words" depth="quick"}
D is 5, 9, 3, 7 at four edges, and load is 1, 0, 0, 1. What does Q show?

:::step{why="Edge 1 takes the 5. Edges 2 and 3 do not listen."}
5, 5, 5
:::

:::step{why="Edge 4 listens again."}
7
:::

:::answer
**5, 5, 5, 7.** The 9 and the 3 went by unseen.
:::

:::machine{#fig-ex-words spec="coa-01-ex-words" depth="quick"}
:::
::::

::::example{#ex-swap view="row" level="medium" title="Exchange without a third place" adds="all registers look at the same moment" depth="quick"}
A holds 3 and B holds 5. The output of each is wired to the input of the other, and load = 1 for both. What do they hold after one edge?

:::step{why="Just before the edge, 5 stands before A and 3 before B."}
Both take what stands there, at the same moment.
:::

:::answer
**A = 5, B = 3.** In a program you would need a third variable. Here the edge does it.
:::

:::machine{#fig-ex-swap spec="coa-01-ex-swap" depth="quick"}
:::
::::

::::example{#ex-mux view="row" level="gate" title="load as a formula" adds="what stands inside each cell" depth="quick"}
Which circuit in front of a flip-flop makes “keep, or take D”? Write it with gates.

:::step{why="load = 1 lets D through, load = 0 lets Q through."}
Two ANDs, one with load and one with NOT load.
:::

:::step{why="Exactly one of them can be 1."}
An OR joins them.
:::

:::answer
$L \cdot D + \overline{L} \cdot Q$. This choosing circuit is called a **multiplexer**. You will meet it everywhere in the processor.
:::
::::

:::practice{id="nx-coa-01-04-q05" view="row" title="Which word is left?" depth="quick"}
:::
:::practice{id="nx-coa-01-04-q06" view="row" title="A register and an adder" depth="quick"}
:::

Look at the last question once more: a register whose word grows by 1 at each tick. This is how the processor knows which instruction is next. We will call it the **program counter**.

## Mistakes that cost marks

:::trap{#trap-between title="Between two edges" depth="quick"}
A flip-flop does not see what D does between the edges, however long it lasts. Many wrong answers come from reading the whole wave of D.
:::

:::trap{#trap-first title="The first edge" depth="quick"}
Before the first edge Q is unknown, unless the question gives a start. Do not simply write 0.
:::

:::trap{#trap-ripple title="One after the other, or all at once" depth="quick"}
Registers on one clock all take the **old** words. Do not use the new word of one register for the next one in the same tick.
:::

:::summary{#summary}
- A gate forgets at once. An output that runs back to the input holds itself.
- Set makes Q = 1, reset makes Q = 0, both at 0 keeps the bit, both at 1 is forbidden.
- A latch follows D while its enable is 1. A flip-flop takes D only at the edge.
- A flip-flop is two latches with doors that are never open together.
- “Not Q” led back to D halves the frequency of the clock.
- A register is one flip-flop for each bit, with one clock and one load wire.
:::
