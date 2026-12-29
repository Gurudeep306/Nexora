---
id: whole-computer-at-work
subject: coa
chapter: the-whole-computer
title: One key press, from finger to screen
order: 5
prerequisites: [from-c-to-machine-code]
pyq_topics: [coa/isa]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. The font in the figures is ours: eight bytes for each letter."
  - "Numbers of the keys: USB HID Usage Tables, keyboard page (A is 4). Numbers of the letters: ASCII."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapters 2 and 4."
updated: "2026-12-28"
---

You press A, and an A stands on the screen. It seems to happen at once. In truth the A has been **a place on a grid, a signal, two different numbers and eight bytes** by then. Follow it once all the way, and you have seen every part of the computer at work.

:::why{#why}
- **The problem:** You know the parts one by one. But how do they work together, when nobody stands beside them and gives orders?
- **The obvious way:** Let the processor ask the keyboard all the time: “anything new?”
- **Where it hurts:** A person types about five keys a second. In between, the processor could carry out hundreds of millions of instructions.
- **The idea:** The processor does its own work, and **the device calls** when it has something.
:::

:::terms{#terms}
- **Interrupt:** A signal that stops the running program for a moment.
- **Handler:** The small program that then runs.
- **ASCII:** The agreed list of letters and numbers: A is 65.
- **Font:** For each letter, the dots it is made of.
- **Pixel:** One dot of the picture.
- **Picture memory:** The part of memory in which all the dots stand.
:::

## The bell in the shop

:::machine{#fig-bell spec="coa-02-bell" depth="quick"}
:::

The paper is what matters. The processor has one as well: a safe place for the old PC.

:::intuition{#picture title="Keep this picture" depth="quick"}
A relay race. Each runner knows only the one before and the one after, and the baton is always **a number**. No runner knows what it means to you. The letter exists at the two ends only: on the key and in your eye.
:::

:::world{#world}
- **Another language:** Choose a French keyboard in the settings, and the same key gives another letter. Only the list in memory has changed.
- **Games on a cheap keyboard:** Press three keys at once, and sometimes a fourth one seems to be down: the signal has found a way round. Better keyboards block that way with a diode at each key.
- **When it is not quite so:** A USB keyboard cannot call by itself. A chip in the computer asks it many times a second, and that chip calls the processor.
:::

## Which number goes where?

**Picture it:** a chessboard with a wire under each row and each column. A key ties two of them together.

:::machine{#fig-keys spec="coa-02-keys" depth="quick"}
:::

This is done anew many times a second. Now the whole way. Press a key of your own:

:::machine{#fig-press spec="coa-02-press" depth="quick"}
:::

- The keyboard sends the **place** of the key, not the letter.
- The handler makes the **letter** out of it, with a list in memory.
- The interrupted program notices nothing, because PC and registers come back.

**Rule:** a device never brings its data to your program. It calls, the handler fetches the data and puts it into memory, and your program finds it there.

::::example{#ex-c level="easy" title="Three numbers for one letter" depth="quick"}
You press the key C together with Shift. Which number leaves the keyboard, and which one lands in the text?

:::step{why="The list of keys begins with 4 for A."}
C is key 6.
:::

:::step{why="The list of letters begins with 65 for A."}
$65 + 2 = 67$
:::

:::answer
**6** leaves the keyboard, **67** lands in the text. Shift is a key too and is sent along with it.
:::
::::

**Spot it:** “in which order”, “who puts the character into memory?”, “the ASCII code of … is 65, what is …?”.

:::trick{#trick-letters title="Count from A, and 32 for small letters" depth="quick"}
Large letters: 65 plus the steps from A. Small letters: 32 more.

- **Works when:** it is a letter from A to Z in ASCII.
- **Fails when:** it is a digit: “7” is $48 + 7 = 55$, not 7.
- **Example:** g is 6 steps after a: $97 + 6 = 103$, and G is $103 - 32 = 71$.
:::

::::example{#ex-pad view="row" level="easy" title="Fewer wires than keys" adds="rows and columns" depth="quick"}
A number pad has 9 keys in 3 rows and 3 columns. How many wires does it need, and how many would it need with one wire for each key?

:::step{why="One wire for each row and each column."}
$3 + 3 = 6$
:::

:::answer
**6 instead of 9.** With 100 keys it is 20 instead of 100. The price: the columns must be tried one after the other.
:::

:::machine{#fig-ex-keys spec="coa-02-ex-keys" depth="quick"}
:::
::::

::::example{#ex-code view="row" level="medium" title="Key 16 is pressed" adds="two lists in the same order" depth="quick"}
The keys are numbered along the alphabet from A = 4. Key 16 comes with Shift. Which ASCII number is stored?

:::step{why="Steps after A."}
$16 - 4 = 12$
:::

:::step{why="The same steps in ASCII."}
$65 + 12 = 77$
:::

:::answer
**77**, the letter M. Without Shift it is $77 + 32 = 109$.
:::

:::machine{#fig-ex-code spec="coa-02-ex-code" depth="quick"}
:::
::::

::::example{#ex-share view="row" level="gate" title="Does typing slow the computer down?" adds="a share of the time" depth="quick"}
A processor carries out $10^9$ instructions a second. Someone types 10 keys a second, and each handler takes 2000 instructions. Which share of the time is that?

:::step{why="Instructions for typing in one second."}
$10 \cdot 2000 = 20\,000$
:::

:::step{why="Divide by all instructions of that second."}
$20\,000 \div 10^9 = 0.00002$
:::

:::answer
**0.002 %.** For slow devices a call is ideal. For a disk with millions of bytes a second it is not, and the last chapter shows another way.
:::
::::

:::practice{id="nx-coa-02-05-q01" view="row" title="What happens in which order?" depth="quick"}
:::
:::practice{id="nx-coa-02-05-q02" view="row" title="The number of a letter" depth="quick"}
:::
:::practice{id="nx-coa-02-05-q03" view="row" title="Wires for a keyboard" depth="quick"}
:::

## How does a number become a picture?

**Picture it:** squared paper. Fill the right squares, step back, and there is a letter.

:::machine{#fig-glyph spec="coa-02-glyph" depth="quick"}
:::

- Every letter takes the same room. So its place is found by **multiplying**, without searching.
- The same is true for the dots of the whole picture: row after row they stand behind each other in memory.

**Rule:** place of the n-th thing = beginning + n · size of one thing, counting from 0.

::::example{#ex-font level="easy" title="The first byte of a letter" depth="quick"}
A font begins at 600, with 8 bytes for each number from 0 on. Where does “C” (67) begin?

:::step{why="67 letters stand before it."}
$67 \cdot 8 = 536$
:::

:::answer
$600 + 536 = 1136$. Its last byte is at 1143.
:::
::::

**Spot it:** “starting address”, “stored row by row”, “each pixel takes … bytes”, “how much memory does a picture need?”.

:::trick{#trick-rows title="Whole rows first, then the rest" depth="quick"}
Things before it = row · width + column. Multiply by the size only at the end.

- **Works when:** rows stand behind each other without gaps, and counting begins with 0.
- **Fails when:** the question counts from 1. Then take 1 away from row and column first.
- **Example:** width 8, row 2, column 3, one byte each: $2 \cdot 8 + 3 = 19$.
:::

::::example{#ex-small view="row" level="easy" title="The small c" adds="another number, the same rule" depth="quick"}
The same font. Where does the small “c” begin?

:::step{why="Small letters are 32 further on."}
$67 + 32 = 99$
:::

:::step{why="8 bytes for each."}
$600 + 99 \cdot 8 = 1392$
:::

:::answer
**1392.** That is $32 \cdot 8 = 256$ bytes behind the large C.
:::

:::machine{#fig-ex-glyph spec="coa-02-ex-glyph" depth="quick"}
:::
::::

::::example{#ex-dot view="row" level="medium" title="A dot with four bytes" adds="several bytes for each dot" depth="quick"}
A picture is 8 dots wide and begins at 1000. Each dot takes 4 bytes. Where does the dot in row 2, column 3 begin?

:::step{why="Dots before it."}
$2 \cdot 8 + 3 = 19$
:::

:::step{why="4 bytes each, behind the beginning."}
$1000 + 19 \cdot 4 = 1076$
:::

:::answer
**1076.** One row further down is $8 \cdot 4 = 32$ more.
:::

:::machine{#fig-ex-pixel spec="coa-02-ex-pixel" depth="quick"}
:::
::::

::::example{#ex-rate view="row" level="gate" title="How much does a screen read?" adds="bytes for each second" depth="quick"}
A screen has 1920 by 1080 dots of 4 bytes and is read 60 times a second. How many bytes a second leave the memory?

:::step{why="One picture."}
$1920 \cdot 1080 \cdot 4 = 8\,294\,400$
:::

:::step{why="Sixty of them."}
$8\,294\,400 \cdot 60 = 497\,664\,000$
:::

:::answer
About **498 million bytes a second**, even if nothing moves on the screen.
:::
::::

:::practice{id="nx-coa-02-05-q04" view="row" title="A letter in the font" depth="quick"}
:::
:::practice{id="nx-coa-02-05-q05" view="row" title="The address of a dot" depth="quick"}
:::
:::practice{id="nx-coa-02-05-q06" view="row" title="Bytes for a moving picture" depth="quick"}
:::

## The map of this course

Go once more through the whole way. Behind every station stands a chapter.

:::machine{#fig-journey spec="coa-02-journey" depth="quick"}
:::

| Station | The question behind it | Chapter |
|---|---|---|
| The processor obeys | How are instructions built? | Instructions and addressing |
| R1 is worked with | How does it calculate? | Numbers and the ALU |
| PC jumps to the handler | Who switches the wires? | Data path and control unit |
| One instruction after the other | Can they overlap? | Pipelining |
| The words come from memory | Why does it not wait all the time? | Memory and cache |
| The keyboard calls | How do devices talk to it? | Input and output |

## Mistakes that cost marks

:::trap{#trap-letter title="Nothing in the machine knows the letter A" depth="quick"}
Every part passes on a number. What 65 means is decided by whoever uses it.
:::

:::trap{#trap-middle title="Not in the middle of an instruction" depth="quick"}
The processor looks at the call only when an instruction is finished. Otherwise nobody could complete it later.
:::

:::trap{#trap-zero title="Row 5 has 5 rows before it" depth="quick"}
That is so when counting begins with 0. If the first row is called 1, only 4 rows stand before row 5.
:::

:::summary{#summary}
- The keyboard finds row and column and sends the number of the key.
- It calls. The processor finishes its instruction, saves PC and runs the handler.
- The handler turns the key number into a letter number and stores it.
- The font gives eight bytes for the letter; they go into the picture memory.
- The screen reads that memory many times a second.
- Address = beginning + (row · width + column) · size.
:::
