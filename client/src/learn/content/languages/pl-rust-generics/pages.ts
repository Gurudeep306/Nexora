import type { Page } from '@/learn/types'

/* Generics: the shared words. The Rust is in in/rust.ts. */

const one: Page = {
  id: 'one',
  title: 'One function for many types',
  summary: 'T stands for a type that is filled in later.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-gen-one' },
    { t: 'syntax', id: 'fn', title: 'A function with a T' },
    {
      t: 'lab',
      id: 'size',
      title: 'How large is a T?',
      ask: {
        q: 'size tells how many bytes its T has. It gets a u8 and an i64. What is printed?',
        options: ['8 8', '1 8', 'The compiler refuses it: T cannot be both'],
        miss: ['A u8 has 8 bits. That is one byte.', '', 'T is chosen anew for each call.'],
        answer: 1,
        why: 'There are two copies of size, one with T = u8 and one with T = i64.',
      },
    },
    { t: 'breakit', id: 'bound', title: 'The larger of two', say: 'It should print 8.' },
    { t: 'arrange', id: 'largest', title: 'The largest of anything', goal: 'It works for numbers and for letters, and prints 9 z.' },
    {
      t: 'make',
      id: 'unique',
      title: 'Each only once',
      task: 'Write `unique`: every value once, in the order in which it first appears. main calls it with numbers for line 1, and with words for line 2.',
      tests: [
        { input: '3 1 3 2 1\nb a b\n', output: '3 1 2\nb a\n' },
        { input: '1 1 2\nx x\n', output: '1 2\nx\n' },
        { input: '7\ntea milk tea sugar milk\n', output: '7\ntea milk sugar\n' },
      ],
      hints: ['Begin with an empty Vec<T>, and go through v with a for loop.', '`out.contains(x)` tells whether a value is there already. It needs PartialEq.', 'If not: `out.push(x.clone())`. That needs Clone.'],
      slips: [
        { id: 'near', out: ['3 1 3 2 1\nb a b\n', '1 2\nx\n', '7\ntea milk tea sugar milk\n'], say: 'Only neighbours are compared. Look through everything you have kept so far.' },
        { id: 'late', out: ['3 2 1\na b\n', '1 2\nx\n', '7\ntea sugar milk\n'], say: 'The last one of each is kept. The first one should stay.' },
      ],
    },
    { t: 'check', ids: ['gen-on-when', 'gen-on-turbo', 'gen-on-cost'] },
    {
      t: 'deeper',
      title: 'Nothing left to decide',
      blocks: [
        {
          t: 'md',
          md: `Building a copy per type is called **monomorphization**. While the program runs, T is gone: there is \`largest::<i32>\` and \`largest::<char>\`, and each call goes straight to one of them.

- Good: as fast as if written by hand, and each copy can be improved for its type.
- The price: longer builds and a larger program. If that hurts, a trait object keeps one copy for all.
- Java does the opposite: one copy, and the types are erased. So a list of numbers there holds objects.

If the compiler cannot guess T, say it: \`"7".parse::<i32>()\`. People call \`::<>\` the *turbofish*.

Read more: *The Rust Programming Language*, [Generic data types](https://doc.rust-lang.org/book/ch10-01-syntax.html). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 11. Gjengset, *Rust for Rustaceans*, chapter 2, "Compilation and dispatch".`,
        },
      ],
    },
  ],
}

const bounds: Page = {
  id: 'bounds',
  title: 'What T must be able to do',
  summary: 'A bound names the traits that a type has to have.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-gen-bounds' },
    { t: 'syntax', id: 'ways', title: 'Three ways to write it' },
    {
      t: 'lab',
      id: 'own',
      title: 'The larger one',
      ask: {
        q: 'larger is called with 10 and 9, then with the texts "10" and "9". What is printed?',
        options: ['10 10', '9 9', '10 9'],
        miss: ['Texts are compared letter by letter, and 9 comes after 1.', 'The first call has numbers.', ''],
        answer: 2,
        why: 'The bound asks for PartialOrd. How a type compares is up to the type.',
      },
    },
    { t: 'breakit', id: 'out', title: 'The largest number', say: 'It should print 8.' },
    {
      t: 'make',
      id: 'ends',
      title: 'Smallest and largest',
      task: 'Write `ends`, which gives the smallest and the largest value as a pair. Line 1 has whole numbers, line 2 has numbers with a point.',
      tests: [
        { input: '4 9 2\n1.5 0.5\n', output: '2 9\n0.5 1.5\n' },
        { input: '7\n2.5 2.5 3.5\n', output: '7 7\n2.5 3.5\n' },
        { input: '3 8 5 6\n4.5\n', output: '3 8\n4.5 4.5\n' },
      ],
      hints: ['Begin with `let mut lo = v[0];` and the same for `hi`.', 'Go through with `for &x in v`.', '`if x < lo { lo = x; }`, and the other way round for hi. At the end: `(lo, hi)`.'],
      slips: [
        { id: 'turned', out: ['9 2\n1.5 0.5\n', '7 7\n3.5 2.5\n', '8 3\n4.5 4.5\n'], say: 'The two are swapped. The smallest comes first.' },
        { id: 'edge', out: ['4 2\n1.5 0.5\n', '7 7\n2.5 3.5\n', '3 6\n4.5 4.5\n'], say: 'These are the first and the last value, not the smallest and the largest.' },
      ],
    },
    { t: 'check', ids: ['gen-bo-inside', 'gen-bo-where', 'gen-bo-many'] },
    {
      t: 'deeper',
      title: 'Why ask beforehand?',
      blocks: [
        {
          t: 'md',
          md: `In C++ a template is checked only when it is used, so an error may point deep into a library. Rust checks the function once, against the bounds alone. If it builds, it fits every type that keeps them.

Ask for as little as you need. \`PartialOrd + Copy\` shuts out String. With \`fn largest<T: PartialOrd>(v: &[T]) -> &T\` it is welcome too, since nothing is taken out.

For \`f64\` there is \`PartialOrd\` but no \`Ord\`: NaN is neither smaller nor larger than anything. That is why \`v.iter().max()\` does not work for floats, and \`f64::total_cmp\` exists.

Read more: *The Rust Programming Language*, [Trait bounds](https://doc.rust-lang.org/book/ch10-02-traits.html#trait-bound-syntax). *Programming Rust* (2e), chapter 11, "Reverse-engineering bounds". *Rust for Rustaceans*, chapter 2, "Trait bounds".`,
        },
      ],
    },
  ],
}

const struct: Page = {
  id: 'struct',
  title: 'A struct for any type',
  summary: 'Stack<T> holds numbers here and letters there.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-gen-struct' },
    { t: 'syntax', id: 'stack', title: 'T in the struct, and in the impl' },
    {
      t: 'lab',
      id: 'swap',
      title: 'Two types at once',
      ask: {
        q: 'Pair<A, B> has a method swap. What does Pair(1, "a").swap().0 give?',
        options: ['a', '1', 'The compiler refuses it: .0 is a number'],
        miss: ['', 'The two have changed places.', 'swap gives back a Pair<B, A>, so .0 is a text now.'],
        answer: 0,
        why: 'The type changes along: from Pair<i32, &str> to Pair<&str, i32>.',
      },
    },
    { t: 'breakit', id: 'mixed', title: 'Two on the stack', say: 'It should print 2.' },
    { t: 'arrange', id: 'pop', title: 'push and pop', goal: 'It works for any T, and prints Some("b") Some(1).' },
    {
      t: 'make',
      id: 'history',
      title: 'Undo',
      task: 'Finish `History<T>`: set keeps the old value, undo goes back by one. If there is nothing to undo, the value stays. main prints the value after each word.',
      tests: [
        { input: '5 8 undo\n', output: '5 8 5\n' },
        { input: '1 2 3 undo undo\n', output: '1 2 3 2 1\n' },
        { input: 'red undo blue undo undo\n', output: 'red red blue red red\n' },
      ],
      hints: ['In set: `std::mem::replace(&mut self.now, x)` puts x in, and gives you the old value.', 'Push that old value onto `self.old`.', 'In undo: `if let Some(x) = self.old.pop() { self.now = x; }`'],
      slips: [
        { id: 'stays', out: ['5 8 8\n', '1 2 3 3 3\n', 'red red blue blue blue\n'], say: 'undo changes nothing. Has set kept the old value, and does undo take it back?' },
        { id: 'first', out: ['5 8 5\n', '1 2 3 1 1\n', 'red red blue red red\n'], say: 'undo goes all the way back to the first value. It should be one step.' },
      ],
    },
    { t: 'check', ids: ['gen-st-impl', 'gen-st-only', 'gen-st-known'] },
    {
      t: 'deeper',
      title: 'You have used them all along',
      blocks: [
        {
          t: 'md',
          md: `\`Vec<T>\`, \`Option<T>\`, \`Result<T, E>\` and \`HashMap<K, V>\` are ordinary generic types. Nothing in the language is special about them.

An impl may be for some T only: methods in \`impl<T: Display> Stack<T>\` are there for printable things, and those in \`impl Stack<i32>\` only for numbers. Put the bound on the impl that needs it, not on the struct. Otherwise it has to be repeated everywhere.

A trait may be given to all types at once: \`impl<T: Display> ToString for T\` is why everything that prints has \`to_string\`. This is a *blanket implementation*.

Read more: *The Rust Programming Language*, [In method definitions](https://doc.rust-lang.org/book/ch10-01-syntax.html#in-method-definitions). *Programming Rust* (2e), chapter 9, "Generic structs". *Rust for Rustaceans*, chapter 2.`,
        },
      ],
    },
  ],
}

const number: Page = {
  id: 'number',
  title: 'A number in the type',
  summary: 'const N makes the size part of the type.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-gen-number' },
    { t: 'syntax', id: 'const', title: 'const N: usize' },
    {
      t: 'lab',
      id: 'len',
      title: 'How many are there?',
      ask: {
        q: 'len gives back its N. It gets [1, 2, 3], then an array of five letters. What is printed?',
        options: ['0 0', 'The compiler refuses it: N was never given', '3 5'],
        miss: ['N is not a variable that begins at 0.', 'The compiler reads it off the array.', ''],
        answer: 2,
        why: 'The length is part of the type of an array, so N is known before the program runs.',
      },
    },
    { t: 'breakit', id: 'four', title: 'The sum of four', say: 'It should print 10.' },
    {
      t: 'make',
      id: 'last',
      title: 'The last N',
      task: 'Finish `push`, so that `Last<N>` always holds the last N numbers. main prints the sum of the last 3 and of the last 2.',
      tests: [
        { input: '4 8 1 6 9\n', output: '16 15\n' },
        { input: '5\n', output: '5 5\n' },
        { input: '1 2 3 4\n', output: '9 7\n' },
      ],
      hints: ['`self.at` is the cell for the next number. After writing, it has to go on by one.', 'After the last cell comes cell 0 again.', '`self.at = (self.at + 1) % N;`'],
      slips: [
        { id: 'one', out: ['9 9\n', '5 5\n', '4 4\n'], say: 'Every number lands in the same cell. Move at on after writing.' },
        { id: 'all', out: ['28 28\n', '5 5\n', '10 10\n'], say: 'This is the sum of all of them. The oldest one has to give way.' },
      ],
    },
    { t: 'check', ids: ['gen-nu-type', 'gen-nu-run', 'gen-nu-vec'] },
    {
      t: 'deeper',
      title: 'Two kinds of blanks',
      blocks: [
        {
          t: 'md',
          md: `The library can treat arrays of all lengths alike since const generics came with Rust 1.51 in 2021. Before that, many traits worked only up to a length of 32.

A type may also be fixed **by the impl**, not by the caller. That is an *associated type*, as in Iterator:

- \`trait Iterator { type Item; … }\`: each type has one kind of items.
- \`trait From<A> { … }\`: a type can have many of them, one for each A.

So the question is: can there be more than one for the same type? If not, take an associated type, and callers have less to write.

Read more: [Const generics](https://doc.rust-lang.org/reference/items/generics.html#const-generics). *The Rust Programming Language*, [Associated types](https://doc.rust-lang.org/book/ch20-02-advanced-traits.html). *Programming Rust* (2e), chapter 11. *Rust for Rustaceans*, chapter 2, "Generic traits".`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [one, bounds, struct, number]
