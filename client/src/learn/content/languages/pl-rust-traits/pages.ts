import type { Page } from '@/learn/types'

/* Traits: the shared words. The Rust is in in/rust.ts. */

const define: Page = {
  id: 'define',
  title: 'One call, two answers',
  summary: 'A trait promises methods, an impl keeps the promise.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-tra-define' },
    { t: 'syntax', id: 'promise', title: 'The promise, and who keeps it' },
    {
      t: 'lab',
      id: 'i32',
      title: 'A new method for i32',
      ask: {
        q: 'Double is implemented for i32. What does 5.double().double() give?',
        options: ['20', '10', 'The compiler refuses it: i32 is not ours'],
        miss: ['', 'The second call works on what the first gave back.', 'The trait is ours, and that is enough.'],
        answer: 0,
        why: 'You may give your own trait to any type, also to one that you did not write.',
      },
    },
    { t: 'breakit', id: 'missing', title: 'The price of a pen', say: 'It should print 15.' },
    {
      t: 'make',
      id: 'bill',
      title: 'Two rules, one bill',
      task: 'Implement `Price` for both types. A cup of tea costs 10. A book costs 50, and 1 more for every full 10 pages. main adds up.',
      tests: [
        { input: 'tea 2\nbook 300\n', output: '100\n' },
        { input: 'tea 1\n', output: '10\n' },
        { input: 'book 95\n', output: '59\n' },
      ],
      hints: ['`self.0` is the number in `Tea(i32)`.', 'In the impl for Tea: `self.0 * 10`.', 'In the impl for Book: `50 + self.0 / 10`. The division drops the rest.'],
      slips: [
        { id: 'base', out: ['50\n', '10\n', '9\n'], say: 'Only the pages are counted. Every book costs 50 to begin with.' },
        { id: 'each', out: ['370\n', '10\n', '145\n'], say: 'You count every single page. It is 1 for each full 10.' },
      ],
    },
    { t: 'check', ids: ['tra-de-what', 'tra-de-orphan', 'tra-de-use'] },
    {
      t: 'deeper',
      title: 'Who may implement what?',
      blocks: [
        {
          t: 'md',
          md: `The trait or the type has to be from your own crate. This is the **orphan rule**. Otherwise two libraries could both say how a Vec is printed, and nobody could use them together.

If both are foreign, wrap the type: \`struct Names(Vec<String>);\` is yours, and may have any trait. It costs nothing while the program runs.

A trait looks like an interface in Java or Go. The difference: the impl stands apart from the type, and can be added later.

Read more: *The Rust Programming Language*, [Traits](https://doc.rust-lang.org/book/ch10-02-traits.html). [Orphan rules](https://doc.rust-lang.org/reference/items/implementations.html#orphan-rules). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 11. Gjengset, *Rust for Rustaceans*, chapter 2.`,
        },
      ],
    },
  ],
}

const defaults: Page = {
  id: 'default',
  title: 'A method for free',
  summary: 'A trait can bring methods that are ready to use.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-tra-default' },
    { t: 'syntax', id: 'body', title: 'With a body, or without' },
    {
      t: 'lab',
      id: 'through',
      title: 'Whose number is used?',
      ask: {
        q: 'twice is ready-made, and calls self.n(). A has n = 1, B has n = 5. What do the two print?',
        options: ['2 2', '2 10', '1 5'],
        miss: ['self.n() is looked up in the type itself, each time.', '', 'twice doubles it.'],
        answer: 1,
        why: 'The code of twice is the same for both, but self.n() goes to the n of each type.',
      },
    },
    { t: 'breakit', id: 'typo', title: 'A greeting of its own', say: 'It should print BEEP.' },
    { t: 'arrange', id: 'impl', title: 'Only what differs', goal: 'Cat says its own sound, and takes loud from the trait. It prints MEOW.' },
    {
      t: 'make',
      id: 'frame',
      title: 'A frame for everyone',
      task: 'Give the trait a ready-made `framed`: a line of `=`, the text, and a line of `=` again. The lines have as many signs as the text has **letters**.',
      tests: [
        { input: 'tea\n42\n', output: '===\ntea\n===\n==\n42\n==\n' },
        { input: '₹5\n', output: '==\n₹5\n==\n' },
        { input: 'a\n', output: '=\na\n=\n' },
      ],
      hints: ['Inside the trait, `self.text()` gives the text, whatever the type is.', '`"=".repeat(n)` makes a line, and `chars().count()` counts letters.', '`format!("{line}\\n{text}\\n{line}")`'],
      slips: [
        { id: 'bytes', out: ['===\ntea\n===\n==\n42\n==\n', '====\n₹5\n====\n', '=\na\n=\n'], say: 'The line is too long for ₹5. len counts bytes, and ₹ has three.' },
        { id: 'open', out: ['===\ntea\n==\n42\n', '==\n₹5\n', '=\na\n'], say: 'The frame is open below. The line comes after the text as well.' },
      ],
    },
    { t: 'check', ids: ['tra-df-need', 'tra-df-call', 'tra-df-change'] },
    {
      t: 'deeper',
      title: 'Few must, many may',
      blocks: [
        {
          t: 'md',
          md: `Good traits ask for little and give much. \`Iterator\` asks for \`next\` and gives about 75 methods. \`Read\` asks for \`read\` and gives \`read_to_string\`. \`PartialEq\` asks for \`eq\` and gives \`ne\`.

You may replace a ready-made method if you can do it faster. The library does that itself: \`count\` on a slice does not walk through it.

A trait can also ask for another one: \`trait Greet: Display\` means that whoever greets must be printable too, and \`hello\` may use that. The word for it is *supertrait*.

Read more: *The Rust Programming Language*, [Default implementations](https://doc.rust-lang.org/book/ch10-02-traits.html#default-implementations). *Programming Rust* (2e), chapter 11, "Default methods". *Rust for Rustaceans*, chapter 3.`,
        },
      ],
    },
  ],
}

const derive: Page = {
  id: 'derive',
  title: 'Written for you',
  summary: 'derive compares, copies and prints field by field.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-tra-derive' },
    { t: 'syntax', id: 'list', title: 'What can be derived' },
    {
      t: 'lab',
      id: 'sort',
      title: 'Who is first?',
      ask: {
        q: 'Person has the fields age and name, in this order. The list is sorted. Who comes first?',
        options: ['Asha, by the alphabet', 'Om, as before', 'Zoya, who is 9'],
        miss: ['name is only the second field.', 'sort does change the order.', ''],
        answer: 2,
        why: 'The first field decides: 9 is the smallest age. The name counts only if two ages are equal.',
      },
    },
    { t: 'breakit', id: 'equal', title: 'The same point?', say: 'It should print true.' },
    {
      t: 'make',
      id: 'newest',
      title: 'The newest version',
      task: 'The input has versions such as `1.10.0`. Print the newest one. Let `derive` write the comparison.',
      tests: [
        { input: '1.4.2 1.10.0\n', output: '1.10.0\n' },
        { input: '2.0.1 1.9.9 2.0.0\n', output: '2.0.1\n' },
        { input: '0.9.0\n', output: '0.9.0\n' },
      ],
      hints: ['`#[derive(PartialEq, Eq, PartialOrd, Ord)]` goes above the struct.', 'Now `all.iter().max()` knows what "largest" means.', 'The order of the fields is major, minor, patch, so nothing has to be changed there.'],
      slips: [
        { id: 'text', out: ['1.4.2\n', '2.0.1\n', '0.9.0\n'], say: 'You compared texts, and there 4 comes after 1. Versions are numbers.' },
        { id: 'turned', out: ['1.4.2\n', '1.9.9\n', '0.9.0\n'], say: 'The patch decides here. The weightiest field has to stand first in the struct.' },
      ],
    },
    { t: 'check', ids: ['tra-dr-copy', 'tra-dr-order', 'tra-dr-eq'] },
    {
      t: 'deeper',
      title: 'What does each of them do?',
      blocks: [
        {
          t: 'md',
          md: `| derive | gives you | needs |
|---|---|---|
| \`Debug\` | \`{:?}\` | Debug in all fields |
| \`Clone\` | \`.clone()\` | Clone in all fields |
| \`Copy\` | copied instead of moved | Clone, and only Copy fields |
| \`PartialEq\`, \`Eq\` | \`==\` | the same; Eq not with \`f64\` |
| \`PartialOrd\`, \`Ord\` | \`<\`, \`sort\`, \`max\` | PartialEq and Eq |
| \`Hash\` | key of a HashMap | Eq |
| \`Default\` | \`T::default()\` | Default in all fields |

There is no derive for \`Display\`: only you know how it should look for people.

If you write \`PartialEq\` by hand, write \`Hash\` by hand too. Equal values must have equal hashes.

Read more: *The Rust Programming Language*, [Derivable traits](https://doc.rust-lang.org/book/appendix-03-derivable-traits.html). *Programming Rust* (2e), chapter 12. *Rust for Rustaceans*, chapter 3, "Common traits for types".`,
        },
      ],
    },
  ],
}

const std: Page = {
  id: 'std',
  title: 'Traits that Rust knows',
  summary: 'Implement one, and signs and loops work with your type.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-tra-std' },
    { t: 'syntax', id: 'signs', title: 'Which sign asks for which trait?' },
    {
      t: 'lab',
      id: 'from',
      title: 'You wrote From. What about into?',
      ask: {
        q: 'Only From<Meter> for Cm is written. What does let c: Cm = Meter(2).into() do?',
        options: ['The compiler refuses it: into is not there', 'c holds 200', 'c holds 2'],
        miss: ['The library adds it: who has From gets into as a gift.', '', 'The rule in from multiplies by 100.'],
        answer: 1,
        why: 'into calls your from. That is why you write only From, never Into.',
      },
    },
    { t: 'breakit', id: 'print', title: 'Print the money', say: 'It should print 12 rupees.' },
    { t: 'arrange', id: 'next', title: 'A countdown', goal: 'next counts down to 1, and then says None. It prints [3, 2, 1].' },
    {
      t: 'make',
      id: 'money',
      title: 'Rupees and paise',
      task: 'Each line has rupees and paise. Implement `Add` and `Display`, so that main can add them up with + and print `₹14.25`.',
      tests: [
        { input: '10 50\n3 75\n', output: '₹14.25\n' },
        { input: '1 5\n0 0\n', output: '₹1.05\n' },
        { input: '0 99\n0 2\n0 99\n', output: '₹2.00\n' },
      ],
      hints: ['Turn both into paise first: `r * 100 + p`.', 'After adding, take it apart: `all / 100` and `all % 100`.', 'In Display: `write!(f, "₹{}.{:02}", self.r, self.p)`.'],
      slips: [
        { id: 'carry', out: ['₹13.125\n', '₹1.05\n', '₹0.200\n'], say: '100 paise are a rupee. After adding, something has to be carried over.' },
        { id: 'thin', out: ['₹14.25\n', '₹1.5\n', '₹2.0\n'], say: '1 rupee and 5 paise is 1.05, not 1.5. Two digits: {:02}.' },
      ],
    },
    { t: 'check', ids: ['tra-st-plus', 'tra-st-show', 'tra-st-iter'] },
    {
      t: 'deeper',
      title: 'Signs are method calls',
      blocks: [
        {
          t: 'md',
          md: `\`a + b\` is \`Add::add(a, b)\`, \`a == b\` is \`PartialEq::eq(&a, &b)\`, \`v[i]\` is \`*Index::index(&v, i)\`, \`for x in v\` begins with \`IntoIterator::into_iter(v)\`, and \`?\` turns errors with \`From\`.

So + takes its two values. For types that are not Copy, implement \`Add\` for \`&T\` as well, so that \`&a + &b\` leaves both alone.

New signs cannot be invented, and you should not surprise anyone: + on a type should mean something that people would call adding.

Read more: [std::ops](https://doc.rust-lang.org/std/ops/). [Display](https://doc.rust-lang.org/std/fmt/trait.Display.html). *Programming Rust* (2e), chapters 12 and 13. [Rust API Guidelines](https://rust-lang.github.io/api-guidelines/interoperability.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [define, defaults, derive, std]
