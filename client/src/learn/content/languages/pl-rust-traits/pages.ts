import type { Page } from '@/learn/types'

/* Traits: the shared words. The Rust is in in/rust.ts. */

const define: Page = {
  id: 'define',
  title: 'One call, two answers',
  summary: 'A trait promises methods, an impl keeps the promise.',
  blocks: [
    {
      t: 'start',
      title: 'One question for tea and books',
      scene: 'The till asks each thing the same: what do you cost? Tea counts cups, a book counts pages. The till doesn’t care how.',
      before: 'One function for each type, `price_tea` and `price_book`, and an `if` that picks the right one.',
      trouble: 'Each new thing in the shop changes the till. Soon the `if` is longer than all the rest.',
      idea: 'A **trait** is a promise: whoever has it can answer `price()`. Each type keeps the promise in **its own way**.',
      like: [
        ['question', '“What do you cost?”', '`trait Price`'],
        ['cup', 'Tea: cups times 10', '`impl Price for Tea`'],
        ['book', 'Book: 50, and more for the pages', '`impl Price for Book`'],
      ],
      terms: [
        ['Trait', 'A list of methods that a type promises to have.'],
        ['`impl … for …`', 'The block in which a type keeps the promise.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-tra-story-till', caption: 'The till asks the same question each time. The things do the working out.' },
    {
      t: 'reason',
      steps: [
        ['What does the till really need?', 'A price. How many cups or pages there are, it need not know.'],
        ['Who can work out the price?', 'The thing itself. Tea knows its cups, the book knows its pages.'],
        ['What must all of them have in common then?', 'Only that they can answer this one question. Inside they may look quite different.'],
        ['How can the till be sure of an answer?', 'They have to promise it beforehand. Whoever hasn’t promised doesn’t get into the shop.'],
        ['What changes when a pen comes along?', 'The pen makes the promise and says how it keeps it. The till stays as it is.'],
        ['What is such a promise called?', 'A **trait**. And `impl Price for Pen` is how the pen keeps it.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-tra-define' },
    { t: 'syntax', id: 'promise', title: 'The promise, and who keeps it' },
    {
      t: 'recipe',
      title: 'How to write a trait',
      steps: [
        ['Find the question that is the same for all.', 'It becomes the method of the trait.'],
        ['Write only its signature, with a `;` at the end.', 'How it is answered differs for each type.'],
        ['Write an `impl` for each type.', 'There you have the fields to work with.'],
        ['Call it with a dot: `t.price()`.', 'The type of t decides which impl runs.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other sizes, step by step',
      goal: '3 cups and a book with 120 pages: who works out which price?',
      algo: 'pl-rust-tra-define',
      input: { c: '3', p: '120' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How far does it get?',
          ask: 'A bike always goes 40 km, a scooter 50 km per litre. What is the trait? What are the answers with 3 litres?',
          work: ['The question: `fn range(&self) -> i32;`', 'Bike answers 40, whatever happens.', 'Scooter answers `self.litres * 50`.'],
          answer: '40 and 150. One question, two ways to the answer.',
        },
        {
          title: 'Forgotten',
          ask: 'Pen has no `impl Price`. You call `pen.price()`. What happens, and when?',
          work: ['The compiler looks for a price that belongs to Pen.', 'There is none: `no method named price found`.', 'The program isn’t built.'],
          answer: 'It is refused at once, at your desk, not at the till.',
        },
        {
          title: 'Nothing but the basics',
          ask: 'One cup and the thinnest book, 10 pages. What do they cost together?',
          algo: 'pl-rust-tra-define',
          input: { c: '1', p: '10' },
          answer: '61: 10 for the tea, and 50 + 1 for the book.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Printing', '`Display` is a trait: a type with it can stand in `{}`.'],
        ['Comparing and sorting', '`Ord` makes `sort` work.'],
        ['Types you didn’t write', 'You can give even `i32` a trait of your own.'],
      ],
      avoid: [
        'There’s only one type. A normal method is enough.',
      ],
    },
    { t: 'breakit', id: 'missing', title: 'The price of a pen', say: 'It should print 15.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling the method without bringing the trait in.', '`no method named \'price\' found`, in another file', 'Write `use shop::Price;`. The help line says so.'],
        ['Giving someone else’s trait to someone else’s type.', '`only traits defined in the current crate can be implemented` …', 'Wrap the type in a struct of your own.'],
      ],
      points: [
        'The trait says what, the impl says how.',
        'The type before the dot decides which impl runs.',
        'A new type needs a new impl, and no change elsewhere.',
      ],
    },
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
    {
      t: 'start',
      title: 'The usual answer is already there',
      scene: 'A greeting card comes with “Hi, …” printed on it. Most people only write the name. If you want, you cross it out and write your own.',
      before: 'Each type writes the same helper again, copied from the last one.',
      trouble: 'Ten copies. You correct one, and nine stay wrong.',
      idea: 'A trait can bring **finished methods**, built on the ones a type must write. Take them as they are, or replace them.',
      like: [
        ['form', 'The printed greeting', 'a default method'],
        ['pencil', 'You write only the name', 'the required method'],
        ['swap', 'Or your own words', 'your own `hello` in the impl'],
      ],
      terms: [
        ['Default method', 'A method with a body inside the trait. A type gets it without writing anything.'],
        ['Required method', 'One without a body. Every type must write it.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-tra-story-cards', caption: 'Most people write only their name. Who crosses out the printed line?' },
    {
      t: 'reason',
      steps: [
        ['What is the same on nearly every card?', 'The greeting. Only the name is different.'],
        ['What must each person write, then?', 'The name. Nobody else can know it.'],
        ['And the greeting?', 'It can be printed, if it says: “Hi, and here comes the name”. It leans on what the person writes.'],
        ['What if somebody wants another greeting?', 'They cross it out. The printed one is an offer, not an order.'],
        ['Where does it stand, so that a correction reaches everyone?', 'In one place: with the promise, not with each person.'],
        ['What are the two kinds called?', 'What everyone writes is a **required method**. What comes printed is a **default method**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-tra-default' },
    { t: 'syntax', id: 'body', title: 'With a body, or without' },
    {
      t: 'recipe',
      title: 'How to divide the work',
      steps: [
        ['Ask what truly differs from type to type.', 'Only that becomes a required method.'],
        ['Build the rest on it, with a body in the trait.', 'It works for each type, since it calls the required one.'],
        ['In the impl, write what is required.', 'The others come along by themselves.'],
        ['Is the usual answer wrong for one type? Write it there again.', 'The type’s own version counts.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another name, step by step',
      goal: 'Zoya only has a name. Where does her greeting come from?',
      algo: 'pl-rust-tra-default',
      input: { n: 'Zoya' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Is it empty?',
          ask: 'A trait asks for `len()`. How can it give `is_empty()` for free?',
          work: ['Empty means: the length is 0.', '`fn is_empty(&self) -> bool { self.len() == 0 }` needs only what is promised.'],
          answer: 'With a body in the trait. Every type that has `len` gets it.',
        },
        {
          title: 'Written or taken?',
          ask: 'Shape asks for `area()`, and brings `describe()`, which says "area 12". Square writes both, Circle only `area`. Whose describe runs?',
          work: ['Square has its own, and that one wins.', 'Circle has none, so the one from the trait runs.', 'That one calls the `area` of Circle.'],
          answer: 'Its own for Square, the ready-made one for Circle, with the right area.',
        },
        {
          title: 'A very short name',
          ask: 'The name is just A. Does the ready-made greeting still work?',
          algo: 'pl-rust-tra-default',
          input: { n: 'A' },
          answer: 'Yes. It takes whatever `name` gives, and asks nothing else.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Iterator', 'You write `next`, and get `map`, `filter`, `sum` and dozens more.'],
        ['Read and Write', 'You write one or two methods, and get helpers such as `read_to_string`.'],
        ['Growing later', 'A new method with a body breaks nobody’s code.'],
      ],
      avoid: [
        'No sensible usual answer exists. Then leave the body out, so everyone has to think.',
      ],
    },
    { t: 'breakit', id: 'typo', title: 'A greeting of its own', say: 'It should print BEEP.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading a field in the default method: `self.name`.', '`no field \'name\' on type \'&Self\'`', 'A trait knows only methods. Ask with `self.name()`.'],
        ['Two defaults that call each other.', 'The program never ends, then breaks off.', 'One of them has to be written by the type. Say so in the comment.'],
      ],
      points: [
        'Required: few. Default: the rest.',
        'A default can only use what the trait promises.',
        'The type’s own version wins.',
      ],
    },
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
    {
      t: 'start',
      title: 'Which version is newer?',
      scene: 'Is 1.10.0 newer than 1.4.2? You look at the first number: equal. Then at the second: 10 is more than 4. Done.',
      before: 'You write the comparison by hand, field by field.',
      trouble: 'Later a field is added. Nobody thinks of the comparison, and two different things count as equal.',
      idea: 'Going field by field is so regular that the compiler can **write it for you**: `#[derive(…)]`.',
      like: [
        ['list', 'The fields, in order', 'the fields of the struct'],
        ['stamp', '“Do the usual thing”', '`derive`'],
        ['scale', 'The first difference decides', '`a < b`'],
      ],
      terms: [
        ['Derive', 'To have the compiler write an impl from the fields.'],
        ['`PartialEq`, `PartialOrd`', 'The traits behind `==` and `<`.'],
        ['`Debug`', 'The trait behind `{:?}`: prints a value for the programmer.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['How do I compare two versions by hand?', 'I start at the first number. If it differs, I am done. If not, I take the next.'],
        ['What do I need to know about versions for that?', 'Nothing, except the order of the fields. The weightiest stands first.'],
        ['Would it be different for a date, or a name?', 'No. Year, month, day. Last name, first name. Always the same walk.'],
        ['When is a job right for a machine?', 'When there is nothing to decide. This one follows from the list of fields.'],
        ['What do I gain when a field is added later?', 'The walk is made anew from the new list. Nobody can forget the new field.'],
        ['How do I ask for it?', 'With one line above the struct: **`#[derive(PartialEq, PartialOrd)]`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-tra-derive' },
    { t: 'syntax', id: 'list', title: 'What can be derived' },
    {
      t: 'recipe',
      title: 'How to use derive',
      steps: [
        ['Write `#[derive(…)]` on the line above the type.', 'It belongs to the type that follows.'],
        ['Name what you need: `Debug`, `Clone`, `PartialEq`.', 'Nothing is there unless you ask for it.'],
        ['Put the most important field first.', 'Comparing starts there, and the first difference decides.'],
        ['Is one field not to count? Write the impl yourself.', 'derive always takes all of them.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two other versions, step by step',
      goal: '2.0.5 and 2.0.1: at which field is it decided?',
      algo: 'pl-rust-tra-derive',
      input: { a: '2.0.5', b: '2.0.1' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Dates in the wrong order',
          ask: '`struct Date { day, month, year }` with a derived `<`. Is 3 May 2026 before 20 January 2026?',
          work: ['The first field is the day: 3 is less than 20.', 'That decides. Month and year are never looked at.'],
          answer: 'It says yes, which is wrong. Write year, month, day.',
        },
        {
          title: 'Equal, with one difference',
          ask: 'Two pens: red and 5 mm, red and 6 mm. What do `==` and `!=` say with a derived `PartialEq`?',
          work: ['The colour is equal, so go on.', 'The width differs.'],
          answer: 'Not equal. All fields must agree for `==`; one difference is enough for `!=`.',
        },
        {
          title: 'No difference at all',
          ask: '3.1.4 against 3.1.4: how many fields are looked at?',
          algo: 'pl-rust-tra-derive',
          input: { a: '3.1.4', b: '3.1.4' },
          answer: 'All three. Only at the end is it certain that they are equal.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Debug on nearly every type', 'Then you can look at values with `{:?}`.'],
        ['Keys of a map', '`Hash`, `Eq` and `PartialEq` together make a type fit as a key.'],
        ['Tests', '`assert_eq!` needs `PartialEq` and `Debug`.'],
      ],
      avoid: [
        'Two orders are equal when their numbers are, whatever else is in them. That you write yourself.',
      ],
    },
    { t: 'breakit', id: 'equal', title: 'The same point?', say: 'It should print true.' },
    {
      t: 'recap',
      mistakes: [
        ['Deriving `Copy` for a struct with a `String`.', '`the trait \'Copy\' cannot be implemented for this type`', 'Take only `Clone`.'],
        ['Name first, age second, and expecting an order by age.', 'They are sorted by name.', 'The order of the fields is the order of comparing.'],
      ],
      points: [
        'derive writes what is regular.',
        'Fields are compared from top to bottom.',
        'Every field needs the trait too.',
      ],
    },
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
| \`Hash\` | key of a HashMap, together with Eq | Hash in all fields |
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
    {
      t: 'start',
      title: 'The plug fits every socket',
      scene: 'You buy a lamp from any maker, and it fits your socket. Both keep to the same agreement. Neither knows the other.',
      before: 'Your own types stand outside: no `+`, no `{}`, no `for`.',
      trouble: 'You write `add_money(a, b)` and `print_money(m)`, and every library needs its own names for the same thing.',
      idea: 'Rust’s signs and loops are **traits too**. Keep the promise once, and `+`, `{}` and `for` work with your type.',
      like: [
        ['plug', 'The agreed shape', '`Iterator`, `Display`, `Add`'],
        ['bulb', 'Your lamp', 'your own type'],
        ['house', 'Everything with a socket', '`for`, `sum`, `println!`'],
      ],
      terms: [
        ['Associated type', 'A type that an impl fixes, such as `type Item = i32`.'],
        ['Operator', 'A sign such as `+`. Behind it stands a trait, here `Add`.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['Why does `+` work with 2 and 3?', 'Because somebody has written down what `+` means for whole numbers.'],
        ['Could I write it down for money?', 'Rust doesn’t know rupees and paise. But I know how two amounts are added.'],
        ['What must I give, so that `+` finds me?', 'A method with the agreed name, taking and giving the agreed things. No more than that.'],
        ['And for a `for` loop?', 'It only ever asks “the next one, please”. If my type can answer that, it can stand in a loop.'],
        ['What do I get for one small method?', 'Whatever others have built on the same agreement: `sum`, `map`, `filter`, long before my type existed.'],
        ['So what are these agreements?', 'Ordinary **traits**, in the library: `Add`, `Display`, `Iterator`, `From`.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-tra-std' },
    { t: 'syntax', id: 'signs', title: 'Which sign asks for which trait?' },
    {
      t: 'recipe',
      title: 'How to fit in',
      steps: [
        ['Look up which trait stands behind the sign or the loop.', 'The error message usually names it.'],
        ['Fill in its types, such as `Item` or `Output`.', 'They say what comes out.'],
        ['Write the required method.', 'One is often enough: `next`, `fmt`, `add`.'],
        ['Use it as if it were built in.', '`d.sum()` comes free with `next`.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another start, step by step',
      goal: 'Count down from 2, and add it up with sum.',
      algo: 'pl-rust-tra-std',
      input: { n: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Show it to people',
          ask: 'A time has h = 9 and m = 5. You want `println!("{t}")` to print 09:05. What do you write?',
          work: ['`{}` asks for the trait `Display`.', 'Its method writes into f: `write!(f, "{:02}:{:02}", self.h, self.m)`', '`:02` means two places, filled with zeros.'],
          answer: '`impl fmt::Display for Time`. After that, `to_string()` works as well.',
        },
        {
          title: 'Which trait is asked?',
          ask: 'What stands behind `a == b`, `a + b`, `for x in a` and `"5".parse::<T>()`?',
          work: ['Equal: `PartialEq`. Plus: `Add`.', 'The loop: `IntoIterator`, which every `Iterator` has.', 'Reading from a text: `FromStr`.'],
          answer: 'Four traits. You can keep each of them for your own type.',
        },
        {
          title: 'From one',
          ask: 'The countdown starts at 1. How often does sum ask, and what comes out?',
          algo: 'pl-rust-tra-std',
          input: { n: '1' },
          answer: 'Twice: once for the 1, once for `None`. The sum is 1.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Money, time, distance', 'With `Add`, two durations can be added: `a + b`.'],
        ['Texts for people', 'With `Display` you also get `to_string()`.'],
        ['Changing the type', 'With `From<Meter> for Cm` you get `into()` as well.'],
      ],
      avoid: [
        '`+` for something that isn’t adding. Whoever reads it would guess wrong.',
      ],
    },
    { t: 'breakit', id: 'print', title: 'Print the money', say: 'It should print 12 rupees.' },
    {
      t: 'recap',
      mistakes: [
        ['Looking for `into` and writing `impl Into`.', 'It works, but only in one direction.', 'Write `From`. `into` then comes by itself.'],
        ['Never reaching None in `next`.', '`sum` never comes to an end.', 'Count something down, and give back `None` at the end.'],
      ],
      points: [
        'Behind signs and loops stand traits.',
        'One required method often brings many others.',
        '`Display` for people, `Debug` for programmers.',
      ],
    },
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
