import type { Page } from '@/learn/types'

/* Borrowing: the shared words. The Rust is in in/rust.ts. */

const look: Page = {
  id: 'look',
  title: '& lets others look',
  summary: 'An arrow to a value you do not own.',
  blocks: [
    {
      t: 'start',
      title: 'Reading without owning',
      scene: 'A timetable hangs in the hall. Ten people read it, and nobody takes it home. Afterwards it still hangs there, unchanged.',
      before: 'With moves alone, a function that only wants to read has to take the value and hand it back.',
      trouble: 'Every call becomes a round trip, and only one part of the program can read at a time.',
      idea: '`&v` **lends** the value. Whoever gets it may read, but not change it, and the owner keeps it.',
      like: [
        ['page', 'The timetable', 'the value, owned by `v`'],
        ['eye', 'Someone reads it', '`&v`'],
        ['people', 'Many read at once', 'many `&` side by side'],
      ],
      but: 'Someone could still write on a timetable. Through a `&`, the compiler lets nobody write.',
      terms: [
        ['Reference', 'An arrow to a value that belongs to someone else, written `&`.'],
        ['Borrow', 'To use a value through a reference, without becoming its owner.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does somebody need who only wants to read?', 'To get to the value. Not to have it.'],
        ['What happens if they get it all the same?', 'I don’t have it meanwhile. They must hand it back, or it is gone.'],
        ['Can I let them see it without giving it away?', 'Yes, if I only tell them where it is. The value stays with me.'],
        ['How many may I tell?', 'As many as I like. Readers don’t get in each other’s way, as long as nobody changes anything.'],
        ['And who clears up in the end?', 'Still me. Whoever only looked is responsible for nothing.'],
        ['What is that called?', 'To **borrow**: `&v` is a **reference**, an arrow to a value that belongs to somebody else.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-bor-look' },
    { t: 'syntax', id: 'ref', title: 'Lend, look, read' },
    {
      t: 'recipe',
      title: 'How to lend a value for reading',
      steps: [
        ['Write `&` in front of the type in the signature.', 'It promises: I only look.'],
        ['Write `&` in the call too: `spread(&v)`.', 'You see at the call that v is only lent.'],
        ['Use the value inside as usual.', 'Rust follows the arrow by itself for `.len()` and `[i]`.'],
        ['Go on with v after the call.', 'It was never given away.'],
      ],
    },
    {
      t: 'lab',
      id: 'two',
      title: 'let t = r',
      ask: {
        q: 'A String moves with =. r is a & to one. What happens here?',
        options: ['It prints hi hi hi', 'r is empty after t = r', 'There are two texts now'],
        miss: ['', 'What moves is a value that owns something. r owns nothing.', 'Only the arrow is copied. Both lead to one text.'],
        answer: 0,
        why: 'A & is a small value like a number, so it is copied. One text, one owner, two readers.',
      },
    },
    {
      t: 'worked',
      title: 'Other numbers, step by step',
      goal: 'Two readers look at the list 8 2 6. Does it change?',
      algo: 'pl-rust-bor-look',
      input: { v: '8 2 6' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Twice on one list',
          ask: '`let n = total(&v); let m = largest(&v);` May you do that? And use v afterwards?',
          work: ['Each call gets only an arrow.', 'After the call the arrow is gone.', 'v was never given away.'],
          answer: 'Yes, and yes. With `total(v)` the second call would be refused.',
        },
        {
          title: 'What is copied?',
          ask: 'v has a million numbers of 8 bytes. How many bytes go into `total(&v)`?',
          work: ['Not the numbers. Only where they are.', 'An arrow has 8 bytes on a 64-bit computer.'],
          answer: '8 bytes instead of 8 million. (As a `&[i64]` it is 16: the length goes along.)',
        },
        {
          title: 'A single number',
          ask: 'The list holds only a 5. Do two readers get in each other’s way?',
          algo: 'pl-rust-bor-look',
          input: { v: '5' },
          answer: 'No, whatever its length. Both arrows lead to the same 5.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Most function parameters', 'Whatever a function only reads, it borrows: lists, texts, structs.'],
        ['Loops', '`for x in &v` walks through the list, and v is still there afterwards.'],
        ['Printing', '`println!` borrows what it prints. That’s why you can print a text twice.'],
      ],
      avoid: [
        'Single numbers. Copying one is as cheap as pointing to it.',
        'A function that stores the value. It needs to own it.',
      ],
    },
    { t: 'breakit', id: 'behind', title: 'Add a visitor', say: 'It should print 3 visitors.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the `&` in the call.', '`mismatched types`: expected a reference, found the list itself', 'Write `spread(&v)`. The help line of the message says so too.'],
        ['Adding to a number behind a reference with `r += 1`.', '`cannot be applied to type \'&{integer}\'`', 'Read it with a star, `*r + 1`, and store the result in a new variable.'],
      ],
      points: [
        '`&v` is an arrow to v, not a copy.',
        'Any number of readers at the same time.',
        'Reading only: to change something, you need the next page.',
      ],
    },
    {
      t: 'make',
      id: 'spread',
      title: 'From smallest to largest',
      task: 'Write `spread`: the largest number minus the smallest. main prints the list afterwards, so the function only borrows it.',
      tests: [
        { input: '5 2 9\n', output: '7 [5, 2, 9]\n' },
        { input: '-4 -1\n', output: '3 [-4, -1]\n' },
        { input: '6\n', output: '0 [6]\n' },
      ],
      hints: ['Start both with a number of the list: `let mut low = v[0];`', 'In `for x in v`, x is a `&i32`. The number itself is `*x`.', 'Compare, and keep: `if *x < low { low = *x; }`'],
      slips: [
        { id: 'from-zero', out: ['9 [5, 2, 9]\n', '4 [-4, -1]\n', '6 [6]\n'], say: 'A 0 counts that nobody typed. Start with a number that is in the list.' },
        { id: 'ends', out: ['4 [5, 2, 9]\n', '3 [-4, -1]\n', '0 [6]\n'], say: 'That is the last number minus the first. The largest one may stand anywhere.' },
      ],
    },
    { t: 'check', ids: ['bor-lo-count', 'bor-lo-free', 'bor-lo-star'] },
    {
      t: 'deeper',
      title: 'When do I write the star?',
      blocks: [
        {
          t: 'md',
          md: `\`*r\` is "the value r leads to". You need it less often than you may expect:

- The dot follows arrows by itself: \`r.len()\` works for a \`&String\`.
- \`println!("{r}")\` prints the value, not an address.
- \`r == t\` compares the two values.
- Arithmetic takes both: \`*x + 1\` and \`x + 1\` are the same for a \`&i32\`.

You need it to compare with a plain number (\`*x > 3\`), to store the number itself, and to write through a \`&mut\` (\`*x += 1\`).

A \`&String\` also fits where a \`&str\` is wanted, and a \`&Vec<T>\` where a \`&[T]\` is wanted. So take \`&str\` and \`&[T]\` as parameters: they fit more callers.

Read more: *The Rust Programming Language*, [References and borrowing](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 5.`,
        },
      ],
    },
  ],
}

const change: Page = {
  id: 'change',
  title: '&mut lets one change',
  summary: 'One writer, and nobody else at the same time.',
  blocks: [
    {
      t: 'start',
      title: 'One pen for the list',
      scene: 'A teacher asks a colleague to add grace marks to the class list. The colleague gets the list and the only pen, and hands both back.',
      before: 'In many languages a function can change whatever you pass to it, and the call looks like any other.',
      trouble: 'Your list has changed, and you search ten functions to find out which one did it.',
      idea: '`&mut v` lends the value **with the pen**. One writer at a time, and you see it in the call.',
      like: [
        ['list', 'The class list', 'the value, owned by `v`'],
        ['pencil', 'The only pen', '`&mut v`'],
        ['undo', 'List and pen come back', 'the loan ends'],
      ],
      terms: [
        ['Mutable', 'May be changed. In Rust you write it: `mut`.'],
        ['Mutable reference', '`&mut T`: an arrow through which the value may be changed.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does the helper need this time?', 'More than a look: they have to write into **my** list, not into a copy.'],
        ['Do I have to give them the list?', 'No. I want it back anyway. Lending is enough, if they may write.'],
        ['What do I risk?', 'That something changes and I don’t know where. So the place where I allow it should be easy to see.'],
        ['What if two write at once?', 'Then neither knows what the other has just done. So only one gets the pen.'],
        ['And what do I do meanwhile?', 'I leave my hands off. Until the pen is back, what I would read might be half finished.'],
        ['How do I write “here, with the pen”?', '**`&mut v`**. It stands in the signature and in the call, so both sides have agreed.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-bor-change' },
    { t: 'syntax', id: 'refmut', title: 'mut in three places' },
    {
      t: 'recipe',
      title: 'How to let a function change a value',
      steps: [
        ['Make the variable with `let mut`.', 'Without it, nobody may change it, not even its owner.'],
        ['Write `&mut` in the signature: `list: &mut Vec<i32>`.', 'Everyone sees that this function writes.'],
        ['Write `&mut v` in the call.', 'So the reader of the call sees it too.'],
        ['For a single number, write through the star: `*x = 35;`.', 'The star says: the value, not the arrow.'],
      ],
    },
    {
      t: 'lab',
      id: 'again',
      title: 'Lent on, and lent again',
      ask: {
        q: 'r is a &mut, and it is given to add twice. What happens?',
        options: ['r moves at the first call: refused', 'It prints 2', 'It prints 0'],
        miss: ['A String would move here. A &mut is lent on for the length of the call.', '', 'add writes into the list of main, not into a copy.'],
        answer: 1,
        why: 'Each call borrows from r and is done when it ends. Then r is free again.',
      },
    },
    {
      t: 'worked',
      title: 'Another list, step by step',
      goal: 'The list 5 9 gets a 7 at the end, through a reference.',
      algo: 'pl-rust-bor-change',
      input: { v: '5 9', x: '7' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Turn it up',
          ask: '`fn louder(v: &mut i32)` should add 5. What is in the body, and how is it called for `let mut vol = 20;`?',
          work: ['v is an arrow, so write to where it leads: `*v += 5;`', 'The call hands over the pen: `louder(&mut vol);`'],
          answer: 'After it, vol is 25, without a `return`.',
        },
        {
          title: 'Swap two values',
          ask: 'Why does `swap(a: i32, b: i32)` not help, and what does?',
          work: ['With plain numbers the function gets copies.', 'It swaps the copies, and yours stay as they were.', 'It needs both pens: `fn swap(a: &mut i32, b: &mut i32)`.'],
          answer: '`std::mem::swap(&mut x, &mut y)` is ready-made, and works for every type.',
        },
        {
          title: 'Just a zero',
          ask: 'The list holds one 0, and another 0 is put in. Has anything changed?',
          algo: 'pl-rust-bor-change',
          input: { v: '0', x: '0' },
          answer: 'Yes: the length is 2 now. A push changes the list, whatever the value.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading input', '`read_line(&mut line)` adds what was typed to your own text.'],
        ['Sorting', '`v.sort()` borrows the list with `&mut` and puts it in order, in place.'],
        ['Changing every item', '`for x in &mut v` hands you one item after the other, with the pen.'],
      ],
      avoid: [
        'The function only reads. Then `&` is right, and allows more.',
        'The result is something new. Hand back a new value; that is easier to follow.',
      ],
    },
    { t: 'breakit', id: 'twice', title: 'Two pens', say: 'It should print [1, 2, 3].' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `list = &mut other;` to change the list.', 'The caller’s list stays the same.', 'That only turns your arrow. Change the value: `list.push(7)` or `*list = …`.'],
        ['Forgetting `mut` at `let v`.', '`cannot borrow \'v\' as mutable, as it is not declared as mutable`', 'Write `let mut v`.'],
      ],
      points: [
        '`mut` stands in three places: at the variable, in the signature, in the call.',
        'While a `&mut` is in use, nobody else may read or write.',
        '`*x = …` changes the value behind the arrow.',
      ],
    },
    { t: 'arrange', id: 'ten', title: 'Ten more for everyone', goal: 'Every number in the list grows by ten. It prints [13, 11].' },
    {
      t: 'make',
      id: 'grace',
      title: 'Grace marks',
      task: 'Write `grace`. In the list it is lent, every mark from 30 to 34 becomes 35. All other marks stay.',
      tests: [
        { input: '40 32 20\n', output: '[40, 35, 20]\n' },
        { input: '35 29 30\n', output: '[35, 29, 35]\n' },
        { input: '34 34\n', output: '[35, 35]\n' },
      ],
      hints: ['`for x in marks.iter_mut()` lends you each mark for changing.', 'x is an arrow, so compare `*x`.', 'And write with it: `*x = 35;`'],
      slips: [
        { id: 'too-kind', out: ['[40, 35, 35]\n', '[35, 35, 35]\n', '[35, 35]\n'], say: 'Marks below 30 were raised as well. Test both ends.' },
        { id: 'copy', out: ['[40, 32, 20]\n', '[35, 29, 30]\n', '[34, 34]\n'], say: 'Nothing changed in the list. A number that you take out is a copy; write through the arrow.' },
      ],
    },
    { t: 'check', ids: ['bor-ch-mut', 'bor-ch-who', 'bor-ch-star'] },
    {
      t: 'deeper',
      title: 'Two parts of one list',
      blocks: [
        {
          t: 'md',
          md: `Two \`&mut\` to different fields of a record are fine, because the compiler sees that they are different. Two places of a list are not: whether \`v[i]\` and \`v[j]\` are the same place is known only while the program runs.

The library has safe ways out:

- \`v.swap(i, j)\` for changing places.
- \`v.split_at_mut(k)\` gives two halves, and each may be changed.
- Often the simplest: one after the other, with a copy of the number in between.

Read more: the standard library, [split_at_mut](https://doc.rust-lang.org/std/primitive.slice.html#method.split_at_mut). The Rustonomicon, [Splitting borrows](https://doc.rust-lang.org/nomicon/borrow-splitting.html).`,
        },
      ],
    },
  ],
}

const either: Page = {
  id: 'either',
  title: 'Many readers or one writer',
  summary: 'The one rule, and what it saves you from.',
  blocks: [
    {
      t: 'start',
      title: 'Many may read, or one may write',
      scene: 'Six people copy times from a timetable on the wall. Someone takes it down to write a new one. Now they copy from an empty wall.',
      before: 'In C++ you may keep a pointer into a list and let the list grow.',
      trouble: 'When it grows, the list may move to a bigger block. The pointer still leads to the old one, which is freed.',
      idea: 'At any moment there may be **many readers or one writer**, never both. The compiler checks it before the program runs.',
      like: [
        ['people', 'Six are reading', 'several `&`'],
        ['pencil', 'One is writing', 'one `&mut`'],
        ['cross', 'Both at once', 'refused'],
      ],
      terms: [
        ['Loan', 'The time from the `&` to the last use of the reference.'],
        ['Data race', 'Two threads at one value at the same time, and one of them writes. The same rule prevents it.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-bor-story-wall', caption: 'Someone takes the timetable down too early. Whose sheet is still right?' },
    {
      t: 'reason',
      steps: [
        ['When is reading safe?', 'As long as the thing stays as it is. For one reader or for a hundred.'],
        ['When is writing safe?', 'When nobody is looking. A half-written line is of no use to anyone.'],
        ['I only add something at the end. Why should a reader care?', 'If the list is full, it moves to another block. An arrow to its first item then leads to a place that was given back.'],
        ['Will I notice when I try it out?', 'Often not. Usually there is room. It goes wrong on the day when there isn’t.'],
        ['So what must hold at every moment?', 'Either some are reading, or one is writing. Never both.'],
        ['Who keeps watch?', 'The compiler, for every line. This part of it is called the **borrow checker**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-bor-either' },
    { t: 'syntax', id: 'rule', title: 'What may stand side by side' },
    {
      t: 'recipe',
      title: 'What to do when both seem necessary',
      steps: [
        ['Find the reader and the writer in your code.', 'The rule is about these two, not about the whole program.'],
        ['Can the reading be over before the writing begins? Swap the lines.', 'Then they never overlap.'],
        ['Do you need only a number or a short text? Take a copy.', 'A copy isn’t a loan.'],
        ['Are you changing a list in a loop over itself? Collect first, change after.', 'The loop reads until its last pass.'],
      ],
    },
    {
      t: 'lab',
      id: 'number',
      title: 'Without the &',
      ask: {
        q: 'first is made without &, and then the list grows. What happens?',
        options: ['The compiler refuses push', 'It prints 9', 'It prints 3'],
        miss: ['first does not borrow anything here. Look at how it is made.', '9 went to the end of the list, not to its start.', ''],
        answer: 2,
        why: 'v[0] is a number, so first is a copy. No arrow leads into the list, and it may grow.',
      },
    },
    {
      t: 'worked',
      title: 'Other values, step by step',
      goal: 'first looks at the 6, and then a 2 should go in. What would happen?',
      algo: 'pl-rust-bor-either',
      input: { v: '6 8', x: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Remove while you walk',
          ask: 'All numbers below zero should go: `for x in &v { if *x < 0 { v.pop(); } }` Why is that refused?',
          work: ['The loop looks into v the whole time.', '`pop` wants to write into v.', 'Reader and writer at the same moment.'],
          answer: '`v.retain(|x| *x >= 0)` does it. `pop` would have been wrong anyway: it takes out the last one, not x.',
        },
        {
          title: 'Two pens',
          ask: '`let a = &mut v; let b = &mut v; a.push(1);` Many or one?',
          work: ['a has the pen, and is used in the third line.', 'b wants a second pen in between.'],
          answer: 'Refused: two writers at once. Without the last line it would be fine: a would be finished.',
        },
        {
          title: 'Three in it already',
          ask: 'The list is 1 2 3, and a 4 should go in while first is still looking. What would become of first?',
          algo: 'pl-rust-bor-either',
          input: { v: '1 2 3', x: '4' },
          answer: 'The same: the block is full, everything moves, and first would lead to the old place.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Lists that grow', 'No arrow can be left behind when the list moves.'],
        ['Threads', 'Two threads can’t write to the same value by accident.'],
        ['Trust in what you read', 'While you hold a `&`, the value can’t change behind your back.'],
      ],
      avoid: [
        'Several owners that all need to write. `RefCell` and `Mutex` check the same rule while the program runs.',
      ],
    },
    { t: 'breakit', id: 'grow', title: 'Twice as long', say: 'It should print [1, 2, 1, 2].' },
    {
      t: 'recap',
      mistakes: [
        ['Holding two items of one list with `&mut v[0]` and `&mut v[1]`.', '`cannot borrow \'v\' as mutable more than once at a time`', 'Use `v.swap(0, 1)`, or `split_at_mut` for two parts.'],
        ['Thinking the rule is only about threads.', 'You wonder why a small program is refused.', 'One thread is enough: growing a list you are pointing into is already wrong.'],
      ],
      points: [
        'Many `&`, or one `&mut`.',
        'It is checked while compiling, and costs nothing while running.',
        'A copied number isn’t a loan.',
      ],
    },
    {
      t: 'make',
      id: 'longest',
      title: 'The longest word, once more',
      task: 'Find the longest word of the list `v` (the first one, if two are equally long) and add a copy of it at the end of `v`.',
      tests: [
        { input: 'tea coffee milk\n', output: '["tea", "coffee", "milk", "coffee"]\n' },
        { input: 'rain wind\n', output: '["rain", "wind", "rain"]\n' },
        { input: 'a bb cc\n', output: '["a", "bb", "cc", "bb"]\n' },
      ],
      hints: ['Remember the place of the longest word, not a & to it: `let mut best = 0;`', 'Compare `v[i].len()` with `v[best].len()`.', 'Make the copy first, then push it: `let word = v[best].clone();`'],
      slips: [
        { id: 'last-one', out: ['["tea", "coffee", "milk", "coffee"]\n', '["rain", "wind", "wind"]\n', '["a", "bb", "cc", "cc"]\n'], say: 'Of two equally long words, yours takes the later one. max_by_key does that too.' },
        { id: 'first-word', out: ['["tea", "coffee", "milk", "tea"]\n', '["rain", "wind", "rain"]\n', '["a", "bb", "cc", "a"]\n'], say: 'This is always the first word. best has to move when a longer one comes.' },
      ],
    },
    { t: 'check', ids: ['bor-ei-table', 'bor-ei-reason', 'bor-ei-clear'] },
    {
      t: 'deeper',
      title: 'The same mistake elsewhere',
      blocks: [
        {
          t: 'md',
          md: `Changing a list while something looks into it goes wrong in every language, only later:

- **C++**: the program reads freed memory. It may work for years and then crash.
- **Java**: \`ConcurrentModificationException\`, while the program runs.
- **Python**: a loop skips items, without a word.

Rust finds it before the program runs. The price is that it also refuses some programs that would have been fine, because it does not know your numbers.

The same rule keeps threads apart: a value that only one place may change cannot be changed by two threads at once.

Read more: *Programming Rust* (2e), chapter 5, "Sharing versus mutation". The Rust Reference, [Behavior considered undefined](https://doc.rust-lang.org/reference/behavior-considered-undefined.html).`,
        },
      ],
    },
  ],
}

const until: Page = {
  id: 'until',
  title: 'A loan ends at its last use',
  summary: 'The order of the lines decides.',
  blocks: [
    {
      t: 'start',
      title: 'The room is free when the last one leaves',
      scene: 'A meeting room is booked until six. At four the last person goes home. Must the next group really wait until six?',
      before: 'Until 2018, Rust waited for "six": a loan lasted up to the closing brace.',
      trouble: 'Good programs were refused. People put extra braces around single lines to end a loan earlier.',
      idea: 'A loan ends at the **last use** of the reference. After that line the value is free again.',
      like: [
        ['people', 'The last one leaves', 'the last use of `first`'],
        ['clock', 'The booking on paper', 'the closing `}`'],
        ['door', 'The next group goes in', '`v.push(4)`'],
      ],
      terms: [
        ['Last use', 'The last line that reads or writes through a reference.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-bor-story-room', caption: 'Booked until six. When may the next group really go in?' },
    {
      t: 'reason',
      steps: [
        ['What does a booked room protect?', 'The people in it. Not the booking on the wall.'],
        ['From when on does it protect nobody?', 'From the moment the last one has left. After that, waiting helps no one.'],
        ['How do I see that in a program?', 'I look for the last line in which the arrow is used.'],
        ['And the brace further down?', 'There the variable’s name ends. But nobody has looked through it for a long time.'],
        ['So how long must the value stay unchanged?', 'From the line where it is lent to the line of its last use. Not one line more.'],
        ['What do I do when the compiler complains?', 'I look for the **last use** below the change. Often I can move that one line up.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-bor-until' },
    { t: 'syntax', id: 'span', title: 'From the & to the last use' },
    {
      t: 'recipe',
      title: 'How to see whether two loans overlap',
      steps: [
        ['Find the line with the `&`.', 'Here the loan begins.'],
        ['Find the last line that uses this reference.', 'Here it ends, wherever the brace is.'],
        ['Look at the lines in between.', 'Only these are closed for writing.'],
        ['Is there a write among them? Move it down, or move the last use up.', 'Often one swapped line is the whole repair.'],
      ],
    },
    {
      t: 'lab',
      id: 'both-ends',
      title: 'Look, grow, look',
      ask: {
        q: 'Both first and last borrow v, and v grows in between. What happens?',
        options: ['It prints 3 and then 4', 'The compiler refuses push', 'It prints 3 and then 1'],
        miss: ['', 'first is not used below the push, so its loan is over by then.', 'last is made after the push, and sees the new end.'],
        answer: 0,
        why: 'Two short loans, with the push between them. They never overlap.',
      },
    },
    {
      t: 'worked',
      title: 'Another value, step by step',
      goal: 'This time a 7 goes in. From which line on is that allowed?',
      algo: 'pl-rust-bor-until',
      input: { x: '7' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Swap two lines',
          ask: '`let first = &v[0]; v.push(9); println!("{first}");` Which two lines do you exchange?',
          work: ['The loan goes from line 1 to line 3.', 'The push stands in the middle.', 'With the print above the push, the loan ends before it.'],
          answer: 'The push and the print.',
        },
        {
          title: 'You need it afterwards',
          ask: 'first should be printed **after** the push. What now?',
          work: ['Moving lines won’t do: the order is wanted.', 'You need the number, not the arrow.', '`let first = v[0];` copies it.'],
          answer: 'Keep the value instead of the loan. For a text: `v[0].clone()`.',
        },
        {
          title: 'Another number',
          ask: 'A 0 goes in instead. Does the loan end at another line?',
          algo: 'pl-rust-bor-until',
          input: { x: '0' },
          answer: 'No. How long a loan lasts depends on the lines, never on the values.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Look, then change', 'Print the first item, then add another one.'],
        ['Moving money', 'Read both balances, compare them, and only then write the new ones.'],
        ['Handing a value on', 'Once the last reader is done, the owner may give the value away.'],
      ],
      avoid: [
        'Don’t try to end a loan with `drop(r)`. Dropping a reference does nothing: what counts is the last use.',
      ],
    },
    { t: 'breakit', id: 'give', title: 'Give it away', say: 'It should print Asha, and then 4.' },
    {
      t: 'recap',
      mistakes: [
        ['Printing the reference once more at the very end, to check something.', 'The error comes back, at a line above.', 'That print is the new last use. Print a copy, or print earlier.'],
        ['Keeping the reference in a list or a struct.', 'The loan lasts as long as that list is used.', 'Store a copy or an index there.'],
      ],
      points: [
        'From the `&` to the last use: that is the loan.',
        'The order of the lines decides, not the braces.',
        'Read first, write after.',
      ],
    },
    { t: 'arrange', id: 'order', title: 'Read first, then write', goal: 'The program shows the first number, and then adds one. It prints 3, then 3.' },
    {
      t: 'make',
      id: 'pay',
      title: 'From one account to another',
      task: 'The first line has the balances. Each further line is `from to amount`. Move the amount if there is enough, and skip the line otherwise.',
      tests: [
        { input: '50 20 0\n0 2 30\n1 2 25\n', output: '[20, 20, 30]\n' },
        { input: '10 10\n0 1 10\n1 0 5\n', output: '[5, 15]\n' },
      ],
      hints: ['Ask first: `if money[from] >= amount`.', 'You need no two arrows at once. Take the money first, in a line of its own.', '`money[from] -= amount;` and then `money[to] += amount;`'],
      slips: [
        { id: 'debt', out: ['[20, -5, 55]\n', '[5, 15]\n'], say: 'An account went below 0. Is there enough before you take it?' },
        { id: 'printed-money', out: ['[50, 20, 30]\n', '[15, 20]\n'], say: 'There is more money than before. What one gets, the other must lose.' },
      ],
    },
    { t: 'check', ids: ['bor-un-line', 'bor-un-order', 'bor-un-brace'] },
    {
      t: 'deeper',
      title: 'It was not always so',
      blocks: [
        {
          t: 'md',
          md: `Until 2018 a loan reached to the closing brace, and people wrote extra braces only to end one. Old answers on the web still advise that. Today the compiler follows the real uses, in every branch and loop. The name for it is *non-lexical lifetimes*.

One case is still too hard for it: a function that hands back a loan in one branch, and changes the same value in the other. Then ask twice, or use the tools made for it, such as \`entry\` for maps.

Read more: The Rust Edition Guide and [RFC 2094](https://rust-lang.github.io/rfcs/2094-nll.html). Gjengset, *Rust for Rustaceans*, chapter 1, "Borrowing and lifetimes".`,
        },
      ],
    },
  ],
}

const message: Page = {
  id: 'message',
  title: 'What the message tells you',
  summary: 'Three places, and usually the cure as well.',
  blocks: [
    {
      t: 'start',
      title: 'Where does it hurt?',
      scene: 'A good doctor asks three things: when did it begin, what did you do then, and when did it hurt? With these, the cause is soon clear.',
      before: 'Without such a check, C lets you run the program. If you are lucky, it says “Segmentation fault”.',
      trouble: 'No line, no name. Or it goes well a hundred times, and fails at the customer’s.',
      idea: 'A borrow error names **three places**: lent here, changed here, used again here. Between them lies the mistake.',
      like: [
        ['calendar', 'It began here', '`borrow occurs here`'],
        ['hammer', 'Then this happened', 'the line with `^^^`'],
        ['bell', 'Here it hurt', '`borrow later used here`'],
      ],
      terms: [
        ['Error code', 'Such as `E0502`. `rustc --explain E0502` shows a longer explanation.'],
        ['Immutable, mutable', 'In messages: a loan for reading, and a loan for writing.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What do I know when the compiler refuses?', 'That two things don’t fit together. Not yet which two.'],
        ['What is needed for a clash of loans?', 'Someone who has borrowed, and someone who wants something else meanwhile.'],
        ['Is that enough for an error?', 'No. If the first loan were over, there would be no harm. Somebody must still use it later.'],
        ['So how many places are there?', 'Three: where it was lent, where it clashes, and where it is used again.'],
        ['Which of them do I change?', 'The third is often the easiest: move it up, and the loan is over before the clash.'],
        ['Where do I find them?', 'In the message. It marks all three with their lines: **borrow occurs**, **`^^^`**, **later used here**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-bor-message' },
    { t: 'syntax', id: 'parts', title: 'One message, taken apart' },
    {
      t: 'recipe',
      title: 'How to read a borrow error',
      steps: [
        ['Read the first line.', 'It names the value and the rule that was broken.'],
        ['Look for the first mark: where was it lent?', 'That line is usually right.'],
        ['Look for `later used here`.', 'This is why the loan is still open.'],
        ['Now choose: use it earlier, copy it, or lend it later.', 'One of these three is nearly always the cure.'],
        ['Read the `help` line last.', 'It often has the repair, but it doesn’t know what you want to do.'],
      ],
    },
    {
      t: 'lab',
      id: 'keep',
      title: 'The old score',
      ask: {
        q: 'before is made with a * in front of the arrow. What is printed?',
        options: ['9 9', '5 9', 'The compiler refuses it'],
        miss: ['before is a number of its own, not an arrow to score.', '', 'The star reads the number, and the loan is over on that very line.'],
        answer: 1,
        why: 'When you only need the value, copy it out. A copy borrows nothing.',
      },
    },
    {
      t: 'worked',
      title: 'Another number, step by step',
      goal: 'A 5 is pushed this time. Find the three places.',
      algo: 'pl-rust-bor-message',
      input: { x: '5' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which cure?',
          ask: 'Line 4: borrow. Line 7: change. Line 8: later used here, only a `println!`. What do you do?',
          work: ['The print doesn’t need the changed list.', 'So it can stand above line 7.'],
          answer: 'Move line 8 up, over line 7. No copy, no new variable.',
        },
        {
          title: 'E0499',
          ask: 'It says: cannot borrow `v` as mutable more than once at a time. What are the three places now?',
          work: ['The first `&mut`: the first loan.', 'The second `&mut`: the clash.', 'And a line in which the first one is used again.'],
          answer: 'The same three. Only this time both want to write.',
        },
        {
          title: 'E0382',
          ask: 'It says: value borrowed here after move. Is that a clash of loans?',
          work: ['“move” says that the value was given away.', 'So nothing is lent: it is gone.', 'The message shows where it moved, and where it is used after that.'],
          answer: 'No, it is about ownership. Lend it at the first place instead of giving it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Changing a big program', 'Change one signature, and the messages lead you to every place that must follow.'],
        ['Learning', '`rustc --explain` tells the rule behind a code, with an example.'],
        ['Editors', 'They show the same three marks under your code while you type.'],
      ],
      avoid: [
        'Don’t paste the suggested `.clone()` before you have read the three places. It runs, but may copy for nothing.',
      ],
    },
    { t: 'breakit', id: 'score', title: 'Before and after', say: 'It should print before 5, after 9.' },
    {
      t: 'recap',
      mistakes: [
        ['Starting with the last message of ten.', 'You repair something that wasn’t broken.', 'Start at the top: the later ones often follow from the first.'],
        ['Reading only the line with `^^^`.', 'You change the right line and the error moves on.', 'The cause is often the line where it was lent.'],
      ],
      points: [
        'Lent, changed, used again: three places.',
        'Look at the last use first; moving it is the cheapest cure.',
        'The code after `error` leads to an explanation.',
      ],
    },
    {
      t: 'make',
      id: 'clear',
      title: 'First come',
      task: 'Print the first word, how many words there were, and how many are left after `v.clear()`. Clear the list **before** you print.',
      tests: [
        { input: 'tea milk rice\n', output: 'tea was first of 3, now 0\n' },
        { input: 'om\n', output: 'om was first of 1, now 0\n' },
      ],
      hints: ['With `let first = &v[0];` the compiler will refuse `clear`. Read its three marks.', 'You want to keep the word longer than the list keeps it. So you need your own.', '`let first = v[0].clone();` and `let count = v.len();`, then clear.'],
      slips: [
        { id: 'counted-late', out: ['tea was first of 0, now 0\n', 'om was first of 0, now 0\n'], say: 'You counted when the list was already empty. Keep the number before.' },
        { id: 'not-cleared', out: ['tea was first of 3, now 3\n', 'om was first of 1, now 1\n'], say: 'The list is still full. Clear it, then ask for its length again.' },
      ],
    },
    { t: 'check', ids: ['bor-me-match', 'bor-me-cure', 'bor-me-clone'] },
    {
      t: 'deeper',
      title: 'Four cures, in this order',
      blocks: [
        {
          t: 'md',
          md: `1. **Change the order.** Use the arrow for the last time before you write.
2. **Copy the small part out.** A number, a length, a place in the list: they borrow nothing.
3. **Make the loan smaller.** Borrow one field or one item, not the whole record.
4. **Clone.** It always works, and costs a copy. Fine for a short text, a pity in a long loop.

| Code | In short |
|---|---|
| E0382 | used after it was given away |
| E0499 | lent for changing twice |
| E0502 | lent for looking and for changing |
| E0505 | given away while lent |
| E0506 | written to while lent |
| E0597 | the arrow would live longer than the value |

\`rustc --explain E0502\` prints a page with examples.

Read more: the Rust [error codes index](https://doc.rust-lang.org/error_codes/error-index.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [look, change, either, until, message]
