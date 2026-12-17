@@ title
How is everything stored as numbers?

@@ question
Your name is made of letters. A photo is made of colours. But in the last
lesson, the computer's memory held only numbers from 0 to 255, one in each
cell. So how does your phone keep your name, or a photo, at all?

On the stage is the same toy machine, with its 16 cells empty, and one name
written into them: Asha. The Bytes view shows what each letter became.

By the end of this lesson you will be able to say what a bit and a byte are,
how text in any language becomes bytes, how a picture becomes numbers, and
what happens when a number is too big for its byte.

@@ explore-1
Look at the table "Text as bytes (UTF-8)". Each row is one character of
the name:

1. **Its number.** Every character has a number of its own. "A" is number
   65. It is written U+0041 because character numbers are usually written in
   base 16 (hexadecimal), where 41 means 4 × 16 + 1 = 65. You won't need to
   work in base 16 in this lesson.
2. **Bytes and their bits.** The numbers actually kept in the cells, one
   to a line, each with the same byte written in 0s and 1s, as the hardware
   keeps it. For "A" it is just 65, which is `0100 0001`.

Now switch to the Machine view: cells 0 to 3 hold 65, 115, 104 and 97, and
nothing else changed. The name *is* those four numbers.

Then type your own name in the box under the stage and write it into the
cells. Try it in English, and then in Hindi or another script if you can
type one. Watch how many bytes each character takes.

@@ predict-1
Next, the stage writes the same name in Hindi, आशा, over the cells. In
UTF-8, how many bytes will आशा take?

@@ predict-1.a
3, one byte for each letter.
@@ predict-1.a.why
"Asha" took one byte a letter because its letters are among the first 128
characters. आशा's characters are not, so they take more.
@@ predict-1.b
6, two bytes for each letter.
@@ predict-1.b.why
Some characters do take two bytes, such as é or the Greek letters. The
Devanagari characters come later in Unicode's list, and they take three.
@@ predict-1.c
9, three bytes for each of its three characters.
@@ predict-1.c.why
Right. आशा is three characters: आ, श and the vowel sign ा. Each has a number
between U+0900 and U+097F, and UTF-8 writes every number in that range as
three bytes.
@@ predict-1.d
4, the same as "Asha", because it is the same name.
@@ predict-1.d.why
A computer keeps characters, not names or sounds. Written in another script,
the same name is different characters with different numbers, and so a
different number of bytes.

@@ explain-bytes
### Bits, bytes and characters

**A bit** is the smallest thing a computer keeps: one 0 or 1. On a chip it
is one tiny switch, on or off.

**A byte** is eight bits together. Eight 0s and 1s can be arranged in
2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 256 ways, so a byte holds one whole number
from 0 to 255. Each cell of the toy machine is one byte, and real memory is
counted in bytes too: a phone with 8 GB of memory has about 8 billion of
them.

**Unicode** is the agreed list that gives every character its own number:
"A" is U+0041 (65), "a" is U+0061 (97), "आ" is U+0906 (2,310). The list
covers almost every writing system. The Devanagari characters used for
Hindi, Marathi, Nepali and Sanskrit have the 128 numbers from U+0900 to
U+097F (Devanagari (Unicode block)).

**UTF-8** is the usual way to write those numbers as bytes, and it is how
almost every web page is sent (UTF-8, the Wikipedia article). A number up to
127 is written as one byte, holding the number itself. A bigger number is
split across two, three or four bytes (RFC 3629, §3):

| Character numbers      | Bytes |
|------------------------|-------|
| U+0000 to U+007F       | 1     |
| U+0080 to U+07FF       | 2     |
| U+0800 to U+FFFF       | 3     |
| U+10000 to U+10FFFF    | 4     |

The first 128 characters are the old ASCII set: English letters, digits,
punctuation and a few control codes (ASCII, the Wikipedia article). Text
written only with them is the same in ASCII and in UTF-8, one byte a
character, which is why "Asha" took four bytes.

**Worked example: आ.** Its number, U+0906, is 2,310, so it falls in the
three-byte row. The stage shows the three bytes 224, 164 and 134. Read the
bits: 224 is `1110 0000`, which starts with `1110`, the sign of the first
of three bytes. 164 and 134 start with `10`, the sign of a byte that
continues a character. The remaining bits, joined up, are 2,310 again. A
program reading the cells back follows those signs to find where each
character starts.

@@ explore-2
Pictures are numbers too. The Picture view reads the same 16 cells in two
ways:

1. **As a grey picture.** Four rows of four pixels, one cell each. A pixel's
   number is its shade: 0 is black, 255 is white, and the numbers between
   are greys. For this step the stage has filled the cells with 0, 17, 34
   and so on, 17 apart, up to 255, so the picture runs from black at the top left to white at the bottom right.
2. **In threes, as colours.** Each three cells are one colour pixel: how
   much red, green and blue light to mix, each from 0 to 255.

Step through. The stage changes cells 0, 1 and 2 to 255, 128 and 0. Before
each step, guess what will happen to the first pixel of each picture.

@@ explain-pictures
### A picture is a grid of numbers

The grey picture changed three pixels: cell 0 turned white, cell 1 middle
grey and cell 2 black. The colour picture changed one pixel, which mixes
full red, half green and no blue: orange.

Nothing in the cells says which picture they are. The same three numbers
are three greys when they are read one at a time, and one orange when they
are read as red, green and blue. What a byte means depends only on how a
program reads it, just as a number in the last lesson was an instruction
only when the processor arrived at it.

A real photo works the same way, with many more pixels. Most screens use
three bytes a pixel, one each for red, green and blue, which gives
256 × 256 × 256 = 16,777,216 possible colours
(RGB color model, the Wikipedia article). A photo of 4,000 by 3,000 pixels is 12 million pixels,
or 36 million bytes as plain pixels. Files such as JPEG and PNG use clever
ways to keep fewer bytes, but when the photo is shown, it is a grid
of numbers like this one.

@@ explain-overflow
### When a number does not fit

Step through this program: take cell 14 (250), add cell 15 (10), put the
result in cell 13, show it, stop.

**Worked example.** 250 + 10 is 260. In bits, 260 is `1 0000 0100`: nine
bits. A byte has room for eight, so the ninth bit, the one on the left, is
lost, and the byte keeps `0000 0100`, which is 4. The screen shows 4, and the
table "Numbers in one byte" shows both: what the sum was and what the byte
kept.

This is called *overflow*: the result is outside what the space can hold,
and the bits that do not fit are dropped, so the number wraps round to the
start (Integer overflow, the Wikipedia article). It is the same as a car's
distance counter that reads 999999 and then turns to 000000. For a byte,
counting up goes 254, 255, 0, 1, and taking away below 0 goes the other
way: 3 − 5 is 254.

@@ predict-2
Next, the stage puts the number 300 straight into cell 13. What will
cell 13 hold?

@@ predict-2.a
255, the biggest number a byte can hold.
@@ predict-2.a.why
Some machines can be told to stop at the biggest number, which is called
saturating. A plain byte does not: the extra bits are simply dropped.
@@ predict-2.b
44.
@@ predict-2.b.why
Right. 300 is `1 0010 1100` in bits. The byte keeps the last eight,
`0010 1100`, which is 44. That is 300 − 256.
@@ predict-2.c
300: the cell makes room for it.
@@ predict-2.c.why
A cell is always exactly one byte. Nothing grows: the bits that do not fit
are lost.
@@ predict-2.d
Nothing: the machine stops with an error.
@@ predict-2.d.why
The toy machine carries on without a word. Real processors usually note an
overflow in a flag that a program can check, but they don't stop by
themselves. Some programming languages check that flag and stop.

@@ explain-wrap
### Wrong without a warning

Cell 13 holds 44, and the step's line says only that 300 wrapped round.
The machine carried on as if nothing had happened, and any program that read
cell 13 next would use 44 as if it were right.

That is what makes overflow dangerous in real programs: the answer is not
an error message, it is a wrong number that looks fine. Programmers avoid it
by keeping numbers in more bytes. Counting from 0, with no negative
numbers, two bytes hold up to 65,535, four bytes up to about 4.3 billion,
and eight bytes up to about 18 quintillion. Each
size still has a limit, so a program must still check its numbers when they
can grow without end, such as a count of every visit to a website.

@@ break-1
### Break it: a name too long for the cells

The stage writes प्रिया, the name Priya in Hindi. It needs 18 bytes: three
for each of its six characters, प, ्, र, ि, य and ा. The machine has 16
cells.

Look at the end of the table. The bytes stop at cell 15. The last
character, ा, is marked: it did not fit. It is cut in half. Its first byte,
224, is in cell 15, but its other two bytes are lost.

A program that reads the cells back finds a byte that starts a three-byte
character and then nothing. That is not a character at all. Most programs
show such a broken piece as a question mark in a diamond, �, and carry on
(UTF-8, the Wikipedia article). It is what you see when a long message is
cut off at a fixed number of bytes instead of at a whole character. The fix
is to cut only between characters: a program can step back from the cut
until it finds a byte that does not start with `10`.

@@ indepth utf8-patterns
### In depth: how UTF-8 knows where a character starts

Every byte in UTF-8 says what kind it is by its first bits (RFC 3629, §3):

| First bits  | The byte is                              |
|-------------|------------------------------------------|
| `0`         | a whole character on its own (0 to 127)  |
| `110`       | the first of two bytes                   |
| `1110`      | the first of three bytes                 |
| `11110`     | the first of four bytes                  |
| `10`        | a byte that continues a character        |

So a byte starting `10` is never the first byte of a character. A program
can start reading anywhere in the middle of some text, skip bytes until one
does not start with `10`, and be sure it is at the start of a character. Ken
Thompson's change to the design in 1992 was made for exactly this (UTF-8,
the Wikipedia article).

The bits after these first bits carry the character's number: 7 in a one-byte
character, 11 in two bytes, 16 in three and 21 in four. 21 bits could count
past two million, but Unicode stops at U+10FFFF, and UTF-8 is not allowed to
write anything beyond it (RFC 3629, §3).

**Why not the same number of bytes for every character?** Four bytes for
everything would be simpler to count, but English text would take four times
the space, and no old program could read it. UTF-8 was designed so that text
using only the first 128 characters is byte for byte the same as ASCII, which
let old programs and files keep working (UTF-8, the Wikipedia article).

@@ ai-check
### AI check

A learner asks a free AI model (gpt-oss-20b, on Groq's free tier, on
17 December 2026): "how many bytes does the hindi word नमस्ते take to store
on a computer? short answer please". Its answer, unchanged:

> 15 bytes (in UTF‑8).

The stage has नमस्ते written into the cells, and you can type it in the box
yourself. Is the answer right?

@@ ai-check.a
Yes: नमस्ते is five letters of three bytes each.
@@ ai-check.a.why
A reader sees five or fewer letters, but count the rows in the Bytes view:
the computer keeps six characters.
@@ ai-check.b
No: it is 18 bytes, six characters of three bytes each.
@@ ai-check.b.why
Right. The Bytes view lists न, म, स, ्, त and े: six characters, each with a
number between U+0900 and U+097F, so three bytes each.
@@ ai-check.c
No: it is 6 bytes, one for each character.
@@ ai-check.c.why
One byte a character holds only for the first 128 characters. Each of these
is written in three.
@@ ai-check.d
No: it is 12 bytes, two for each character.
@@ ai-check.d.why
Two bytes a character is UTF-16's size for these characters, not UTF-8's.
The question asked about UTF-8, and the stage shows three bytes each.

@@ ai-check.answer
The answer is wrong: नमस्ते is 18 bytes in UTF-8. A reader sees the word as
a few joined letters, and counting those is an easy way to get a smaller
number. The computer keeps the characters that are typed: न, म, स, the joining mark ् (the virama) that
makes स half a letter, त, and the vowel sign े. That is six characters,
and each is written in three bytes. The word also needs more than the 16
cells, so the stage could keep only the first 16 bytes and part of the last
character.

A short, confident answer with no working shown is hard to check. Counting
the characters, as the Bytes view does, takes a minute and settles it.

@@ ai-check.prompt
A prompt that would have caught it: "…List each Unicode character of the
word with its number, then add up the UTF-8 bytes of each one."

@@ mistakes
### Common mistakes

**"A letter is always one byte."** Only the first 128 characters (English
letters, digits and common punctuation) are one byte in UTF-8. Most other
characters take two or three, and emoji take four or more (some emoji, such
as flags, are made of two or more characters). So a limit written in bytes
holds far fewer Hindi characters than English ones.

**"An emoji is a little picture."** An emoji is a character with a number,
like a letter: 😀 is U+1F600 (Emoticons (Unicode block)), written in UTF-8
as the four bytes 240, 159, 152 and 128. Your phone draws it with a picture
from its font, which is why the same emoji looks different on different
phones.

**"A computer knows whether bytes are text, a number or a picture."** The
bytes say nothing about it. The program that reads them decides, as the same
cells were greys and an orange in the Picture view.

**"Bigger numbers make the computer slower."** Adding 250 and 10 takes the
same one step as adding 2 and 3. What changes with bigger numbers is how
many bytes they need, not how fast one addition is.

@@ check
### Check

@@ c1
How many different whole numbers can one byte hold?
@@ c1.a
8
@@ c1.a.why
8 is the number of bits in a byte, not the numbers they can make.
@@ c1.b
255
@@ c1.b.why
255 is the biggest. Counting 0 too, there are 256.
@@ c1.c
256
@@ c1.c.why
Right: eight bits make 2 multiplied by itself 8 times, which is 256 numbers,
0 to 255.
@@ c1.d
1,024
@@ c1.d.why
1,024 would need ten bits.

@@ c2
In UTF-8, how many bytes does the letter "A" (U+0041) take?
@@ c2.a
1
@@ c2.a.why
Right. Its number, 65, is below 128, so it is written as one byte, the same
as in ASCII.
@@ c2.b
2
@@ c2.b.why
Two bytes are for numbers from U+0080 to U+07FF.
@@ c2.c
3
@@ c2.c.why
Three bytes are for numbers from U+0800, such as the Devanagari characters.
@@ c2.d
4
@@ c2.d.why
Four bytes are for numbers from U+10000, such as most emoji.

@@ c3
A colour pixel is red 255, green 255, blue 0. What colour is it?
@@ c3.a
Black
@@ c3.a.why
Black is 0, 0, 0: no light at all.
@@ c3.b
Red
@@ c3.b.why
Red would have no green: 255, 0, 0.
@@ c3.c
White
@@ c3.c.why
White is all three at full: 255, 255, 255.
@@ c3.d
Yellow
@@ c3.d.why
Right. Screens make colours by mixing light, and full red and full green
light together look yellow.

@@ c4
A cell holds 250. The machine adds 10 and keeps the result in one byte.
What does the byte hold?
@@ c4.a
260
@@ c4.a.why
260 needs nine bits, and a byte has eight.
@@ c4.b
4
@@ c4.b.why
Right. 260 − 256 = 4: the ninth bit is lost.
@@ c4.c
255
@@ c4.c.why
A byte does not stop at its biggest number. It wraps round past 0.
@@ c4.d
0
@@ c4.d.why
256 would wrap to 0. 260 is four more.

@@ c5
A Hindi word has five Devanagari characters. How many bytes is it in UTF-8?
@@ c5.a
5
@@ c5.a.why
One byte a character is only for the first 128 characters.
@@ c5.b
10
@@ c5.b.why
Two bytes a character is how UTF-16 writes them, not UTF-8.
@@ c5.c
15
@@ c5.c.why
Right. Devanagari characters are U+0900 to U+097F, and UTF-8 writes each of
them in three bytes.
@@ c5.d
20
@@ c5.d.why
Four bytes are only for numbers from U+10000.

@@ c6
Which is true of an emoji such as 😀?
@@ c6.a
It is a character with its own number, written in four bytes in UTF-8.
@@ c6.a.why
Right. 😀 is U+1F600, past U+FFFF, so UTF-8 writes it in four bytes. The
phone draws it from its font.
@@ c6.b
It is a small picture sent along with the message.
@@ c6.b.why
Only its number is sent. Each phone draws it with its own picture, which is
why emoji look different on different phones.
@@ c6.c
It takes one byte, like a letter.
@@ c6.c.why
One byte is only for the first 128 characters. Emoji have much bigger
numbers.
@@ c6.d
UTF-8 cannot write it, so phones use another code.
@@ c6.d.why
UTF-8 can write every Unicode character, up to U+10FFFF.

@@ drill
### Interview drill

Answer each in your own words, out loud or typed, then compare with the
model answer.

@@ drill d1
What are a bit and a byte?
@@ drill d1.model
A bit is a single 0 or 1, the smallest thing a computer keeps. A byte is
eight bits, so it can hold 256 different values, the whole numbers 0 to 255.
Memory and files are measured in bytes, and bigger numbers are kept in
several bytes together.

@@ drill d2
How does a computer store text in different languages?
@@ drill d2.model
Unicode gives every character in every script its own number, such as U+0906
for आ. An encoding then writes that number as bytes. The usual one, UTF-8,
uses one byte for the 128 ASCII characters and two, three or four bytes for
the rest; the first bits of each byte say where a character starts. So
English text is one byte a character and Hindi text three.

@@ drill d3
What is overflow?
@@ drill d3.model
Overflow is when a result is too big for the space it is kept in. The bits
that do not fit are dropped, so the number wraps round: in one byte,
250 + 10 becomes 4. Usually nothing warns you; the program simply goes on
with the wrong number. The usual fix is to keep the number in more bytes, or
to check before the sum can go past the limit.

@@ deeper model
### Go deeper

*Optional. What a strong university course adds to this lesson. Nothing
below is needed to finish the lesson.*

**Negative numbers in the same byte.** A byte can also be read as a number
from −128 to 127. The usual way is called *two's complement*: the numbers 0
to 127 stay as they are, and 128 to 255 stand for −128 to −1, so 255 is −1
and 254 is −2. The point is that adding needs no new rule. 255 + 1 wraps to
0, which is exactly −1 + 1. The same adder chip adds both kinds of numbers,
and Nand to Tetris builds that chip from logic gates
(Nand to Tetris, project 2).

**Overflow, said precisely.** For a byte, every result is kept as the
remainder after dividing by 256: 260 mod 256 is 4, and 300 mod 256 is 44
(Integer overflow, the Wikipedia article). In two's complement, the same
bits mean that 127 + 1 becomes −128, the classic signed overflow.

**Read the source.** RFC 3629 is short: section 3 is the whole of UTF-8 in
one table and a few rules (RFC 3629, §3). Nand to Tetris project 2 builds the
adder, and the Wikipedia article on UTF-8 tells how it was designed in 1992.

@@ deeper p1
*Routine.* आ is U+0906, which is 2,310, or `1001 0000 0110` in bits. Using
the three-byte pattern `1110xxxx 10xxxxxx 10xxxxxx`, which three numbers does
UTF-8 write for it? Write them in order, separated by spaces.
@@ deeper p1.model
224 164 134. The 16 bits `0000 1001 0000 0110` are split into 4, 6 and 6:
`0000`, `100100` and `000110`. With the signs added they are `1110 0000`
(224), `1010 0100` (164) and `1000 0110` (134).

@@ deeper p2
*Harder.* "Hi" is the bytes 72 and 105. Write a program for the toy machine
that shows 72 and then 105 and then stops by itself. Write one cell per
line, starting at cell 0, as in the last lesson: a plain number such as `72`,
or `load`, `store`, `add`, `subtract`, `jump`, `ifzero`, `print` or `stop`
with its cell, as in `load 5`.
@@ deeper p2.model
One answer keeps the two bytes in cells 5 and 6:

```
load 5
print
load 6
print
stop
72
105
```

Cells 5 and 6 are never run as instructions, so they are just the numbers 72
and 105, which is what "Hi" is in memory.

@@ deeper p3
*Hard.* The four-byte pattern has 21 bits for the character's number, enough
to count to 2,097,151. What is the largest character number UTF-8 is allowed
to write, and why is it smaller than that?
@@ deeper p3.model
U+10FFFF, which is 1,114,111. Unicode's list of numbers stops there, because
UTF-16, the other common encoding, cannot reach any further, and RFC 3629
limits UTF-8 to the same range (RFC 3629, §3). So the last numbers
the pattern could hold (2,097,151 − 1,114,111 = 983,040) are never used.

@@ sources
### Sources

@@ source rfc3629
RFC 3629, "UTF-8, a transformation format of ISO 10646" (2003), §3, UTF-8 definition.
@@ source utf8-wiki
UTF-8, the Wikipedia article: history, error handling and use on the web.
@@ source devanagari-block
Devanagari (Unicode block), the Wikipedia article.
@@ source emoticons-block
Emoticons (Unicode block), the Wikipedia article.
@@ source ascii-wiki
ASCII, the Wikipedia article.
@@ source rgb-wiki
RGB color model, the Wikipedia article.
@@ source overflow-wiki
Integer overflow, the Wikipedia article.
@@ source nand2tetris-2
Nand to Tetris, project 2, "Boolean Arithmetic" (nand2tetris.org): the adder and the ALU.
