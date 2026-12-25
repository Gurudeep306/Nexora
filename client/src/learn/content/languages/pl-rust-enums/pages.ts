import type { Page } from '@/learn/types'

/* Enums and match: the shared words. The Rust is in in/rust.ts. */

const data: Page = {
  id: 'data',
  title: 'One of several',
  summary: 'Each variant carries its own data.',
  blocks: [
    {
      t: 'start',
      title: 'Card, cash or voucher?',
      scene: 'At the till you pay by card, in cash or with a voucher. A card has a number, a voucher a code, cash neither. Never two at once.',
      before: 'One record with all the fields: card number, code, amount, and a note saying which counts.',
      trouble: 'Most fields are empty. Nothing prevents a cash payment with a card number.',
      idea: 'An **enum** is exactly one of several kinds, and each kind brings **its own data**.',
      like: [
        ['card', 'By card, with a number', '`Card(String)`'],
        ['ticket', 'With a voucher and its code', '`Voucher { code }`'],
        ['coins', 'In cash, nothing more to say', '`Cash`'],
      ],
      terms: [
        ['Enum', 'A type that is one of several kinds, which you list.'],
        ['Variant', 'One of these kinds, such as `Shape::Circle`.'],
        ['`match`', 'Looks which variant it is and takes out its data.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What is the same for every payment?', 'It is made in exactly one of the three ways.'],
        ['What is different?', 'What I have to know about it. A number, a code, or nothing more.'],
        ['What happens with one form for all of them?', 'It has fields that don’t belong. Then cash with a card number can be written down, though it makes no sense.'],
        ['So what would a good form look like?', 'First the kind. Then only the fields of this kind.'],
        ['How do I read such a form?', 'I look at the kind first. Only then do I know which fields there are.'],
        ['How do I say that in Rust?', 'With an **enum**: a list of kinds, each with its own data. And `match` looks at the kind first.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-enm-data' },
    { t: 'syntax', id: 'variants', title: 'Three kinds of variants' },
    {
      t: 'recipe',
      title: 'How to describe a choice',
      steps: [
        ['List the kinds.', 'If it’s always exactly one of them, an enum fits.'],
        ['Give each kind only the data it needs.', 'So an impossible mixture can’t be written.'],
        ['Make a value with `Shape::Circle(2)`.', 'The name of the enum stands in front.'],
        ['Get at the data with `match`.', 'You get a radius only where there is one.'],
      ],
    },
    {
      t: 'lab',
      id: 'lend',
      title: 'Is the text still there?',
      ask: {
        q: 'match &m looks at a message that holds a String. After it, m is printed again. What happens?',
        options: ['The compiler refuses it: the text has moved', 'The second line is empty', 'Both lines are printed'],
        miss: ['It would, with match m. Look for the &.', 'Nothing was taken out of m.', ''],
        answer: 2,
        why: 'With &m the arm gets a & to the text. Without it, the text would move out of m.',
      },
    },
    {
      t: 'worked',
      title: 'Other shapes, step by step',
      goal: 'A circle with 1, and a rectangle of 5 by 6. Which arm does each take?',
      algo: 'pl-rust-enm-data',
      input: { r: '1', w: '5', h: '6' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How does the message come?',
          ask: 'By mail to an address, by SMS to a number, or not at all. How do you write the enum?',
          work: ['Three kinds, so three variants.', 'Two of them bring something along: `Mail(String)` and `Sms(u64)`.', 'The third brings nothing: `Off`.'],
          answer: '`enum Notify { Mail(String), Sms(u64), Off }`. An SMS without a number can’t be written down.',
        },
        {
          title: 'How many values are there?',
          ask: 'A lamp is `Off` or `On(level)` with level from 1 to 3. How many different values? And with a bool and a level?',
          work: ['Off is one value, On has three: 4.', 'A bool with a level from 1 to 3 has 2 · 3 = 6.', 'The two extra ones say: off, but with a level.'],
          answer: '4 against 6. The enum leaves out exactly those that mean nothing.',
        },
        {
          title: 'The smallest shapes',
          ask: 'A circle with r = 9, and a rectangle of 1 by 1. Which arm takes which?',
          algo: 'pl-rust-enm-data',
          input: { r: '9', w: '1', h: '1' },
          answer: 'The kind decides, never the size. The numbers are read only after the arm is found.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Messages', 'Text, picture, or “has left the chat”.'],
        ['Option and Result', 'They’re ordinary enums: Some or None, Ok or Err.'],
        ['Commands', 'Go to, turn, stop: each with its own numbers.'],
      ],
      avoid: [
        'All kinds have the same fields and differ only in a number. Take a struct.',
      ],
    },
    { t: 'breakit', id: 'field', title: 'How large is it?', say: 'It should print 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Making a value without the enum’s name: `Circle(2)`.', '`cannot find … \'Circle\' in this scope`', '`Shape::Circle(2)`, or `use Shape::*;` above.'],
        ['Taking the text out in a `match m`, and using m again.', '`borrow of partially moved value`', 'Look only: `match &m`.'],
      ],
      points: [
        'Exactly one variant at a time.',
        'Each brings its own data.',
        'You reach the data only through a pattern.',
      ],
    },
    {
      t: 'make',
      id: 'area',
      title: 'The area of all',
      task: 'Write `area`. A circle counts 3 · r · r, a rectangle w · h, and a dot 0. main reads the shapes and adds up.',
      tests: [
        { input: 'circle 2\nrect 3 4\n', output: '24\n' },
        { input: 'dot\n', output: '0\n' },
        { input: 'rect 2 2\ncircle 1\ndot\n', output: '7\n' },
      ],
      hints: ['`match self { … }` with an arm for each variant.', '`Shape::Circle(r) => 3 * r * r,`', 'The named fields: `Shape::Rect { w, h } => w * h,`'],
      slips: [
        { id: 'edge', out: ['26\n', '0\n', '11\n'], say: 'For the rectangle this is the way around it. The area is w times h.' },
        { id: 'once', out: ['18\n', '0\n', '7\n'], say: 'The radius counts twice: r times r.' },
      ],
    },
    { t: 'check', ids: ['enm-da-size', 'enm-da-option', 'enm-da-when'] },
    {
      t: 'deeper',
      title: 'What it looks like in memory',
      blocks: [
        {
          t: 'md',
          md: `An enum is a tag and room for the largest variant. If one variant is much larger than the others, all values pay for it. Put its data into a \`Box\`, and clippy will tell you when that is worth it.

Sometimes there is no tag: \`Option<&T>\` uses the address 0 for None. The compiler finds such unused values by itself and calls them a **niche**.

Languages with classes would use one class per shape. An enum fits when you know **all cases** and add functions often. Traits fit when others should be able to add cases.

Read more: *The Rust Programming Language*, [Defining an enum](https://doc.rust-lang.org/book/ch06-01-defining-an-enum.html). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 10. Gjengset, *Rust for Rustaceans*, chapter 2.`,
        },
      ],
    },
  ],
}

const cases: Page = {
  id: 'cases',
  title: 'No case is left out',
  summary: 'match wants an answer for every variant.',
  blocks: [
    {
      t: 'start',
      title: 'A new colour at the traffic light',
      scene: 'Suppose traffic lights get a new colour tomorrow. Every driver must know what it means, before the first one shows it.',
      before: 'A `switch` in C takes a new value without a word, and simply does nothing with it.',
      trouble: 'You add a kind and forget one of twenty places. It shows up when a customer uses it.',
      idea: '`match` wants an answer for **every** variant. If one is missing, the program isn’t built, and the message names it.',
      like: [
        ['list', 'All the colours', 'the variants of the enum'],
        ['checklist', 'An answer for each', 'the arms of `match`'],
        ['bell', '“Blue is missing!”', '`non-exhaustive patterns`'],
      ],
      terms: [
        ['Arm', 'One line of a match: a pattern, `=>`, and what to do.'],
        ['Exhaustive', 'Complete: no value is left without an arm.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-enm-story-lights', caption: 'A driver knows three colours. Put a B into the street, or leave it out.' },
    {
      t: 'reason',
      steps: [
        ['When does a new colour cause harm?', 'When it shows and somebody has no answer for it. Not on the day it is invented.'],
        ['How can I find out before?', 'I go through all colours, and check that there is an answer for each.'],
        ['Who has the complete list of colours?', 'The place where they are defined. If the list is complete there, a machine can compare.'],
        ['Must this check be made in every place?', 'Yes, wherever someone decides by colour. That is too dull for people, and just right for a compiler.'],
        ['What would spoil the check?', 'A general answer such as “for anything else, drive on”. It fits every new colour, so nobody is asked.'],
        ['What is this check called?', 'A `match` must be **exhaustive**: an arm for every variant, or the program isn’t built.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-enm-cases' },
    { t: 'syntax', id: 'match', title: 'match gives a value' },
    {
      t: 'recipe',
      title: 'How to write a match',
      steps: [
        ['Write `match lamp { }` and one arm for each variant.', 'Reading the list, you think of each case.'],
        ['Give each arm a value.', 'The whole match then has this value: `let say = match …`.'],
        ['Leave out `_` for your own enums.', 'Otherwise a new variant falls in there unseen.'],
        ['Added a variant? Follow the messages.', 'They lead you to every place that needs an answer.'],
      ],
    },
    {
      t: 'lab',
      id: 'count',
      title: 'Only one of them matters',
      ask: {
        q: 'Four coins. The loop counts with if let Coin::Gold(n). What is printed?',
        options: ['4', '7', '2'],
        miss: ['It adds up n, and only for gold.', '', 'It does not count the coins, it adds what is in them.'],
        answer: 1,
        why: 'Only the two gold coins fit the pattern, and their numbers are 5 and 2.',
      },
    },
    {
      t: 'worked',
      title: 'Another colour, step by step',
      goal: 'This time White is added. Who notices, and when?',
      algo: 'pl-rust-enm-cases',
      input: { c: 'White' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A new month plan',
          ask: 'Plans are Free and Pro. Now comes Team. You have a `match` in 6 places, one of them with `_`. What does the compiler show?',
          work: ['Five of them name Free and Pro only: Team is missing.', 'The sixth has `_`, which takes Team as well.'],
          answer: 'Five errors, each with its line. The sixth place you have to remember yourself.',
        },
        {
          title: 'Is this complete?',
          ask: 'x is a `bool`. The arms are `true => 1` and `false => 0`. Does it need a `_`?',
          work: ['A bool has two values.', 'Both have an arm.'],
          answer: 'No. For an `i32` it would: nobody can list all numbers.',
        },
        {
          title: 'One more colour',
          ask: 'The new colour is Pink. What does the compiler do before anybody has written an arm?',
          algo: 'pl-rust-enm-cases',
          input: { c: 'Pink' },
          answer: 'It refuses, and names Pink. The name doesn’t matter, only that it is on the list and has no arm.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Growing programs', 'A new kind of payment: the compiler makes your to-do list.'],
        ['Results', 'With `Ok` and `Err` you can’t forget the error.'],
        ['Instead of long ifs', 'Each case on its own line, in any order.'],
      ],
      avoid: [
        'You care about one variant only. `if let` is shorter there.',
      ],
    },
    { t: 'breakit', id: 'missing', title: 'What should I do?', say: 'It should print go.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out the comma after a short arm.', 'The compiler asks for a comma after the arm.', 'End each arm with a comma. After `{ … }` it isn’t needed.'],
        ['Arms with different types: one gives text, another a number.', '`\'match\' arms have incompatible types`', 'All arms give the same type.'],
      ],
      points: [
        'One arm for each variant.',
        'A `match` is a value.',
        '`_` means “all the rest”, and hides new cases.',
      ],
    },
    { t: 'arrange', id: 'light', title: 'Two steps on', goal: 'Go two colours on and print each. It prints Green, then Yellow.' },
    {
      t: 'make',
      id: 'calc',
      title: 'A small calculator',
      task: 'Write `apply` for the four operations. Division drops the rest. Dividing by 0 gives None, and main prints `none`.',
      tests: [
        { input: '3 - 5\n', output: '-2\n' },
        { input: '8 / 0\n', output: 'none\n' },
        { input: '7 / 2\n', output: '3\n' },
        { input: '6 * 7\n', output: '42\n' },
      ],
      hints: ['`match op { Op::Add => Some(a + b), … }`: four arms, each an Option.', 'A guard asks one thing more: `Op::Div if b == 0 => None,`.', 'That arm has to stand before the plain `Op::Div`. Or use `a.checked_div(b)`.'],
      slips: [
        { id: 'round', out: ['2\n', 'none\n', '3\n', '42\n'], say: 'Minus is the wrong way round: a comes first, then b.' },
        { id: 'zero', out: ['-2\n', '0\n', '3\n', '42\n'], say: '8 divided by 0 is not 0. There is no answer, and None says that.' },
      ],
    },
    { t: 'check', ids: ['enm-ca-under', 'enm-ca-value', 'enm-ca-iflet'] },
    {
      t: 'deeper',
      title: 'Why the compiler is so strict',
      blocks: [
        {
          t: 'md',
          md: `Programs live long, and enums grow. When you add a variant, every match without a \`_\` stops compiling. That is a to-do list, made by the compiler.

So write out the cases of **your own** enums, and use \`_\` for numbers and texts, where you cannot list them all.

Library authors can mark an enum with \`#[non_exhaustive]\`: then others must have a \`_\` arm, and a new variant does not break their programs.

Read more: *The Rust Programming Language*, [match](https://doc.rust-lang.org/book/ch06-02-match.html). [Match expressions](https://doc.rust-lang.org/reference/expressions/match-expr.html). *Programming Rust* (2e), chapter 10. *Rust for Rustaceans*, chapter 3.`,
        },
      ],
    },
  ],
}

const patterns: Page = {
  id: 'patterns',
  title: 'What a pattern can say',
  summary: 'Values, ranges, guards, pairs and slices.',
  blocks: [
    {
      t: 'start',
      title: 'Sorting post',
      scene: 'At the post office, parcels are sorted: this size here, up to 5 kilos there, the odd ones aside, all others onto the last pile.',
      before: 'A long row of `if` and `else if`, each with its own comparison.',
      trouble: 'Is a number between 9 and 10 missing? Is one asked twice? You have to work it out yourself.',
      idea: 'A **pattern** describes the form of a value. The arms are tried from the top, and the **first that fits** counts.',
      like: [
        ['ruler', 'From 3 to 9', '`3..=9`'],
        ['question', 'Only the even ones', '`x if x % 2 == 0`'],
        ['boxes', 'All the rest', '`_`'],
      ],
      terms: [
        ['Pattern', 'The form a value may have: a number, a range, a pair, a variant.'],
        ['Guard', 'An extra question after the pattern: `if x > 10`.'],
        ['Binding', 'A name in a pattern that takes on the value: `x`, `first`.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-enm-story-parcels', caption: 'The parcel goes along the shelves until a sign fits. Try 0 and 30.' },
    {
      t: 'reason',
      steps: [
        ['How does the person at the post office decide?', 'Not by calculating. They look at the parcel and compare it with a few signs.'],
        ['What do the signs say?', 'A size, a range, or “everything that is odd”. Each describes how a parcel looks.'],
        ['What if two signs fit?', 'Then there must be a rule. The simplest: go along in order, and stop at the first.'],
        ['What follows for the order?', 'Narrow signs first, wide ones last. A sign “all others” at the front would take everything.'],
        ['And is there a place for every parcel?', 'Only if the last sign takes whatever is left. Someone should check that.'],
        ['What are the signs called?', '**Patterns**. A `match` tries them from the top, and the compiler checks that nothing falls through.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-enm-patterns' },
    { t: 'syntax', id: 'kinds', title: 'Patterns for all kinds of values' },
    {
      t: 'recipe',
      title: 'How to choose the patterns',
      steps: [
        ['Begin with the narrowest.', 'Only the first arm that fits runs.'],
        ['Several values, one answer: `1 | 2`.', 'The bar means “or”.'],
        ['A whole part: `3..=9`.', 'With the `=`, the 9 belongs to it.'],
        ['Need the value itself? Give it a name.', 'x then stands for it in the arm.'],
        ['Close with `_`, if anything can be left over.', 'For numbers there’s always a rest.'],
      ],
    },
    {
      t: 'lab',
      id: 'ends',
      title: 'First and last',
      ask: {
        q: 'The pattern [first, .., last] meets a list with only one number. What is printed for it?',
        options: ['7 7', 'short', 'It panics'],
        miss: ['first and last are two different places, so two numbers are needed.', '', 'If a pattern does not fit, the next arm is tried.'],
        answer: 1,
        why: 'The .. may stand for nothing at all, but first and last each need a number of their own.',
      },
    },
    {
      t: 'worked',
      title: 'Another number, step by step',
      goal: 'Which arm takes the 7, and which are never asked?',
      algo: 'pl-rust-enm-patterns',
      input: { n: '7' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Bus fares by age',
          ask: 'Below 5 free, 5 to 17 half, 60 and more half, all others full. Which arms, in which order?',
          work: ['`0..=4 => "free"`', '`5..=17 | 60.. => "half"`', '`_ => "full"` at the end.'],
          answer: 'Three arms. The first two don’t overlap, so only `_` must be last.',
        },
        {
          title: 'A point on a map',
          ask: '`match (x, y) { (0, 0) => "middle", (0, _) | (_, 0) => "on a line", _ => "elsewhere" }`. What about (0, 5)?',
          work: ['`(0, 0)` wants both to be 0: no.', '`(0, _)`: the first is 0, and the second may be anything.'],
          answer: '"on a line". If those two arms changed places, nothing would ever be "middle".',
        },
        {
          title: 'Below zero',
          ask: 'What about −3? It is not 0, not 1 or 2, and not from 3 to 9.',
          algo: 'pl-rust-enm-patterns',
          input: { n: '-3' },
          answer: 'It is odd too, so only the last arm is left. Without `_`, the compiler would have refused.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Marks and price bands', 'A range for each grade.'],
        ['Two values at once', '`match (a, b)` compares both in one table.'],
        ['Lists', '`[first, .., last]` takes the two ends.'],
      ],
      avoid: [
        'A single yes or no. `if` says that more simply.',
      ],
    },
    { t: 'breakit', id: 'great', title: 'A great mark', say: 'It should print great.' },
    {
      t: 'recap',
      mistakes: [
        ['Using a variable to compare: `limit => …`.', 'It fits always; a warning says `unreachable pattern` for the arms below.', 'A name catches everything. Write `x if x == limit`.'],
        ['Writing `3..9` and expecting the 9.', 'The 9 falls into the last arm.', '`3..=9` includes it.'],
      ],
      points: [
        'From top to bottom, the first match wins.',
        'Narrow ones first, `_` last.',
        'A name in a pattern catches, it doesn’t compare.',
      ],
    },
    { t: 'arrange', id: 'grade', title: 'The strict one first', goal: 'Marks from 80 are great, from 40 pass. It prints great, pass, again.' },
    {
      t: 'make',
      id: 'price',
      title: 'Up or down?',
      task: 'The input is the price of yesterday and of today. Print `up 3`, `down 3` or `same`. If one of them is `-`, print `no data`.',
      tests: [
        { input: '5 8\n', output: 'up 3\n' },
        { input: '- 5\n', output: 'no data\n' },
        { input: '8 5\n', output: 'down 3\n' },
        { input: '4 4\n', output: 'same\n' },
      ],
      hints: ['Match on both at once: `match (old, new)`.', '`(Some(a), Some(b)) if b > a => …`', 'All other cases, with a None in them, are the `_`.'],
      slips: [
        { id: 'sign', out: ['up 3\n', 'no data\n', 'down -3\n', 'same\n'], say: 'down already says the direction. The number should have no minus.' },
        { id: 'zero', out: ['up 3\n', 'up 5\n', 'down 3\n', 'same\n'], say: 'A - is not a price of 0. Nothing can be compared with it.' },
      ],
    },
    { t: 'check', ids: ['enm-pa-name', 'enm-pa-bind', 'enm-pa-else'] },
    {
      t: 'deeper',
      title: 'Patterns are everywhere',
      blocks: [
        {
          t: 'md',
          md: `\`let (a, b) = pair;\`, \`for (i, x) in …\` and \`fn f(&(x, y): &(i32, i32))\` are patterns too. They have to fit always. Those that may fail stand in \`match\`, \`if let\`, \`while let\` and \`let … else\`.

\`n @ 1..=9\` checks the range and keeps the number as n. \`Some(ref_or_value)\` on a \`&Option<T>\` gives you a \`&T\` without writing any \`&\`.

To compare with a value of your own, use a guard, or a \`const\` in capitals.

Read more: *The Rust Programming Language*, [Pattern syntax](https://doc.rust-lang.org/book/ch19-03-pattern-syntax.html). [Patterns](https://doc.rust-lang.org/reference/patterns.html). *Programming Rust* (2e), chapter 10, "Patterns". McNamara, *Rust in Action*, chapter 3.`,
        },
      ],
    },
  ],
}

const state: Page = {
  id: 'state',
  title: 'One state at a time',
  summary: 'An enum for the state, a match for the moves.',
  blocks: [
    {
      t: 'start',
      title: 'Where is my parcel?',
      scene: 'An order is new, paid, sent or cancelled. A parcel that is on its way can’t be cancelled any more. And it’s never paid and unpaid at once.',
      before: 'Three switches: `paid`, `sent`, `cancelled`, each true or false.',
      trouble: 'Three switches make eight mixtures, and some are nonsense. Sent, but not paid? Sent and cancelled? Nobody stops it.',
      idea: 'One enum for the **state**: exactly one at a time. And one `match` that says which **event** leads where.',
      like: [
        ['place', 'Where the parcel is', 'the **state**'],
        ['bell', 'Something happens', 'the **event**'],
        ['route', 'Which way leads on', '`(Paid, "send") => Sent`'],
      ],
      terms: [
        ['State', 'What is the case now, such as New or Paid.'],
        ['Event', 'What happens from outside, such as a payment.'],
        ['State machine', 'States, events, and a table of which leads where.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What do I ask about an order at any moment?', 'Where is it now? There is always exactly one answer.'],
        ['Why are three switches a bad answer?', 'They can contradict each other. Two of them on at once, and nobody knows what is true.'],
        ['So what do I keep instead?', 'One value that names the place where it is.'],
        ['What changes it?', 'Something happens: it is paid, sent, cancelled. The new place depends on both, where it is and what happens.'],
        ['What about a pair that isn’t planned?', 'Then nothing may change. I need to list only the allowed ways, not all the forbidden ones.'],
        ['What is that called?', 'A **state machine**: one enum for the state, and one `match` on the pair (state, event).'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-enm-state' },
    { t: 'syntax', id: 'pair', title: 'State and event, matched together' },
    {
      t: 'recipe',
      title: 'How to build it',
      steps: [
        ['Write down the states.', 'Each is one variant, so there is always exactly one.'],
        ['Write down the events.', 'They’re the only thing that changes the state.'],
        ['Draw the arrows that are allowed.', 'Each arrow becomes one arm: `(state, event) => new`.'],
        ['What about all other pairs? One last arm.', 'Stay as it is, or report a mistake: that is your choice.'],
      ],
    },
    {
      t: 'lab',
      id: 'gate',
      title: 'Who gets through?',
      ask: {
        q: 'A gate opens with a coin (c) and lets one person push (p) through. The events are c, p, p, c. How many got through?',
        options: ['1', '2', '3'],
        miss: ['', 'For the second push the gate was locked again.', 'A coin is not a person.'],
        answer: 0,
        why: 'Only the first p comes while the gate is open. The last coin opens it for nobody.',
      },
    },
    {
      t: 'worked',
      title: 'Another day, step by step',
      goal: 'First send, then cancel, then pay. What becomes of the order?',
      algo: 'pl-rust-enm-state',
      input: { e: 'send cancel pay' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A door with a lock',
          ask: 'Open, Shut, Locked. Which ways lead from where to where?',
          work: ['close: Open to Shut. open: Shut to Open.', 'lock: Shut to Locked. unlock: Locked to Shut.', 'Nothing leads from Open to Locked.'],
          answer: 'Four allowed pairs. Locking an open door changes nothing.',
        },
        {
          title: 'Count the mixtures',
          ask: 'A download is waiting, running, paused, done or failed. How many mixtures would five bools make?',
          work: ['Each bool doubles the number: 2 · 2 · 2 · 2 · 2.', 'Only five of them are meant.'],
          answer: '32, and 27 of them are nonsense. The enum has 5.',
        },
        {
          title: 'Paid twice',
          ask: 'pay, pay, send. Does the second pay do any harm?',
          algo: 'pl-rust-enm-state',
          input: { e: 'pay pay send' },
          answer: 'No. From Paid, pay leads nowhere, so the order stays Paid and is then sent once.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Orders and tickets', 'What may still happen now?'],
        ['Games', 'Menu, playing, pause, over.'],
        ['Connections', 'A TCP connection goes through named states, such as LISTEN and ESTABLISHED.'],
      ],
      avoid: [
        'Two things that change independently, such as sound on and full screen. Use two values.',
      ],
    },
    { t: 'breakit', id: 'take', title: 'Finish a draft', say: 'It should print done: hello.' },
    {
      t: 'recap',
      mistakes: [
        ['Matching the state and forgetting to store the new one.', 'Nothing ever changes.', '`s = match (s, event) { … };`'],
        ['Hiding a wrong event in `(same, _) => same` when it matters.', 'The customer clicks and hears nothing.', 'Give back an `Option` or a `Result`.'],
      ],
      points: [
        'Always in exactly one state.',
        'State and event together decide.',
        'What has no arrow can’t happen.',
      ],
    },
    {
      t: 'make',
      id: 'order',
      title: 'The order',
      task: 'Write `next`. pay: New to Paid. send: Paid to Sent. cancel: New or Paid to Off. Anything else gives None: main prints `no`, and the state stays.',
      tests: [
        { input: 'pay\nsend\ncancel\n', output: 'no\nSent\n' },
        { input: 'send\npay\n', output: 'no\nPaid\n' },
        { input: 'cancel\npay\n', output: 'no\nOff\n' },
      ],
      hints: ['Match on both: `match (self, event)`.', '`(State::New, "pay") => Some(State::Paid),`', 'Two states in one arm: `(State::New | State::Paid, "cancel")`.'],
      slips: [
        { id: 'late', out: ['Off\n', 'no\nPaid\n', 'no\nOff\n'], say: 'What was sent cannot be called off any more. Look at the state too.' },
        { id: 'unpaid', out: ['no\nSent\n', 'no\nSent\n', 'no\nOff\n'], say: 'You sent an order that nobody has paid for.' },
      ],
    },
    { t: 'check', ids: ['enm-st-bools', 'enm-st-copy', 'enm-st-data'] },
    {
      t: 'deeper',
      title: 'Wrong states that cannot be written',
      blocks: [
        {
          t: 'md',
          md: `Three bools (\`paid\`, \`sent\`, \`off\`) can be set in 8 ways, and some are nonsense, such as sent but not paid. Every function has to beware of them. The enum has just 4 values.

It gets better with data: \`Sent { on: Date, by: String }\`. An order that was not sent has no date that somebody could read by mistake. And \`Off { refund: bool }\` would remember whether the customer has to get money back. The rule is called **make illegal states unrepresentable**.

To move data from one state to the next, take the old state out with \`std::mem::replace\` or \`std::mem::take\`, because a field behind \`&mut self\` may never be left empty.

Read more: [std::mem::replace](https://doc.rust-lang.org/std/mem/fn.replace.html). *The Rust Programming Language*, chapter 18.3. *Rust for Rustaceans*, chapter 3, on types that say what is allowed. Hopcroft, Motwani and Ullman, *Introduction to Automata Theory*, chapter 2.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [data, cases, patterns, state]
