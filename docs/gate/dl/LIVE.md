# Digital Logic: circuits that run

The course is complete in words, questions and recorded animations (`content/gate-notes/dl/_outline.md`). On 2026-12-29 none of its 41 lessons had a circuit the reader could
switch, while the whole subject is circuits. This page is the plan for that, lesson by lesson.

**What the owner asked for (2026-12-28 and 29):** the live subjects one at a time, each with its own content; nothing that feels like a ready-made video, but a
system "you can zoom and see inside, what's working, how it's working"; premium and real, never cartoonish.

**What does not change:** text, ids, past questions, practice and recorded animations. No history chapter and nothing copied from COA: that course shows how a processor
uses these circuits, this one what they are.

## The idea of the course: one circuit, all the way down

Every figure is the same kind of circuit (`docs/ui/chip-figures.md`): switches on the left, lamps on the right, yellow for 1, grey for 0. Every block opens when the reader
comes close. What one chapter builds is a closed block in the next: a gate opens into transistors, an adder into gates, a counter into flip-flops. So the last
chapter's machine can be opened from the state diagram down to the silicon.

## The main live figure of each lesson

*Change* is what the reader does; what follows is worked out, never typed.

| Lesson | Change | What they see |
|---|---|---|
| place-value ✓ | digits and base | every wheel's worth; the wheels turning over |
| power-of-two-bases ✓ | bits | groups of three and four closing over the same bits |
| fractions-fixed-point ✓ | the point's place | the ruler of all numbers that fit |
| signed-numbers ✓ | bits, the reading | one pattern under three readings, on the wheel |
| floating-point-basics ✓ | exponent and fraction bits | range against the gaps between numbers |
| ieee-754 ✓ | any of the 32 bits | the value, the special cases, the next number |
| floating-point-arithmetic ✓ | two numbers | align, add, normalise, round |
| codes ✓ | a digit, one wrong bit | BCD, excess-3, Gray; Hamming finds the bit |
| code-arithmetic ✓ | two digits | when the +6 comes, and why |
| multiplication-booth ✓ | two numbers | runs of 1s turned into one subtract and one add |
| logic-gates ✓ | switches, own circuit | a gate opened down to its silicon |
| boolean-laws ✓ | both sides of a law | two circuits, equal in every row or red |
| xor-and-operators ✓ | the form; any switch | what each form costs; parity flips every time |
| canonical-forms ✓ | the truth table itself | the circuit built from the 1s or from the 0s |
| universal-gates ✓ | the kind of gate | the same function from NAND or NOR only |
| gate-circuit-analysis ✓ | a wrong gate; one edge | the rows that find it; a glitch over time |
| kmaps ✓ | the cells, the groups | the circuit getting smaller with every larger group |
| prime-implicants ✓ | own function | which groups are forced, which are a choice |
| tabular-method ✓ | own function | pairs merging column by column |
| two-level-implementation ✓ | the form | AND-OR, NAND-NAND, OR-AND, NOR-NOR side by side |
| adders-ripple-carry ✓ | two numbers | the carry running from adder to adder; a full adder opened down to its transistors |
| carry-look-ahead ✓ | two numbers, which circuit | both adders racing on the same numbers |
| adder-subtractor-overflow ✓ | two numbers, the mode; two decimal digits | one XOR row turning + into −; the two last carries; the BCD repair |
| multipliers-booth ✓ | two numbers | the array filling; its longest way |
| combinational-design ✓ | the table of a small task | from words to a circuit that does it |
| multiplexers ✓ | the select lines, the data inputs | one way open; any function from a table on its inputs |
| decoders-encoders ✓ | the code | one line alive; several asking at once |
| comparators-parity ✓ | two words, a flipped bit | the first place that decides; the error seen |
| rom-pla-pal ✓ | the dots of the planes | the same functions in three kinds of array |
| faults-testing ✓ | where a wire is stuck | which inputs show it, and which never can |
| latches ✓ | S and R, in any order | the loop holding a bit; the state that is not allowed |
| flip-flops ✓ | D and the clock | master and slave passing the bit at the edge; setup and hold |
| sequential-analysis ✓ | the clock, step by step | state table and diagram written by the circuit itself |
| ripple-counters ✓ | the clock | the late bits, and the false counts between |
| synchronous-counter-design ✓ | own sequence of states | the flip-flop inputs, the maps, the counter running |
| shift-registers ✓ | the input, the feedback | bits marching; ring, Johnson, LFSR cycles |
| finite-state-machines ✓ | the pattern to find | Mealy and Moore on the same input |
| state-minimisation ✓ | own table | states that nobody can tell apart, merged |
| memory-devices ✓ | the address, the chip select, the time | one row speaking; a cell opened down to its transistors; charge leaking away; chips joined to more words or more bits |
| data-converters ✓ | the bits, the samples, the voltage | the copy of a swing; three converters racing (the Converter Bench has the ladder and the search) |
| logic-families ✓ | the switch, the noise, the load | a weak 1 behind a transistor; bits lost in noise; how many inputs one output can drive |

**The finale** ✓ (lesson `door-lock`, the last of chapter 7): *a door lock with a code.* Two multiplexers, a comparator, a counter of right digits, a counter of wrong tries and a
display on one board (`lock.ts`). The reader types the code, and opens every part down to a transistor. The first design has a real false pulse on OPEN; the second cures it.

## Order of work

Chapter 2 first, because it makes the circuit. Then 4 and 5, whose blocks open into chapter 2's gates. Then 6, which needs loops and a clock in `net.ts` and `clock.ts`. Then 3, 1
and 7, and the finale last. One chapter is one pull request. Built: 1, 2, 3, 4, 5, 6, 7 and the finale.
