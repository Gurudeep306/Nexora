import type { Page } from '@/learn/types'

/* Box, Rc and RefCell: the shared words. The Rust is in in/rust.ts. */

const box: Page = {
  id: 'box',
  title: 'Box: one step away',
  summary: 'A Box is a pointer that owns a value on the heap.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-ptr-box' },
    { t: 'syntax', id: 'box', title: 'Into the box, and out of it' },
    {
      t: 'lab',
      id: 'size',
      title: 'How large is a Box?',
      ask: {
        q: 'big has 100 numbers of 4 bytes. How many bytes has big, and how many has a Box with big in it?',
        options: ['400 and 400', '400 and 8', '100 and 8'],
        miss: ['The numbers are not in the Box itself. It only leads to them.', '', 'Each i32 has 4 bytes.'],
        answer: 1,
        why: 'A Box is one pointer: 8 bytes. So moving it is quick, however much is in it.',
      },
    },
    { t: 'breakit', id: 'endless', title: 'A list of two', say: 'It should print 1.' },
    { t: 'arrange', id: 'build', title: 'Build the list', goal: 'The loop puts 3, then 2, then 1 in front. It prints 6.' },
    {
      t: 'make',
      id: 'sum',
      title: 'Add up the list',
      task: 'Finish `sum`: it adds up all numbers in the list. The list is built from the input.',
      tests: [
        { input: '4 8 1\n', output: '13\n' },
        { input: '5\n', output: '5\n' },
        { input: '-2 2 7\n', output: '7\n' },
      ],
      hints: ['An empty list has the sum 0.', 'Otherwise it is x plus the sum of the rest.', '`rest` is a &Box<List>, and `rest.sum()` just works.'],
      slips: [
        { id: 'one', out: ['4\n', '5\n', '-2\n'], say: 'Only the first number counts. The rest has a sum of its own.' },
        { id: 'count', out: ['3\n', '1\n', '3\n'], say: 'This is how many there are. Add x each time, not 1.' },
      ],
    },
    { t: 'check', ids: ['ptr-bo-when', 'ptr-bo-free', 'ptr-bo-star'] },
    {
      t: 'deeper',
      title: 'What makes a pointer smart?',
      blocks: [
        {
          t: 'md',
          md: `A smart pointer is a struct with two traits:

- \`Deref\`: \`*b\` gives the value. The dot does it by itself, so \`b.len()\` works on a \`Box<String>\`.
- \`Drop\`: at the end it frees what it owns.

String and Vec are of this kind as well.

\`Option<Box<T>>\` is as large as \`Box<T>\`: a Box is never null, so null can stand for None. Many real lists are written as \`Option<Box<Node>>\`.

In practice a \`Vec\` is nearly always faster than a linked list, because its values lie side by side. Boxes are for trees and other shapes that branch.

Read more: *The Rust Programming Language*, [Using Box](https://doc.rust-lang.org/book/ch15-01-box.html). [Learning Rust With Entirely Too Many Linked Lists](https://rust-unofficial.github.io/too-many-lists/). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapters 4 and 13. Gjengset, *Rust for Rustaceans*, chapter 1.`,
        },
      ],
    },
  ],
}

const rc: Page = {
  id: 'rc',
  title: 'Rc: several owners',
  summary: 'It counts its owners, and the last one frees the value.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-ptr-rc' },
    { t: 'syntax', id: 'rc', title: 'Share, count, let go' },
    {
      t: 'lab',
      id: 'count',
      title: 'How many owners?',
      ask: {
        q: 'a is an Rc. In a block, b becomes a second one. What is the count in the block, and after it?',
        options: ['2, then 2', '1, then 1', '2, then 1'],
        miss: ['b ends with the block.', 'b counts as an owner as well.', ''],
        answer: 2,
        why: 'At the closing brace b is dropped, and the count goes down by one.',
      },
    },
    { t: 'breakit', id: 'home', title: 'Two boats, one harbour', say: 'It should print Goa Goa.' },
    {
      t: 'make',
      id: 'share',
      title: 'A song for n phones',
      task: 'Write `share`: it gives back n more pointers to the same song. main prints how many owners there are, and how many pointers it got.',
      tests: [
        { input: 'goa 3\n', output: '4 3\n' },
        { input: 'pune 1\n', output: '2 1\n' },
        { input: 'delhi 0\n', output: '1 0\n' },
      ],
      hints: ['Begin with an empty Vec, and loop n times.', '`Rc::clone(song)` gives one more pointer.', 'Push each of them. main has one itself, so the count is n + 1.'],
      slips: [
        { id: 'copy', out: ['1 3\n', '1 1\n', '1 0\n'], say: 'The song still has one owner. You have copied the text n times instead of sharing it.' },
        { id: 'less', out: ['3 2\n', '1 0\n', '1 0\n'], say: 'One is missing. The pointer in main does not belong to the n.' },
      ],
    },
    { t: 'check', ids: ['ptr-rc-clone', 'ptr-rc-read', 'ptr-rc-box'] },
    {
      t: 'deeper',
      title: 'What does counting cost?',
      blocks: [
        {
          t: 'md',
          md: `The two counts, strong and weak, lie beside the value on the heap. A clone adds 1 to a number: very little, but not nothing.

- **Swift** counts all its objects this way, and **Python** too. There it happens behind your back. In Rust you see it in the type.
- \`Rc\` is only for one thread. Two threads could change the count at the same moment and lose one. For threads there is \`Arc\`, with a count that is safe and a little slower. The compiler refuses the wrong one.

Write \`Rc::clone(&a)\` rather than \`a.clone()\`: then readers see that nothing large is copied.

Read more: *The Rust Programming Language*, [Rc](https://doc.rust-lang.org/book/ch15-04-rc.html). [std::rc](https://doc.rust-lang.org/std/rc/). *Programming Rust* (2e), chapter 4, "Rc and Arc: shared ownership". *Rust for Rustaceans*, chapter 1.`,
        },
      ],
    },
  ],
}

const refcell: Page = {
  id: 'refcell',
  title: 'RefCell: change what is shared',
  summary: 'The borrowing rule, checked while the program runs.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-ptr-refcell' },
    { t: 'syntax', id: 'both', title: 'Rc around, RefCell inside' },
    {
      t: 'lab',
      id: 'through',
      title: 'Through the other one',
      ask: {
        q: 'a and b share one RefCell with a list of 1 number. b pushes another one. How long is the list, seen from a?',
        options: ['2', '1', 'The compiler refuses it: b is not mut'],
        miss: ['', 'There is only one list. Both lead to it.', 'borrow_mut needs only a &. That is what RefCell is for.'],
        answer: 0,
        why: 'This is called interior mutability: changed from inside, though the pointer is shared.',
      },
    },
    { t: 'breakit', id: 'twice', title: 'Read and add', say: 'It should print 3.' },
    { t: 'arrange', id: 'scope', title: 'Leave before the next one comes', goal: 'A block ends the writing before the length is read. It prints 3.' },
    {
      t: 'make',
      id: 'account',
      title: 'One account for two',
      task: 'om and asha share an account. Finish `pair`, which makes both of them, and `pay`, which adds n. After each line, main prints what om sees and what asha sees.',
      tests: [
        { input: 'om 50\nasha -20\n', output: '50 50\n30 30\n' },
        { input: 'asha 5\nasha 5\nom 1\n', output: '5 5\n10 10\n11 11\n' },
        { input: 'om 7\n', output: '7 7\n' },
      ],
      hints: ['Make the RefCell once: `let acc = Rc::new(RefCell::new(0));`', 'One user gets `Rc::clone(&acc)`, the other gets `acc`.', 'In pay: `*self.acc.borrow_mut() += n;`'],
      slips: [
        { id: 'own', out: ['50 0\n50 -20\n', '0 5\n0 10\n1 10\n', '7 0\n'], say: 'Each has an account of their own. Make one, and clone the Rc.' },
        { id: 'set', out: ['50 50\n-20 -20\n', '5 5\n5 5\n1 1\n', '7 7\n'], say: 'The new amount takes the place of the old one. Add it: +=.' },
      ],
    },
    { t: 'check', ids: ['ptr-ce-when', 'ptr-ce-try', 'ptr-ce-cell'] },
    {
      t: 'deeper',
      title: 'When is it the right thing?',
      blocks: [
        {
          t: 'md',
          md: `Rarely, and that is fine. If you see \`Rc<RefCell<…>>\` everywhere, ask first whether one owner could keep all the values in a Vec, and the others only their numbers.

It fits well where something has to change behind a \`&\`: a cache, a counter, a list of messages in a test.

- \`Cell<T>\` is for small Copy values. It hands out no references, only \`get\` and \`set\`, and so it never panics.
- \`Mutex<T>\` is the same for threads. There, the second one waits instead of panicking.
- \`try_borrow_mut\` gives a Result instead of a panic.

Keep borrows short: \`x.borrow_mut().push(1);\` ends at the semicolon.

Read more: *The Rust Programming Language*, [RefCell](https://doc.rust-lang.org/book/ch15-05-interior-mutability.html). [std::cell](https://doc.rust-lang.org/std/cell/). *Programming Rust* (2e), chapter 9, "Interior mutability". *Rust for Rustaceans*, chapter 1.`,
        },
      ],
    },
  ],
}

const weak: Page = {
  id: 'weak',
  title: 'Weak: know, but not own',
  summary: 'A pointer that does not count breaks the circle.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-ptr-weak' },
    { t: 'syntax', id: 'weak', title: 'downgrade and upgrade' },
    {
      t: 'lab',
      id: 'counts',
      title: 'Two counts',
      ask: {
        q: 'a is an Rc, b is another one, and w is a Weak made from a. What are the strong and the weak count?',
        options: ['3 and 0', '1 and 2', '2 and 1'],
        miss: ['w does not count as an owner.', 'b is a full owner, made with Rc::clone.', ''],
        answer: 2,
        why: 'Only the strong count decides when the value is freed.',
      },
    },
    { t: 'breakit', id: 'gone', title: 'Where was it?', say: 'It should print: the folder is gone.' },
    {
      t: 'make',
      id: 'path',
      title: 'The way up',
      task: 'Each folder knows the one above it through a Weak. Write `path`: the names from the top down to this one, with `/` between them.',
      tests: [
        { input: 'usr local bin\n', output: 'usr/local/bin\n' },
        { input: 'home om\n', output: 'home/om\n' },
        { input: 'tmp\n', output: 'tmp\n' },
      ],
      hints: ['`self.up.upgrade()` gives Some(folder above) or None.', 'None: this is the top, so its own name is the path.', '`Some(p) => format!("{}/{}", p.path(), self.name)`'],
      slips: [
        { id: 'back', out: ['bin/local/usr\n', 'om/home\n', 'tmp\n'], say: 'This is the way up. The path from above comes first, then the own name.' },
        { id: 'near', out: ['local/bin\n', 'home/om\n', 'tmp\n'], say: 'It goes up only one step. The folder above has a path of its own.' },
      ],
    },
    { t: 'check', ids: ['ptr-we-up', 'ptr-we-tree', 'ptr-we-pick'] },
    {
      t: 'deeper',
      title: 'Is a leak not forbidden?',
      blocks: [
        {
          t: 'md',
          md: `No. Rust promises that you never use freed memory. It does not promise that everything is freed: \`std::mem::forget\` and \`Box::leak\` are safe functions.

Languages with a garbage collector find such circles: Java, Go and JavaScript look for what can still be reached. Python counts as Rc does, and has a collector for the circles on top.

Another way for trees and graphs: keep all nodes in one \`Vec\`, and let them name each other by their number. No Rc, no RefCell, and everything goes at once at the end. Many real programs do it like that.

Read more: *The Rust Programming Language*, [Reference cycles](https://doc.rust-lang.org/book/ch15-06-reference-cycles.html). [std::rc::Weak](https://doc.rust-lang.org/std/rc/struct.Weak.html). *Programming Rust* (2e), chapter 4. *Rust for Rustaceans*, chapter 1.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [box, rc, refcell, weak]
