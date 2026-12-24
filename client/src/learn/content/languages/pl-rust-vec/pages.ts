import type { Page } from '@/learn/types'

/* Vec and slices: the shared words. The Rust is in in/rust.ts. */

const grow: Page = {
  id: 'grow',
  title: 'Length and room',
  summary: 'A Vec grows by moving to a bigger block.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-vec-grow' },
    { t: 'syntax', id: 'make', title: 'Making and filling' },
    {
      t: 'lab',
      id: 'clear',
      title: 'An empty list with room',
      ask: {
        q: 'clear takes everything out. What are length and room now?',
        options: ['0 0', '0 3', '3 3'],
        miss: ['The numbers are gone, but the block is kept for the next ones.', '', 'len counts what is in it, and nothing is.'],
        answer: 1,
        why: 'clear keeps the block. A list that is filled again and again asks for memory only once.',
      },
    },
    { t: 'breakit', id: 'room', title: 'Room for three', say: 'It should print [7, 0, 0].' },
    {
      t: 'make',
      id: 'neighbours',
      title: 'No equal neighbours',
      task: 'Build a new list with the numbers of the input, but leave out each one that equals **the one kept just before it**.',
      tests: [
        { input: '1 1 2 2 2 1\n', output: '1 2 1\n' },
        { input: '5 5 5\n', output: '5\n' },
        { input: '4 3 4\n', output: '4 3 4\n' },
      ],
      hints: ['`kept.last()` looks at the last one: `Some(&x)`, or `None` if the list is empty.', 'Compare whole answers: `kept.last() != Some(&n)`.', 'If they differ, `kept.push(n);`.'],
      slips: [
        { id: 'any', out: ['1 2\n', '5\n', '4 3\n'], say: 'You compared with every number kept so far. Only the last one counts.' },
        { id: 'larger', out: ['1 2\n', '5\n', '4\n'], say: 'You kept only larger numbers. Different is enough.' },
      ],
    },
    { t: 'check', ids: ['vec-gr-len', 'vec-gr-move', 'vec-gr-with'] },
    {
      t: 'deeper',
      title: 'Why it doubles',
      blocks: [
        {
          t: 'md',
          md: `With one more place each time, n pushes would move 1 + 2 + … + n numbers: about n²/2. With doubling the moves are 1 + 2 + 4 + … < 2n, so each push costs a fixed amount on average. This is called *amortized constant time*.

If you know the size, \`Vec::with_capacity(n)\` asks once. The library promises **at least** that much room, not exactly that much, and it does not promise the factor two either.

A Vec itself is three words: the address of the block, the capacity and the length.

Read more: [Vec, capacity and reallocation](https://doc.rust-lang.org/std/vec/struct.Vec.html#capacity-and-reallocation). Cormen and others, *Introduction to Algorithms*, "Dynamic tables". Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 16.`,
        },
      ],
    },
  ],
}

const slices: Page = {
  id: 'slices',
  title: 'A view of a part',
  summary: 'A slice is a place to begin and a length.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-vec-slice' },
    { t: 'syntax', id: 'ranges', title: 'Which part?' },
    {
      t: 'lab',
      id: 'pairs',
      title: 'Five numbers in pairs',
      ask: {
        q: 'chunks(2) on five numbers. How long are the pieces?',
        options: ['2 2 1', '2 2', '2 3'],
        miss: ['', 'Nothing is left out: the rest is handed out too.', 'No piece is ever longer than 2.'],
        answer: 0,
        why: 'The last piece holds what is left. If you want only full ones, there is chunks_exact.',
      },
    },
    { t: 'breakit', id: 'end', title: 'The last two', say: 'It should print [4, 1].' },
    { t: 'arrange', id: 'total', title: 'A sum for any part', goal: 'total adds up whatever part it is shown. It prints 5.' },
    {
      t: 'make',
      id: 'window',
      title: 'The best k in a row',
      task: 'The first line is k, the second the numbers. Print the largest sum of **k neighbours**. There are always at least k numbers.',
      tests: [
        { input: '3\n1 5 2 6 1 4\n', output: '13\n' },
        { input: '2\n1 9 8 1\n', output: '17\n' },
        { input: '1\n4 2 7\n', output: '7\n' },
        { input: '2\n-5 -1 -9\n', output: '-6\n' },
      ],
      hints: ['`v.windows(k)` hands out every k neighbours, one step further each time.', 'The sum of a part: `w.iter().sum::<i32>()`.', 'Begin with `i32::MIN`, not with 0: all sums may be negative.'],
      slips: [
        { id: 'chunks', out: ['11\n', '10\n', '7\n', '-6\n'], say: 'These parts do not overlap, so most neighbours are never tried together. windows moves on by one.' },
        { id: 'zero', out: ['13\n', '17\n', '7\n', '0\n'], say: 'When every sum is negative, your 0 wins, and it is no sum at all.' },
      ],
    },
    { t: 'check', ids: ['vec-sl-copy', 'vec-sl-param', 'vec-sl-end'] },
    {
      t: 'deeper',
      title: 'Why functions take &[T]',
      blocks: [
        {
          t: 'md',
          md: `\`fn total(s: &[i32])\` accepts a whole Vec (\`&v\`), a part (\`&v[2..]\`) and an array (\`&[1, 2, 3]\`). \`fn total(v: &Vec<i32>)\` accepts only the first, and gains nothing.

\`&v\` turns into \`&[i32]\` by itself, because a Vec can hand out its content as a slice (*deref coercion*).

\`v[a..b]\` checks its borders once. A loop over the slice needs no checks after that, so it is often faster than counting places by hand. \`v.get(a..b)\` gives \`None\` instead of a panic.

Read more: *The Rust Programming Language*, [The slice type](https://doc.rust-lang.org/book/ch04-03-slices.html). [slice, all methods](https://doc.rust-lang.org/std/primitive.slice.html). *Programming Rust* (2e), chapter 3, "Slices".`,
        },
      ],
    },
  ],
}

const change: Page = {
  id: 'change',
  title: 'Putting in, taking out',
  summary: 'A change in the middle moves all that follows.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-vec-change' },
    { t: 'syntax', id: 'edit', title: 'Six ways to change it' },
    {
      t: 'lab',
      id: 'last-in',
      title: 'Who fills the place?',
      ask: {
        q: 'What is left after swap_remove(1)?',
        options: ['[10, 30, 40, 50]', '[50, 10, 30, 40]', '[10, 50, 30, 40]'],
        miss: ['That is what remove(1) leaves.', 'The last one goes into the free place, not to the front.', ''],
        answer: 2,
        why: '20 is taken out and handed back. The last one, 50, fills its place, and nobody else moves.',
      },
    },
    { t: 'breakit', id: 'zeros', title: 'Without the zeros', say: 'It should print [3, 5, 7].' },
    {
      t: 'make',
      id: 'edits',
      title: 'A list by command',
      task: 'Each line is a command: `add n` puts n at the end, `at i n` puts it in at place i, `del i` takes place i out. Print the list.',
      tests: [
        { input: 'add 5\nadd 7\nat 1 6\ndel 0\n', output: '6 7\n' },
        { input: 'add 1\nadd 2\nadd 3\ndel 1\n', output: '1 3\n' },
        { input: 'add 4\nadd 8\nat 0 5\nat 1 6\n', output: '5 6 4 8\n' },
      ],
      hints: ['Split the line into words, and `match` on the first one.', '`"at" => v.insert(n[0] as usize, n[1])`', 'A place has the type usize: `n[0] as usize`.'],
      slips: [
        { id: 'over', out: ['6\n', '1 3\n', '5 6\n'], say: 'You wrote over the number at that place. It should move up instead.' },
        { id: 'swap', out: ['7 6\n', '1 3\n', '5 6 4 8\n'], say: 'The order is wrong after del. swap_remove puts the last one there.' },
      ],
    },
    { t: 'check', ids: ['vec-ch-front', 'vec-ch-retain', 'vec-ch-drain'] },
    {
      t: 'deeper',
      title: 'Many changes at once',
      blocks: [
        {
          t: 'md',
          md: `Calling \`remove\` in a loop is slow twice over: each call moves the whole rest. \`retain\` goes through the list once and moves each number at most once, so it stays linear.

\`drain(a..b)\` takes a part out and hands it over one by one. \`split_off(k)\` cuts the list in two. \`truncate(k)\` drops everything from place k on.

If you often add or take away at the **front**, use \`VecDeque\`: its block is a ring, so both ends are cheap.

Read more: [Vec::retain](https://doc.rust-lang.org/std/vec/struct.Vec.html#method.retain) and [std::collections, which one to use](https://doc.rust-lang.org/std/collections/index.html). *Programming Rust* (2e), chapter 16. McNamara, *Rust in Action*, chapter 2.`,
        },
      ],
    },
  ],
}

const sort: Page = {
  id: 'sort',
  title: 'Sort, then ask',
  summary: 'binary_search says where it is, or would be.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-vec-sorted' },
    { t: 'syntax', id: 'order', title: 'Which order?' },
    {
      t: 'lab',
      id: 'stable',
      title: 'Sorted by length',
      ask: {
        q: 'fig and nut are equally long. In which order do they come out?',
        options: ['By the alphabet: fig, nut', 'As they went in: nut, fig', 'It may differ from run to run'],
        miss: ['The key is the length alone. Letters are never compared.', '', 'sort_by_key promises the order of equals.'],
        answer: 1,
        why: 'The sort is stable: what is equal keeps its order. sort_unstable is a little faster and does not promise that.',
      },
    },
    { t: 'breakit', id: 'floats', title: 'The smallest price', say: 'It should print 1.5.' },
    { t: 'arrange', id: 'keep', title: 'Put it where it belongs', goal: 'put keeps a sorted list sorted. It prints [2, 5, 9].' },
    {
      t: 'make',
      id: 'ranking',
      title: 'The ranking',
      task: 'Each line is `name mark`. Print the names, the highest mark first. With equal marks, the alphabet decides.',
      tests: [
        { input: 'tara 70\nom 82\nasha 82\n', output: 'asha om tara\n' },
        { input: 'b 1\na 1\nc 2\n', output: 'c a b\n' },
        { input: 'mina 5\nravi 60\n', output: 'ravi mina\n' },
      ],
      hints: ['A pair is compared by its first part, then by the second.', 'Turn the mark round with a minus, and larger marks come first.', '`rows.sort_by_key(|r| (-r.1, r.0));`'],
      slips: [
        { id: 'rising', out: ['tara asha om\n', 'a b c\n', 'mina ravi\n'], say: 'The lowest mark is first. Turn the order of the marks round, not that of the names.' },
        { id: 'ties', out: ['om asha tara\n', 'c b a\n', 'ravi mina\n'], say: 'Equal marks are still in the order of the input. Give the sort a second thing to compare.' },
      ],
    },
    { t: 'check', ids: ['vec-so-err', 'vec-so-dedup', 'vec-so-unsorted'] },
    {
      t: 'deeper',
      title: 'What kind of sort is it?',
      blocks: [
        {
          t: 'md',
          md: `\`sort\` is a stable merge sort that uses runs which are sorted already. It may take extra memory for half the list. \`sort_unstable\` is a quicksort that falls back to heapsort, and works in place. Both need O(n log n) steps at worst.

\`f64\` has no complete order, because NaN is neither smaller nor larger than anything. So \`sort\` refuses it, and \`total_cmp\` says plainly which order you mean.

\`partition_point(|&n| n < x)\` is the simplest form of binary search: the first place where the answer changes from yes to no.

Read more: [slice::sort](https://doc.rust-lang.org/std/primitive.slice.html#method.sort) and [f64::total_cmp](https://doc.rust-lang.org/std/primitive.f64.html#method.total_cmp). Bentley, *Programming Pearls*, column 4. Cormen and others, *Introduction to Algorithms*, part II.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [grow, slices, change, sort]
