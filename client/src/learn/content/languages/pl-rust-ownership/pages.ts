import type { Page } from '@/learn/types'

/* Ownership: the shared words. The Rust is in in/rust.ts. */

const owner: Page = {
  id: 'owner',
  title: 'One owner, one brace',
  summary: 'Every value has an owner, and goes with it.',
  blocks: [
    {
      t: 'start',
      title: 'Who gives the memory back?',
      scene: 'A hostel has lockers. Guests who leave with the key block a locker for good. A key handed in twice, and a stranger’s things get cleared out.',
      before: 'In C you ask for memory with `malloc` and give it back yourself with `free`.',
      trouble: 'Forget it, and the memory stays taken. Do it twice, or too early, and the program may crash or leak secrets.',
      idea: 'Every value has exactly **one owner**: a variable. When the owner ends, its value is given back, by itself.',
      like: [
        ['key', 'One guest holds the key', 'the **owner**'],
        ['box', 'The locker with the things', 'memory on the **heap**'],
        ['door', 'Leaving hands in the key', 'the closing `}`'],
      ],
      but: 'A guest can forget it. A variable can’t: the compiler writes the clean-up into the program.',
      terms: [
        ['Heap', 'The memory a program asks for while it runs, for things whose size may change.'],
        ['Owner', 'The one variable that a value belongs to.'],
        ['Scope', 'The lines in which a variable lives, usually up to the next `}`.'],
        ['Free', 'To give memory back, so that others can use it.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-own-story-lockers', caption: 'Some guests keep the key in their pocket. What is left for the next ones?' },
    {
      t: 'reason',
      steps: [
        ['What must happen to memory that nobody needs any more?', 'It has to go back, exactly once. Never too early, or somebody is still using it.'],
        ['Who could know when that is?', 'Whoever uses it last. With five users, each of them can think it is another one.'],
        ['What if only one is responsible?', 'Then nobody has to ask around. When this one leaves, the thing goes back.'],
        ['When does a variable leave?', 'At a place I can see in the text: the brace that ends its block.'],
        ['Then who can write the giving back?', 'The compiler. It knows the one who is responsible, and it knows the brace. Nobody has to remember anything.'],
        ['What is this rule called?', '**Ownership**: each value has one owner, and goes when its owner goes.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-own-owner' },
    { t: 'syntax', id: 'owned', title: 'A text you own' },
    {
      t: 'recipe',
      title: 'How to find out when a value is freed',
      steps: [
        ['Find the variable that owns it.', 'There is only one, so there is only one place to look.'],
        ['Find the `}` of the block it was made in.', 'That is where the variable ends, and its value with it.'],
        ['Check whether the value was given away before that.', 'Then the new owner’s brace counts.'],
        ['Does it have to live longer? Make the variable further out.', 'A bigger block ends later.'],
      ],
    },
    {
      t: 'lab',
      id: 'inside',
      title: 'What is left of the inner text?',
      ask: {
        q: 'len gets its value inside the block. What is printed?',
        options: ['chai 0', 'The compiler refuses it', 'chai 6'],
        miss: ['The text is gone, but the number was worked out before that.', 'Only b ends at the brace. len was made outside.', ''],
        answer: 2,
        why: 'b and its letters end at the brace. len is a number of its own, and stays.',
      },
    },
    {
      t: 'worked',
      title: 'The lab, step by step',
      goal: 'Two texts, and a number worked out from one of them. Which of them are left at the end?',
      lab: 'inside',
      rows: [
        { do: 'a owns "chai". len has no value yet.', now: { a: '"chai"', len: '–' } },
        { do: 'The inner block begins. b owns "coffee".', now: { a: '"chai"', b: '"coffee"', len: '–' } },
        { do: 'len gets the number of letters. A number is a value of its own.', now: { a: '"chai"', b: '"coffee"', len: '6' } },
        { do: 'The brace: b ends, and "coffee" is freed.', now: { a: '"chai"', len: '6' } },
        { do: 'a and len were made outside, so both can be printed.', now: { a: '"chai"', len: '6' }, out: 'chai 6' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Inside a loop',
          ask: 'A loop runs 1000 times, and in each pass it makes a text of 1 MB. How much memory is in use at most?',
          work: ['The text belongs to a variable of the body.', 'Each pass ends with the brace of the body.', 'There the text is freed, before the next one is made.'],
          answer: 'About 1 MB, not 1000.',
        },
        {
          title: 'A list of texts',
          ask: 'v owns a list with three names. v ends. What is freed?',
          work: ['v owns the list, and the list owns the names.', 'When v ends, the list goes, and with it everything it owns.'],
          answer: 'All of it: three names and the block of the list. You free the top, the rest follows.',
        },
        {
          title: 'A new value for the same name',
          ask: '`let mut s = String::from("a"); s = String::from("b");` When does "a" go?',
          work: ['s can own only one text.', 'At the second line, "a" has lost its owner.'],
          answer: 'At once, in that line. It doesn’t wait for the brace.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Texts and lists', 'A `String` and a `Vec` free their memory when their owner ends.'],
        ['Files', 'An open `File` closes itself at the end of its scope.'],
        ['Locks between threads', 'The lock opens again when the variable that holds it ends.'],
      ],
      avoid: [
        'Plain numbers. They have nothing on the heap, so there is nothing to clean up.',
        'A value that several parts must keep. That is a job for `Rc`, in a later chapter.',
      ],
    },
    { t: 'breakit', id: 'kept', title: 'Keep a note', say: 'It should print call Asha.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `drop(s)` and reading s afterwards.', '`borrow of moved value`', 'Drop it after its last use, or let the brace do it.'],
        ['Making a big list outside a loop and only using it inside.', 'It keeps its memory until the outer block ends.', '`drop(list)` after the loop, or a block around both.'],
      ],
      points: [
        'One value, one owner.',
        'The owner’s `}` frees the value. You write nothing.',
        'Because there is one owner, it’s freed once, never twice.',
      ],
    },
    {
      t: 'make',
      id: 'longest',
      title: 'The longest word',
      task: 'Print the longest word of the input. If two are equally long, the first one wins. Each `word` is freed at the end of its pass, unless `best` takes it over.',
      tests: [
        { input: 'tea coffee milk\n', output: 'coffee\n' },
        { input: 'rain wind snow\n', output: 'rain\n' },
        { input: 'a bus stops\n', output: 'stops\n' },
      ],
      hints: ['Compare `word.len()` with `best.len()`.', 'Only a **longer** word may take the place of `best`.', '`best = word;` gives the text to `best`. The old one is freed at once.'],
      slips: [
        { id: 'last-wins', out: ['coffee\n', 'snow\n', 'stops\n'], say: 'With equal lengths, yours keeps the last word. What should an equally long word do?' },
        { id: 'any', out: ['milk\n', 'snow\n', 'stops\n'], say: 'This is the last word of the input. best should change only for a longer one.' },
      ],
    },
    { t: 'check', ids: ['own-ow-when', 'own-ow-early', 'own-ow-assign'] },
    {
      t: 'deeper',
      title: 'Three ways to clean up',
      blocks: [
        {
          t: 'md',
          md: `Memory from the heap has to be given back. Languages do that in three ways.

- **By hand**, in C: you write \`free\`. Forget it and memory leaks; do it twice and the program may crash.
- **With a garbage collector**, in Java, Go, Python and JavaScript: a part of the running program looks for what nobody uses any more.
- **With an owner**, in Rust: the compiler sees where the owner ends, and writes the freeing there. It costs nothing while the program runs.

Several values in one block go in the reverse order: last made, first freed.

Read more: *The Rust Programming Language*, [What is ownership?](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 4. The Rust Reference, [Destructors](https://doc.rust-lang.org/reference/destructors.html).`,
        },
      ],
    },
  ],
}

const move: Page = {
  id: 'move',
  title: 'let b = a: the text moves',
  summary: 'A second name takes over. The first is empty.',
  blocks: [
    {
      t: 'start',
      title: 'Selling without copying',
      scene: 'You sell your scooter. It stays where it’s parked, and only the papers change hands. If you both kept papers, two people could sell it again.',
      before: 'Without moves, `=` has two choices: copy all the letters, or let two variables point to the same ones.',
      trouble: 'Copying a long text costs time. And with two owners, both would free it: once too often.',
      idea: '`=` hands the papers over. That is a **move**: the new variable owns the value, and the old one may not be used any more.',
      like: [
        ['id', 'The papers', 'the arrow in the variable'],
        ['car', 'The scooter stays parked', 'the letters on the **heap**'],
        ['hand', 'Handing over', '`let b = a;`'],
      ],
      terms: [
        ['Move', 'The ownership goes to another variable. The value itself stays where it is.'],
        ['Moved value', 'A variable whose value was given away.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-own-story-scooter', caption: 'Watch what moves, and what stays where it is parked.' },
    {
      t: 'reason',
      steps: [
        ['What does a text variable really hold?', 'An arrow to the letters, and two sizes. The letters lie elsewhere.'],
        ['What are my choices when I write `b = a`?', 'Copy the letters too, or only the arrow.'],
        ['What is wrong with copying the letters?', 'It is slow with long texts. And often nobody needs a second one.'],
        ['And with copying only the arrow?', 'Then two variables lead to the same letters. At the end, both would free them.'],
        ['How do I keep the fast way without the danger?', 'I copy the arrow, and strike out the old variable. Then one is left that frees.'],
        ['What is that called?', 'A **move**. The compiler does the striking out: it refuses the old name from there on.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-own-move' },
    { t: 'syntax', id: 'move', title: 'Give away, and fill again' },
    {
      t: 'recipe',
      title: 'How to follow a value through a program',
      steps: [
        ['Look for `=`, for calls and for `return`.', 'At these places a value can change its owner.'],
        ['Is it a number, or does it own something on the heap?', 'Numbers are copied. A text or a list moves.'],
        ['Put a line through the old name.', 'From here on the compiler refuses to read it.'],
        ['Do you need both? Write `.clone()`, or lend it with `&`.', 'A copy costs time. Lending costs nothing, as the next chapter shows.'],
      ],
    },
    {
      t: 'lab',
      id: 'address',
      title: 'Is it the same place?',
      ask: {
        q: 'as_ptr says where the letters are. They are asked before and after the move. What is printed?',
        options: ['true', 'false', 'The compiler refuses it'],
        miss: ['', 'A move copies no letters, so they have no new place.', 'a itself is not used after the move, only the address kept before it.'],
        answer: 0,
        why: 'The same letters in the same place. Only their owner has changed.',
      },
    },
    {
      t: 'worked',
      title: 'Another name, step by step',
      goal: 'Zoya goes from a to b. Watch what is copied, and what isn’t.',
      algo: 'pl-rust-own-move',
      input: { w: 'Zoya' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Into a list',
          ask: '`v.push(name); println!("{name}");` What happens?',
          work: ['push takes the value: the list keeps it.', 'So the text has moved from name into the list.', 'The next line reads a name that was struck out.'],
          answer: 'Refused: `borrow of moved value`. Print first, or read it as `v[v.len() - 1]`.',
        },
        {
          title: 'Moved in a loop',
          ask: 'name is a `String`. A loop calls `greet(name)` three times. Why is that refused?',
          work: ['The first pass gives name away.', 'In the second pass there is nothing left to give.', 'The compiler sees that a loop can run twice.'],
          answer: 'It was moved in the pass before. Lend it: `greet(&name)`.',
        },
        {
          title: 'Only one of two',
          ask: '`let pair = (String::from("a"), 5); let t = pair.0;` Can you still use `pair.1`? And pair?',
          work: ['The text has moved out of place 0.', 'Place 1 holds a number, and nobody touched it.', 'The pair as a whole has a hole.'],
          answer: '`pair.1` yes, `pair` no.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Handing big values on', 'A list with a million items moves as fast as an empty one: only three small numbers are copied.'],
        ['Putting things into a list', '`v.push(name)` moves the name in. No letter is copied.'],
        ['Giving a result back', 'A function that built a text moves it out to its caller.'],
      ],
      avoid: [
        'Both names are still needed. Lend the value, or clone it.',
      ],
    },
    { t: 'breakit', id: 'both', title: 'Home and work', say: 'Both are in one city, so it should print Pune and Pune.' },
    {
      t: 'recap',
      mistakes: [
        ['Moving in one branch of an `if`, and reading after it.', '`borrow of moved value`', 'It counts as moved if any branch moves it. Move it in none, or lend it.'],
        ['Fearing that a move copies the text.', 'You write extra code to avoid it.', 'A move copies only the arrow and two sizes, however long the text is.'],
      ],
      points: [
        '`let b = a;` moves a text or a list, and a is empty after that.',
        'The letters on the heap never move.',
        'A moved name can be filled again with a new value.',
      ],
    },
    { t: 'arrange', id: 'swap', title: 'Two names change places', goal: 'a and b swap their texts, with a third name to help. It prints Ravi Asha.' },
    {
      t: 'make',
      id: 'seats',
      title: 'One seat further',
      task: 'Three people sit on a, b and c. Everyone moves one seat on: a to b, b to c, and c to a. Only move the texts: no `clone`.',
      tests: [
        { input: 'Asha Ravi Tara\n', output: 'Tara Asha Ravi\n' },
        { input: 'x y z\n', output: 'z x y\n' },
      ],
      hints: ['One of them has to stand up first: `let t = c;`', 'Now c is free, so `c = b;`', 'Go on backwards, and give `t` the last free seat.'],
      slips: [
        { id: 'other-way', out: ['Ravi Tara Asha\n', 'y z x\n'], say: 'Everyone moved, but the wrong way. The person on a belongs on b.' },
        { id: 'one-pair', out: ['Tara Ravi Asha\n', 'z y x\n'], say: 'Only a and c have changed places. b has to move too.' },
      ],
    },
    { t: 'check', ids: ['own-mv-what', 'own-mv-refill', 'own-mv-loop'] },
    {
      t: 'deeper',
      title: 'Why not share it?',
      blocks: [
        {
          t: 'md',
          md: `If a and b both owned the letters, both would free them at the end. Freeing twice is a serious mistake in C, and one that attackers use. Rust avoids it with one rule: **one owner at a time**.

A \`String\` in its box is three numbers: the address, the length and the capacity. A move copies these three, 24 bytes on a 64-bit computer, whether the text has ten letters or ten million.

The full message has a code, \`E0382\`. Type \`rustc --explain E0382\` and the compiler tells you the whole story, with examples.

Read more: *Programming Rust* (2e), chapter 4, the part on moves. The Rust Reference, [Moved and copied types](https://doc.rust-lang.org/reference/expressions.html#moved-and-copied-types).`,
        },
      ],
    },
  ],
}

const copy: Page = {
  id: 'copy',
  title: 'Copy or clone?',
  summary: 'Small values copy themselves. The rest asks you.',
  blocks: [
    {
      t: 'start',
      title: 'A number or a notebook?',
      scene: 'Someone wants your phone number. Say it, and you both have it. Someone wants your thick notebook. Copying takes all evening, so you decide first.',
      before: 'In some languages `=` copies everything, in others it never does, and the line looks the same.',
      trouble: 'A slow copy hides in a harmless line. Or you change your copy, and the original changes as well.',
      idea: 'Small, plain values are **copied** by `=`. Everything that owns memory moves, and a full copy is made only where you write `clone`.',
      like: [
        ['phone', 'A number, told to a friend', '**copy**'],
        ['book', 'The notebook, handed over', '**move**'],
        ['printer', 'The notebook, page by page through the copier', '`.clone()`'],
      ],
      terms: [
        ['Copy', 'Types that `=` copies: numbers, `bool`, `char`, and arrays or pairs made of them.'],
        ['Clone', 'A second, complete value, made on request with `.clone()`.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does it cost to copy a number?', 'Nothing worth mentioning. An arrow to it would be just as large.'],
        ['And a list with a million items?', 'A million numbers to copy, and a second block of memory for them.'],
        ['Should both happen with the same sign?', 'If they did, I couldn’t see in the code where it gets slow.'],
        ['Where is the line between the two?', 'Does the value own anything outside itself? If not, copying it is copying all of it.'],
        ['And if I do want two complete lists?', 'Then I should have to say so. A word that everyone sees when reading.'],
        ['What are the two called?', '**`Copy`** happens by itself with `=`, for plain values. **`.clone()`** is the word for all others.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-own-copy' },
    { t: 'syntax', id: 'clone', title: 'Three lines that look alike' },
    {
      t: 'recipe',
      title: 'Copy, move or clone?',
      steps: [
        ['Ask whether the type owns something on the heap.', 'If not, `=` copies it, and both names stay good.'],
        ['Will the old name be used again?', 'If not, let it move. That costs nothing.'],
        ['Is reading enough? Lend it with `&`.', 'You need no second value just to look.'],
        ['Do you need two that can change separately? Write `.clone()`.', 'Now everyone who reads the code sees the cost.'],
      ],
    },
    {
      t: 'lab',
      id: 'array',
      title: 'An array of numbers',
      ask: {
        q: 'An array has a fixed length and no part on the heap. What is printed?',
        options: ['[9, 2, 3] [9, 2, 3]', '[1, 2, 3] [9, 2, 3]', 'The compiler refuses it'],
        miss: ['b is a copy, so a does not see the 9.', '', 'An array of numbers is copied, so a stays good.'],
        answer: 1,
        why: 'A value that is only numbers is copied whole, an array of them too.',
      },
    },
    {
      t: 'worked',
      title: 'The array in the lab, step by step',
      goal: 'An array of numbers is copied whole. So what does b[0] = 9 do to a?',
      lab: 'array',
      rows: [
        { do: 'a holds three numbers, side by side, with nothing on the heap.', now: { a: '[1, 2, 3]' } },
        { do: 'An array of numbers is copied by `=`.', now: { a: '[1, 2, 3]', b: '[1, 2, 3]' } },
        { do: 'Only b changes.', now: { a: '[1, 2, 3]', b: '[9, 2, 3]' } },
        { do: 'Both are good, and they are different.', now: { a: '[1, 2, 3]', b: '[9, 2, 3]' }, out: '[1, 2, 3] [9, 2, 3]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Copied or moved?',
          ask: '`let b = a;` for a = 3.5, a = \'x\', a = "tea", a = vec![1], a = (1, true). Where is a gone?',
          work: ["3.5, 'x' and (1, true) are plain values: copied.", '"tea" in quotes is a `&str`, only an arrow: copied.', 'The Vec owns a block on the heap: moved.'],
          answer: 'Only with the Vec.',
        },
        {
          title: 'Before and after',
          ask: 'You want to sort scores and also know the old order. Where does the `clone` go?',
          work: ['Two lists are really needed, and they will differ.', 'Clone before you change: `let old = scores.clone();`', 'Then `scores.sort();`'],
          answer: 'In front of the sort. After it, the old order is lost.',
        },
        {
          title: 'The smallest number',
          ask: 'x is 0, and the text is “Om”. After `let y = x`, are there two zeros?',
          algo: 'pl-rust-own-copy',
          input: { n: '0', w: 'Om' },
          answer: 'Yes. Being small or zero makes no difference: it is a value of its own.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Coordinates, colours, scores', 'A few numbers are quicker to copy than to point at.'],
        ['A backup before a change', 'Clone the list, sort the clone, and keep the old order.'],
        ['A value for another thread', 'Each thread can be given a clone of its own.'],
      ],
      avoid: [
        'Don’t write `clone` only to make an error go away. First see whether `&` does it.',
        'Don’t clone a large list in every pass of a loop.',
      ],
    },
    { t: 'breakit', id: 'backup', title: 'A backup first', say: 'It should print [4, 8, 15] and then [4, 8].' },
    {
      t: 'recap',
      mistakes: [
        ['Cloning a whole list to look at one number: `v.clone()[0]`.', 'It’s right, but a million numbers were copied for it.', '`v[0]` copies only that number.'],
        ['Changing the clone and looking for the change in the original.', 'The original is as before.', 'They are two values. Change the one you want to print.'],
      ],
      points: [
        'Plain values: `=` copies, and both stay good.',
        'Owners of memory: `=` moves.',
        '`clone` is the only way to a full copy, and it’s written in the code.',
      ],
    },
    {
      t: 'make',
      id: 'sorted',
      title: 'As typed, and in order',
      task: 'Print the numbers twice: first from small to large, then as they were typed. Use `v.sort()` for the order.',
      tests: [
        { input: '5 2 9\n', output: '[2, 5, 9]\n[5, 2, 9]\n' },
        { input: '3 1\n', output: '[1, 3]\n[3, 1]\n' },
        { input: '8 8 4\n', output: '[4, 8, 8]\n[8, 8, 4]\n' },
      ],
      hints: ['sort changes the list itself, so you need a second list.', 'Make it before you sort: `let mut sorted = v.clone();`', 'Then `sorted.sort();`, and print both.'],
      slips: [
        { id: 'too-late', out: ['[2, 5, 9]\n[2, 5, 9]\n', '[1, 3]\n[1, 3]\n', '[4, 8, 8]\n[4, 8, 8]\n'], say: 'Both lines are in order. Your copy was made when the list was already sorted.' },
        { id: 'wrong-order', out: ['[5, 2, 9]\n[2, 5, 9]\n', '[3, 1]\n[1, 3]\n', '[8, 8, 4]\n[4, 8, 8]\n'], say: 'Both lists are right, but the other way round. The sorted one comes first.' },
      ],
    },
    { t: 'check', ids: ['own-cp-which', 'own-cp-pair', 'own-cp-cost'] },
    {
      t: 'deeper',
      title: 'What counts as small?',
      blocks: [
        {
          t: 'md',
          md: `Copied by themselves: all whole and decimal numbers, \`bool\`, \`char\`, \`&T\` references, and arrays and tuples made only of such values. These types are called **\`Copy\`**.

Never copied by themselves: \`String\`, \`Vec\`, and everything else that owns something. If Rust copied only the box, there would be two owners. If it copied the heap too, a plain \`=\` could cost a second.

A new programmer often writes \`clone\` to calm the compiler. It is not wrong, and for a short text nobody notices. But ask first: does this code need a text of its **own**, or does it only look? For looking there is \`&\`, in the next chapter.

Read more: the standard library, [Copy](https://doc.rust-lang.org/std/marker/trait.Copy.html) and [Clone](https://doc.rust-lang.org/std/clone/trait.Clone.html). *Programming Rust* (2e), chapter 4, "Copy types: the exception to moves".`,
        },
      ],
    },
  ],
}

const functions: Page = {
  id: 'functions',
  title: 'Into a function, and back',
  summary: 'A call can take a value for good.',
  blocks: [
    {
      t: 'start',
      title: 'Will I get it back?',
      scene: 'You hand a letter to a helper. Will they read it and give it back, add a line, or post it? You want to know before you let go.',
      before: 'A C function takes a pointer. Whether it also frees the memory stands in a comment, if you are lucky.',
      trouble: 'One side thinks the other will free it, and nobody does. Or both do.',
      idea: 'In Rust the **signature** says it. `String` keeps the text, `&str` only looks, and `-> String` gives one back.',
      like: [
        ['hand', 'You give the letter away', '`fn eat(s: String)`'],
        ['eye', 'They only read it', '`fn look(s: &str)`'],
        ['gift', 'You get one back', '`-> String`'],
      ],
      terms: [
        ['Signature', 'The first line of a function: its name, what it takes, and what it gives back.'],
        ['Hand back', 'The last line of a function, without a semicolon, is its result. It moves to the caller.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What do I want to know when I hand something over?', 'Whether I get it back, and whether it is still the same.'],
        ['Where can I look without reading the whole function?', 'At its first line. That is all a caller sees.'],
        ['What must stand there?', 'What it does with the thing: only look, change it, or keep it.'],
        ['Is a comment enough?', 'No. A comment can be old or wrong, and nobody checks it.'],
        ['What does get checked?', 'The type. If it says “the text itself”, the text moves in. If it says “only a look”, it stays with me.'],
        ['So how do I read a function?', 'By its **signature**: `String` takes, `&str` looks, `-> String` gives you one.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-own-call' },
    { t: 'syntax', id: 'params', title: 'The signature says who keeps it' },
    {
      t: 'recipe',
      title: 'How to choose what a function takes',
      steps: [
        ['Does it only read? Take a reference, `&str` or `&[T]`.', 'The caller keeps the value and pays nothing.'],
        ['Does it keep the value or use it up? Take it whole.', 'Then the caller sees that it is gone.'],
        ['Does it make something new? Give it back as `String` or `Vec`.', 'The caller becomes the owner and frees it one day.'],
        ['Now read only the signature. Does it say all this?', 'Whoever calls it sees nothing else.'],
      ],
    },
    {
      t: 'lab',
      id: 'again',
      title: 'The same name again',
      ask: {
        q: 'show takes the text. Then there is a second let a. What is the last line?',
        options: ['milk 3', 'milk 4', 'The compiler refuses it'],
        miss: ['', 'n was counted inside show, for the first text.', 'The second a is a new variable. It has nothing to do with the text that is gone.'],
        answer: 0,
        why: 'The first text went into show and ended there. The new a owns a new one.',
      },
    },
    {
      t: 'worked',
      title: 'Another word, step by step',
      goal: 'The text rain goes into two calls. Who owns it after each?',
      algo: 'pl-rust-own-call',
      input: { w: 'rain' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Read three signatures',
          ask: '`fn len(s: &str) -> usize`, `fn save(s: String)`, `fn upper(s: &str) -> String`. What do you still have after each?',
          work: ['len only looks: you keep your text and get a number.', 'save takes it: your text is gone.', 'upper looks, and gives you a new one.'],
          answer: 'Your text; nothing; both texts.',
        },
        {
          title: 'Does it have to take it?',
          ask: '`fn is_long(s: String) -> bool { s.len() > 9 }`. What would you change?',
          work: ['It reads the length, and that is all.', 'Yet the caller loses the text for it.'],
          answer: 'Take `s: &str`. Then the call is `is_long(&name)`, and name stays good.',
        },
        {
          title: 'The function returns nothing',
          ask: 'The last line is `s;` in a function with `-> String`. Why does the compiler complain?',
          work: ['With the semicolon, the line is finished and gives nothing on.', 'So the function hands back `()`.', '`mismatched types: expected String, found ()`.'],
          answer: 'Leave out the semicolon: the last line without one is the result.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Storing something', '`Vec::push` takes the value, because the list keeps it.'],
        ['Using something up', '`String::into_bytes` takes the text and hands back its bytes, without copying.'],
        ['Finishing a job', '`JoinHandle::join` takes the handle, so nobody can wait twice.'],
      ],
      avoid: [
        'The function only prints or counts. Then lend the value.',
      ],
    },
    { t: 'breakit', id: 'loop', title: 'Three things to buy', say: 'It should print the three things, and then 3 in all.' },
    {
      t: 'recap',
      mistakes: [
        ['Not storing what a function hands back: `polite(name);`.', 'The new text is freed at once, and nobody has seen it.', 'Give it an owner: `let name = polite(name);`.'],
        ['Putting a semicolon after the last line `s`.', '`mismatched types`: the function gives back nothing', 'Leave the semicolon off the result.'],
      ],
      points: [
        'A call moves a value in, just as `=` does.',
        'Handing back moves it out again.',
        'The signature says who owns it afterwards.',
      ],
    },
    { t: 'arrange', id: 'there-back', title: 'There and back', goal: 'polite takes a name and hands back a longer one. It prints Dr. Asha.' },
    {
      t: 'make',
      id: 'guests',
      title: 'The guest list',
      task: 'Write `add`. It takes the list and a name, puts the name at the end unless it is there already, and hands the list back.',
      tests: [
        { input: 'asha ravi asha\n', output: '["asha", "ravi"]\n' },
        { input: 'om\n', output: '["om"]\n' },
        { input: 'tara om om zoya tara\n', output: '["tara", "om", "zoya"]\n' },
      ],
      hints: ['The parameter needs `mut`, because the function changes what it owns.', 'Is it there already? `list.contains(&name)`', 'The last line of the function is `list`, without a semicolon.'],
      slips: [
        { id: 'repeats', out: ['["asha", "ravi", "asha"]\n', '["om"]\n', '["tara", "om", "om", "zoya", "tara"]\n'], say: 'Some guests are on the list twice. Look for the name before you add it.' },
        { id: 'new-list', out: ['["asha"]\n', '["om"]\n', '["tara"]\n'], say: 'Only the last name is left. Hand back the list you were given, not a new one.' },
      ],
    },
    { t: 'check', ids: ['own-fn-reads', 'own-fn-for', 'own-fn-return'] },
    {
      t: 'deeper',
      title: 'When should a function take?',
      blocks: [
        {
          t: 'md',
          md: `Let the parameter say what the function needs.

| It wants to | Parameter |
|---|---|
| look | \`&str\`, \`&[T]\`, \`&T\` |
| change yours | \`&mut T\` |
| keep it, or use it up | \`String\`, \`Vec<T>\`, \`T\` |

If a function needs a text of its own, it should take a \`String\` rather than take \`&str\` and clone in secret. Then the caller sees the price, and can give away one that is no longer needed.

Handing back a big value is cheap. Usually it is not even moved: the caller sets the place aside, and the function fills it.

Read more: Rust API Guidelines, [caller decides where to copy](https://rust-lang.github.io/api-guidelines/flexibility.html#caller-decides-where-to-copy-and-place-data-c-caller-control). *The Rust Programming Language*, chapter 4.1, "Ownership and functions".`,
        },
      ],
    },
  ],
}

const out: Page = {
  id: 'out',
  title: 'Taking out of a list',
  summary: 'What is taken must not leave a hole.',
  blocks: [
    {
      t: 'start',
      title: 'No gap on the shelf',
      scene: 'In a shop, five people wait in line. The one in the middle is called up. Nobody should be left talking to an empty spot.',
      before: 'In C++ you can move an item out of a list. An unknown rest stays behind in its place.',
      trouble: 'The list still counts it. The next loop reads the rest as if it were a real item.',
      idea: 'A list owns its items, so it must stay **whole**. Close the gap, leave a stand-in, or take a copy.',
      like: [
        ['people', 'Everyone behind moves up', '`remove(i)`'],
        ['swap', 'A stand-in takes the place', '`take` or `replace`'],
        ['copy', 'A photo, and the person stays', '`.clone()`'],
      ],
      terms: [
        ['Index', 'The number of a place in a list, starting at 0.'],
        ['Empty value', 'What `take` leaves behind: `""` for a text, `[]` for a list, 0 for a number.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does the list do at its end?', 'It frees every item, from the first to the last. It relies on each place being good.'],
        ['What if I had taken one out, and left the place as it was?', 'Then the list would free something that belongs to me by now. Twice freed.'],
        ['Could the list remember which places are empty?', 'It would have to check at every access. And i is known only while the program runs.'],
        ['So what must be true right after I take something?', 'Each place in the list holds a real value again.'],
        ['How can I reach that?', 'Close the gap. Or put something else in the place. Or take only a copy.'],
        ['What are these three called?', '**`remove`**, **`mem::take`** and **`clone`**. A bare `v[i]` can do none of them, so it is refused.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-own-out' },
    { t: 'syntax', id: 'takes', title: 'Four ways to get an item' },
    {
      t: 'recipe',
      title: 'How to get an item out of a list',
      steps: [
        ['Do you only want to read it? Use `&v[i]`.', 'Nothing has to leave the list.'],
        ['Is it the last one? Use `pop`.', 'Nobody has to move up.'],
        ['Must the list be shorter afterwards? Use `remove(i)`.', 'It closes the gap, and later items move up.'],
        ['Must the place stay? Use `std::mem::take`.', 'An empty value holds it, and nothing moves.'],
      ],
    },
    {
      t: 'lab',
      id: 'take',
      title: 'What take leaves behind',
      ask: {
        q: 'What does the list look like after take?',
        options: ['["milk"]', '["", "milk"]', '["tea", "milk"]'],
        miss: ['That is what remove would do.', '', 'take gives you the text itself, not a copy.'],
        answer: 1,
        why: 'The place stays, with an empty text in it.',
      },
    },
    {
      t: 'worked',
      title: 'Another place, step by step',
      goal: 'Take out place 2 this time, the last of three.',
      algo: 'pl-rust-own-out',
      input: { i: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'All of them, one by one',
          ask: 'You want to own every name in v, and v isn’t needed later. Do you call `remove(0)` in a loop?',
          work: ['Each `remove(0)` moves all the others up.', '`for name in v` hands them out one after another.', 'Nothing shifts, because the list is used up as a whole.'],
          answer: '`for name in v`. With 1000 names it saves about half a million moves.',
        },
        {
          title: 'Swap two of them',
          ask: 'You want to exchange places 0 and 2. Do you need `clone`?',
          work: ['Taking one out would leave a hole for a moment.', '`v.swap(0, 2)` does both in one step.'],
          answer: 'No. After `swap` each place is full, and nothing was copied.',
        },
        {
          title: 'The first one',
          ask: 'This time place 0 is removed. Which text does `take` get afterwards?',
          algo: 'pl-rust-own-out',
          input: { i: '0' },
          answer: 'milk. After the removal it has moved up to place 0.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A queue at a counter', 'Take one out, and the others move up.'],
        ['Changing a value from inside a struct', '`take` gets a field out while the struct is only lent to you.'],
        ['Emptying a buffer', 'Take the full list to work on it, and an empty one is ready for the next round.'],
      ],
      avoid: [
        'Don’t call `remove(0)` again and again on a long list. `VecDeque` takes from the front for free.',
        'Don’t clone when `&v[i]` is enough.',
      ],
    },
    { t: 'breakit', id: 'first', title: 'Who is first?', say: 'It should print Asha of 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `remove(3)` on a list of three.', 'The program stops: `removal index (is 3) should be < len (is 3)`', 'Check the length first, or use `pop`.'],
        ['Removing place 0 and then place 1, to take the first two.', 'The first and the third are gone.', 'After the first `remove`, everyone has moved up. Remove place 0 twice.'],
      ],
      points: [
        'You can’t move out of `v[i]`: that would leave a hole.',
        '`remove` closes the gap, `take` leaves an empty value, `clone` leaves the original.',
        '`&v[i]` is enough for looking.',
      ],
    },
    {
      t: 'make',
      id: 'queue',
      title: 'Who is served?',
      task: '`add om` puts om at the end of the queue. `serve 1` takes the person at place 1 out, wherever that is, and prints the name. The others keep their order.',
      tests: [
        { input: 'add om\nadd zoya\nadd ravi\nserve 0\nserve 0\n', output: 'om\nzoya\n' },
        { input: 'add a\nadd b\nadd c\nadd d\nserve 1\nserve 1\nserve 0\n', output: 'b\nc\na\n' },
      ],
      hints: ['Adding is `queue.push(...)`, with a text of its own: `what.to_string()`.', '`queue.remove(i)` takes the text out and hands it to you.', 'i has to be a number: `let i: usize = what.parse().unwrap();`'],
      slips: [
        { id: 'stays', out: ['om\nom\n', 'b\nb\na\n'], say: 'The same person is served again. Looking at a name does not take it out of the queue.' },
        { id: 'swaps', out: ['om\nravi\n', 'b\nd\na\n'], say: 'Someone from the end jumped the queue. swap_remove fills the gap with the last one.' },
      ],
    },
    { t: 'check', ids: ['own-ou-why', 'own-ou-number', 'own-ou-cheap'] },
    {
      t: 'deeper',
      title: 'Taking a part of something',
      blocks: [
        {
          t: 'md',
          md: `You may take one part of a tuple or a record: after \`let name = pair.0;\` the compiler knows that \`pair.0\` is empty and \`pair.1\` is not. For a list it cannot know which place you mean, because \`i\` is worked out while the program runs. So it refuses all of them.

\`std::mem::take(&mut x)\` leaves the default value: an empty text, an empty list, 0. \`std::mem::replace(&mut x, new)\` leaves the value you give. Both cost the same as a move.

To take everything out, one after another: \`for x in v\` uses the list up, and \`v.drain(..)\` empties it but keeps its memory.

Read more: the standard library, [mem::take](https://doc.rust-lang.org/std/mem/fn.take.html). *Programming Rust* (2e), chapter 4, "Moves and indexed content".`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [owner, move, copy, functions, out]
