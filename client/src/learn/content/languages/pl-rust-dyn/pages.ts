import type { Page } from '@/learn/types'

/* Trait objects: the shared words. The Rust is in in/rust.ts. */

const table: Page = {
  id: 'table',
  title: 'Chosen while it runs',
  summary: 'dyn Speak: some type that can speak, known only later.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-dyn-table' },
    { t: 'syntax', id: 'ref', title: 'A reference to some type' },
    {
      t: 'lab',
      id: 'size',
      title: 'Two pointers',
      ask: {
        q: 'A reference to an i32 has 8 bytes. How many has a &dyn Speak?',
        options: ['8', '16', 'It depends on the animal'],
        miss: ['It has to find the methods as well.', '', 'The animal lies elsewhere. This is only the way to it.'],
        answer: 1,
        why: 'One pointer to the value, one to the table: 2 times 8 bytes.',
      },
    },
    { t: 'breakit', id: 'bare', title: 'Let it speak', say: 'It should print woof.' },
    {
      t: 'make',
      id: 'loudest',
      title: 'The longest sound',
      task: 'Write `longest`: it gets a list of animals and gives back the longest sound. If two are equally long, the first one wins.',
      tests: [
        { input: 'cat cow dog\n', output: 'mooooo\n' },
        { input: 'dog cat\n', output: 'woof\n' },
        { input: 'cat dog\n', output: 'meow\n' },
      ],
      hints: ['Begin with an empty String for the best one so far.', 'In the loop, `let s = a.speak();`. You need not know what a is.', '`if s.len() > best.len() { best = s; }`'],
      slips: [
        { id: 'last', out: ['woof\n', 'meow\n', 'woof\n'], say: 'You always get the last sound. Keep a new one only if it is longer.' },
        { id: 'equal', out: ['mooooo\n', 'meow\n', 'woof\n'], say: 'With two of the same length, the later one wins. It should be the first: > instead of >=.' },
      ],
    },
    { t: 'check', ids: ['dyn-ta-parts', 'dyn-ta-when', 'dyn-ta-need'] },
    {
      t: 'deeper',
      title: 'What is in the table?',
      blocks: [
        {
          t: 'md',
          md: `The table is called a **vtable**. For each pair of type and trait there is one, made when the program is built. It holds the size of the type, how to drop it, and the address of each method.

- In C++ and Java the way to the table lies **in the object**. In Rust it lies **in the reference**. So an i32 stays an i32, and pays nothing until somebody looks at it as dyn.
- A call through the table costs a few nanoseconds. What weighs more: the compiler cannot look into the method, and so cannot simplify around it.

Read more: *The Rust Programming Language*, [Trait objects](https://doc.rust-lang.org/book/ch18-02-trait-objects.html). [Trait object layout](https://doc.rust-lang.org/reference/type-layout.html#trait-object-layout). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 11, "Trait objects". Gjengset, *Rust for Rustaceans*, chapter 2.`,
        },
      ],
    },
  ],
}

const list: Page = {
  id: 'list',
  title: 'One list for many types',
  summary: 'A Vec of Boxes holds whatever keeps the promise.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-dyn-list' },
    { t: 'syntax', id: 'vec', title: 'Vec<Box<dyn Price>>' },
    {
      t: 'lab',
      id: 'swap',
      title: 'Another one in its place',
      ask: {
        q: 'A variable of type Box<dyn Speak> holds a Dog. Then it is given a Cat. What is printed?',
        options: ['woof, then meow', 'woof, then woof', 'The compiler refuses it: a Cat is no Dog'],
        miss: ['', 'The new Box brings its own table along.', 'The type is not Dog. It is "some type that can speak".'],
        answer: 0,
        why: 'The old Box is dropped, with the Dog in it. From then on, the table is the one for Cat.',
      },
    },
    { t: 'breakit', id: 'first', title: 'A dog and a cat', say: 'It should print woof and meow.' },
    { t: 'arrange', id: 'total', title: 'Add up the basket', goal: 'total adds up everything that has a price. It prints 35.' },
    {
      t: 'make',
      id: 'dearest',
      title: 'The dearest thing',
      task: 'Write `dearest`: it gets the basket and gives back the name of the item with the highest price. No two prices are equal.',
      tests: [
        { input: 'tea 2\nbook 300\npen 15\n', output: 'book\n' },
        { input: 'pen 15\ntea 9\nbook 100\n', output: 'tea\n' },
        { input: 'pen 99\nbook 10\n', output: 'pen\n' },
      ],
      hints: ['Remember the best item so far, not only its price.', '`let mut best = &all[0];` is a reference to a Box.', 'In the loop: `if x.price() > best.price() { best = x; }`. At the end, `best.name()`.'],
      slips: [
        { id: 'cheap', out: ['pen\n', 'pen\n', 'book\n'], say: 'This is the cheapest one. The comparison is the wrong way round.' },
        { id: 'end', out: ['pen\n', 'book\n', 'book\n'], say: 'You always get the last item. Compare the prices.' },
      ],
    },
    { t: 'check', ids: ['dyn-li-why', 'dyn-li-ref', 'dyn-li-new'] },
    {
      t: 'deeper',
      title: 'Which pointer around it?',
      blocks: [
        {
          t: 'md',
          md: `A \`dyn Price\` has no size of its own, so it always stands behind a pointer:

- \`&dyn Price\`: only look at it, somebody else owns it.
- \`&mut dyn Price\`: borrowed, to change it.
- \`Box<dyn Price>\`: own it.
- \`Rc<dyn Price>\` or \`Arc<dyn Price>\`: several owners.

A function that only looks should take \`&dyn Price\`. Then it works with a Box too: \`f(&*b)\` or \`f(b.as_ref())\`.

\`Box<dyn Error>\` is such an object. That is why ? can put every kind of error into it.

Read more: *The Rust Programming Language*, [Using trait objects](https://doc.rust-lang.org/book/ch18-02-trait-objects.html). *Programming Rust* (2e), chapter 11, "Which to use". [Dynamically sized types](https://doc.rust-lang.org/reference/dynamically-sized-types.html).`,
        },
      ],
    },
  ],
}

const choice: Page = {
  id: 'choice',
  title: 'Generic, enum or dyn?',
  summary: 'Two questions decide between the three.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-dyn-choice' },
    { t: 'syntax', id: 'three', title: 'The same function, three times' },
    {
      t: 'lab',
      id: 'both',
      title: 'Two ways to call it',
      ask: {
        q: 'one is generic and many takes &dyn. Both get a Dog, then a Cat. How many copies of the two are in the program?',
        options: ['1 of one, 1 of many', '2 of one, 2 of many', '2 of one, 1 of many'],
        miss: ['A generic is built once per type.', 'many has no T, so there is nothing to fill in.', ''],
        answer: 2,
        why: 'The generic is copied for Dog and for Cat. The one with dyn looks into the table instead.',
      },
    },
    { t: 'breakit', id: 'impl', title: 'Dog or cat', say: 'It should print meow.' },
    {
      t: 'make',
      id: 'rule',
      title: 'Which discount?',
      task: 'The input has a rule and a price. `half` halves it, `minus` takes 20 off (but never goes below 0), and any other word leaves it. Finish `find`.',
      tests: [
        { input: 'half 90\nminus 90\nnone 90\n', output: '45\n70\n90\n' },
        { input: 'minus 15\nhalf 7\n', output: '0\n3\n' },
        { input: 'gift 8\n', output: '8\n' },
      ],
      hints: ['find gives back a `Box<dyn Rule>`. So each arm may hold another type.', '`match name { "half" => Box::new(Half), … }`', 'In Minus: `(p - 20).max(0)`.'],
      slips: [
        { id: 'below', out: ['45\n70\n90\n', '-5\n3\n', '8\n'], say: 'With a price of 15, you would pay money to the customer. Stop at 0.' },
        { id: 'other', out: ['45\n70\n70\n', '0\n3\n', '0\n'], say: 'An unknown word should leave the price as it is.' },
      ],
    },
    { t: 'check', ids: ['dyn-ch-known', 'dyn-ch-open', 'dyn-ch-impl'] },
    {
      t: 'deeper',
      title: 'What do real programs take?',
      blocks: [
        {
          t: 'md',
          md: `Begin with a generic or an enum. Both are checked fully by the compiler, and neither needs the heap. Take dyn when the set of types is open, or when copies make the program too large.

- **serde** reads JSON into any struct with generics: one type, known at the call.
- **serde_json::Value** is an enum: JSON has exactly six kinds of values.
- **Bevy** and other programs with plug-ins keep \`Box<dyn …>\`: they cannot know who writes one.

\`impl Speak\` as a return type is not dyn. It means: one type, which I do not want to name. So both arms of an if have to give the same one.

Read more: [Generics or trait objects?](https://doc.rust-lang.org/book/ch18-02-trait-objects.html#trait-objects-perform-dynamic-dispatch). [serde_json::Value](https://docs.rs/serde_json/latest/serde_json/enum.Value.html). *Programming Rust* (2e), chapter 11, "Which to use". *Rust for Rustaceans*, chapter 2.`,
        },
      ],
    },
  ],
}

const steps: Page = {
  id: 'steps',
  title: 'Functions as values',
  summary: 'Box<dyn Fn> keeps closures, and not every trait can be dyn.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-dyn-steps' },
    { t: 'syntax', id: 'fn', title: 'Box<dyn Fn(i32) -> i32>' },
    {
      t: 'lab',
      id: 'captured',
      title: 'What does it remember?',
      ask: {
        q: 'times(3) gives back a closure that multiplies by 3. Then times(10) is called. What does the first one give for 5?',
        options: ['50', '15', 'The compiler refuses it: n is gone after the call'],
        miss: ['Each closure has an n of its own.', '', 'move takes n along into the closure.'],
        answer: 1,
        why: 'A closure is like a small struct with the captured values in it. This one holds 3.',
      },
    },
    { t: 'breakit', id: 'clone', title: 'A dog in a box', say: 'It should print woof.' },
    { t: 'arrange', id: 'adder', title: 'Make me a function', goal: 'adder gives back a function that adds n. It prints 12.' },
    {
      t: 'make',
      id: 'pipe',
      title: 'Build the steps',
      task: 'The first word is a number, the others are steps: `+3`, `*2` or `-1`. Turn each into a closure, and let the number go through them from left to right.',
      tests: [
        { input: '5 +3 *2 -1\n', output: '15\n' },
        { input: '1 *10 +5\n', output: '15\n' },
        { input: '7 -9\n', output: '-2\n' },
      ],
      hints: ['`make` gets one word. `word.split_at(1)` gives the sign and the rest.', 'In each arm: `Box::new(move |x| x + n)`. move takes n along.', 'In main: `for f in &steps { x = f(x); }`'],
      slips: [
        { id: 'back', out: ['11\n', '60\n', '-2\n'], say: 'The steps run from right to left. The first one in the list comes first.' },
        { id: 'fresh', out: ['4\n', '6\n', '-2\n'], say: 'Each step begins with the first number again. It has to take what the one before gave back.' },
      ],
    },
    { t: 'check', ids: ['dyn-st-type', 'dyn-st-move', 'dyn-st-compat'] },
    {
      t: 'deeper',
      title: 'Which traits can be dyn?',
      blocks: [
        {
          t: 'md',
          md: `The table needs one address per method, and must work without knowing the type. So these do not fit into it:

- methods with a \`<T>\` of their own: there would be endlessly many of them
- methods that give back \`Self\`, such as \`clone\`: how large is the result?
- functions without \`self\`: there is no value with a table

A trait without these is *dyn compatible* (earlier: *object safe*). If only one method is in the way, put \`where Self: Sized\` behind it. Then it is left out of the table.

There are three traits for closures: \`Fn\` may be called often, \`FnMut\` changes what it has captured, and \`FnOnce\` gives it away and can run only once.

Read more: [Dyn compatibility](https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility). *The Rust Programming Language*, [Returning closures](https://doc.rust-lang.org/book/ch20-04-advanced-functions-and-closures.html). *Programming Rust* (2e), chapter 14. *Rust for Rustaceans*, chapter 2, "Object safety".`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [table, list, choice, steps]
