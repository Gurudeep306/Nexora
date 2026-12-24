import type { Page } from '@/learn/types'

/* Enums and match: the shared words. The Rust is in in/rust.ts. */

const data: Page = {
  id: 'data',
  title: 'One of several',
  summary: 'Each variant carries its own data.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-enm-data' },
    { t: 'syntax', id: 'variants', title: 'Three kinds of variants' },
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
    { t: 'breakit', id: 'field', title: 'How large is it?', say: 'It should print 2.' },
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
    { t: 'viz', algo: 'pl-rust-enm-cases' },
    { t: 'syntax', id: 'match', title: 'match gives a value' },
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
    { t: 'breakit', id: 'missing', title: 'What should I do?', say: 'It should print go.' },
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

So write out the cases of **your own** enums, and use \`_\` for numbers and texts, where you can not list them all.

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
    { t: 'viz', algo: 'pl-rust-enm-patterns' },
    { t: 'syntax', id: 'kinds', title: 'Patterns for all kinds of values' },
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
    { t: 'breakit', id: 'great', title: 'A great mark', say: 'It should print great.' },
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

A name in a pattern is always a **new** variable. \`match n { limit => … }\` does not compare with your limit. It fits everything. To compare, use a guard, or a \`const\` in capitals.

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
    { t: 'viz', algo: 'pl-rust-enm-state' },
    { t: 'syntax', id: 'pair', title: 'State and event, matched together' },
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
    { t: 'breakit', id: 'take', title: 'Finish a draft', say: 'It should print done: hello.' },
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
        { id: 'late', out: ['Off\n', 'no\nPaid\n', 'no\nOff\n'], say: 'What was sent can not be called off any more. Look at the state too.' },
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
          md: `Three bools (\`paid\`, \`sent\`, \`off\`) can be set in 8 ways, and only 4 of them make sense. Every function has to beware of the other 4. The enum has just 4 values.

It gets better with data: \`Sent { on: Date, by: String }\`. An order that was not sent has no date that somebody could read by mistake. The rule is called **make illegal states unrepresentable**.

To move data from one state to the next, take the old state out with \`std::mem::replace\` or \`std::mem::take\`, because a field behind \`&mut self\` may never be left empty.

Read more: [std::mem::replace](https://doc.rust-lang.org/std/mem/fn.replace.html). *The Rust Programming Language*, chapter 18.3. *Rust for Rustaceans*, chapter 3, on types that say what is allowed. Hopcroft, Motwani and Ullman, *Introduction to Automata Theory*, chapter 2.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [data, cases, patterns, state]
