import type { Page } from '@/learn/types'

/*
 * Bits and bitwise operators, in the seven-beat format (../AUTHORING.md): the
 * shared words. Everything written in a language is in in/<language>.ts.
 */

const rows: Page = {
  id: 'rows',
  title: 'A number is a row of switches',
  summary: 'Every whole number is kept as bits. Read them once, and the rest is easy.',
  minutes: 7,
  blocks: [
    { t: 'viz', algo: 'pl-bit-row', caption: 'Each place is worth twice the place to its right: 1, 2, 4, 8, 16.' },
    { t: 'syntax', id: 'binary', title: 'Write the bits yourself' },
    {
      t: 'lab',
      id: 'read-row',
      title: 'Read a row',
      ask: { q: 'The row is 1010. What is printed?', options: ['1010', '10', '5', '2'], answer: 1, why: 'The places are worth 8, 4, 2 and 1. The ones worth 8 and 2 are on.' },
    },
    { t: 'breakit', id: 'octal', title: 'Seat 010', say: 'It should print 10.' },
    {
      t: 'make',
      id: 'lamps',
      title: 'Six lamps',
      task: 'The lamps are on, off, off, on, off, on: `100101`. Print the number this row stands for: `37`.',
      tests: [{ input: '', output: '37\n' }],
      hints: ['The computer reads 100101 as a hundred thousand and more. Tell it that these are bits.', 'Look at the syntax card: what goes in front?', 'In C, make groups of four from the right: 10 and 0101. That is 2 and 5 in hex.'],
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
  summary: 'Two rows of bits go in, one comes out. Four rules, one bit at a time.',
  minutes: 8,
  blocks: [
    { t: 'viz', algo: 'pl-bit-combine', caption: '& needs both. | needs one. ^ needs them to differ.' },
    { t: 'syntax', id: 'ops', title: 'Combine two rows' },
    {
      t: 'lab',
      id: 'and',
      title: '110 and 011',
      ask: { q: 'What is printed?', options: ['9', '7', '2', '5'], answer: 2, why: '110 and 011 share only the middle bit, and it is worth 2.' },
    },
    { t: 'breakit', id: 'brackets', title: 'Is 6 even?', say: 'The last bit of an even number is 0. So the answer should be yes.' },
    {
      t: 'make',
      id: 'changed',
      title: 'What changed?',
      task: 'Two rows of switches: 29 before, 23 after. Print a number with a 1 exactly where they differ: `10`.',
      tests: [{ input: '', output: '10\n' }],
      hints: ['Write both rows down: 11101 and 10111.', 'Which of the three signs gives 1 where the bits are different?', 'Watch the last row of the animation again.'],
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
  minutes: 7,
  blocks: [
    { t: 'viz', algo: 'pl-bit-shift', caption: 'Zeros move in at one end. Bits that fall off the other end are gone.' },
    { t: 'syntax', id: 'shift', title: 'Slide it' },
    {
      t: 'lab',
      id: 'slide',
      title: 'Left, then right',
      ask: { q: 'What are the two lines?', options: ['6, then 10', '32, then 22', '9, then 400', '12, then 5'], answer: 3, why: 'Two places to the left is times 4. Two places to the right is divided by 4.' },
    },
    { t: 'breakit', id: 'plus', title: 'Eight, plus one', say: 'It should print 9.' },
    {
      t: 'make',
      id: 'power',
      title: 'Two, ten times over',
      task: 'Multiply 1 by 2 ten times, with a single shift. Print `1024`.',
      tests: [{ input: '', output: '1024\n' }],
      hints: ['Each place to the left is one more "times 2".', 'How many places does the 1 have to slide?', 'The syntax card slides 3 places and gives 8. You need ten.'],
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
  summary: 'Many yes-or-no answers in one number, and four moves to work with them.',
  minutes: 9,
  blocks: [
    { t: 'viz', algo: 'pl-bit-masks', caption: 'File permissions, game settings and hardware switches are kept like this.' },
    { t: 'syntax', id: 'mask', title: 'Switch one on' },
    {
      t: 'lab',
      id: 'ask',
      title: 'Is the 8 on?',
      ask: { q: 'What is printed?', options: ['1', '9', '0', '8'], answer: 3, why: '9 is 1001. Only the bit worth 8 comes through, and it keeps its worth: 8, not 1.' },
    },
    { t: 'breakit', id: 'twice', title: 'Two switches', say: 'Switch on the one worth 2, twice. It should print 3.' },
    { t: 'arrange', id: 'on-then-slide', title: 'On, then slide', goal: 'Switch on the bit worth 4, then slide the row one place left. Print 10.' },
    {
      t: 'make',
      id: 'switch-off',
      title: 'Lights out',
      task: 'The lights are 13, or 1101. Switch off only the one worth 8, and print the new number: `5`.',
      tests: [{ input: '', output: '5\n' }],
      hints: ['Which mask has a 0 at the 8 and a 1 everywhere else?', 'Flip every bit of 8, then use &.', 'Subtracting 8 passes too. But what if the light is already off?'],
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
  summary: 'How a colour fits into a single number, and how to take it apart.',
  minutes: 8,
  blocks: [
    { t: 'viz', algo: 'pl-bit-colour', caption: 'Slide the part you want to the right end, then mask away the rest.' },
    { t: 'syntax', id: 'unpack', title: 'Take out the green' },
    {
      t: 'lab',
      id: 'green',
      title: 'How much green?',
      ask: { q: 'The three parts are 0A, 14 and 05. What is printed?', options: ['14', '20', '10', '5'], answer: 1, why: 'The middle part is 14 in hex: one sixteen and four, which is 20.' },
    },
    { t: 'breakit', id: 'no-mask', title: 'Only the green', say: 'It should print 20.' },
    { t: 'arrange', id: 'take-green', title: 'Take the green out', goal: 'Slide the colour, cut off the rest, and print the green part: 20.' },
    {
      t: 'make',
      id: 'pack',
      title: 'Mix a colour',
      task: 'Pack red 255, green 136 and blue 0 into one number, red first. Print `16746496`.',
      tests: [{ input: '', output: '16746496\n' }],
      hints: ['Blue stays where it is. How far must green slide?', 'Green slides 8 places, red 16.', 'Three rows with nothing on top of each other: join them with |.'],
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
