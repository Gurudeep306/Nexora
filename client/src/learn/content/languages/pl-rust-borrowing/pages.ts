import type { Page } from '@/learn/types'

/* Borrowing: the shared words. The Rust is in in/rust.ts. */

const look: Page = {
  id: 'look',
  title: '& lets others look',
  summary: 'An arrow to a value you do not own.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-bor-look' },
    { t: 'syntax', id: 'ref', title: 'Lend, look, read' },
    {
      t: 'lab',
      id: 'two',
      title: 'let t = r',
      ask: {
        q: 'A String moves with =. r is a & to one. What happens here?',
        options: ['It prints hi hi hi', 'r is empty after t = r', 'There are two texts now'],
        miss: ['', 'What moves is a value that owns something. r owns nothing.', 'Only the arrow is copied. Both lead to one text.'],
        answer: 0,
        why: 'A & is a small value like a number, so it is copied. One text, one owner, two readers.',
      },
    },
    { t: 'breakit', id: 'behind', title: 'Add a visitor', say: 'It should print 3 visitors.' },
    {
      t: 'make',
      id: 'spread',
      title: 'From smallest to largest',
      task: 'Write `spread`: the largest number minus the smallest. main prints the list afterwards, so the function only borrows it.',
      tests: [
        { input: '5 2 9\n', output: '7 [5, 2, 9]\n' },
        { input: '-4 -1\n', output: '3 [-4, -1]\n' },
        { input: '6\n', output: '0 [6]\n' },
      ],
      hints: ['Start both with a number of the list: `let mut low = v[0];`', 'In `for x in v`, x is a `&i32`. The number itself is `*x`.', 'Compare, and keep: `if *x < low { low = *x; }`'],
      slips: [
        { id: 'from-zero', out: ['9 [5, 2, 9]\n', '4 [-4, -1]\n', '6 [6]\n'], say: 'A 0 counts that nobody typed. Start with a number that is in the list.' },
        { id: 'ends', out: ['4 [5, 2, 9]\n', '3 [-4, -1]\n', '0 [6]\n'], say: 'That is the last number minus the first. The largest one may stand anywhere.' },
      ],
    },
    { t: 'check', ids: ['bor-lo-count', 'bor-lo-free', 'bor-lo-star'] },
    {
      t: 'deeper',
      title: 'When do I write the star?',
      blocks: [
        {
          t: 'md',
          md: `\`*r\` is "the value r leads to". You need it less often than you may expect:

- The dot follows arrows by itself: \`r.len()\` works for a \`&String\`.
- \`println!("{r}")\` prints the value, not an address.
- \`r == t\` compares the two values.
- Arithmetic takes both: \`*x + 1\` and \`x + 1\` are the same for a \`&i32\`.

You need it to compare with a plain number (\`*x > 3\`), to store the number itself, and to write through a \`&mut\` (\`*x += 1\`).

A \`&String\` also fits where a \`&str\` is wanted, and a \`&Vec<T>\` where a \`&[T]\` is wanted. So take \`&str\` and \`&[T]\` as parameters: they fit more callers.

Read more: *The Rust Programming Language*, [References and borrowing](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 5.`,
        },
      ],
    },
  ],
}

const change: Page = {
  id: 'change',
  title: '&mut lets one change',
  summary: 'One writer, and nobody else at the same time.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-bor-change' },
    { t: 'syntax', id: 'refmut', title: 'mut in three places' },
    {
      t: 'lab',
      id: 'again',
      title: 'Lent on, and lent again',
      ask: {
        q: 'r is a &mut, and it is given to add twice. What happens?',
        options: ['r moves at the first call: refused', 'It prints 2', 'It prints 0'],
        miss: ['A String would move here. A &mut is lent on for the length of the call.', '', 'add writes into the list of main, not into a copy.'],
        answer: 1,
        why: 'Each call borrows from r and is done when it ends. Then r is free again.',
      },
    },
    { t: 'breakit', id: 'twice', title: 'Two pens', say: 'It should print [1, 2, 3].' },
    { t: 'arrange', id: 'ten', title: 'Ten more for everyone', goal: 'Every number in the list grows by ten. It prints [13, 11].' },
    {
      t: 'make',
      id: 'grace',
      title: 'Grace marks',
      task: 'Write `grace`. In the list it is lent, every mark from 30 to 34 becomes 35. All other marks stay.',
      tests: [
        { input: '40 32 20\n', output: '[40, 35, 20]\n' },
        { input: '35 29 30\n', output: '[35, 29, 35]\n' },
        { input: '34 34\n', output: '[35, 35]\n' },
      ],
      hints: ['`for x in marks.iter_mut()` lends you each mark for changing.', 'x is an arrow, so compare `*x`.', 'And write with it: `*x = 35;`'],
      slips: [
        { id: 'too-kind', out: ['[40, 35, 35]\n', '[35, 35, 35]\n', '[35, 35]\n'], say: 'Marks below 30 were raised as well. Test both ends.' },
        { id: 'copy', out: ['[40, 32, 20]\n', '[35, 29, 30]\n', '[34, 34]\n'], say: 'Nothing changed in the list. A number that you take out is a copy; write through the arrow.' },
      ],
    },
    { t: 'check', ids: ['bor-ch-mut', 'bor-ch-who', 'bor-ch-star'] },
    {
      t: 'deeper',
      title: 'Two parts of one list',
      blocks: [
        {
          t: 'md',
          md: `Two \`&mut\` to different fields of a record are fine, because the compiler sees that they are different. Two places of a list are not: whether \`v[i]\` and \`v[j]\` are the same place is known only while the program runs.

The library has safe ways out:

- \`v.swap(i, j)\` for changing places.
- \`v.split_at_mut(k)\` gives two halves, and each may be changed.
- Often the simplest: one after the other, with a copy of the number in between.

Read more: the standard library, [split_at_mut](https://doc.rust-lang.org/std/primitive.slice.html#method.split_at_mut). The Rustonomicon, [Splitting borrows](https://doc.rust-lang.org/nomicon/borrow-splitting.html).`,
        },
      ],
    },
  ],
}

const either: Page = {
  id: 'either',
  title: 'Many readers or one writer',
  summary: 'The one rule, and what it saves you from.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-bor-either' },
    { t: 'syntax', id: 'rule', title: 'What may stand side by side' },
    {
      t: 'lab',
      id: 'number',
      title: 'Without the &',
      ask: {
        q: 'first is made without &, and then the list grows. What happens?',
        options: ['The compiler refuses push', 'It prints 9', 'It prints 3'],
        miss: ['first does not borrow anything here. Look at how it is made.', '9 went to the end of the list, not to its start.', ''],
        answer: 2,
        why: 'v[0] is a number, so first is a copy. No arrow leads into the list, and it may grow.',
      },
    },
    { t: 'breakit', id: 'grow', title: 'Twice as long', say: 'It should print [1, 2, 1, 2].' },
    {
      t: 'make',
      id: 'longest',
      title: 'The longest word, once more',
      task: 'Find the longest word of the list `v` (the first one, if two are equally long) and add a copy of it at the end of `v`.',
      tests: [
        { input: 'tea coffee milk\n', output: '["tea", "coffee", "milk", "coffee"]\n' },
        { input: 'rain wind\n', output: '["rain", "wind", "rain"]\n' },
        { input: 'a bb cc\n', output: '["a", "bb", "cc", "bb"]\n' },
      ],
      hints: ['Remember the place of the longest word, not a & to it: `let mut best = 0;`', 'Compare `v[i].len()` with `v[best].len()`.', 'Make the copy first, then push it: `let word = v[best].clone();`'],
      slips: [
        { id: 'last-one', out: ['["tea", "coffee", "milk", "coffee"]\n', '["rain", "wind", "wind"]\n', '["a", "bb", "cc", "cc"]\n'], say: 'Of two equally long words, yours takes the later one. max_by_key does that too.' },
        { id: 'first-word', out: ['["tea", "coffee", "milk", "tea"]\n', '["rain", "wind", "rain"]\n', '["a", "bb", "cc", "a"]\n'], say: 'This is always the first word. best has to move when a longer one comes.' },
      ],
    },
    { t: 'check', ids: ['bor-ei-table', 'bor-ei-reason', 'bor-ei-clear'] },
    {
      t: 'deeper',
      title: 'The same mistake elsewhere',
      blocks: [
        {
          t: 'md',
          md: `Changing a list while something looks into it goes wrong in every language, only later:

- **C++**: the program reads freed memory. It may work for years and then crash.
- **Java**: \`ConcurrentModificationException\`, while the program runs.
- **Python**: a loop skips items, without a word.

Rust finds it before the program runs. The price is that it also refuses some programs that would have been fine, because it does not know your numbers.

The same rule keeps threads apart: a value that only one place may change cannot be changed by two threads at once.

Read more: *Programming Rust* (2e), chapter 5, "Sharing versus mutation". The Rust Reference, [Behavior considered undefined](https://doc.rust-lang.org/reference/behavior-considered-undefined.html).`,
        },
      ],
    },
  ],
}

const until: Page = {
  id: 'until',
  title: 'A loan ends at its last use',
  summary: 'The order of the lines decides.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-bor-until' },
    { t: 'syntax', id: 'span', title: 'From the & to the last use' },
    {
      t: 'lab',
      id: 'both-ends',
      title: 'Look, grow, look',
      ask: {
        q: 'Both first and last borrow v, and v grows in between. What happens?',
        options: ['It prints 3 and then 4', 'The compiler refuses push', 'It prints 3 and then 1'],
        miss: ['', 'first is not used below the push, so its loan is over by then.', 'last is made after the push, and sees the new end.'],
        answer: 0,
        why: 'Two short loans, with the push between them. They never overlap.',
      },
    },
    { t: 'breakit', id: 'give', title: 'Give it away', say: 'It should print Asha, and then 4.' },
    { t: 'arrange', id: 'order', title: 'Read first, then write', goal: 'The program shows the first number, and then adds one. It prints 3, then 3.' },
    {
      t: 'make',
      id: 'pay',
      title: 'From one account to another',
      task: 'The first line has the balances. Each further line is `from to amount`. Move the amount if there is enough, and skip the line otherwise.',
      tests: [
        { input: '50 20 0\n0 2 30\n1 2 25\n', output: '[20, 20, 30]\n' },
        { input: '10 10\n0 1 10\n1 0 5\n', output: '[5, 15]\n' },
      ],
      hints: ['Ask first: `if money[from] >= amount`.', 'You need no two arrows at once. Take the money first, in a line of its own.', '`money[from] -= amount;` and then `money[to] += amount;`'],
      slips: [
        { id: 'debt', out: ['[20, -5, 55]\n', '[5, 15]\n'], say: 'An account went below 0. Is there enough before you take it?' },
        { id: 'printed-money', out: ['[50, 20, 30]\n', '[15, 20]\n'], say: 'There is more money than before. What one gets, the other must lose.' },
      ],
    },
    { t: 'check', ids: ['bor-un-line', 'bor-un-order', 'bor-un-brace'] },
    {
      t: 'deeper',
      title: 'It was not always so',
      blocks: [
        {
          t: 'md',
          md: `Until 2018 a loan reached to the closing brace, and people wrote extra braces only to end one. Old answers on the web still advise that. Today the compiler follows the real uses, in every branch and loop. The name for it is *non-lexical lifetimes*.

One case is still too hard for it: a function that hands back a loan in one branch, and changes the same value in the other. Then ask twice, or use the tools made for it, such as \`entry\` for maps.

Read more: The Rust Edition Guide and [RFC 2094](https://rust-lang.github.io/rfcs/2094-nll.html). Gjengset, *Rust for Rustaceans*, chapter 1, "Borrowing and lifetimes".`,
        },
      ],
    },
  ],
}

const message: Page = {
  id: 'message',
  title: 'What the message tells you',
  summary: 'Three places, and usually the cure as well.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-bor-message' },
    { t: 'syntax', id: 'parts', title: 'One message, taken apart' },
    {
      t: 'lab',
      id: 'keep',
      title: 'The old score',
      ask: {
        q: 'before is made with a * in front of the arrow. What is printed?',
        options: ['9 9', '5 9', 'The compiler refuses it'],
        miss: ['before is a number of its own, not an arrow to score.', '', 'The star reads the number, and the loan is over on that very line.'],
        answer: 1,
        why: 'When you only need the value, copy it out. A copy borrows nothing.',
      },
    },
    { t: 'breakit', id: 'score', title: 'Before and after', say: 'It should print before 5, after 9.' },
    {
      t: 'make',
      id: 'clear',
      title: 'First come',
      task: 'Print the first word, how many words there were, and how many are left after `v.clear()`. Clear the list **before** you print.',
      tests: [
        { input: 'tea milk rice\n', output: 'tea was first of 3, now 0\n' },
        { input: 'om\n', output: 'om was first of 1, now 0\n' },
      ],
      hints: ['With `let first = &v[0];` the compiler will refuse `clear`. Read its three marks.', 'You want to keep the word longer than the list keeps it. So you need your own.', '`let first = v[0].clone();` and `let count = v.len();`, then clear.'],
      slips: [
        { id: 'counted-late', out: ['tea was first of 0, now 0\n', 'om was first of 0, now 0\n'], say: 'You counted when the list was already empty. Keep the number before.' },
        { id: 'not-cleared', out: ['tea was first of 3, now 3\n', 'om was first of 1, now 1\n'], say: 'The list is still full. Clear it, then ask for its length again.' },
      ],
    },
    { t: 'check', ids: ['bor-me-match', 'bor-me-cure', 'bor-me-clone'] },
    {
      t: 'deeper',
      title: 'Four cures, in this order',
      blocks: [
        {
          t: 'md',
          md: `1. **Change the order.** Use the arrow for the last time before you write.
2. **Copy the small part out.** A number, a length, a place in the list: they borrow nothing.
3. **Make the loan smaller.** Borrow one field or one item, not the whole record.
4. **Clone.** It always works, and costs a copy. Fine for a short text, a pity in a long loop.

| Code | In short |
|---|---|
| E0382 | used after it was given away |
| E0499 | lent for changing twice |
| E0502 | lent for looking and for changing |
| E0505 | given away while lent |
| E0506 | written to while lent |
| E0597 | the arrow would live longer than the value |

\`rustc --explain E0502\` prints a page with examples.

Read more: the Rust [error codes index](https://doc.rust-lang.org/error_codes/error-index.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [look, change, either, until, message]
