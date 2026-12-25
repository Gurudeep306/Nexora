import type { Page } from '@/learn/types'

/* Structs and impl: the shared words. The Rust is in in/rust.ts. */

const method: Page = {
  id: 'method',
  title: 'What is self?',
  summary: 'A method gets the value before the dot as self.',
  blocks: [
    {
      t: 'start',
      title: 'Ask the room itself',
      scene: 'You are buying a carpet. For each room you need its area. You’d like to ask the room: how large are you?',
      before: 'Loose variables, `w1`, `h1`, `w2`, `h2`, and a function that takes two numbers.',
      trouble: 'Mix up `w1` and `h2`, and the program calculates happily with two different rooms.',
      idea: 'A **struct** keeps together what belongs together. A **method** is a function that such a value can be asked for: `r.area()`.',
      like: [
        ['house', 'One room with its sides', '`Rect { w: 3, h: 4 }`'],
        ['question', '“How large are you?”', '`r.area()`'],
        ['hand', '“Me, this one”', '`self`'],
      ],
      terms: [
        ['Struct', 'A type of your own, made of named fields.'],
        ['`impl`', 'The block in which the functions of a type stand.'],
        ['Method', 'A function whose first parameter is self. You call it with a dot.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['How many facts make up one room?', 'Two sides. Alone, neither of them says anything about the area.'],
        ['What goes wrong when they are apart?', 'Nothing tells me which width belongs to which height. With ten rooms I have twenty loose numbers.'],
        ['So what comes first?', 'One value that holds both, with a name for each: a width, a height.'],
        ['Who knows how to work out the area?', 'It needs nothing but the room itself. So the question belongs to the room.'],
        ['How does the function know which room is meant?', 'By the one that is asked. It stands in front of the dot, and inside it is called self.'],
        ['What are the two parts called?', 'The bundle is a **struct**, the question a **method**: `r.area()`.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-sct-method' },
    { t: 'syntax', id: 'parts', title: 'Fields here, methods there' },
    {
      t: 'recipe',
      title: 'How to write a method',
      steps: [
        ['Write the struct with its fields.', 'They say what such a value consists of.'],
        ['Open an `impl Rect { … }`.', 'What stands in there belongs to the type.'],
        ['Write `&self` as the first parameter.', 'That is the value before the dot.'],
        ['Read the fields with `self.w`.', 'Without self, the function wouldn’t know whose w you mean.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another room, step by step',
      goal: 'A room of 5 by 2 is made wider. What does it say about its area?',
      algo: 'pl-rust-sct-method',
      input: { w: '5', h: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A phone plan',
          ask: 'A plan has a price of ₹300 for 28 days. What are the fields, and what would be a method?',
          work: ['What it is: `price: 300`, `days: 28`.', 'What one can ask it: the price per day.', '`self.price / self.days` needs only its own fields.'],
          answer: 'Two fields and a method `per_day(&self)`. It gives 10 in whole rupees.',
        },
        {
          title: 'With a dot or with ::?',
          ask: '`Rect::square(4)` or `r.square(4)`?',
          work: ['Before the call there is no r. It is only being made.', 'So nobody can stand in front of a dot.', 'The function belongs to the type, and has no self.'],
          answer: '`Rect::square(4)`. Once you have one, ask it with a dot.',
        },
        {
          title: 'A square room',
          ask: 'Both sides are 1. What does it say before and after `widen`?',
          algo: 'pl-rust-sct-method',
          input: { w: '1', h: '1' },
          answer: 'First 1, then 3: only the width has grown, by 2.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Everything with a dot', '`v.len()` and `s.trim()` are methods too.'],
        ['Things from your subject', 'An order, an account, a place in a town.'],
        ['Making a new one', '`Rect::square(3)`: a function without self, called with `::`.'],
      ],
      avoid: [
        'You only bundle two values for a moment. A pair `(w, h)` is enough.',
      ],
    },
    { t: 'breakit', id: 'noself', title: 'The area of a room', say: 'It should print 12.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting self in the body: `w * h`.', '`cannot find value \'w\' in this scope`', 'Write `self.w * self.h`.'],
        ['Leaving out the brackets: `r.area`.', '`attempted to take value of method`', 'A method is called: `r.area()`.'],
      ],
      points: [
        'Fields: what it is. Methods: what you can ask it.',
        '`r.area()` puts r in as `self`.',
        'With a dot when there’s self, with `::` when there isn’t.',
      ],
    },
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
    {
      t: 'start',
      title: 'Look at it, repaint it, scrap it',
      scene: 'You take your car to three people. One looks at it, one repaints it, one scraps it. After the third, you have no car.',
      before: 'A method’s name must tell whether it changes the object, and names can mislead.',
      trouble: 'You call something that sounds harmless, and afterwards the order is changed or closed.',
      idea: 'The first parameter says it: **`&self`** looks, **`&mut self`** changes, **`self`** takes it for good.',
      like: [
        ['eye', 'One looks', '`&self`'],
        ['pencil', 'One repaints', '`&mut self`'],
        ['bin', 'One scraps it', '`self`'],
      ],
      terms: [
        ['Receiver', 'The value before the dot, the one that becomes self.'],
        ['`Self`', 'With a capital S: the type itself, a short word for its name.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What do I fear when I hand over my car?', 'Not that someone looks. I want to know beforehand whether it comes back changed, or at all.'],
        ['How many things can happen to it?', 'Three: it stays as it is, it comes back different, or it doesn’t come back.'],
        ['Can the name of a workshop tell me?', 'It can mislead me. A promise is better, one that somebody checks.'],
        ['Where would I look for that promise?', 'In the first line of the method, before I call it. There stands how it takes the value.'],
        ['Which of them should I give when I write one?', 'The smallest that does the job. Whoever only looks needs no paint.'],
        ['How are the three written?', '**`&self`** looks, **`&mut self`** changes, **`self`** takes it for good.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-sct-selves' },
    { t: 'syntax', id: 'three', title: 'Three promises' },
    {
      t: 'recipe',
      title: 'Which self do I write?',
      steps: [
        ['Begin with `&self`.', 'It allows the most to your callers.'],
        ['Does the method write to a field? Then `&mut self`.', 'The caller then needs `let mut`.'],
        ['Should the value be gone afterwards? Then `self`.', 'Nobody can send an order twice.'],
        ['Should calls follow one another? Take `self` and give back `Self`.', 'So `Pen::new().color("red")` works.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another order, step by step',
      goal: '4 teas, then 1 more. Which call ends it?',
      algo: 'pl-rust-sct-selves',
      input: { n: '4', m: '1' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three questions to a bank account',
          ask: 'balance, deposit, close. Which self for each?',
          work: ['balance only reads: `&self`.', 'deposit changes the amount: `&mut self`.', 'After close nobody may use it: `self`.'],
          answer: '`&self`, `&mut self`, `self`. After `close`, a deposit doesn’t even compile.',
        },
        {
          title: 'Why does it not compile?',
          ask: '`let p = Purse { money: 5 }; p.add(3);` with `fn add(&mut self, n: i32)`.',
          work: ['add wants to change p.', 'p was made without `mut`, so it may not be changed.', 'The message: cannot borrow `p` as mutable.'],
          answer: 'Write `let mut p`. Both sides must agree: the method and the owner.',
        },
        {
          title: 'The smallest order',
          ask: '1 tea, and 1 more. Which call can come only once?',
          algo: 'pl-rust-sct-selves',
          input: { n: '1', m: '1' },
          answer: 'send. It takes the order with it. Looking and adding could be repeated.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Questions', '`len`, `is_empty`: always `&self`.'],
        ['Changes', '`push`, `clear`: always `&mut self`.'],
        ['Turning into something else', '`into_bytes`, `into_iter`: they use the value up.'],
      ],
      avoid: [
        '`self` for a method that only calculates. The caller loses the value for nothing.',
      ],
    },
    { t: 'breakit', id: 'counter', title: 'Count the steps', say: 'It should print 5.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling a `&mut self` method on `let o`.', '`cannot borrow \'o\' as mutable`', 'Write `let mut o`.'],
        ['Using the value after a method with `self`.', '`borrow of moved value`', 'It’s gone. Ask before, or let the method take `&self`.'],
      ],
      points: [
        '`&self` looks, `&mut self` changes, `self` takes.',
        'The compiler holds the method to its word.',
        'Start with the smallest right: `&self`.',
      ],
    },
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
    {
      t: 'start',
      title: 'Nobody reaches into the safe',
      scene: 'At the bank you don’t take money out of the safe yourself. You go to the counter. There they count, check and write it down.',
      before: 'All fields are open. Any line in the program can write into them.',
      trouble: 'Somewhere someone writes a mark of 500. Which of the 200 places was it?',
      idea: 'Make the field **private** and offer a few functions. Then there’s one place that checks, and a wrong value can’t arise.',
      like: [
        ['lock', 'The safe', 'a private field'],
        ['door', 'The counter', '`pub fn add`'],
        ['checked', 'They check the form', '`new` gives back an `Option`'],
      ],
      terms: [
        ['Private', 'Visible only in its own module. In Rust that’s the normal case.'],
        ['`pub`', 'Makes something visible outside.'],
        ['Module', 'A closed part of the program: `mod bank { … }`, or a file.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-sct-story-counter', caption: 'Only the counter touches the safe. So the rule is kept, whoever comes.' },
    {
      t: 'reason',
      steps: [
        ['Which rule should always be true?', 'A mark lies between 0 and 100. In the safe, the money and the book agree.'],
        ['Who can break it?', 'Anyone who can write into the value. With open doors, that is the whole program.'],
        ['Can I check before every use?', 'Yes, in 200 places. And in the 201st I forget it.'],
        ['Is there a better moment?', 'When the value comes in. If a wrong one never gets in, nobody has to look for it later.'],
        ['What must I lock for that?', 'The field itself. Then the only ways in are the few functions I offer, and each of them checks.'],
        ['What does that look like?', 'A **private field**, and `pub` functions as its doors. `new` is the first one.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-sct-door' },
    { t: 'syntax', id: 'new', title: 'new, and what is private' },
    {
      t: 'recipe',
      title: 'How to protect a rule',
      steps: [
        ['Say the rule in one sentence.', '“A score is from 0 to 100.”'],
        ['Leave the field without `pub`.', 'Now only this module can write to it.'],
        ['Write a `new` that checks and can say None.', 'So no wrong value is ever made.'],
        ['Let each `&mut self` method keep the rule.', 'These are the only places you must check.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two other tries, step by step',
      goal: '101 and 60, then plus 50. What does the score show?',
      algo: 'pl-rust-sct-door',
      input: { a: '101', b: '60', k: '50' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A percentage',
          ask: 'A battery shows 0 to 100. Which doors does it need, and what does each check?',
          work: ['`new(n)`: refuse what is not from 0 to 100.', '`use_up(n)`: never below 0.', '`level()`: only reads, so it checks nothing.'],
          answer: 'Two doors that check, one that shows. Nobody can set 140.',
        },
        {
          title: 'Start before end',
          ask: 'A booking has from and to, and from must not be after to. Why not two open fields?',
          work: ['Each field alone may be fine: 5 and 3.', 'The rule is about **both**, so only a function that sees both can check it.', '`new(from, to)` compares them once.'],
          answer: 'Keep them private and let `new` refuse 5 to 3.',
        },
        {
          title: 'Right at the edge',
          ask: 'The first try is 101, the second is 100. Then 1 is added. What happens?',
          algo: 'pl-rust-sct-door',
          input: { a: '101', b: '100', k: '1' },
          answer: '101 is refused, 100 is fine, and it stays at 100. The edge belongs to the rule.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Values with limits', 'Marks, percentages, times of day.'],
        ['Parts that must fit together', 'A `String` promises correct UTF-8, so its bytes are private.'],
        ['Changing it later', 'What nobody sees, you can rebuild without breaking anyone’s code.'],
      ],
      avoid: [
        'A plain bundle without a rule, such as a point with x and y. Open fields are simpler.',
      ],
    },
    { t: 'breakit', id: 'private', title: 'Fifty more', say: 'It should print 150.' },
    {
      t: 'recap',
      mistakes: [
        ['Making everything `pub` because of an error.', 'It compiles, and the check is gone.', 'Ask what the caller wants to do, and offer a function for that.'],
        ['Checking in `new`, but not in `add`.', 'The value is right at first and wrong later.', 'Every way in needs the check.'],
      ],
      points: [
        'Fields are private until you write `pub`.',
        'Few doors, and a check at each.',
        'Then a wrong value can’t exist.',
      ],
    },
    {
      t: 'make',
      id: 'clock',
      title: 'A clock that is never wrong',
      task: 'Each line is `h m plus`. The clock sits in a `mod`, so main has only three doors. `new` gives None for a time that does not exist, `add` moves on by some minutes, over midnight too, and `show` gives `09:05`.',
      tests: [
        { input: '23 50 20\n25 0 5\n', output: '00:10\nbad\n' },
        { input: '9 5 0\n', output: '09:05\n' },
        { input: '12 60 1\n0 0 1500\n', output: 'bad\n01:00\n' },
      ],
      hints: ['In new: `(h < 24 && m < 60).then_some(Clock { h, m })`.', 'Turn it all into minutes: `h * 60 + m + plus`, and take the rest of 24 * 60.', 'In show, `{:02}` writes a number with two digits.'],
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
    {
      t: 'start',
      title: 'The last one out switches off the light',
      scene: 'Three doors are opened one after the other: garden, house, room. On the way back they’re closed in reverse: room, house, garden.',
      before: 'You close things by hand at the end of a function: files, connections, locks.',
      trouble: 'An early `return` in the middle skips the end. The file stays open.',
      idea: 'Write the tidying up **once**, in `drop`. Rust calls it when the value ends, whichever way the function is left.',
      like: [
        ['door', 'A door that closes by itself', '`impl Drop`'],
        ['layers', 'Last opened, first closed', 'reverse order'],
        ['key', 'Close this one now', '`drop(b)`'],
      ],
      terms: [
        ['Drop', 'The trait for tidying up. Its method `drop` runs at the end of a value.'],
        ['Trait', 'A list of methods that a type promises to have. A later chapter shows them in full.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-sct-story-doors', caption: 'In through every door, and out again. Which one must be shut first?' },
    {
      t: 'reason',
      steps: [
        ['What belongs to opening something?', 'Closing it. The two are a pair, but in the program they are far apart.'],
        ['How do I forget the second half?', 'I leave early: a `return`, an error, a `?`. The line at the end is never reached.'],
        ['Which moment comes in every case?', 'The end of the variable. However I leave, it stops existing.'],
        ['Could the closing hang on that moment?', 'Yes. Then it belongs to the value, and not to each function that uses it.'],
        ['In which order should several close?', 'The last first. What was opened later may still need what was opened before it.'],
        ['Where do I write it?', 'In **`drop`**, once for the type. Rust calls it at the end of every value.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-sct-drop' },
    { t: 'syntax', id: 'impl', title: 'What should happen at the end' },
    {
      t: 'recipe',
      title: 'How to let a value tidy up',
      steps: [
        ['Ask what has to happen at the end.', 'Memory frees itself; you only add what is special.'],
        ['Write `impl Drop for Door` with `fn drop(&mut self)`.', 'It runs once for each value.'],
        ['Never call `x.drop()` yourself.', 'It would run twice, so Rust refuses it.'],
        ['Does it have to end earlier? Write `drop(x)`.', 'This function takes x, and x ends there.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other doors, step by step',
      goal: 'Doors 5, 6 and 7: one is closed early. In which order do they close?',
      algo: 'pl-rust-sct-drop',
      input: { n: '5' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Leaving through the side door',
          ask: 'A file is opened in line 1. In line 3 a `?` leaves the function with an error. Is the file closed?',
          work: ['The variable with the file ends when the function is left.', 'It doesn’t matter which line does it.', 'At its end, `drop` closes the file.'],
          answer: 'Yes. In C, line 3 would have needed its own `fclose`.',
        },
        {
          title: 'Given away',
          ask: 'a is moved into a function, and the function ends. When does a’s drop run: there, or at the end of main?',
          work: ['The move made the parameter the owner.', 'The parameter ends with the function.', 'Later, main has nothing left to close.'],
          answer: 'At the end of that function, and only once.',
        },
        {
          title: 'Other numbers',
          ask: 'Doors 8, 9 and 10, and the middle one is closed early. What is the order?',
          algo: 'pl-rust-sct-drop',
          input: { n: '8' },
          answer: '9, then 10, then 8. Early ones first, then the rest from the last to the first.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Files and connections', 'They close when their variable ends.'],
        ['Locks', 'The lock opens at the brace, even after an early `return`.'],
        ['Measuring time', 'Start in `new`, print the time in `drop`.'],
      ],
      avoid: [
        'Something that can fail and must be noticed. `drop` gives back no error, so offer a method for it.',
      ],
    },
    { t: 'breakit', id: 'call', title: 'Close it now', say: 'It should print bye tea, then end.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `let _ = Door(1);`.', 'It closes at once, not at the end.', '`_` keeps nothing. Use a name: `let _door = Door(1);`.'],
        ['Relying on `drop` after `std::process::exit`.', 'It doesn’t run.', '`exit` ends the program at once. Let `main` come to its end.'],
      ],
      points: [
        '`drop` runs by itself, once.',
        'Last made, first gone.',
        '`drop(x)` ends a value early.',
      ],
    },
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

A type with Drop cannot be Copy: two copies would close the same door twice.

Not guaranteed: \`std::mem::forget\`, \`process::exit\`, and values that own each other in a circle.

Read more: [Drop](https://doc.rust-lang.org/std/ops/trait.Drop.html) and [Destructors](https://doc.rust-lang.org/reference/destructors.html). *Programming Rust* (2e), chapter 13, "Drop". *Rust for Rustaceans*, chapter 1.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [method, selves, door, drop]
