import type { Page } from '@/learn/types'

/* Ownership: the shared words. The Rust is in in/rust.ts. */

const owner: Page = {
  id: 'owner',
  title: 'One owner, one brace',
  summary: 'Every value has an owner, and goes with it.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-own-owner' },
    { t: 'syntax', id: 'owned', title: 'A text you own' },
    {
      t: 'lab',
      id: 'inside',
      title: 'What is left of the inner text?',
      ask: {
        q: 'len gets its value inside the block. What is printed?',
        options: ['chai 0', 'The compiler refuses it', 'chai 6'],
        miss: ['The text is gone, but the number was worked out before that.', 'Only b ends at the brace. len was made outside.', ''],
        answer: 2,
        why: 'b and its letters end at the brace. len is a number of its own, and stays.',
      },
    },
    { t: 'breakit', id: 'kept', title: 'Keep a note', say: 'It should print call Asha.' },
    {
      t: 'make',
      id: 'longest',
      title: 'The longest word',
      task: 'Print the longest word of the input. If two are equally long, the first one wins. Each `word` is freed at the end of its pass, unless `best` takes it over.',
      tests: [
        { input: 'tea coffee milk\n', output: 'coffee\n' },
        { input: 'rain wind snow\n', output: 'rain\n' },
        { input: 'a bus stops\n', output: 'stops\n' },
      ],
      hints: ['Compare `word.len()` with `best.len()`.', 'Only a **longer** word may take the place of `best`.', '`best = word;` gives the text to `best`. The old one is freed at once.'],
      slips: [
        { id: 'last-wins', out: ['coffee\n', 'snow\n', 'stops\n'], say: 'With equal lengths, yours keeps the last word. What should an equally long word do?' },
        { id: 'any', out: ['milk\n', 'snow\n', 'stops\n'], say: 'This is the last word of the input. best should change only for a longer one.' },
      ],
    },
    { t: 'check', ids: ['own-ow-when', 'own-ow-early', 'own-ow-assign'] },
    {
      t: 'deeper',
      title: 'Three ways to clean up',
      blocks: [
        {
          t: 'md',
          md: `Memory from the heap has to be given back. Languages do that in three ways.

- **By hand**, in C: you write \`free\`. Forget it and memory leaks; do it twice and the program may crash.
- **With a garbage collector**, in Java, Go, Python and JavaScript: a part of the running program looks for what nobody uses any more.
- **With an owner**, in Rust: the compiler sees where the owner ends, and writes the freeing there. It costs nothing while the program runs.

Several values in one block go in the reverse order: last made, first freed.

Read more: *The Rust Programming Language*, [What is ownership?](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 4. The Rust Reference, [Destructors](https://doc.rust-lang.org/reference/destructors.html).`,
        },
      ],
    },
  ],
}

const move: Page = {
  id: 'move',
  title: 'let b = a: the text moves',
  summary: 'A second name takes over. The first is empty.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-own-move' },
    { t: 'syntax', id: 'move', title: 'Give away, and fill again' },
    {
      t: 'lab',
      id: 'address',
      title: 'Is it the same place?',
      ask: {
        q: 'as_ptr says where the letters are. They are asked before and after the move. What is printed?',
        options: ['true', 'false', 'The compiler refuses it'],
        miss: ['', 'A move copies no letters, so they have no new place.', 'a itself is not used after the move, only the address kept before it.'],
        answer: 0,
        why: 'The same letters in the same place. Only their owner has changed.',
      },
    },
    { t: 'breakit', id: 'both', title: 'Home and work', say: 'Both are in one city, so it should print Pune and Pune.' },
    { t: 'arrange', id: 'swap', title: 'Two names change places', goal: 'a and b swap their texts, with a third name to help. It prints Ravi Asha.' },
    {
      t: 'make',
      id: 'seats',
      title: 'One seat further',
      task: 'Three people sit on a, b and c. Everyone moves one seat on: a to b, b to c, and c to a. Only move the texts: no `clone`.',
      tests: [
        { input: 'Asha Ravi Tara\n', output: 'Tara Asha Ravi\n' },
        { input: 'x y z\n', output: 'z x y\n' },
      ],
      hints: ['One of them has to stand up first: `let t = c;`', 'Now c is free, so `c = b;`', 'Go on backwards, and give `t` the last free seat.'],
      slips: [
        { id: 'other-way', out: ['Ravi Tara Asha\n', 'y z x\n'], say: 'Everyone moved, but the wrong way. The person on a belongs on b.' },
        { id: 'one-pair', out: ['Tara Ravi Asha\n', 'z y x\n'], say: 'Only a and c have changed places. b has to move too.' },
      ],
    },
    { t: 'check', ids: ['own-mv-what', 'own-mv-refill', 'own-mv-loop'] },
    {
      t: 'deeper',
      title: 'Why not share it?',
      blocks: [
        {
          t: 'md',
          md: `If a and b both owned the letters, both would free them at the end. Freeing twice is a serious mistake in C, and one that attackers use. Rust avoids it with one rule: **one owner at a time**.

A \`String\` in its box is three numbers: the address, the length and the capacity. A move copies these three, 24 bytes on a 64-bit computer, whether the text has ten letters or ten million.

The full message has a code, \`E0382\`. Type \`rustc --explain E0382\` and the compiler tells you the whole story, with examples.

Read more: *Programming Rust* (2e), chapter 4, the part on moves. The Rust Reference, [Moved and copied types](https://doc.rust-lang.org/reference/expressions.html#moved-and-copied-types).`,
        },
      ],
    },
  ],
}

const copy: Page = {
  id: 'copy',
  title: 'Copy or clone?',
  summary: 'Small values copy themselves. The rest asks you.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-own-copy' },
    { t: 'syntax', id: 'clone', title: 'Three lines that look alike' },
    {
      t: 'lab',
      id: 'array',
      title: 'An array of numbers',
      ask: {
        q: 'An array has a fixed length and no part on the heap. What is printed?',
        options: ['[9, 2, 3] [9, 2, 3]', '[1, 2, 3] [9, 2, 3]', 'The compiler refuses it'],
        miss: ['b is a copy, so a does not see the 9.', '', 'An array of numbers is copied, so a stays good.'],
        answer: 1,
        why: 'A value that is only numbers is copied whole, an array of them too.',
      },
    },
    { t: 'breakit', id: 'backup', title: 'A backup first', say: 'It should print [4, 8, 15] and then [4, 8].' },
    {
      t: 'make',
      id: 'sorted',
      title: 'As typed, and in order',
      task: 'Print the numbers twice: first from small to large, then as they were typed. Use `v.sort()` for the order.',
      tests: [
        { input: '5 2 9\n', output: '[2, 5, 9]\n[5, 2, 9]\n' },
        { input: '3 1\n', output: '[1, 3]\n[3, 1]\n' },
        { input: '8 8 4\n', output: '[4, 8, 8]\n[8, 8, 4]\n' },
      ],
      hints: ['sort changes the list itself, so you need a second list.', 'Make it before you sort: `let mut sorted = v.clone();`', 'Then `sorted.sort();`, and print both.'],
      slips: [
        { id: 'too-late', out: ['[2, 5, 9]\n[2, 5, 9]\n', '[1, 3]\n[1, 3]\n', '[4, 8, 8]\n[4, 8, 8]\n'], say: 'Both lines are in order. Your copy was made when the list was already sorted.' },
        { id: 'wrong-order', out: ['[5, 2, 9]\n[2, 5, 9]\n', '[3, 1]\n[1, 3]\n', '[8, 8, 4]\n[4, 8, 8]\n'], say: 'Both lists are right, but the other way round. The sorted one comes first.' },
      ],
    },
    { t: 'check', ids: ['own-cp-which', 'own-cp-pair', 'own-cp-cost'] },
    {
      t: 'deeper',
      title: 'What counts as small?',
      blocks: [
        {
          t: 'md',
          md: `Copied by themselves: all whole and decimal numbers, \`bool\`, \`char\`, \`&T\` references, and arrays and tuples made only of such values. These types are called **\`Copy\`**.

Never copied by themselves: \`String\`, \`Vec\`, and everything else that owns something. If Rust copied only the box, there would be two owners. If it copied the heap too, a plain \`=\` could cost a second.

A new programmer often writes \`clone\` to calm the compiler. It is not wrong, and for a short text nobody notices. But ask first: does this code need a text of its **own**, or does it only look? For looking there is \`&\`, in the next chapter.

Read more: the standard library, [Copy](https://doc.rust-lang.org/std/marker/trait.Copy.html) and [Clone](https://doc.rust-lang.org/std/clone/trait.Clone.html). *Programming Rust* (2e), chapter 4, "Copy types: the exception to moves".`,
        },
      ],
    },
  ],
}

const functions: Page = {
  id: 'functions',
  title: 'Into a function, and back',
  summary: 'A call can take a value for good.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-own-call' },
    { t: 'syntax', id: 'params', title: 'The signature says who keeps it' },
    {
      t: 'lab',
      id: 'again',
      title: 'The same name again',
      ask: {
        q: 'show takes the text. Then there is a second let a. What is the last line?',
        options: ['milk 3', 'milk 4', 'The compiler refuses it'],
        miss: ['', 'n was counted inside show, for the first text.', 'The second a is a new variable. It has nothing to do with the text that is gone.'],
        answer: 0,
        why: 'The first text went into show and ended there. The new a owns a new one.',
      },
    },
    { t: 'breakit', id: 'loop', title: 'Three things to buy', say: 'It should print the three things, and then 3 in all.' },
    { t: 'arrange', id: 'there-back', title: 'There and back', goal: 'polite takes a name and hands back a longer one. It prints Dr. Asha.' },
    {
      t: 'make',
      id: 'guests',
      title: 'The guest list',
      task: 'Write `add`. It takes the list and a name, puts the name at the end unless it is there already, and hands the list back.',
      tests: [
        { input: 'asha ravi asha\n', output: '["asha", "ravi"]\n' },
        { input: 'om\n', output: '["om"]\n' },
        { input: 'tara om om zoya tara\n', output: '["tara", "om", "zoya"]\n' },
      ],
      hints: ['The parameter needs `mut`, because the function changes what it owns.', 'Is it there already? `list.contains(&name)`', 'The last line of the function is `list`, without a semicolon.'],
      slips: [
        { id: 'repeats', out: ['["asha", "ravi", "asha"]\n', '["om"]\n', '["tara", "om", "om", "zoya", "tara"]\n'], say: 'Some guests are on the list twice. Look for the name before you add it.' },
        { id: 'new-list', out: ['["asha"]\n', '["om"]\n', '["tara"]\n'], say: 'Only the last name is left. Hand back the list you were given, not a new one.' },
      ],
    },
    { t: 'check', ids: ['own-fn-reads', 'own-fn-for', 'own-fn-return'] },
    {
      t: 'deeper',
      title: 'When should a function take?',
      blocks: [
        {
          t: 'md',
          md: `Let the parameter say what the function needs.

| It wants to | Parameter |
|---|---|
| look | \`&str\`, \`&[T]\`, \`&T\` |
| change yours | \`&mut T\` |
| keep it, or use it up | \`String\`, \`Vec<T>\`, \`T\` |

If a function needs a text of its own, it should take a \`String\` rather than take \`&str\` and clone in secret. Then the caller sees the price, and can give away one that is no longer needed.

Handing back a big value is cheap. Usually it is not even moved: the caller sets the place aside, and the function fills it.

Read more: Rust API Guidelines, [caller decides where to copy](https://rust-lang.github.io/api-guidelines/flexibility.html#caller-decides-where-to-copy-and-place-data-c-caller-control). *The Rust Programming Language*, chapter 4.1, "Ownership and functions".`,
        },
      ],
    },
  ],
}

const out: Page = {
  id: 'out',
  title: 'Taking out of a list',
  summary: 'What is taken must not leave a hole.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-own-out' },
    { t: 'syntax', id: 'takes', title: 'Four ways to get an item' },
    {
      t: 'lab',
      id: 'take',
      title: 'What take leaves behind',
      ask: {
        q: 'What does the list look like after take?',
        options: ['["milk"]', '["", "milk"]', '["tea", "milk"]'],
        miss: ['That is what remove would do.', '', 'take gives you the text itself, not a copy.'],
        answer: 1,
        why: 'The place stays, with an empty text in it.',
      },
    },
    { t: 'breakit', id: 'first', title: 'Who is first?', say: 'It should print Asha of 2.' },
    {
      t: 'make',
      id: 'queue',
      title: 'Who is served?',
      task: '`add om` puts om at the end of the queue. `serve 1` takes the person at place 1 out, wherever that is, and prints the name. The others keep their order.',
      tests: [
        { input: 'add om\nadd zoya\nadd ravi\nserve 0\nserve 0\n', output: 'om\nzoya\n' },
        { input: 'add a\nadd b\nadd c\nadd d\nserve 1\nserve 1\nserve 0\n', output: 'b\nc\na\n' },
      ],
      hints: ['Adding is `queue.push(...)`, with a text of its own: `what.to_string()`.', '`queue.remove(i)` takes the text out and hands it to you.', 'i has to be a number: `let i: usize = what.parse().unwrap();`'],
      slips: [
        { id: 'stays', out: ['om\nom\n', 'b\nb\na\n'], say: 'The same person is served again. Looking at a name does not take it out of the queue.' },
        { id: 'swaps', out: ['om\nravi\n', 'b\nd\na\n'], say: 'Someone from the end jumped the queue. swap_remove fills the gap with the last one.' },
      ],
    },
    { t: 'check', ids: ['own-ou-why', 'own-ou-number', 'own-ou-cheap'] },
    {
      t: 'deeper',
      title: 'Taking a part of something',
      blocks: [
        {
          t: 'md',
          md: `You may take one part of a tuple or a record: after \`let name = pair.0;\` the compiler knows that \`pair.0\` is empty and \`pair.1\` is not. For a list it cannot know which place you mean, because \`i\` is worked out while the program runs. So it refuses all of them.

\`std::mem::take(&mut x)\` leaves the default value: an empty text, an empty list, 0. \`std::mem::replace(&mut x, new)\` leaves the value you give. Both cost the same as a move.

To take everything out, one after another: \`for x in v\` uses the list up, and \`v.drain(..)\` empties it but keeps its memory.

Read more: the standard library, [mem::take](https://doc.rust-lang.org/std/mem/fn.take.html). *Programming Rust* (2e), chapter 4, "Moves and indexed content".`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [owner, move, copy, functions, out]
