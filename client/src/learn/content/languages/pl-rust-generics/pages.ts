import type { Page } from '@/learn/types'

/* Generics: the shared words. The Rust is in in/rust.ts. */

const one: Page = {
  id: 'one',
  title: 'One function for many types',
  summary: 'T stands for a type that is filled in later.',
  blocks: [
    {
      t: 'start',
      title: 'One recipe, any fruit',
      scene: 'A recipe for jam says “1 kilo of fruit”. You make it with mango today and plums tomorrow. Nobody prints one recipe for each fruit.',
      before: '`largest_i32`, `largest_f64`, `largest_char`: the same lines three times. Or one list for everything, as in early Java.',
      trouble: 'Three copies drift apart. In early Java you had to say what came out of the list, and a mistake showed only while running.',
      idea: 'Leave the type **open**: `T`. The compiler fills it in at each call, and checks it before the program runs.',
      like: [
        ['form', '“1 kilo of ____”', '`<T>`'],
        ['pencil', 'Mango today', 'T is `i32`'],
        ['copy', 'One finished recipe for each fruit', 'one machine function per type'],
      ],
      terms: [
        ['Generic', 'Written for a type that is only filled in later.'],
        ['Type parameter', 'The name for the open type, usually `T`.'],
        ['Monomorphization', 'The long word for it: the compiler makes one version for each type that is used.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-gen-story-jam', caption: 'How many recipes are written, and how many jams are cooked?' },
    {
      t: 'reason',
      steps: [
        ['What is different between the three functions?', 'Only the type of the numbers. Every other line is the same.'],
        ['Then why did I write it three times?', 'Because I had to say a type, before I knew who would call it.'],
        ['Who knows the type?', 'Whoever calls. They hold the list in their hand.'],
        ['Can I leave a blank and let the caller fill it in?', 'Yes, if I write the same blank at every place where the type stands. Then all of them are filled in alike.'],
        ['Is it slower with a blank?', 'No. It is filled in before the program runs, and each type gets a finished version of its own.'],
        ['What is this blank called?', 'A **type parameter**, `<T>`. The function with it is **generic**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-gen-one' },
    { t: 'syntax', id: 'fn', title: 'A function with a T' },
    {
      t: 'recipe',
      title: 'How to make a function generic',
      steps: [
        ['Write it for one type first, and test it.', 'Then only the type is left to change.'],
        ['Put `<T>` after the name.', 'This declares T; otherwise the compiler looks for a type of that name.'],
        ['Replace the type with T where it’s the same one.', 'Not every number is a T: a count stays `usize`.'],
        ['Add what the body needs, such as `T: PartialOrd`.', 'The next page is about this.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other calls, step by step',
      goal: 'Called with char, f64 and char. How many versions are made?',
      algo: 'pl-rust-gen-one',
      input: { s: 'char f64 char' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Swap the pair',
          ask: 'You have (3, "tea") and want ("tea", 3), for any two types. What is the signature?',
          work: ['The two types may differ, so two blanks: A and B.', 'A pair of A and B goes in.', 'A pair of B and A comes out.'],
          answer: '`fn swap<A, B>(p: (A, B)) -> (B, A)`. The signature nearly says how it is done.',
        },
        {
          title: 'What is T here?',
          ask: "`fn first<T: Copy>(v: &[T]) -> T` is called with `&['a', 'b']` and with `&[1.5]`. What is T each time?",
          work: ['The list goes in, so T can be read from its items.', 'First they are letters, then numbers with a point.'],
          answer: '`char`, then `f64`. You don’t have to write it.',
        },
        {
          title: 'Twice the same',
          ask: 'It is called with f64 and once more with f64. How many copies are built?',
          algo: 'pl-rust-gen-one',
          input: { s: 'f64 f64' },
          answer: 'One. A copy belongs to a type, not to a call.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Lists and maps', '`Vec<T>` is one text of code for all types.'],
        ['Helpers', 'The largest, the first, without doubles: the same steps for everything.'],
        ['Option and Result', '`Option<T>` holds any type.'],
      ],
      avoid: [
        'It’s used with one type only. The T makes it harder to read, and brings nothing.',
      ],
    },
    { t: 'breakit', id: 'bound', title: 'The larger of two', say: 'It should print 8.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out `<T>`: `fn first(v: &[T])`.', '`cannot find type \'T\' in this scope`', 'Declare it: `fn first<T>(v: &[T])`.'],
        ['Calling with two types where there’s one T: `larger(3, 2.5)`.', '`mismatched types`', 'One T is one type. Write `larger(3.0, 2.5)`.'],
      ],
      points: [
        'T is filled in at the call, while compiling.',
        'One version for each type, so it’s as fast as written by hand.',
        'Within one call, T is one type.',
      ],
    },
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
    {
      t: 'start',
      title: 'Driver wanted, licence required',
      scene: 'An advert says: driver wanted, licence required. So nobody finds out on the first morning that the new driver can’t drive.',
      before: 'Templates in C++ long took any type and looked only inside whether it worked.',
      trouble: 'The message then came from deep in the library, about a line you never wrote.',
      idea: 'A **bound** puts the requirement in the signature: `T: PartialOrd`. It is checked at the call, and inside you may rely on it.',
      like: [
        ['page', 'The advert', 'the signature'],
        ['id', '“Licence required”', 'the bound `T: PartialOrd`'],
        ['cross', 'Without one, no interview', 'refused at the call'],
      ],
      terms: [
        ['Bound', 'A trait that T must have, written after a colon.'],
        ['`where`', 'A place after the signature for long bounds.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-gen-story-licence', caption: 'Who is turned away at the door, and what does the trip look like for the others?' },
    {
      t: 'reason',
      steps: [
        ['What does my function do with a T?', 'It compares two of them. Without that it can’t find the largest.'],
        ['Can every type be compared?', 'No. Which of two pens is larger? Nobody has said.'],
        ['When should this be noticed?', 'As early as possible: at the call, by the one who brought the wrong type. Not deep inside my function.'],
        ['So where must the condition stand?', 'In the signature. That is the only thing the caller reads.'],
        ['What do I get in return?', 'Certainty. Inside I may compare, since nobody without this ability gets in.'],
        ['What is this condition called?', 'A **bound**: `T: PartialOrd`. T may be anything, as long as it can do this.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-gen-bounds' },
    { t: 'syntax', id: 'ways', title: 'Three ways to write it' },
    {
      t: 'recipe',
      title: 'How to find the right bounds',
      steps: [
        ['Write the function without any.', 'The compiler names the first thing that is missing.'],
        ['Do you compare? `PartialOrd`, or `PartialEq` for `==`.', 'Without it, `<` means nothing for T.'],
        ['Do you take values out of a list? `Copy`, or `Clone`.', 'Otherwise you would move them out.'],
        ['Ask for no more than you use.', 'Each bound shuts out types that would have worked.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three other types',
      goal: 'f64, Pen and i32 knock at the door. Who gets in?',
      algo: 'pl-rust-gen-bounds',
      input: { s: 'f64 Pen i32' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Print it twice',
          ask: '`fn twice<T>(x: T)` should print x two times with `{}`. Which bound does it need?',
          work: ['The body uses `{}`, and `{}` needs `Display`.', 'It only looks at x, so it needs no `Clone` or `Copy`.'],
          answer: '`T: Display`, and nothing more. The body says which bounds you need.',
        },
        {
          title: 'Is it in the list?',
          ask: 'A generic `count(v, x)` counts how often x is in v. It uses `==`. Which bound?',
          work: ['Equal or not: `PartialEq`.', 'Larger or smaller is never asked, so no `PartialOrd`.'],
          answer: '`T: PartialEq`. With a smaller demand, more types may use it.',
        },
        {
          title: 'Only the difficult ones',
          ask: 'String and Pen ask for `largest`. Are they refused for the same reason?',
          algo: 'pl-rust-gen-bounds',
          input: { s: 'String Pen' },
          answer: 'No. A String lacks only `Copy`. Pen has neither of the two.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sorting', '`sort` asks for `Ord`. Decimals don’t have it, because of NaN.'],
        ['Printing', '`T: Display` for everything that can stand in `{}`.'],
        ['Threads', '`spawn` asks for `Send`: may this go to another thread?'],
      ],
      avoid: [
        'Don’t collect bounds “for later”. Add each one when the body needs it.',
      ],
    },
    { t: 'breakit', id: 'out', title: 'The largest number', say: 'It should print 8.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing the bound and forgetting it for the type itself.', '`can\'t compare \'Pen\' with \'Pen\'`, at the call', 'Add `#[derive(PartialOrd, PartialEq)]` to Pen.'],
        ['Asking for `Copy` when a reference would do.', '`String` is refused, for no good reason.', 'Give back `&T`. Then nobody has to copy.'],
      ],
      points: [
        'The bound stands in the signature, for everyone to see.',
        'Inside you may use exactly what it promises.',
        'As few bounds as possible.',
      ],
    },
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
    {
      t: 'start',
      title: 'Same box, other label',
      scene: 'A factory makes one kind of box. One gets the label “screws”, another “nails”. In each lies only what the label says.',
      before: '`IntStack`, `CharStack`, `TextStack`: three types with the same code.',
      trouble: 'A mistake in one is in all three, and you repair it three times.',
      idea: 'The **struct** gets a T as well. `Stack<i32>` and `Stack<char>` are two types made from one text.',
      like: [
        ['box', 'The kind of box', '`struct Stack<T>`'],
        ['tag', 'The label', '`Stack<char>`'],
        ['cross', 'A nail in the box for screws', '`mismatched types`'],
      ],
      terms: [
        ['Stack', 'A pile: what was put on last is taken off first.'],
        ['`impl<T>`', 'A block of methods that holds for every T.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does a stack do with its items?', 'It puts them on top and takes them off. It never looks inside.'],
        ['Then why does it have to know their type?', 'To know how much room each takes, and so that nobody puts a letter among numbers.'],
        ['Do I have to decide that when I write the stack?', 'No, only when I make one. Until then the type can stay a blank.'],
        ['Where does the blank go?', 'On the struct itself: a stack of **some** T. The field and the methods use the same T.'],
        ['What do I get when I take something off?', 'A T again. With a stack of numbers it is surely a number, so I need no check.'],
        ['How do I write it?', '**`struct Stack<T>`**, and `impl<T> Stack<T>` for its methods.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-gen-struct' },
    { t: 'syntax', id: 'stack', title: 'T in the struct, and in the impl' },
    {
      t: 'recipe',
      title: 'How to write a generic type',
      steps: [
        ['Write `struct Stack<T>`, and use T in the fields.', 'The type of the content is still open.'],
        ['Open `impl<T> Stack<T>`.', 'The first T declares the name, the second one uses it.'],
        ['Write the methods with T: `push(&mut self, x: T)`.', 'So only the right type gets in.'],
        ['Need a bound? Put it at the block that needs it.', 'The other methods then work for every T.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other values, step by step',
      goal: 'x and 5 and y and 2: which one goes on which stack?',
      algo: 'pl-rust-gen-struct',
      input: { s: 'x 5 y 2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Old and new',
          ask: 'A struct should remember a value and the one before it, for any type. What are its fields?',
          work: ['The value now: `now: T`.', 'The one before may not exist yet: `before: Option<T>`.', 'Both have the same T.'],
          answer: '`struct Change<T> { now: T, before: Option<T> }`',
        },
        {
          title: 'Does this compile?',
          ask: '`let mut s = Vec::new(); s.push(1); s.push("two");`',
          work: ['The first push fixes T: a whole number.', 'The second brings a text.', '`mismatched types`, in the line of the second push.'],
          answer: 'No. One list has one T.',
        },
        {
          title: 'Only letters',
          ask: 'x, y and z are pushed. What does the stack of numbers say to `pop`?',
          algo: 'pl-rust-gen-struct',
          input: { s: 'x y z' },
          answer: '`None`. The letters all went to the other stack.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Containers', '`Vec<T>`, `Option<T>`, `HashMap<K, V>`.'],
        ['Undo', 'A history of any kind of value.'],
        ['Two open types', '`Pair<A, B>` holds a number and a text.'],
      ],
      avoid: [
        'Only one type ever goes in. Then write that type.',
      ],
    },
    { t: 'breakit', id: 'mixed', title: 'Two on the stack', say: 'It should print 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `impl Stack<T>` without `<T>` after impl.', '`cannot find type \'T\' in this scope`', '`impl<T> Stack<T>`.'],
        ['Making an empty stack and never using it.', '`type annotations needed for \'Stack<_>\'`', 'Nothing says what T is: `Stack::<i32>::new()`.'],
      ],
      points: [
        'One text, many types.',
        'The first push can already fix T.',
        'One stack holds one type. For mixtures, see trait objects.',
      ],
    },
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
    {
      t: 'start',
      title: 'An egg box for six',
      scene: 'A box for six eggs isn’t one for ten. The number is part of the box. Nobody would put ten eggs into it and see what happens.',
      before: 'The size is a normal value, checked while the program runs. Or you write a type for each size.',
      trouble: 'Rust’s own library did it by hand: until 2020, arrays with more than 32 items couldn’t even be compared or printed.',
      idea: 'A **number** can be a parameter of a type too: `const N: usize`. Then `Last<3>` and `Last<5>` are different types.',
      like: [
        ['grid', 'Six places, fixed', '`[i32; N]`'],
        ['tag', '“For 6” on the lid', '`Last::<6>`'],
        ['again', 'Full? The oldest gives way', '`(at + 1) % N`'],
      ],
      terms: [
        ['Const generic', 'A type parameter that is a number instead of a type.'],
        ['Array', '`[T; N]`: exactly N items, side by side, without the heap.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What makes two egg boxes different?', 'The number of places. All else is the same.'],
        ['When is that number known?', 'When the box is made. It never changes after that.'],
        ['What is known beforehand, who can check it?', 'The compiler. It can say “this is a box for 6” before a single egg is there.'],
        ['Where does the number have to stand for that?', 'In the type. What stands in an ordinary field is known only while the program runs.'],
        ['What do I get for it?', 'The exact size is fixed. So the places can lie in the struct itself, without a trip to the heap.'],
        ['How do I write a number into a type?', 'As a parameter like T, but with `const`: **`struct Last<const N: usize>`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-gen-number' },
    { t: 'syntax', id: 'const', title: 'const N: usize' },
    {
      t: 'recipe',
      title: 'How to use it',
      steps: [
        ['Ask whether the number is known while you write.', 'Only then can it be part of the type.'],
        ['Write `<const N: usize>`.', '`const` says: a number, not a type.'],
        ['Use N like a constant: `[0; N]`, `% N`.', 'It costs no field and no memory.'],
        ['Choose it at the call: `Last::<3>::new()`.', 'Often the compiler sees it from the array itself.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another size, step by step',
      goal: 'Keep the last 2 of four numbers. Which cell is written over?',
      algo: 'pl-rust-gen-number',
      input: { a: '7 2 5 9', n: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A board',
          ask: 'A game board has W columns and H rows. Which field holds it, and what is the type of a chess board?',
          work: ['A row has W cells: `[u8; W]`.', 'There are H rows: `[[u8; W]; H]`.', 'Chess has 8 of each.'],
          answer: '`Board<8, 8>`, with 64 cells in the struct itself.',
        },
        {
          title: 'Where does the next one go?',
          ask: 'N is 3 and at is 2. After writing, where is at? How do you work it out?',
          work: ['The next cell would be 3, but there are only 0, 1 and 2.', '`(at + 1) % N` is 3 % 3, so 0.'],
          answer: '0. The rest of a division leads back to the front by itself.',
        },
        {
          title: 'Not full yet',
          ask: 'N is 5, but only two numbers come. What stands in the other cells?',
          algo: 'pl-rust-gen-number',
          input: { a: '4 8', n: '5' },
          answer: 'Zeros. An array always has all its cells, so count separately how many are real.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The last few values', 'An average over the last 10 readings, without any growing list.'],
        ['Tables of a fixed size', 'A 3 by 3 board can’t be mixed up with an 8 by 8 one.'],
        ['Arrays of any length', 'One function `sum<const N: usize>` for all of them.'],
      ],
      avoid: [
        'The size comes from the input. That’s what `Vec` is for.',
      ],
    },
    { t: 'breakit', id: 'four', title: 'The sum of four', say: 'It should print 10.' },
    {
      t: 'recap',
      mistakes: [
        ['Using a variable: `let n = 3; Last::<n>`.', '`attempt to use a non-constant value in a constant`', 'Write `const N: usize = 3;`.'],
        ['Taking it where a slice would do.', 'One version for each length.', '`fn sum(a: &[i32])` takes all lengths with one function.'],
      ],
      points: [
        'N is known while compiling.',
        'Another N is another type.',
        'A fixed size needs no heap.',
      ],
    },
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
          md: `For a long time, many traits of the library worked only for arrays of up to 32 items. That limit fell with Rust 1.47, in October 2020. Your own types could take a \`const N\` from Rust 1.51 on, in March 2021.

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
