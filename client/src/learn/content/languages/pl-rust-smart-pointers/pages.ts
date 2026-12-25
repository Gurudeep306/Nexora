import type { Page } from '@/learn/types'

/* Box, Rc and RefCell: the shared words. The Rust is in in/rust.ts. */

const box: Page = {
  id: 'box',
  title: 'Box: one step away',
  summary: 'A Box is a pointer that owns a value on the heap.',
  blocks: [
    {
      t: 'start',
      title: 'The key, not the locker',
      scene: 'You don’t carry your suitcase through the whole station. It stands in a locker, and in your pocket is only a small key.',
      before: 'In C you get a place on the heap with `malloc`, keep the pointer, and must remember `free`.',
      trouble: 'And without a pointer, some things can’t be written at all: a list that contains a list would be endlessly large.',
      idea: 'A `Box` is a **small owner of something on the heap**. It has a fixed size, and when it ends, its content is freed.',
      like: [
        ['key', 'The key in your pocket', '`Box<T>`, one pointer'],
        ['box', 'The suitcase in the locker', 'the value on the heap'],
        ['door', 'Give back the key, and the locker is empty', 'the end of the owner'],
      ],
      terms: [
        ['Box', 'A pointer that owns its value.'],
        ['Pointer', 'A value that says where another value lies.'],
        ['Recursive type', 'A type that contains itself, such as a list made of an item and a list.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does the station save me with a locker?', 'Carrying. The large thing stands still, and I walk about with a small key.'],
        ['How large is a list that contains a list?', 'As large as a number and one more list. Which is as large as a number and one more list. It never ends.'],
        ['Where does this go wrong in a program?', 'Each variable needs a fixed size before the program runs. For “endless” there is none.'],
        ['What has a fixed size, whatever is behind it?', 'A key. Or an arrow: 8 bytes, whether it leads to a number or to a thousand of them.'],
        ['Who empties the locker?', 'The one with the key. If the key has a single owner, the old rule does it by itself.'],
        ['What is such a key called?', 'A **`Box`**: an arrow that **owns** what it leads to.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-ptr-box' },
    { t: 'syntax', id: 'box', title: 'Into the box, and out of it' },
    {
      t: 'recipe',
      title: 'When and how to use a Box',
      steps: [
        ['Does a type contain itself? Put a Box there.', 'One pointer has a fixed size, whatever comes behind it.'],
        ['Do you need `dyn`? Box it.', 'The size of the value isn’t known, that of the Box is.'],
        ['Make it with `Box::new(x)`.', 'x moves to the heap, and the Box owns it.'],
        ['Use it like the value.', '`b.len()` follows the pointer by itself.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another list, step by step',
      goal: 'Build a list from 6, 2 and 9, then add it up from the front.',
      algo: 'pl-rust-ptr-box',
      input: { a: '6 2 9' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A family tree',
          ask: 'A person has a name and perhaps a mother, who is also a person. What is the type of the field mother?',
          work: ['A person in a person would be endless: so a `Box<Person>`.', 'Nobody may be known: so an `Option` around it.'],
          answer: '`mother: Option<Box<Person>>`. It ends at the first `None`.',
        },
        {
          title: 'Is it worth it?',
          ask: 'Someone writes `let n = Box::new(5);` to save memory. Does it?',
          work: ['The 5 takes 4 bytes on the heap.', 'The arrow takes 8 more.'],
          answer: 'No, it takes more, and one more step to read it. A Box is for sizes that are unknown or endless.',
        },
        {
          title: 'Two zeros',
          ask: 'The numbers are 0 and 0. How many nodes has the chain, and what is the sum?',
          algo: 'pl-rust-ptr-box',
          input: { a: '0 0' },
          answer: 'Two nodes and an End. The sum is 0, like that of an empty list, but the chain isn’t empty.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Trees and expressions', 'A node with a left and a right part, each a node again.'],
        ['Mixed lists', '`Vec<Box<dyn Price>>`, from the last chapter.'],
        ['Moving large things', 'Only the pointer is copied, not the 400 bytes behind it.'],
      ],
      avoid: [
        'A number or a small struct. The way over the heap only costs time.',
        'A long list of your own made of boxes. A `Vec` is nearly always faster.',
      ],
    },
    { t: 'breakit', id: 'endless', title: 'A list of two', say: 'It should print 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting that a clone of the Box points to the same value.', 'You change one, and the other stays as it was.', '`clone` copies the content too. For sharing there’s `Rc`.'],
        ['Comparing with a plain value: `b == 5`.', '`mismatched types`: expected a `Box`, found an integer', 'Go to the value first: `*b == 5`.'],
      ],
      points: [
        'One owner, one pointer, one value on the heap.',
        'It makes sizes fixed where they’d be endless or unknown.',
        'It frees itself, like every owner.',
      ],
    },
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
    {
      t: 'start',
      title: 'The last one out hands in the key',
      scene: 'Three people share a flat. One moves out, and the flat stays. Only when the last one leaves is the key handed in.',
      before: 'With one owner you must decide who it is. With pointers in C, you hope that nobody frees too early.',
      trouble: 'Sometimes nobody can know who will need it longest.',
      idea: '`Rc` **counts the owners**. Each clone adds one, each end takes one away. At 0 the value is freed.',
      like: [
        ['people', 'Everyone who lives there', 'the `Rc`s to one value'],
        ['number', 'How many are there?', 'the count'],
        ['key', 'The last one hands in the key', 'at 0 it’s freed'],
      ],
      terms: [
        ['Rc', 'Short for reference counted: a pointer that counts how many of its kind there are.'],
        ['Shared ownership', 'Several owners of one value. It lives as long as the last of them.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-ptr-story-flat', caption: 'People move out one by one. When is the key handed in?' },
    {
      t: 'reason',
      steps: [
        ['Who should give the flat back?', 'The last one to leave. Before that, someone still needs it.'],
        ['Do I know at the start who that will be?', 'No. It depends on what happens.'],
        ['Do I have to know the names?', 'No. It is enough to know whether anyone is still there.'],
        ['What is the least I must write down for that?', 'A number: how many live there. One moves in, plus one. One moves out, minus one.'],
        ['When do I look at the number?', 'Each time someone leaves. If it is 0 then, that was the last one.'],
        ['Who does this counting for me?', 'An **`Rc`**, a pointer that counts: *reference counted*. `Rc::clone` adds one owner.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-ptr-rc' },
    { t: 'syntax', id: 'rc', title: 'Share, count, let go' },
    {
      t: 'recipe',
      title: 'How to share a value',
      steps: [
        ['Put the value in: `Rc::new(value)`.', 'The count stands next to it on the heap, at 1.'],
        ['For each further owner: `Rc::clone(&a)`.', 'Only the count goes up. The value isn’t copied.'],
        ['Use it like the value itself.', '`a.len()` works through the pointer.'],
        ['Let them end when they like.', 'The order doesn’t matter, only the last one counts.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another text, step by step',
      goal: 'song is shared. How high does the count get, and who frees it?',
      algo: 'pl-rust-ptr-rc',
      input: { w: 'song' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Follow the count',
          ask: '`let a = Rc::new(1); let b = Rc::clone(&a); let c = Rc::clone(&b); drop(a);` What is the count?',
          work: ['a: 1. b: 2.', 'c is cloned from b, but it is one more owner of the same value: 3.', 'a goes: 2.'],
          answer: '2. It doesn’t matter from which one you clone.',
        },
        {
          title: 'How much is copied?',
          ask: '50 parts of a program want one text of 10 MB. How much memory with `Rc::clone`? And with a copy each?',
          work: ['`Rc::clone` copies a pointer: 8 bytes each.', 'A clone of the text copies 10 MB each time.'],
          answer: 'About 10 MB against about 500 MB.',
        },
        {
          title: 'Changing it',
          ask: '`let a = Rc::new(String::from("hi")); a.push(\'!\');` Why is that refused?',
          work: ['There may be other owners who are reading it.', 'Many readers, so no writer.', 'An `Rc` lets everyone only look.'],
          answer: 'Because it is shared. How you change it nevertheless is on the next page.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Several parts, one big thing', 'Many rows of a table use one font.'],
        ['Networks', 'A node to which several others lead.'],
        ['Large texts in many places', '`Rc<str>` instead of a copy for each.'],
      ],
      avoid: [
        'One owner is enough, and the others only look. Lend with `&`; that needs no count.',
        'Several threads. `Rc` isn’t made for that; take `Arc`.',
      ],
    },
    { t: 'breakit', id: 'home', title: 'Two boats, one harbour', say: 'It should print Goa Goa.' },
    {
      t: 'recap',
      mistakes: [
        ['Changing the value through an Rc: `a.push(1)`.', '`cannot borrow data in an \'Rc\' as mutable`', 'An `Rc` is for looking. The next page adds the writing.'],
        ['Writing `a.clone()` and fearing a copy of the big value.', 'You look for another way.', 'It copies only the pointer. `Rc::clone(&a)` says so more clearly.'],
      ],
      points: [
        'Each clone counts one up, each end one down.',
        'The value is there once.',
        'For looking, in one thread.',
      ],
    },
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
    {
      t: 'start',
      title: 'Is someone writing in there?',
      scene: 'Two people share an account book. Anyone who wants to write knocks first: is someone reading? Then please wait until the book is closed.',
      before: 'The compiler checks “many readers or one writer” from the text of the program.',
      trouble: 'It must be sure. With shared values it often can’t be, and refuses programs that would go well.',
      idea: 'A `RefCell` checks **the same rule while the program runs**. It keeps a note of who is reading or writing.',
      like: [
        ['book', 'The account book', 'the value in the `RefCell`'],
        ['eye', '“May I read?”', '`borrow()`'],
        ['pencil', '“May I write?”', '`borrow_mut()`'],
      ],
      but: 'Nobody waits here. If the answer is no, the program stops.',
      terms: [
        ['RefCell', 'A case around a value that counts its loans while running.'],
        ['Interior mutability', 'Changing something inside, though from outside you only have a `&`.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does the rule really forbid?', 'Reading and writing at the same moment. Not that two people have a key.'],
        ['Why does the compiler refuse my two owners, then?', 'It sees that both could write. It can’t see that they take turns.'],
        ['When would one know for sure?', 'In the moment itself. Then one only has to look whether anyone is inside.'],
        ['What do I need for that?', 'A note on the door: free, so many readers, or one writer. Whoever goes in or out changes it.'],
        ['What if it doesn’t fit?', 'Then it must be noticed at once. Stopping is better than a book with half a line in it.'],
        ['What is this door called?', 'A **`RefCell`**. The rule stays, but it is checked at the door, while the program runs.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-ptr-refcell' },
    { t: 'syntax', id: 'both', title: 'Rc around, RefCell inside' },
    {
      t: 'recipe',
      title: 'How to use it safely',
      steps: [
        ['Is the value shared and must change? `Rc<RefCell<T>>`.', 'Rc for the several owners, RefCell for the writing.'],
        ['To write: `*x.borrow_mut() += 1;` in one line.', 'The loan is over at the end of the line.'],
        ['To read: take the number out, `let n = *x.borrow();`.', 'A copied number isn’t a loan.'],
        ['Never keep a loan while calling other code.', 'It could knock on the same door.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other amounts, step by step',
      goal: '30 in the account, and 15 more. When does it go wrong?',
      algo: 'pl-rust-ptr-refcell',
      input: { x: '30', n: '15' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Good or not?',
          ask: '`let c = RefCell::new(5); let a = c.borrow(); let b = c.borrow();` And with `borrow_mut` for b?',
          work: ['Two readers at once: allowed.', 'With `borrow_mut`, a writer wants to get in while a is reading.'],
          answer: 'The first is fine. The second stops the program: `RefCell already borrowed`.',
        },
        {
          title: 'The guard stays too long',
          ask: '`let mut g = c.borrow_mut(); *g += 1; println!("{}", c.borrow());` Why does it stop, and what helps?',
          work: ['g is the writer, and it lives up to the brace.', 'The print wants to read while g is still inside.', 'Without a name, the writer leaves at the end of the line.'],
          answer: '`*c.borrow_mut() += 1;` in a line of its own.',
        },
        {
          title: 'An empty account',
          ask: 'There are 0 in it, and 1 is added. Does asha see the 1?',
          algo: 'pl-rust-ptr-refcell',
          input: { x: '0', n: '1' },
          answer: 'Yes. There is only one account, and both look into the same one.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Two that see the same', 'One pays in, and the other sees it at once.'],
        ['Counting inside', 'A method with `&self` that counts how often it was asked.'],
        ['Tests', 'A stand-in that writes down which calls it got.'],
      ],
      avoid: [
        'A plain `&mut` works. The compiler then finds the mistake, not your customer.',
        'Several threads. The matching type there is `Mutex`.',
      ],
    },
    { t: 'breakit', id: 'twice', title: 'Read and add', say: 'It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Two loans in one line: `x.borrow_mut().push(x.borrow().len())`.', 'The program stops: `already mutably borrowed`', 'Take the length first, in a line of its own.'],
        ['Taking `RefCell` because the compiler complains.', 'The same mistake now comes while running.', 'First ask whether the loans can come one after the other.'],
      ],
      points: [
        'The same rule, checked later.',
        'A broken rule stops the program.',
        'Keep loans short: one line.',
      ],
    },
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
    {
      t: 'start',
      title: 'Knowing the address isn’t living there',
      scene: 'Two friends each say: I’ll leave when you have left. So both stay forever. If one only knows the other’s address, nobody has to wait.',
      before: 'A folder has an `Rc` to its file, and the file has an `Rc` back to the folder.',
      trouble: 'Both counts stay at 1, even when nobody else needs them. The memory is never given back.',
      idea: 'The way back is a **`Weak`**: it knows where the value is, but **doesn’t count** as an owner.',
      like: [
        ['house', 'Living there', '`Rc`, counts'],
        ['place', 'Knowing the address', '`Weak`, doesn’t count'],
        ['bell', 'Ring: is anyone still in?', '`upgrade()`'],
      ],
      terms: [
        ['Weak', 'A pointer that owns nothing. Its value can be gone.'],
        ['Cycle', 'Owners that hold each other in a ring, so no count gets to 0.'],
        ['Upgrade', 'To make an Rc of a Weak for a moment, if the value is still there.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-ptr-story-goodbye', caption: 'Try 2 and then 1: how many of them wait for the other?' },
    {
      t: 'reason',
      steps: [
        ['When does the count fail?', 'When two hold each other. Each is there only because the other one is.'],
        ['Does anybody outside notice?', 'No. Nobody can reach them any more, but both counts say: still needed.'],
        ['Do both really have to hold on?', 'Mostly not. The folder needs its files. The file only wants to know where it belongs.'],
        ['What is the difference between the two?', 'One says “it must stay as long as I am here”. The other says “if it is still there, I know where”.'],
        ['What must I do before I use the second kind?', 'Look whether it is still there. It could be gone, and that is all right.'],
        ['What is it called?', 'A **`Weak`**: it knows the place and doesn’t count. `upgrade()` looks, and answers with an `Option`.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-ptr-weak' },
    { t: 'syntax', id: 'weak', title: 'downgrade and upgrade' },
    {
      t: 'recipe',
      title: 'How to avoid the ring',
      steps: [
        ['Draw who owns whom.', 'An arrow means: keeps it alive.'],
        ['Is there a ring? Then find the arrow that only needs to know.', 'Often it’s the one from the child to its parent.'],
        ['Make this one a `Weak`, with `Rc::downgrade(&d)`.', 'It doesn’t count, so the ring is open.'],
        ['Before use: `upgrade()`, and handle None.', 'The value may have gone in the meantime.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'With Weak this time',
      goal: 'The same folder and file, but the way back is Weak. What is left at the end?',
      algo: 'pl-rust-ptr-weak',
      input: { k: 'Weak' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which way is Weak?',
          ask: 'A team has players, and each player knows the team. Where does the `Rc` go, where the `Weak`?',
          work: ['Without the team there would be no list of players: it holds them.', 'A player shouldn’t keep a dissolved team alive.'],
          answer: 'Team to player: `Rc`. Player to team: `Weak`.',
        },
        {
          title: 'Is anyone there?',
          ask: '`let w; { let a = Rc::new(5); w = Rc::downgrade(&a); } println!("{:?}", w.upgrade());`',
          work: ['In the block, the count is 1. w doesn’t count.', 'At the brace a goes: 0, so the 5 is freed.', 'w is still there and looks.'],
          answer: '`None`. A `Weak` never leads into nothing: it tells you.',
        },
        {
          title: 'A circle of one',
          ask: 'A person has an `Rc` to their best friend, and is that friend themselves. What is the count when the last variable goes?',
          work: ['The variable and the field: 2.', 'The variable goes: 1.', 'The field is part of the value, and the value waits for it.'],
          answer: '1, for ever. Even a single value can hold itself.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Trees with a way back', 'Parents own their children, and children only know their parents.'],
        ['A store of ready results', 'It knows them as long as someone else uses them.'],
      ],
      avoid: [
        'Nobody else owns the value. Then it’s gone at once, and `upgrade` says None.',
        'Large networks. Put all nodes in a `Vec` and point with their numbers.',
      ],
    },
    { t: 'breakit', id: 'gone', title: 'Where was it?', say: 'It should print: the folder is gone.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting the compiler to find the ring.', 'No error and no warning, only memory that grows.', 'Rust calls such a leak safe. You have to see the ring yourself.'],
        ['Keeping the result of `upgrade()` in a field.', 'That’s an owner again, and so is the ring.', 'Use it for a moment, and let it end.'],
      ],
      points: [
        'Rc keeps alive, Weak only knows.',
        '`upgrade` answers with an Option.',
        'Down with Rc, back up with Weak.',
      ],
    },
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
