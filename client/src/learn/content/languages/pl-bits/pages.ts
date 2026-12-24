import type { Page } from '@/learn/types'

/*
 * Bits and bitwise operators, in the seven-beat format (../AUTHORING.md): the
 * shared words. Everything written in a language is in in/<language>.ts.
 */

const rows: Page = {
  id: 'rows',
  title: 'A number is a row of switches',
  summary: 'Every whole number is kept as bits. Read them once, and the rest is easy.',
  blocks: [
    {
      t: 'start',
      title: 'Counting with switches',
      scene: 'Your hand counts to 5. Let every finger mean something else: 1, 2, 4, 8 and 16. Up means it counts. Now one hand counts to 31.',
      before: 'A machine that keeps ten different levels in one wire mixes them up when the current wobbles.',
      trouble: 'Two levels, on and off, are easy to tell apart. But then every number has to be written with only two signs.',
      idea: 'Each place is worth **twice** the one to its right. A number is the sum of the places that are on.',
      like: [
        ['hand', 'Five fingers', 'a row of five **bits**'],
        ['tick', 'A finger up', 'the bit is **1**'],
        ['number', 'What the finger is worth', '16, 8, 4, 2, 1'],
      ],
      terms: [
        ['Bit', 'One switch: 0 or 1.'],
        ['Binary', 'Writing numbers with bits.'],
      ],
    },
    { t: 'viz', algo: 'pl-bit-row', caption: 'Each place is worth twice the place to its right: 1, 2, 4, 8, 16.' },
    { t: 'syntax', id: 'binary', title: 'Write the bits yourself' },
    {
      t: 'recipe',
      title: 'How to write a number in bits',
      steps: [
        ['Write the worths: 16, 8, 4, 2, 1.', 'They double from right to left, starting at 1.'],
        ['Take the largest worth that fits, and switch it on.', 'Everything to its right together is still less than it, so you can’t do without it.'],
        ['Subtract it, and go on with what is left.', 'The rest is a smaller problem of the same kind.'],
        ['Fill the places you didn’t use with 0.', 'A place without a sign would shift all the others.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another number: 22',
      goal: 'The same row of five switches, for the number 22.',
      algo: 'pl-bit-row',
      input: { n: '22' },
    },
    {
      t: 'lab',
      id: 'read-row',
      title: 'Read a row',
      ask: { q: 'The row is 1010. What is printed?', options: ['1010', '10', '5', '2'], answer: 1, miss: ['Those are the bits. The print shows the number in digits.', '', '5 is 0101. Here the places worth 8 and 2 are on.', 'You counted the ones. Add what they are worth.'], why: 'The places are worth 8, 4, 2 and 1. The ones worth 8 and 2 are on.' },
    },
    {
      t: 'use',
      good: [
        ['Everything in memory', 'Numbers, letters, pictures and music are all rows of bits.'],
        ['File rights on Linux', '`chmod 755` is three rows of three switches: read, write, run.'],
      ],
      avoid: [
        'You only calculate. The computer turns decimal numbers into bits and back by itself.',
      ],
    },
    { t: 'breakit', id: 'octal', title: 'Seat 010', say: 'It should print 10.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading `1010` as one thousand and ten.', 'A number that is far too large.', { any: 'Write `0b` in front, so that everybody knows.', c: 'Use hex or the `0b` of newer compilers, and say so in a comment.' }],
        ['Starting with 2 at the right end.', 'Every answer is doubled.', 'The last place is worth 1. It alone makes a number odd.'],
      ],
      points: [
        'Worths from the right: 1, 2, 4, 8, 16.',
        'Add the places that are on.',
        'Five bits reach 31, eight bits 255.',
        'The last bit says odd or even.',
      ],
    },
    {
      t: 'make',
      id: 'lamps',
      title: 'The code of the safe',
      task: 'The code is the row of bits `100101` plus the number of today. Tell the computer that these are bits.',
      tests: [
        { input: '0\n', output: '37\n' },
        { input: '5\n', output: '42\n' },
        { input: '100\n', output: '137\n' },
      ],
      hints: ['The computer reads 100101 as a hundred thousand and more.', 'Look at the syntax card: what goes in front?', 'In C, make groups of four from the right: 10 and 0101. That is 2 and 5 in hex.'],
      slips: [
        { id: 'decimal', out: ['100101\n', '100106\n', '100201\n'], say: 'The computer read a hundred thousand and more. Tell it that these are bits.' },
        { id: 'reversed', out: ['41\n', '46\n', '141\n'], say: 'You read the row from the right. Take it as it stands: 100101.' },
        { id: 'alone', out: ['37\n', '37\n', '37\n'], say: 'That is the row of bits alone. Add the number of today.' },
      ],
    },
    {
      t: 'bridge',
      id: 'writing',
      title: 'Writing numbers in another language',
      rows: [
        { id: 'binary', name: 'In bits' },
        { id: 'hexa', name: 'In hex' },
        { id: 'show', name: 'Show the bits' },
        { id: 'zero', name: 'A 0 in front' },
      ],
    },
    { t: 'check', ids: ['pb-row-value', 'pb-row-count', 'pb-row-odd'] },
    {
      t: 'deeper',
      title: 'Hex, and negative numbers',
      blocks: [
        { t: 'md', md: 'Long rows are hard to read, so people group the bits by four. Each group is one **hex** digit: 0 to 9, then A (10) to F (15). So 1111 1010 is `0xFA`, which is 250.\n\nNegative numbers use the first place too: in 32 bits it is worth *minus* 2147483648. That is why a row of 32 ones is -1.' },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'C23 adds `0b1101` and the `%b` format. Many compilers accept `0b1101` earlier, as an extra of their own.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'A Python int has no fixed width. For a negative number, `bin(-5)` shows a minus sign and the bits of 5: `-0b101`.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'JavaScript turns a number into 32 bits before a bit operation, and back afterwards. Above about 2 billion the answers surprise you. Use BigInt there.' }] },
      ],
    },
  ],
}

const combine: Page = {
  id: 'combine',
  title: 'And, or, xor, not',
  summary: 'Two rows of bits go in. One comes out.',
  blocks: [
    {
      t: 'start',
      title: 'Asking two rows at once',
      scene: 'You have a row of lamps before and after a storm. Which ones changed? Compare them lamp by lamp, and mark a place only where the two differ.',
      before: 'You could look at the lamps one by one: eight lamps, eight questions.',
      trouble: 'Eight steps where one is enough. A program may do this millions of times.',
      idea: 'Put two rows of bits under each other. Each column gives one bit, by a **simple rule** for that sign.',
      like: [
        ['people', 'Both must agree', '`&`, **and**'],
        ['hand', 'One yes is enough', '`|`, **or**'],
        ['swap', 'Exactly one of the two', '`^`, **xor**'],
      ],
    },
    { t: 'viz', algo: 'pl-bit-combine', caption: '& needs both. | needs one. ^ needs them to differ.' },
    { t: 'syntax', id: 'ops', title: 'Combine two rows' },
    {
      t: 'recipe',
      title: 'How to work one out by hand',
      steps: [
        ['Write both numbers in bits, one under the other.', 'The rule looks at columns, not at whole numbers.'],
        ['Fill the shorter one with zeros in front.', 'Each place needs a partner.'],
        ['Apply the rule, column by column.', 'No column needs to know about its neighbour. Nothing is carried.'],
        ['Read the new row as a number.', 'Only the last step is about numbers again.'],
      ],
    },
    {
      t: 'lab',
      id: 'and',
      title: '110 and 011',
      ask: { q: 'What is printed?', options: ['9', '7', '2', '5'], answer: 2, miss: ['That is +. & looks at the bits one place at a time.', 'That is |, which takes a 1 from either row.', '', 'That is ^, which keeps the places that differ.'], why: '110 and 011 share only the middle bit, and it is worth 2.' },
    },
    {
      t: 'worked',
      title: '110 and 011',
      goal: 'Work out `6 & 3`, one column at a time.',
      lab: 'and',
      rows: [
        { do: '6 is 110 and 3 is 011.' },
        { do: 'Left column: 1 and 0. Not both, so 0.' },
        { do: 'Middle column: 1 and 1. Both, so 1.' },
        { do: 'Right column: 0 and 1. Not both, so 0.' },
        { do: 'The row is 010, and that is 2.', out: '2' },
      ],
    },
    {
      t: 'use',
      good: [
        ['`^` finds what differs', 'Mark the changed places between two rows, in one step.'],
        ['`^` brings back a lost disk', 'Some disk sets (RAID 5) keep the xor of the others. One lost disk can be worked out again.'],
      ],
      avoid: [
        'You combine conditions, not bits. Then write the *and* and *or* of the lesson *Booleans and conditions*.',
      ],
    },
    { t: 'breakit', id: 'brackets', title: 'Is 6 even?', say: 'The last bit of an even number is 0. So the answer should be yes.' },
    {
      t: 'recap',
      mistakes: [
        ['Mixing up `&` and `&&`.', { any: 'A strange answer, or a compiler error.', python: '`&&` is a syntax error; the word is `and`.' }, 'One sign for bits, the other for yes and no.'],
        ['Expecting `6 | 3` to add.', '7, not 9.', 'Or never carries: 1 with 1 stays 1.'],
      ],
      points: [
        '`&`: both. `|`: at least one. `^`: exactly one.',
        'Column by column, nothing carried.',
        '`x ^ x` is 0.',
        { any: 'Put brackets around `&` when you compare.', python: '`&` goes before `==` in Python, but not in C or Java.' },
      ],
    },
    {
      t: 'make',
      id: 'changed',
      title: 'What changed?',
      task: 'Two rows of switches come in: before and after. Print a number with a 1 exactly where they differ: `10` for 29 and 23.',
      tests: [
        { input: '29 23\n', output: '10\n' },
        { input: '7 7\n', output: '0\n' },
        { input: '8 1\n', output: '9\n' },
      ],
      hints: ['Write both rows down: 11101 and 10111.', 'Which of the three signs gives 1 where the bits are different?', 'Watch the last row of the animation again.'],
      slips: [
        { id: 'or', out: ['31\n', '7\n', '9\n'], say: '| gives 1 when either has one. You want 1 only where they differ.' },
        { id: 'minus', out: ['6\n', '0\n', '7\n'], say: 'That is how far apart the numbers are, not which switches differ.' },
      ],
    },
    {
      t: 'bridge',
      id: 'operators',
      title: 'The same signs in another language',
      rows: [
        { id: 'and', name: 'And' },
        { id: 'or', name: 'Or' },
        { id: 'xor', name: 'Xor: differ' },
        { id: 'not', name: 'Not: flip all' },
        { id: 'even', name: 'Without brackets' },
      ],
    },
    { t: 'check', ids: ['pb-comb-trace', 'pb-comb-self', 'pb-comb-match'] },
    {
      t: 'deeper',
      title: 'Not, and the double signs',
      blocks: [
        { t: 'md', md: 'Flipping every bit of n gives `-n - 1`: flipping 5 gives -6. The first place flips too, and that is the one worth a negative amount.\n\nDon\'t mix up `&` with `&&`. The single sign works on every bit of two numbers. The double sign works on yes and no, and you meet it in "Booleans and conditions".' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Python writes the yes-and-no versions as words: `and`, `or`, `not`.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'Put brackets around bit operations you print: `std::cout << (a & b)`. Without them, `<<` goes first.' }] },
      ],
    },
  ],
}

const shifts: Page = {
  id: 'shifts',
  title: 'Slide the bits',
  summary: 'One place to the left doubles a number. One to the right halves it.',
  blocks: [
    {
      t: 'start',
      title: 'Moving the whole row',
      scene: 'Write a 0 behind 35 and it becomes 350: ten times as much. Every digit moved one place, and each place is worth ten times the next.',
      before: 'You could multiply by 2, again and again.',
      trouble: 'The number is right, but it hides what you mean: a bit that moves to another place.',
      idea: 'In bits a place is worth **twice** the next. One step to the left doubles the number, one step to the right halves it.',
      like: [
        ['undo', 'A 0 added behind the number', '`<<`, **shift left**'],
        ['scissors', 'The last digit cut off', '`>>`, **shift right**'],
        ['steps', 'Three steps: × 2 × 2 × 2', '`<< 3` is × 8'],
      ],
    },
    { t: 'viz', algo: 'pl-bit-shift', caption: 'Zeros move in at one end. Bits that fall off the other end are gone.' },
    { t: 'syntax', id: 'shift', title: 'Slide it' },
    {
      t: 'recipe',
      title: 'How to read a shift',
      steps: [
        ['Say how many places the row moves.', 'That is the number on the right.'],
        ['Left: double that many times.', 'Zeros come in at the right end.'],
        ['Right: halve that many times and drop fractions.', 'Bits that fall off the end are gone.'],
        ['Put brackets around it in a longer sum.', { any: '`+` goes before `<<`, and few readers expect it.', go: 'In Go `<<` goes before `+`. In most other languages it is the other way round.' }],
      ],
    },
    {
      t: 'lab',
      id: 'slide',
      title: 'Left, then right',
      ask: { q: 'What are the two lines?', options: ['6, then 10', '32, then 22', '9, then 400', '12, then 5'], answer: 3, miss: ['The 2 counts places, and each place is times 2.', 'That puts the digits side by side. Bits slide.', 'That is a power. << doubles.', ''], why: 'Two places to the left is times 4. Two places to the right is divided by 4.' },
    },
    {
      t: 'worked',
      title: 'Left, then right',
      goal: 'One number slides up, another slides down.',
      lab: 'slide',
      rows: [
        { do: '3 is 11 in bits. Two places to the left: 1100, which is 8 + 4.', out: '12' },
        { do: '20 is 10100. Two places to the right: 101. The two zeros fell off.', out: '5' },
        { do: 'Check: 3 × 4 is 12, and 20 ÷ 4 is 5.' },
      ],
    },
    {
      t: 'use',
      good: [
        ['One bit at a chosen place', '`1 << 3` is a row with only the switch worth 8 on. The next page needs it.'],
        ['Taking packed values apart', 'Slide the part you want to the right end.'],
      ],
      avoid: [
        'You mean “times two”. Write `* 2`: compilers choose the fast way by themselves.',
      ],
    },
    { t: 'breakit', id: 'plus', title: 'Eight, plus one', say: 'It should print 9.' },
    {
      t: 'recap',
      mistakes: [
        ['Shifting back to repair a number.', '5 becomes 2, then 4.', 'What fell off is gone. Keep the original.'],
        [{ any: 'Writing `1 << 3 + 1` for nine.', go: 'Taking `1 << 3 + 1` into another language.' }, { any: '16, because 3 + 1 is worked out first.', go: '9 in Go, but 16 in C, Java and Python.' }, '`(1 << 3) + 1`'],
      ],
      points: [
        'One place left: times 2.',
        'One place right: half, fraction dropped.',
        '`1 << n` is 2 to the power n.',
        'Brackets around a shift in a sum.',
      ],
    },
    {
      t: 'make',
      id: 'power',
      title: 'Two, n times over',
      task: 'Multiply 1 by 2, `n` times over, with a single shift. For 10 that is `1024`.',
      tests: [
        { input: '10\n', output: '1024\n' },
        { input: '0\n', output: '1\n' },
        { input: '3\n', output: '8\n' },
      ],
      hints: ['Each place to the left is one more "times 2".', 'How many places does the 1 have to slide?', 'The syntax card slides 3 places and gives 8. Here it is n places.'],
      slips: [
        { id: 'two', out: ['2048\n', '2\n', '16\n'], say: 'One place too far: 2 is already a 1 that moved once. Start with 1.' },
        { id: 'turned', out: ['20\n', '0\n', '6\n'], say: 'You moved n one place. It is the 1 that has to move, n places.' },
      ],
    },
    {
      t: 'bridge',
      id: 'shifts',
      title: 'Shifts in another language',
      rows: [
        { id: 'left', name: 'To the left' },
        { id: 'right', name: 'To the right' },
        { id: 'neg', name: 'A negative number' },
        { id: 'plus', name: 'Next to a +' },
        { id: 'far', name: 'Very far' },
      ],
    },
    { t: 'check', ids: ['pb-shift-right', 'pb-shift-times', 'pb-shift-fill'] },
    { t: 'door', topic: 'pl-text', say: 'The last two pages of this stop can wait until you know loops. You can go on with text now:' },
    {
      t: 'deeper',
      title: 'Should you shift to be fast?',
      blocks: [
        { t: 'md', md: 'No. Write `n * 2` when you mean "twice", and the compiler picks the fastest way by itself. Shift when you are thinking about *places*: "the bit at place 3" is `1 << 3`.' },
        { t: 'only', langs: ['java', 'js'], blocks: [{ t: 'md', md: 'There are two right shifts. `>>` copies the sign into the empty places, so a negative number stays negative. `>>>` fills them with zeros.' }] },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'For work on bits, prefer `unsigned` types: every shift by fewer places than the width is then well defined.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`>>` copies the sign for `i32` and fills with zeros for `u32`. The type decides.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Nothing falls off on the left: a Python int simply becomes longer.' }] },
      ],
    },
  ],
}

const masks: Page = {
  id: 'masks',
  title: 'One switch at a time',
  summary: 'This page can wait until you know loops. Many yes-or-no answers in one number, and four moves to work with them.',
  blocks: [
    {
      t: 'start',
      title: 'Many answers in one number',
      scene: 'Eight lamps have their switches in one row. It is dark, and you want to turn off only the kitchen lamp, without touching any other.',
      before: 'You could work out the number for the whole row again, and store that.',
      trouble: 'One slip, and the lamp in another room goes out too.',
      idea: 'Make a second row with a 1 only at the switch you mean. That row is a **mask**. It decides which places are touched.',
      like: [
        ['grid', 'The row of lamps', 'the number `p`'],
        ['hand', 'A finger on one switch', 'the **mask**, `1 << 3`'],
        ['lock', 'A cover over the others', 'the **zeros** of the mask'],
      ],
    },
    { t: 'viz', algo: 'pl-bit-masks', caption: 'File permissions, game settings and hardware switches are kept like this.' },
    { t: 'syntax', id: 'mask', title: 'Switch one on' },
    {
      t: 'recipe',
      title: 'The four moves',
      steps: [
        ['On: `p | mask`', 'Or with 1 gives 1; or with 0 changes nothing.'],
        [{ any: 'Off: `p & ~mask`', go: 'Off: `p &^ mask`', rust: 'Off: `p & !mask`' }, 'The turned mask has a 0 only at your switch, and and with 0 gives 0.'],
        ['Flip: `p ^ mask`', 'Xor with 1 changes the bit; with 0 it stays.'],
        ['Ask: `(p & mask) != 0`', 'Only your switch comes through. What is left is 0 or its worth.'],
      ],
    },
    {
      t: 'lab',
      id: 'ask',
      title: 'Is the 8 on?',
      ask: { q: 'What is printed?', options: ['1', '9', '0', '8'], answer: 3, miss: ['The bit is on, but its place is worth 8.', 'The mask lets only one place through.', '9 is 1001, so the bit worth 8 is on.', ''], why: '9 is 1001. Only the bit worth 8 comes through, and it keeps its worth: 8, not 1.' },
    },
    {
      t: 'worked',
      title: 'Is the 8 on?',
      goal: 'Look at one switch of 9.',
      lab: 'ask',
      rows: [
        { do: '9 is 1001: the switches worth 8 and 1 are on.', now: { p: '9' } },
        { do: 'The mask 1000 has a 1 only at the switch worth 8.' },
        { do: '`&` keeps that place and clears the rest: 1000.', out: '8' },
        { do: '8 is not 0, so the switch is on.' },
      ],
    },
    {
      t: 'use',
      good: [
        ['File rights', 'Read, write and run are three bits for each group of users.'],
        ['Options', 'Many system calls take a row of switches: `O_CREAT | O_TRUNC` opens a file and empties it.'],
      ],
      avoid: [
        'You have a handful of yes-or-no values and plenty of memory. Named booleans are easier to read.',
      ],
    },
    { t: 'breakit', id: 'twice', title: 'Two switches', say: 'Switch on the one worth 2, twice. It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking `(p & 8) == 1`.', 'Never true: the answer is 8 or 0.', 'Compare with 0.'],
        ['Adding the mask to switch on.', 'Fine the first time, wrong when it was on already.', 'Use `|`.'],
      ],
      points: [
        'A mask has a 1 where you want to act.',
        '`|` on, `& not` off, `^` flip, `&` ask.',
        'Asking gives 0 or the worth, not 1.',
      ],
    },
    { t: 'arrange', id: 'on-then-slide', title: 'On, then slide', goal: 'Switch on the bit worth 4, then slide the row one place left. Print 10.' },
    {
      t: 'make',
      id: 'switch-off',
      title: 'Lights out',
      task: 'Switch off only the light worth 8, and print the new number: 13, or 1101, becomes `5`.',
      tests: [
        { input: '13\n', output: '5\n' },
        { input: '5\n', output: '5\n' },
        { input: '8\n', output: '0\n' },
      ],
      hints: ['Which mask has a 0 at the 8 and a 1 everywhere else?', 'Flip every bit of 8, then use &.', 'Subtracting 8 works only while that light is on. The second test has it off.'],
      slips: [
        { id: 'ask', out: ['8\n', '0\n', '8\n'], say: 'That asks whether the 8 is on. To switch it off, flip the mask first.' },
        { id: 'minus', out: ['5\n', '-3\n', '0\n'], say: 'It fails when that light is already off. A mask leaves it off.' },
        { id: 'on', out: ['13\n', '13\n', '8\n'], say: 'That sign switches on. To switch off, use & with a flipped mask.' },
        { id: 'turn', out: ['5\n', '13\n', '0\n'], say: '^ turns the light over. In the second test it was off, and now it is on.' },
      ],
    },
    {
      t: 'bridge',
      id: 'masks',
      title: 'The four moves in another language',
      rows: [
        { id: 'on', name: 'On' },
        { id: 'off', name: 'Off' },
        { id: 'flip', name: 'Flip' },
        { id: 'ask', name: 'Is it on?' },
      ],
    },
    { t: 'check', ids: ['pb-mask-trace', 'pb-mask-which', 'pb-mask-order'] },
    {
      t: 'deeper',
      title: 'Give your masks names',
      blocks: [
        { t: 'md', md: 'Nobody remembers that 4 means "read". Give each mask a constant with a name, such as `READ = 1 << 2`, and the code explains itself: `p | READ`.' },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'In larger Java programs, an `EnumSet` does the same job with names and type checks, and is just as compact.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'The `enum.Flag` class gives every bit a name and prints it nicely.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::bitset` has the four moves as `set`, `reset`, `flip` and `test`.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Go programmers write the masks with `iota`: `const ( Run = 1 << iota; Write; Read )` gives 1, 2 and 4.' }] },
      ],
    },
  ],
}

const packing: Page = {
  id: 'packing',
  title: 'Three numbers inside one',
  summary: 'Can wait too: a colour in one number.',
  blocks: [
    {
      t: 'start',
      title: 'Three numbers side by side',
      scene: 'A screen has millions of dots, and each needs three numbers: red, green and blue. Three separate boxes for each dot are a waste, for numbers that never pass 255.',
      before: 'You could take three ordinary whole numbers of 4 bytes for each dot.',
      trouble: 'A photo of 12 million dots then takes 144 million bytes. Packed, 48 million are enough.',
      idea: '255 needs only 8 bits. So put the three numbers **side by side** in one larger number, 8 bits each.',
      like: [
        ['boxes', 'A box with three trays', 'one number of 24 **bits**'],
        ['swap', 'Sliding a tray to the front', '`>>`'],
        ['scissors', 'Leaving the other trays behind', '`& 0xFF`'],
      ],
      terms: [
        ['Hex', 'Numbers with 16 digits, 0 to 9 and A to F. One hex digit is 4 bits.'],
      ],
    },
    { t: 'viz', algo: 'pl-bit-colour', caption: 'Slide the part you want to the right end, then mask away the rest.' },
    { t: 'syntax', id: 'unpack', title: 'Take out the green' },
    {
      t: 'recipe',
      title: 'In and out',
      steps: [
        ['In: shift each part to its place.', 'Red 16 places, green 8, blue 0: now nobody overlaps.'],
        ['Join them with `|`.', 'Each place is used by only one part, so nothing mixes.'],
        ['Out: shift the part to the right end.', 'A number is read from the right end.'],
        ['Mask with `0xFF`.', 'Whatever stands to its left has to go.'],
      ],
    },
    {
      t: 'lab',
      id: 'green',
      title: 'How much green?',
      ask: { q: 'The three parts are 0A, 14 and 05. What is printed?', options: ['14', '20', '10', '5'], answer: 1, miss: ['That is how it looks in hex. The print shows it in tens.', '', 'That is the first part, 0A.', 'That is the last part, 05.'], why: 'The middle part is 14 in hex: one sixteen and four, which is 20.' },
    },
    {
      t: 'worked',
      title: 'How much green?',
      goal: 'The colour is `0x0A1405`: red 0A, green 14, blue 05.',
      lab: 'green',
      rows: [
        { do: 'Slide 8 places to the right: `0x0A14`. Blue has fallen off.' },
        { do: '`0xFF` is eight ones. It keeps the last two hex digits: 14.' },
        { do: 'Hex 14 is 16 + 4.', out: '20' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Colours on web pages', '`#FF8800` is red FF, green 88, blue 00.'],
        ['Internet addresses', '192.168.0.1 is four numbers of 8 bits in one of 32.'],
      ],
      avoid: [
        'Memory is not a problem. Three named fields are clearer, and nothing can overlap.',
      ],
    },
    { t: 'breakit', id: 'no-mask', title: 'Only the green', say: 'It should print 20.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the mask.', 'Green comes with red in front: a number far above 255.', 'Slide, then `& 0xFF`.'],
        ['Packing a value above 255.', 'It spills into its neighbour, and two colours are wrong.', 'Check or mask each part first.'],
      ],
      points: [
        '8 bits hold 0 to 255.',
        'In: shift and `|`. Out: shift and `&`.',
        'Two hex digits are one part.',
      ],
    },
    { t: 'arrange', id: 'take-green', title: 'Take the green out', goal: 'Slide the colour, cut off the rest, and print the green part: 20.' },
    {
      t: 'make',
      id: 'pack',
      title: 'Mix a colour',
      task: 'Pack red, green and blue into one number, red first. The orange 255, 136, 0 gives `16746496`.',
      tests: [
        { input: '255 136 0\n', output: '16746496\n' },
        { input: '0 0 255\n', output: '255\n' },
        { input: '1 2 3\n', output: '66051\n' },
      ],
      hints: ['Blue stays where it is. How far must green slide?', 'Green slides 8 places, red 16.', 'Three rows with nothing on top of each other: join them with |.'],
      slips: [
        { id: 'mirrored', out: ['35071\n', '16711680\n', '197121\n'], say: 'Red and blue changed places. Red goes to the left end.' },
        { id: 'narrow', out: ['65408\n', '255\n', '291\n'], say: 'The parts lie on top of each other. Each one is 8 bits wide.' },
      ],
    },
    {
      t: 'bridge',
      id: 'hex',
      title: 'Hex in another language',
      rows: [
        { id: 'part', name: 'Take one part' },
        { id: 'join', name: 'Put them together' },
        { id: 'show', name: 'Show as hex' },
      ],
    },
    { t: 'check', ids: ['pb-pack-blue', 'pb-pack-max', 'pb-pack-steps'] },
    {
      t: 'deeper',
      title: 'Where else, and our sources',
      blocks: [
        { t: 'md', md: 'An IPv4 address such as 192.168.1.7 is four numbers of 8 bits in one 32-bit number. "The first 24 bits are the network" is a mask, and it works exactly like the ones on this page.' },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'With a fourth part on top (how see-through a colour is), the number can be negative. Then use `>>>` instead of `>>`.' }] },
        {
          t: 'md',
          md: `**Sources** for this topic, explained in our own words:

- Bryant & O'Hallaron, *Computer Systems* (3e), ch. 2.1. Kernighan & Ritchie, *The C Programming Language* (2e), ch. 2.9. Warren, *Hacker's Delight* (2e), ch. 2. Bloch, *Effective Java* (3e), item 36. Donovan & Kernighan, *The Go Programming Language*, ch. 3.1.
- Official: the C17 standard (6.5.3, 6.5.7, 6.5.10–6.5.12), the Java Language Specification (§15.19, §15.22), the Python Language Reference (§6.8, §6.9), ECMAScript (bitwise operators), the Go specification (arithmetic operators) and the Rust Reference (operator expressions).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [rows, combine, shifts, masks, packing]
