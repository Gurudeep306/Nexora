import type { Page } from '@/learn/types'

/* Trait objects: the shared words. The Rust is in in/rust.ts. */

const table: Page = {
  id: 'table',
  title: 'Chosen while it runs',
  summary: 'dyn Speak: some type that can speak, known only later.',
  blocks: [
    {
      t: 'start',
      title: 'Whoever picks up the phone',
      scene: 'You call a taxi firm. You don’t know who will come. You know only that whoever comes can drive.',
      before: 'With `T`, the type is settled while compiling. But a user who picks dog or cat decides while the program runs.',
      trouble: 'One variable can’t be a Dog today and a Cat tomorrow. Their sizes differ too.',
      idea: '`&dyn Speak` is **some** type that can speak. Beside the arrow to the value lies a second one, to a **table** of its methods.',
      like: [
        ['phone', '“Someone who can drive”', '`&dyn Speak`'],
        ['person', 'Whoever comes', 'the value'],
        ['list', 'What this person can do', 'the table of methods'],
      ],
      terms: [
        ['`dyn`', 'Short for dynamic: decided while the program runs.'],
        ['Trait object', 'A value behind `dyn`. You know its trait, but no longer its type.'],
        ['Vtable', 'The table with the addresses of its methods, one for each type.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-dyn-story-taxi', caption: 'You say the same sentence each time. Who comes is decided only then.' },
    {
      t: 'reason',
      steps: [
        ['What do I know when I call for a taxi?', 'Someone will come who can drive. Not who, and not in which car.'],
        ['When is it decided?', 'When I call, not when I learned the number. In a program: while it runs, not while it compiles.'],
        ['Then how does the compiler know which method to call?', 'It doesn’t. It can only write: “look it up when it is time”.'],
        ['Where could that be looked up?', 'Beside the value. If each type has a list of where its methods are, one arrow to that list is enough.'],
        ['And how large is such a value?', 'That differs. But an arrow to it is always the same size, and so is the arrow to the list.'],
        ['So what do I hold in my hand?', 'Two arrows: to the value, and to the table of its type. That is **`&dyn Speak`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-dyn-table' },
    { t: 'syntax', id: 'ref', title: 'A reference to some type' },
    {
      t: 'recipe',
      title: 'What happens at a.speak()',
      steps: [
        ['Follow the second arrow, to the table.', 'It belongs to the type the value really has.'],
        ['Read the address of `speak` there.', 'It stands at the same place in each table.'],
        ['Jump to it, and hand over the first arrow as self.', 'So the method finds its value.'],
        ['Always write `dyn` behind a pointer: `&` or `Box`.', 'The pointer has a fixed size, whatever stands behind it.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three animals, step by step',
      goal: 'cat, dog, cat: which table is read each time?',
      algo: 'pl-rust-dyn-table',
      input: { s: 'cat dog cat' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'What may I ask?',
          ask: 'Dog also has a method `fetch()`, which isn’t in the trait. a is a `&dyn Speak` that leads to a Dog. Does `a.fetch()` work?',
          work: ['The table holds the methods of the trait Speak.', 'fetch isn’t one of them.', 'For the compiler, a is only “someone who can speak”.'],
          answer: 'No. Through `dyn` you see only the promise, not the type behind it.',
        },
        {
          title: 'Write it anywhere',
          ask: '`fn report(out: &mut dyn Write)` writes a report. How do you test it without a file?',
          work: ['It asks only for something that can be written to.', 'A file can do that, the screen can, and so can a `Vec<u8>`.'],
          answer: 'Pass it a `Vec<u8>`, and look at what is in it afterwards.',
        },
        {
          title: 'The same one twice',
          ask: 'dog and dog. Is there one table or two?',
          algo: 'pl-rust-dyn-table',
          input: { s: 'dog dog' },
          answer: 'One. The table belongs to the type, and both arrows lead to it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Choosing at run time', 'A setting or a button decides which one is used.'],
        ['Output that can go anywhere', '`&mut dyn Write` can be the screen, a file or a list in memory.'],
        ['Any error', '`Box<dyn Error>` holds whichever one comes.'],
      ],
      avoid: [
        'The type is known while you write. A generic function needs no table.',
      ],
    },
    { t: 'breakit', id: 'bare', title: 'Let it speak', say: 'It should print woof.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling a method that only Dog has.', '`no method named \'fetch\' found`', 'Behind dyn you see only the trait. Put the method into it.'],
        ['Fearing that each call is slow.', 'You make the code harder for nothing.', 'It costs two short reads. It matters only in very hot loops.'],
      ],
      points: [
        'Two arrows: one to the value, one to the table.',
        'The value decides which method runs, not the variable.',
        '`dyn` always stands behind a pointer.',
      ],
    },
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
    {
      t: 'start',
      title: 'Tea, a book and a pen in one basket',
      scene: 'In your basket lie tea, a book and a pen. The till adds up all prices, and doesn’t sort them by kind first.',
      before: '`Vec<T>` holds one type. So: one list of teas, one of books, one of pens.',
      trouble: 'Three loops for one sum, the order is lost, and each new kind needs a new list.',
      idea: 'Put each thing into a **Box**. All boxes are the same size, and on each stands only: has a price.',
      like: [
        ['cart', 'The basket', '`Vec<Box<dyn Price>>`'],
        ['parcel', 'Every thing in an equal box', '`Box::new`'],
        ['tag', '“Has a price”', '`dyn Price`'],
      ],
      terms: [
        ['`Box`', 'A pointer that owns its value on the heap.'],
        ['Mixed list', 'A list whose items have different types behind the same trait.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does the till need from the things in the basket?', 'A price from each, in the order in which they lie there.'],
        ['Why can’t they lie in a list as they are?', 'The places of a list are all equally large. A tea and a book are not.'],
        ['How do I make different things equally large?', 'I don’t put the thing itself there, only where it is. All such notes are the same size.'],
        ['Who owns the things then?', 'The note should. When the basket is thrown away, everything in it goes too.'],
        ['What do I still know about them?', 'Only what I asked for: each has a price. That is enough for the till.'],
        ['What is that list called?', '**`Vec<Box<dyn Price>>`**: a list of boxes, and in each something with a price.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-dyn-list' },
    { t: 'syntax', id: 'vec', title: 'Vec<Box<dyn Price>>' },
    {
      t: 'recipe',
      title: 'How to build a mixed list',
      steps: [
        ['Find what they all can do.', 'That becomes the trait; more you won’t see later.'],
        ['Write the type of the list yourself.', 'Otherwise the compiler takes the type of the first item.'],
        ['Put each one in with `Box::new(…)`.', 'Boxes are equally large, so they fit side by side.'],
        ['Go through with `for x in &all`.', 'Each x answers in its own way.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another basket, step by step',
      goal: '1 cup and a book with 200 pages. What does the basket cost?',
      algo: 'pl-rust-dyn-list',
      input: { c: '1', p: '200' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'What moves in memory?',
          ask: 'A huge picture (5 MB) lies in a `Box<dyn Draw>`. The list of boxes is sorted. How much is moved?',
          work: ['Only the boxes change places.', 'Each has two arrows, 16 bytes.', 'The picture stays on the heap.'],
          answer: '16 bytes for each move, however large the picture is.',
        },
        {
          title: 'Someone brings a new kind',
          ask: 'A friend wants to put a `Sweet` into your basket. What do they write, and what do you change?',
          work: ['They write `impl Price for Sweet`.', 'Then `all.push(Box::new(Sweet))` works.', 'Your loop asks each box for its price, as before.'],
          answer: 'Nothing changes on your side. The trait is all that the two of you share.',
        },
        {
          title: 'The largest basket',
          ask: '9 cups, and a book with 990 pages. Does the loop need another line?',
          algo: 'pl-rust-dyn-list',
          input: { c: '9', p: '990' },
          answer: 'No. It asks for the price and adds up: 90 and 149, so 239.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Drawings', 'Circles, lines and texts in one list, each draws itself.'],
        ['Extensions', 'Others can add their own type, without touching your code.'],
        ['Lists of tasks', 'Each one can `run()`, whatever it does.'],
      ],
      avoid: [
        'You know all the kinds, and they’re few. An enum in a `Vec` needs no box.',
      ],
    },
    { t: 'breakit', id: 'first', title: 'A dog and a cat', say: 'It should print woof and meow.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking one out with `let x = all[0];`.', '`cannot move out of index of \'Vec<Box<dyn Price>>\'`', 'The list owns it. Look at it with `&all[0]`.'],
        ['Wanting to know later whether it was a tea.', 'There is no field for it.', 'Ask through the trait, or use an enum if you need the kind.'],
      ],
      points: [
        'Different types, one trait, equal boxes.',
        'Write down the type of the list.',
        'New kinds fit in without a change.',
      ],
    },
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
    {
      t: 'start',
      title: 'Made to measure, or one size for all?',
      scene: 'You need trousers: made to measure, one of the sizes S, M, L, or stretch trousers that fit anyone. Each is right for someone.',
      before: 'People learn one of the three ways and use it everywhere.',
      trouble: 'With `dyn` you lose the type, with an enum nobody else can add a kind, and with `T` a mixed list isn’t possible.',
      idea: '**Two questions** decide: Do different kinds lie in one list? And may others add kinds?',
      like: [
        ['ruler', 'Made to measure', 'generic, `<T: Speak>`'],
        ['ordered', 'A fixed set of sizes', 'an `enum`'],
        ['umbrella', 'Fits anyone', '`Box<dyn Speak>`'],
      ],
      terms: [
        ['Static', 'Settled while compiling. No table, but one version for each type.'],
        ['Dynamic', 'Settled while running, through the table.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What do all three ways have in common?', 'One piece of code works for several types. They differ in **when** the type is known, and by whom.'],
        ['What do I ask first?', 'Do different kinds lie side by side, in one list or one variable?'],
        ['If not?', 'Then each place has one type, and it is known while compiling. Nothing has to be looked up.'],
        ['If they do: what do I ask next?', 'Do I know all the kinds, today and tomorrow? Or will others bring their own?'],
        ['What do I gain if I know them all?', 'I can list them. Then the compiler tells me about every place where a new kind is missing.'],
        ['So what is the answer?', 'One kind at a time: **generic**. Several, all known: **enum**. Open to others: **`dyn`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-dyn-choice' },
    { t: 'syntax', id: 'three', title: 'The same function, three times' },
    {
      t: 'recipe',
      title: 'How to decide',
      steps: [
        ['Is it one type at a time? Take a generic.', 'It’s the fastest, and nothing about the type gets lost.'],
        ['Different kinds together, all known to you? Take an enum.', '`match` reminds you of each case.'],
        ['May others add kinds later? Take `dyn`.', 'Only the trait has to be known.'],
        ['Unsure? Begin with the first that fits.', 'Changing it later is a small step.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another case, step by step',
      goal: 'Different kinds in one list, but nobody adds any. What is left?',
      algo: 'pl-rust-dyn-choice',
      input: { m: 'yes', n: 'no' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A chess program',
          ask: 'Six kinds of pieces on one board. Which way?',
          work: ['Different kinds side by side: so no plain generic.', 'Nobody will add a seventh kind.', 'Every rule needs an answer for each piece.'],
          answer: 'An enum. `match` reminds you of the knight.',
        },
        {
          title: 'Plugins for an editor',
          ask: 'Others write extensions, and the editor calls all of them when you save. Which way?',
          work: ['All in one list, and of different types.', 'The editor can’t know them: they are written later.'],
          answer: '`Vec<Box<dyn Plugin>>`. This is what `dyn` is for.',
        },
        {
          title: 'Neither the one nor the other',
          ask: 'One kind at a time, and nobody adds any. All three would work. Which do you take?',
          algo: 'pl-rust-dyn-choice',
          input: { m: 'no', n: 'no' },
          answer: 'The generic: the simplest, with the most direct call.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Generic', '`sort`, `max`, `Vec<T>`: one type for each call.'],
        ['Enum', 'JSON has six kinds of values, and `serde_json::Value` is an enum of them.'],
        ['dyn', 'A program with extensions that someone else writes.'],
      ],
      avoid: [
        'Don’t take `dyn` because it looks like classes in Java. Often a generic is simpler.',
      ],
    },
    { t: 'breakit', id: 'impl', title: 'Dog or cat', say: 'It should print meow.' },
    {
      t: 'recap',
      mistakes: [
        ['An enum, and a `_ =>` in every `match`.', 'A new kind falls in there, and nobody tells you.', 'Name each kind. Then the compiler shows every place that needs a line.'],
        ['An enum in a library that others should extend.', 'They can’t add a variant.', 'Offer a trait.'],
      ],
      points: [
        'One type at a time: generic.',
        'Several, all known: enum.',
        'Several, open to others: `dyn`.',
      ],
    },
    {
      t: 'make',
      id: 'rule',
      title: 'Which discount?',
      task: 'The input has a rule and a price. `half` halves it, `minus` takes 20 off (but never goes below 0), and any other word leaves it. All rules are known, so an enum fits: give it the missing kind, and an arm for it.',
      tests: [
        { input: 'half 90\nminus 90\nnone 90\n', output: '45\n70\n90\n' },
        { input: 'minus 15\nhalf 7\n', output: '0\n3\n' },
        { input: 'gift 8\n', output: '8\n' },
      ],
      hints: ['Add `Minus` to the enum. The compiler then shows the `match` that has no arm for it.', 'Its arm in pay: `Rule::Minus => (p - 20).max(0),`', 'In find: `"minus" => Rule::Minus,`, and `_` for the words that change nothing.'],
      slips: [
        { id: 'below', out: ['45\n70\n90\n', '-5\n3\n', '8\n'], say: 'With a price of 15, you would pay money to the customer. Stop at 0.' },
        { id: 'other', out: ['45\n70\n90\n', '0\n3\n', '0\n'], say: 'An unknown word should leave the price as it is.' },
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
    {
      t: 'start',
      title: 'A list of things to do',
      scene: 'A photo app remembers: brighter, then cut, then black and white. For the next photo it does the same steps, in the same order.',
      before: 'Each step gets a number, and a long `match` says what 1, 2 and 3 do.',
      trouble: 'Each new step changes the match. And where do “brighter by 3” and “brighter by 7” keep their numbers?',
      idea: 'A **function is a value** too. It can lie in a list, and a closure brings its own numbers along.',
      like: [
        ['list', 'The steps, in order', '`Vec<Box<dyn Fn(i32) -> i32>>`'],
        ['backpack', 'A step brings what it needs', 'the closure keeps n'],
        ['repeat', 'One after the other', '`x = f(x)`'],
      ],
      terms: [
        ['Closure', 'A function without a name, which can keep values from around it: `move |x| x + n`.'],
        ['`Fn(i32) -> i32`', 'The trait of everything you can call with one `i32` and that gives one back.'],
        ['Capture', 'A closure takes a value from around it along.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-dyn-story-photos', caption: 'The steps are written down once, and used for each photo.' },
    {
      t: 'reason',
      steps: [
        ['What does the app remember when I edit a photo?', 'Not the finished picture. What I **did**, in order.'],
        ['How do you write down “brighter by 3”?', 'As a number for “brighter” and a 3 beside it? Then someone must know what the numbers mean, and where the 3 lies.'],
        ['What would be better?', 'To keep the doing itself: something that takes a value and gives back a changed one.'],
        ['Where does the 3 go?', 'Into it. When the step is made, it takes its 3 along.'],
        ['Why can’t these steps lie in a list as they are?', 'Each brings something else along, so each is another type, of another size. I know the cure for that: boxes.'],
        ['What is such a step called?', 'A **closure**. And the list is a **`Vec<Box<dyn Fn(i32) -> i32>>`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-dyn-steps' },
    { t: 'syntax', id: 'fn', title: 'Box<dyn Fn(i32) -> i32>' },
    {
      t: 'recipe',
      title: 'How to keep functions in a list',
      steps: [
        ['Decide what goes in and what comes out.', 'All in the list must have the same form.'],
        ['Write each step as a closure with `move`.', 'It takes its numbers along, so it can leave the function.'],
        ['Put each into a `Box`.', 'Each closure has its own type and size; the boxes are equal.'],
        ['Call it like a function: `f(x)`.', 'The result goes into the next step.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other steps, step by step',
      goal: 'Start with 4, take 1 off, then double twice.',
      algo: 'pl-rust-dyn-steps',
      input: { x: '4', s: '-1 *2 *2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Does the order matter?',
          ask: 'Start with 10. First + 5, then · 2. And the other way round?',
          work: ['10 + 5 is 15, and doubled it is 30.', '10 doubled is 20, and with 5 it is 25.'],
          answer: '30 and 25. A list keeps the order, and that is part of the recipe.',
        },
        {
          title: 'A chosen filter',
          ask: 'The user picks “below ₹50” or “tea only”. How do you keep the choice in one variable?',
          work: ['Both take a product and say yes or no.', '“Below ₹50” brings its 50 along.', '`let keep: Box<dyn Fn(&Item) -> bool>`'],
          answer: 'In a box with a closure. The list is then filtered with `keep`, whatever it is.',
        },
        {
          title: 'Back to the start',
          ask: 'x is 0, and the steps are times 9 and plus 0. What comes out?',
          algo: 'pl-rust-dyn-steps',
          input: { x: '0', s: '*9 +0' },
          answer: '0. The steps ran all the same. A list with no steps at all would give x back, too.',
        },
        {
          title: 'A trait that doesn’t fit',
          ask: 'Closures fit behind `dyn`. A trait `Shape: Clone` is refused there: “not dyn compatible”. Why?',
          work: ['`clone` gives back a `Self`. How large is that, if nobody knows the type?', 'A method with a `<T>` of its own doesn’t fit either: it is many functions, and the table holds one address.'],
          answer: 'A trait fits only if its methods give back no `Self` and have no `<T>` of their own.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Buttons', '“When clicked, do this”: a function, kept for later.'],
        ['Filters that people choose', 'The user puts the steps together while the program runs.'],
        ['Functions that make functions', '`times(3)` gives you a function that triples.'],
      ],
      avoid: [
        'One function, passed on directly. `impl Fn(i32) -> i32` does it without a box.',
      ],
    },
    { t: 'breakit', id: 'pair', title: 'Two steps in a list', say: 'It should print 21.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out `move`.', '`closure may outlive the current function`', 'With `move`, the closure owns its values.'],
        ['A closure that changes something it has kept, as `dyn Fn`.', '`cannot assign to \'n\', as it is a captured variable in a \'Fn\' closure`', 'Use `Box<dyn FnMut(…)>`.'],
      ],
      points: [
        'Functions can be stored, passed on and made.',
        'Each closure has its own type, so they need boxes.',
        '`move` gives the closure its values for keeps.',
      ],
    },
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
