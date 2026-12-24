import type { Page } from '@/learn/types'

/* Structs and impl: the shared words. The Rust is in in/rust.ts. */

const method: Page = {
  id: 'method',
  title: 'What is self?',
  summary: 'A method gets the value before the dot as self.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-sct-method' },
    { t: 'syntax', id: 'parts', title: 'Fields here, methods there' },
    {
      t: 'lab',
      id: 'rest',
      title: 'Everything else as in r',
      ask: {
        q: 'big takes a new w, and the rest from r. What are the two areas?',
        options: ['30 6', '30 30', '20 6'],
        miss: ['', 'r is not changed. big is a value of its own.', 'The h comes from r, and that is 3.'],
        answer: 0,
        why: '..r fills in all fields that you did not write. Here that is only h.',
      },
    },
    { t: 'breakit', id: 'noself', title: 'The area of a room', say: 'It should print 12.' },
    { t: 'arrange', id: 'grow', title: 'Wider, then higher', goal: 'grow makes w larger by that much, and h twice as large as the new w. It prints 5 10.' },
    {
      t: 'make',
      id: 'fits',
      title: 'Does it fit in?',
      task: 'Write the method `fits`: does this sheet fit into the other one? It may be **turned round**. Equal sides fit.',
      tests: [
        { input: '3 4 5 4\n', output: 'yes\n' },
        { input: '5 2 3 6\n', output: 'yes\n' },
        { input: '4 4 3 9\n', output: 'no\n' },
      ],
      hints: ['As it lies: `self.w <= other.w && self.h <= other.h`.', 'Turned round, w and h of **one** of them change places.', 'Either of the two is enough: join them with `||`.'],
      slips: [
        { id: 'stiff', out: ['yes\n', 'no\n', 'no\n'], say: 'You try it only as it lies. A sheet of 5 by 2 can be turned to 2 by 5.' },
        { id: 'wrong-way', out: ['no\n', 'no\n', 'no\n'], say: 'You ask whether the other one fits into this one.' },
      ],
    },
    { t: 'check', ids: ['sct-me-colon', 'sct-me-sugar', 'sct-me-init'] },
    {
      t: 'deeper',
      title: 'The dot does some work',
      blocks: [
        {
          t: 'md',
          md: `\`r.area()\` is short for \`Rect::area(&r)\`. The dot looks at what the method wants, and adds the \`&\` or \`&mut\` for you. It also follows arrows: with \`let p = &r;\`, \`p.area()\` works just as well.

\`self\` in the signature is short too: \`&self\` means \`self: &Self\`, and \`Self\` is the type that the impl is for.

A struct is as large as its fields, plus a little room so that each one lies at a good address. There is no header and no hidden arrow. The compiler may put the fields in another order to save room.

Read more: *The Rust Programming Language*, [Method syntax](https://doc.rust-lang.org/book/ch05-03-method-syntax.html). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 9. Gjengset, *Rust for Rustaceans*, chapter 2.`,
        },
      ],
    },
  ],
}

const selves: Page = {
  id: 'selves',
  title: 'Look, change, or take',
  summary: '&self, &mut self and self say what a method needs.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-sct-selves' },
    { t: 'syntax', id: 'three', title: 'Three promises' },
    {
      t: 'lab',
      id: 'builder',
      title: 'Taken and handed on',
      ask: {
        q: 'Each method takes the pen, changes it, and hands it back. What is printed?',
        options: ['black 1', 'red 1', 'red 3'],
        miss: ['Each call hands on a changed pen.', 'The second call changes the pen it gets from the first.', ''],
        answer: 2,
        why: 'The pen moves through the chain, and both changes are in it at the end.',
      },
    },
    { t: 'breakit', id: 'counter', title: 'Count the steps', say: 'It should print 5.' },
    {
      t: 'make',
      id: 'purse',
      title: 'Never below zero',
      task: 'Write `take`. If there is enough in the purse, it takes n out and says true. If not, it changes nothing and says false.',
      tests: [
        { input: 'add 10\ntake 15\ntake 4\n', output: 'no\n6\n' },
        { input: 'add 5\ntake 5\n', output: '0\n' },
        { input: 'take 1\n', output: 'no\n0\n' },
      ],
      hints: ['The purse changes, so it has to be `&mut self`.', 'Look first: `if n > self.coins { return false; }`.', 'Then `self.coins -= n;`, and true at the end.'],
      slips: [
        { id: 'debt', out: ['no\nno\n-9\n', '0\n', 'no\n-1\n'], say: 'It said no, but the coins were taken all the same. Check before you change.' },
        { id: 'edge', out: ['no\n6\n', 'no\n5\n', 'no\n0\n'], say: 'To take all that is there is allowed. Look at what happens when both are equal.' },
      ],
    },
    { t: 'check', ids: ['sct-se-which', 'sct-se-mut', 'sct-se-twice'] },
    {
      t: 'deeper',
      title: 'Which self do I write?',
      blocks: [
        {
          t: 'md',
          md: `Start with \`&self\`. If the compiler says that you cannot change a field, ask whether you should, and then take \`&mut self\`.

\`self\` is for methods after which the old value makes no sense: \`send\`, \`finish\`, \`into_…\`. The library follows a pattern: \`as_…\` lends, \`to_…\` copies, \`into_…\` takes.

The chain in the lab is called a **builder**. It helps when a type has many settings with a usual value: set only those you care about.

Read more: [Rust API Guidelines, naming](https://rust-lang.github.io/api-guidelines/naming.html). *Programming Rust* (2e), chapter 9, "Defining methods with impl". *Rust for Rustaceans*, chapter 3.`,
        },
      ],
    },
  ],
}

const door: Page = {
  id: 'door',
  title: 'Only through one door',
  summary: 'Private fields and a new that checks.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-sct-door' },
    { t: 'syntax', id: 'new', title: 'new, and what is private' },
    {
      t: 'lab',
      id: 'cap',
      title: 'Up and down again',
      ask: {
        q: 'The score is 90. First 20 are added, then 50 taken off. What is left?',
        options: ['60', '50', '100'],
        miss: ['Between the two, the score never was 110.', '', 'It was 100 only for a moment.'],
        answer: 1,
        why: 'add stops at 100, so the second step starts from there.',
      },
    },
    { t: 'breakit', id: 'private', title: 'Fifty more', say: 'It should print 150.' },
    {
      t: 'make',
      id: 'clock',
      title: 'A clock that is never wrong',
      task: 'Each line is `h m plus`. `new` gives None for a time that does not exist: print `bad`. `add` moves on by some minutes, over midnight too. Print it as `09:05`.',
      tests: [
        { input: '23 50 20\n25 0 5\n', output: '00:10\nbad\n' },
        { input: '9 5 0\n', output: '09:05\n' },
        { input: '12 60 1\n0 0 1500\n', output: 'bad\n01:00\n' },
      ],
      hints: ['In new: `(h < 24 && m < 60).then_some(Clock { h, m })`.', 'Turn it all into minutes: `h * 60 + m + plus`, and take the rest of 24 * 60.', '`{:02}` prints a number with two digits.'],
      slips: [
        { id: 'late', out: ['24:10\nbad\n', '09:05\n', 'bad\n25:00\n'], say: 'After 23:59 comes 00:00. Take the rest when you divide by a whole day.' },
        { id: 'thin', out: ['0:10\nbad\n', '9:5\n', 'bad\n1:0\n'], say: 'The time is right. A clock shows two digits each: {:02}.' },
      ],
    },
    { t: 'check', ids: ['sct-do-why', 'sct-do-where', 'sct-do-new'] },
    {
      t: 'deeper',
      title: 'Private means: in this module',
      blocks: [
        {
          t: 'md',
          md: `Without \`pub\`, a field can be used in its own module and those inside it, not only by the methods of its type. In a small file with everything in one place, nothing is private. That is why the example puts the type into a \`mod\`.

There is nothing special about the name \`new\`. It is a habit for "a function that makes one". If there are several ways, name them: \`Vec::with_capacity\`, \`String::from\`. If making can fail, hand back an Option or a Result.

A value that must be right once it exists is called an **invariant**. Check at the door, and all methods can rely on it.

Read more: *The Rust Programming Language*, [Paths and pub](https://doc.rust-lang.org/book/ch07-03-paths-for-referring-to-an-item-in-the-module-tree.html). *Programming Rust* (2e), chapter 8. *Rust for Rustaceans*, chapter 3.`,
        },
      ],
    },
  ],
}

const drop: Page = {
  id: 'drop',
  title: 'The end of a value',
  summary: 'drop runs by itself, and the last one goes first.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-sct-drop' },
    { t: 'syntax', id: 'impl', title: 'What should happen at the end' },
    {
      t: 'lab',
      id: 'order',
      title: 'Who says goodbye first?',
      ask: {
        q: 'a and b are made in the inner block. What is the second line that comes out?',
        options: ['bye b', 'bye a', 'end'],
        miss: ['', 'b was made after a, so it goes before a.', 'end stands after the brace, where both are gone.'],
        answer: 0,
        why: 'First in, then b, then a at the closing brace, and only then end.',
      },
    },
    { t: 'breakit', id: 'call', title: 'Close it now', say: 'It should print bye tea, then end.' },
    { t: 'arrange', id: 'impl', title: 'Say goodbye', goal: 'A door that says when it closes. It prints open, then door 7 closes.' },
    {
      t: 'make',
      id: 'tags',
      title: 'Nothing stays open',
      task: 'Print `<name>` when a Tag is made, and `</name>` when it ends. Make a Tag for each word, and close the **last one first**.',
      tests: [
        { input: 'b i\n', output: '<b>\n<i>\n</i>\n</b>\n' },
        { input: 'p\n', output: '<p>\n</p>\n' },
        { input: 'a b c\n', output: '<a>\n<b>\n<c>\n</c>\n</b>\n</a>\n' },
      ],
      hints: ['`fn drop(&mut self) { println!("</{}>", self.0); }` in an `impl Drop for Tag<\'_>`.', 'Keep the tags in a Vec. A Vec drops its items from the first to the last.', 'So take them out from the end: `while open.pop().is_some() {}`.'],
      slips: [
        { id: 'first', out: ['<b>\n<i>\n</b>\n</i>\n', '<p>\n</p>\n', '<a>\n<b>\n<c>\n</a>\n</b>\n</c>\n'], say: 'A Vec ends its items from the front. Take them out at the back instead.' },
        { id: 'at-once', out: ['<b>\n</b>\n<i>\n</i>\n', '<p>\n</p>\n', '<a>\n</a>\n<b>\n</b>\n<c>\n</c>\n'], say: 'Each tag ends in the pass where it was made. Someone has to keep it.' },
      ],
    },
    { t: 'check', ids: ['sct-dr-move', 'sct-dr-under', 'sct-dr-fields'] },
    {
      t: 'deeper',
      title: 'Clean-up that cannot be left out',
      blocks: [
        {
          t: 'md',
          md: `\`File\` closes in its drop, \`MutexGuard\` unlocks, \`Box\` and \`Vec\` give their memory back. It works on every way out: at the end, with \`return\`, with \`?\`, and during a panic. C++ calls the idea **RAII**.

After your \`drop\` has run, the fields are dropped too, in the order in which they are written. You only add what they do not do themselves, and mostly that is nothing.

A type with Drop can not be Copy: two copies would close the same door twice.

Not guaranteed: \`std::mem::forget\`, \`process::exit\`, and values that own each other in a circle.

Read more: [Drop](https://doc.rust-lang.org/std/ops/trait.Drop.html) and [Destructors](https://doc.rust-lang.org/reference/destructors.html). *Programming Rust* (2e), chapter 13, "Drop". *Rust for Rustaceans*, chapter 1.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [method, selves, door, drop]
