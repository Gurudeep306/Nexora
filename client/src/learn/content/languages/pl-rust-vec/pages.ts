import type { Page } from '@/learn/types'

/* Vec and slices: the shared words. The Rust is in in/rust.ts. */

const grow: Page = {
  id: 'grow',
  title: 'Length and room',
  summary: 'A Vec grows by moving to a bigger block.',
  blocks: [
    {
      t: 'start',
      title: 'When the table gets too small',
      scene: 'Six friends sit at a table for six. A seventh comes. They all move to a table for twelve, and the next few find a seat at once.',
      before: 'A plain array has a fixed length. You guess how much is needed, or move everything by hand.',
      trouble: 'Guess too low and there’s no room. Guess too high and most of it stays empty.',
      idea: 'A `Vec` keeps **spare room**. Only when it is used up does it move to a bigger block, so most pushes cost nothing extra.',
      like: [
        ['people', 'Friends at the table', 'the items, `len()`'],
        ['grid', 'All the chairs', 'the room, `capacity()`'],
        ['truck', 'Moving to a bigger table', 'a new block, and a copy of all items'],
      ],
      terms: [
        ['Vec', 'A list that can grow, said “vector”. Its items lie side by side on the heap.'],
        ['Length', 'How many items are in it now.'],
        ['Capacity', 'How many fit in before it has to move.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-vec-grow' },
    { t: 'syntax', id: 'make', title: 'Making and filling' },
    {
      t: 'recipe',
      title: 'How to fill a list, and why',
      steps: [
        ['Start with `Vec::new()`.', 'It takes no memory until the first push.'],
        ['Do you know how many will come? Use `Vec::with_capacity(n)`.', 'Then it never has to move while you fill it.'],
        ['Add with `push`.', 'At the end there is room, and nobody has to move up.'],
        ['Ask `len()` for the number of items, not `capacity()`.', 'Spare room holds no values you could read.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three pushes, step by step',
      goal: 'There is room for two. What happens at the third?',
      algo: 'pl-rust-vec-grow',
      input: { a: '6 2 9' },
    },
    {
      t: 'use',
      good: [
        ['The everyday list', 'The standard library says it itself: when in doubt, take a `Vec`.'],
        ['Collecting results', 'You don’t know beforehand how many lines a file has.'],
        ['Under other types', 'A `String` is a `Vec` of bytes inside, and grows the same way.'],
      ],
      avoid: [
        'The number is fixed and small, such as the seven days of a week. An array `[T; 7]` needs no heap.',
        'You take from the front all the time. Then use a `VecDeque`.',
      ],
    },
    { t: 'breakit', id: 'room', title: 'Room for three', say: 'It should print [7, 0, 0].' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting that `clear()` gives the memory back.', 'The list is empty, and its room is as big as before.', 'Use `shrink_to_fit()`, or let the list end.'],
        ['Counting on a certain growth, such as doubling.', 'Your numbers are right today and wrong with a later version.', 'Rust promises no factor. Reserve room if it matters.'],
      ],
      points: [
        'Length is what is in it, capacity is what fits.',
        'Growing means: new block, move all, free the old one.',
        'Growing happens rarely, so a push is cheap on average.',
      ],
    },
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
    {
      t: 'start',
      title: 'Only a part of the row',
      scene: 'You have the temperatures of a whole month and want last week’s average. You don’t write them out again. You lay a frame over seven of them.',
      before: 'C hands over an address and, separately, a length. Nobody checks that the two belong together.',
      trouble: 'In 2014 the Heartbleed bug trusted such a length. Servers sent out memory that was none of the reader’s business.',
      idea: 'A **slice** keeps the start and the length together. It copies nothing, and every access is checked against its end.',
      like: [
        ['ruler', 'The whole month', 'the list `v`'],
        ['square', 'A frame over seven days', '`&v[1..4]`'],
        ['cross', 'Beyond the frame', 'the program stops, instead of reading on'],
      ],
      terms: [
        ['Slice', 'A view of neighbouring items: where it begins, and how many. Its type is `&[T]`.'],
        ['Range', '`1..4` means 1, 2, 3. The end is left out.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-vec-slice' },
    { t: 'syntax', id: 'ranges', title: 'Which part?' },
    {
      t: 'recipe',
      title: 'How to look at a part',
      steps: [
        ['Decide the first place.', 'Places are counted from 0.'],
        ['Decide the first place that no longer belongs to it.', 'That is the end of the range, so the length is end minus start.'],
        ['Write `&v[start..end]`.', 'The `&` says: only a view, no copy.'],
        ['Take `&[T]` as the type in your functions.', 'They then accept a whole `Vec`, an array, or any part.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other numbers, step by step',
      goal: 'Cut out a part, split the list, and walk through it in pairs.',
      algo: 'pl-rust-vec-slice',
      input: { a: '4 7 1 3 0 8' },
    },
    {
      t: 'use',
      good: [
        ['Functions on lists', '`&[i32]` accepts a list, an array and a part of one.'],
        ['Working in portions', '`chunks(100)` gives you 100 items at a time.'],
        ['Neighbours', '`windows(2)` shows each pair of neighbours: rising or falling?'],
      ],
      avoid: [
        'You want to keep the part after the list is gone. Then copy it with `to_vec()`.',
      ],
    },
    { t: 'breakit', id: 'end', title: 'The last two', say: 'It should print [4, 1].' },
    {
      t: 'recap',
      mistakes: [
        ['Reading `1..4` as places 1 to 4.', 'One item is missing.', '4 is the first place outside. To include it, write `1..=4`.'],
        ['Forgetting that the last chunk may be shorter.', '`index out of bounds` in `c[1]`', 'Ask `c.len()`, or use `chunks_exact`.'],
      ],
      points: [
        'A slice is a start and a length, nothing else.',
        'It borrows. While it’s in use, the list may not change.',
        'Too far is noticed at once: the program stops.',
      ],
    },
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
    {
      t: 'start',
      title: 'Joining the middle of the queue',
      scene: 'Someone leaves the middle of a queue. Everyone behind takes one step. Or: the last one walks over and fills the gap, and nobody else moves.',
      before: 'With an array you move every later item yourself, in a loop.',
      trouble: 'Start that loop at the wrong end, and you write over items you still need.',
      idea: 'A `Vec` moves them for you. So ask what it costs: the **end** is free, the middle moves everything after it.',
      like: [
        ['steps', 'Everyone behind takes a step', '`remove(i)`'],
        ['swap', 'The last one fills the gap', '`swap_remove(i)`'],
        ['people', 'Joining at the back', '`push`'],
      ],
      terms: [
        ['Shift', 'All later items move by one place.'],
        ['Linear', 'Twice as many items, twice as much work.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-vec-change' },
    { t: 'syntax', id: 'edit', title: 'Six ways to change it' },
    {
      t: 'recipe',
      title: 'Which one should I take?',
      steps: [
        ['Is it at the end? Use `push` and `pop`.', 'Nothing moves.'],
        ['Must the order stay? Use `insert(i, x)` and `remove(i)`.', 'Everything after i moves by one.'],
        ['Is the order unimportant? Use `swap_remove(i)`.', 'One move, however long the list is.'],
        ['Do several have to go? Use `retain`.', 'One walk through the list, not one shift for each.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another place, step by step',
      goal: 'Take out place 0 in two ways. Compare what moves.',
      algo: 'pl-rust-vec-change',
      input: { a: '4 8 6 1', k: '0' },
    },
    {
      t: 'use',
      good: [
        ['Undo', 'The last action is on top: `pop` takes it back.'],
        ['Players in a game', 'Who is out is removed with `swap_remove`, as the order doesn’t matter.'],
        ['Cleaning up', '`retain` keeps what passes a test, such as marks above 40.'],
      ],
      avoid: [
        'Don’t insert at place 0 in a loop. Every item moves again each time. Push, then reverse.',
      ],
    },
    { t: 'breakit', id: 'zeros', title: 'Without the zeros', say: 'It should print [3, 5, 7].' },
    {
      t: 'recap',
      mistakes: [
        ['Using `swap_remove` on a sorted list.', 'It’s no longer sorted.', 'Use `remove` when the order counts.'],
        ['Calling `insert(5, x)` on a list of three.', '`insertion index (is 5) should be <= len (is 3)`', 'The largest place allowed is the length itself.'],
      ],
      points: [
        'End: free. Middle: everything after it moves.',
        '`remove` keeps the order, `swap_remove` doesn’t.',
        'For several at once, `retain`.',
      ],
    },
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
    {
      t: 'start',
      title: 'Open the book in the middle',
      scene: 'You look for a name in a thick phone book. You open it in the middle: too far. So half of the book is out, with one look.',
      before: 'Without order you look at every item, one after the other.',
      trouble: 'With a million items that is up to a million looks, for each question.',
      idea: 'Sort **once**. Then each look halves what is left, and 20 looks are enough for a million.',
      like: [
        ['ordered', 'The phone book from A to Z', '`v.sort()`'],
        ['book', 'Open it in the middle', 'one step of `binary_search`'],
        ['place', '“It would stand here”', '`Err(i)`'],
      ],
      terms: [
        ['Binary search', 'Look in the middle and throw away the half where it can’t be.'],
        ['Stable', 'Items that count as equal keep the order they had.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-vec-sorted' },
    { t: 'syntax', id: 'order', title: 'Which order?' },
    {
      t: 'recipe',
      title: 'How to ask a sorted list',
      steps: [
        ['Sort it: `v.sort()`.', 'Halving works only when the order is right.'],
        ['Remove doubles with `dedup()`, if you need each value once.', 'It finds only neighbours, so sort first.'],
        ['Ask with `binary_search(&x)`.', 'You get the place, or the place where x belongs.'],
        ['Use `Err(i)` to put x in: `v.insert(i, x)`.', 'The list stays sorted, and you needn’t sort again.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another question, step by step',
      goal: 'Is 4 in the list? And if not, where does it belong?',
      algo: 'pl-rust-vec-sorted',
      input: { a: '8 2 6 2 9', x: '4' },
    },
    {
      t: 'use',
      good: [
        ['Many questions, one list', 'Is this number on the list of winners?'],
        ['Result lists', '`sort_by_key` puts names in the order of their marks.'],
        ['Finding a limit', '`partition_point` tells you how many values lie below a limit.'],
      ],
      avoid: [
        'One single question. `contains` looks through once; sorting costs more.',
        'Items come and go all the time. A `BTreeSet` keeps itself in order.',
      ],
    },
    { t: 'breakit', id: 'floats', title: 'The smallest price', say: 'It should print 1.5.' },
    {
      t: 'recap',
      mistakes: [
        ['Searching in a list that isn’t sorted.', 'No error. Sometimes the item is found, sometimes not.', 'Sort first, or use `contains`.'],
        ['Treating `Err(3)` as a failure.', 'You throw away a useful answer.', 'It means: not here, it belongs at place 3.'],
      ],
      points: [
        'Sort once, then ask often.',
        '`Ok(i)`: it’s there. `Err(i)`: it belongs there.',
        '`sort` keeps the order of equal items.',
      ],
    },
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
