import type { Page } from '@/learn/types'

/* Lifetimes: the shared words. The Rust is in in/rust.ts. */

const outlive: Page = {
  id: 'outlive',
  title: 'No arrow into nothing',
  summary: 'A & may not live longer than its value.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-lif-outlive' },
    { t: 'syntax', id: 'times', title: 'Two times to compare' },
    {
      t: 'lab',
      id: 'inner',
      title: 'Made outside, filled inside',
      ask: {
        q: 'r is filled in the inner block and used after it. What happens?',
        options: ['The compiler refuses it', 'It prints 2 and then 1', 'It prints 2 and then 2'],
        miss: ['It would, if r led to y. Look where it leads.', '', 'r leads to x, not to y.'],
        answer: 1,
        why: 'What counts is where the arrow leads. x is still alive after the block, so r is good.',
      },
    },
    { t: 'breakit', id: 'late', title: 'The best score', say: 'It should print best 82.' },
    {
      t: 'make',
      id: 'starts',
      title: 'The last one with this letter',
      task: 'The first word of the input is a letter. Print the **last** word after it that starts with this letter, or `none`. Keep only a `&str` to it: no copies.',
      tests: [
        { input: 'm tea milk rice mango tea\n', output: 'mango\n' },
        { input: 't milk rice\n', output: 'none\n' },
        { input: 'r rice mirror\n', output: 'rice\n' },
      ],
      hints: ['Begin with `let mut hit = "none";`. A text in quotes is a `&str` too.', 'The question is `word.starts_with(letter)`.', '`hit = word;` copies only the arrow. The words live in `text`, and that is long enough.'],
      slips: [
        { id: 'first-one', out: ['milk\n', 'none\n', 'rice\n'], say: 'You stopped at the first word. A later one takes its place.' },
        { id: 'anywhere', out: ['mango\n', 'none\n', 'mirror\n'], say: 'mirror has an r, but does not start with it.' },
      ],
    },
    { t: 'check', ids: ['lif-ou-name', 'lif-ou-what', 'lif-ou-longer'] },
    {
      t: 'deeper',
      title: 'What a lifetime is, and is not',
      blocks: [
        {
          t: 'md',
          md: `A lifetime is the part of the program in which an arrow must stay good: from the \`&\` to the last use, through every branch and loop. The compiler works it out. Nothing of it is left in the finished program, and it costs no time.

A written lifetime never makes a value live longer. It only describes how the times of several arrows hang together, so that the compiler can check them.

Read more: *The Rust Programming Language*, [Validating references with lifetimes](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html). Gjengset, *Rust for Rustaceans*, chapter 1. Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 5, "Reference safety".`,
        },
      ],
    },
  ],
}

const write: Page = {
  id: 'write',
  title: "Writing 'a",
  summary: 'Say which input the result leads to.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-lif-shorter' },
    { t: 'syntax', id: 'tick', title: 'A name for a time' },
    {
      t: 'lab',
      id: 'only-a',
      title: 'Only one of them has it',
      ask: {
        q: "Only a and the result say 'a. y is gone after the block. What happens?",
        options: ['The compiler refuses it: y is gone', 'It prints tea', 'It prints milk'],
        miss: ['The result has nothing to do with y. The signature says so.', '', 'Look at what the function hands back.'],
        answer: 1,
        why: "The result shares its lifetime with a only. So it is good as long as x is, whatever happens to y.",
      },
    },
    { t: 'breakit', id: 'which', title: 'The longer word', say: 'It should print coffee.' },
    { t: 'arrange', id: 'pick', title: 'The first, unless it is empty', goal: 'or_else hands back a, or b if a is empty. It prints guest, then Om.' },
    {
      t: 'make',
      id: 'common',
      title: 'How two words begin',
      task: "Write `common`: the beginning that both words share, as a part of `a`. Give `'a` only to what the result leads to.",
      tests: [
        { input: 'rainbow rainy\n', output: '[rain]\n' },
        { input: 'mango mingle\n', output: '[m]\n' },
        { input: 'tea milk\n', output: '[]\n' },
        { input: 'om omkar\n', output: '[om]\n' },
      ],
      hints: ['Count how many letters agree, one after another from the start.', '`a.chars().zip(b.chars())` goes through both words together.', 'With n letters counted, the last line is `&a[..n]`.'],
      slips: [
        { id: 'all-equal', out: ['[rain]\n', '[man]\n', '[]\n', '[om]\n'], say: 'You counted equal letters after a different one too. Stop at the first difference.' },
        { id: 'one-more', out: ['[rainb]\n', '[ma]\n', '[t]\n', '[om]\n'], say: 'One letter too many. A slice ends before its last number.' },
      ],
    },
    { t: 'check', ids: ['lif-wr-mean', 'lif-wr-longer', 'lif-wr-fill'] },
    {
      t: 'deeper',
      title: 'Reading it aloud',
      blocks: [
        {
          t: 'md',
          md: `\`fn longer<'a>(a: &'a str, b: &'a str) -> &'a str\` reads: "There is a stretch of time, call it \`'a\`. Both arguments are good for all of it. Then the result is good for all of it."

The caller's two texts may live for different times. The compiler looks for a stretch in which both are alive, and that is at most the shorter one.

Why does the compiler not look into the function and find out by itself? Because then a change inside a function could break a caller far away. The signature is a promise, and both sides are checked against it.

Read more: The Rustonomicon, [Lifetimes](https://doc.rust-lang.org/nomicon/lifetimes.html). *Programming Rust* (2e), chapter 5, "Distinct lifetime parameters".`,
        },
      ],
    },
  ],
}

const rules: Page = {
  id: 'rules',
  title: 'What you need not write',
  summary: 'Three rules fill most lifetimes in for you.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-lif-rules' },
    { t: 'syntax', id: 'filled', title: 'Short, and what it means' },
    {
      t: 'lab',
      id: 'trim',
      title: 'Is it a new text?',
      ask: {
        q: 'clean hands back text.trim(). What is printed?',
        options: ['2 5', '2 2', '5 5'],
        miss: ['', 'trim does not change t. It only hands back a shorter view.', 'The view starts after the spaces and ends before them.'],
        answer: 0,
        why: 'The result is an arrow into t, with a shorter length. t itself keeps its five characters.',
      },
    },
    { t: 'breakit', id: 'second', title: 'A name or a stand-in', say: 'It should print guest.' },
    {
      t: 'make',
      id: 'value',
      title: 'Look up a setting',
      task: 'Write `value`: it finds `key=…` in the line and hands back what follows the `=`, as a part of `line`. If the key is not there, it hands back `?`.',
      tests: [
        { input: 'name=asha n=5\nn\n', output: '5\n' },
        { input: 'city=pune size=12\ncity\n', output: 'pune\n' },
        { input: 'a=1 b=2\nc\n', output: '?\n' },
      ],
      hints: ['Two & go in, so you have to write which one the result leads to.', "`fn value<'a>(line: &'a str, key: &str) -> &'a str`", 'For each part: `if let Some((k, v)) = part.split_once(\'=\')`, and compare k with key.'],
      slips: [
        { id: 'starts-with', out: ['asha\n', 'pune\n', '?\n'], say: 'name also starts with n. Compare the whole key, up to the =.' },
        { id: 'the-key', out: ['n\n', 'city\n', '?\n'], say: 'This is the key itself. What comes after the = is wanted.' },
      ],
    },
    { t: 'check', ids: ['lif-ru-which', 'lif-ru-self', 'lif-ru-need'] },
    {
      t: 'deeper',
      title: 'The three rules, exactly',
      blocks: [
        {
          t: 'md',
          md: `1. Every \`&\` among the parameters gets a lifetime of its own.
2. If there is exactly one among the parameters, the result gets the same.
3. If one of them is \`&self\` or \`&mut self\`, the result gets that one.

If a \`&\` in the result still has no lifetime after that, you must write one. The word for leaving them out is *elision*.

Rule 3 can be wrong for you: a method that hands back a part of its **other** argument needs a written lifetime. The compiler will tell you, because the body does not keep the promise.

\`'_\` means "there is a lifetime here, work it out". It is good style in types: \`Card<'_>\`.

Read more: The Rust Reference, [Lifetime elision](https://doc.rust-lang.org/reference/lifetime-elision.html).`,
        },
      ],
    },
  ],
}

const records: Page = {
  id: 'records',
  title: 'A record that looks',
  summary: 'A field with a & ties the record to its owner.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-lif-record' },
    { t: 'syntax', id: 'field', title: "'a in a type" },
    {
      t: 'lab',
      id: 'two-cards',
      title: 'The card ends first',
      ask: {
        q: 'The card is made in an inner block and ends there. What happens to text?',
        options: ['It is freed with the card', 'The last line is refused', 'It is printed as it was'],
        miss: ['The card only looks at it. It owns nothing.', 'text was lent, and the loan is over.', ''],
        answer: 2,
        why: 'The looker may end before the owner. Only the other way round is refused.',
      },
    },
    { t: 'breakit', id: 'temp', title: 'A card for Asha', say: 'It should print asha.' },
    {
      t: 'make',
      id: 'best',
      title: 'Who has the best mark?',
      task: 'Each line is `name mark`. Write `parse`, which makes a `Card` that looks into the line. main then prints the name of the best one.',
      tests: [
        { input: 'asha 82\nravi 91\ntara 74\n', output: 'ravi 91\n' },
        { input: 'om 9\nzoya 40\n', output: 'zoya 40\n' },
        { input: 'mina 55\n', output: 'mina 55\n' },
      ],
      hints: ['`line.split_once(\' \').unwrap()` gives the two parts, both arrows into the line.', 'The mark has to become a number: `mark.parse().unwrap()`.', 'If the variables are called name and mark, the record is `Card { name, mark }`.'],
      slips: [
        { id: 'whole-line', out: ['ravi 91 91\n', 'zoya 40 40\n', 'mina 55 55\n'], say: 'The name still has the mark in it. Take only the part before the space.' },
        { id: 'no-mark', out: ['tara 0\n', 'zoya 0\n', 'mina 0\n'], say: 'Every card has the mark 0. Turn the second part into a number.' },
      ],
    },
    { t: 'check', ids: ['lif-re-own', 'lif-re-size', 'lif-re-return'] },
    {
      t: 'deeper',
      title: 'Own or look?',
      blocks: [
        {
          t: 'md',
          md: `**Start with \`String\` in your records.** Such a record can be stored, handed back and sent to a thread without a second thought.

Use \`&'a str\` when the record is short-lived and there are many of them: the words of a file that is being read, the parts of a request. Nothing is copied, and the text stays in memory only once.

A record cannot hold a text **and** an arrow into that same text: when the record moves, the arrow would have to move too. Store places instead (from 0 to 4), and cut the part out when you need it.

Read more: *Programming Rust* (2e), chapter 5, "Structs containing references". *Rust for Rustaceans*, chapter 1.`,
        },
      ],
    },
  ],
}

const back: Page = {
  id: 'back',
  title: 'What can a function hand back?',
  summary: 'An arrow to what stays, or a value of its own.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-lif-back' },
    { t: 'syntax', id: 'static', title: 'From start to end' },
    {
      t: 'lab',
      id: 'units',
      title: 'After the call',
      ask: {
        q: 'unit hands back a &str that it wrote itself. What happens?',
        options: ['It prints 5 km', 'The compiler refuses it: the call is over', 'It prints 5 and rubbish'],
        miss: ['', 'The text in quotes was not made by the call. It is part of the program.', 'Rust never lets you read memory that is gone.'],
        answer: 0,
        why: 'Texts in quotes live as long as the program, so an arrow to them is always good.',
      },
    },
    { t: 'breakit', id: 'local', title: 'A friendly greeting', say: 'It should print Hello, Om!' },
    { t: 'arrange', id: 'owned', title: 'Build it and give it', goal: 'badge builds a new text for its caller. It prints #7.' },
    {
      t: 'make',
      id: 'grade',
      title: 'One word for a mark',
      task: 'Write `grade`. It hands back a `&\'static str`: `great` from 80, `good` from 60, `pass` from 40, and `again` below.',
      tests: [
        { input: '95 80 79\n', output: 'great great good\n' },
        { input: '60 40 39\n', output: 'good pass again\n' },
        { input: '0\n', output: 'again\n' },
      ],
      hints: ['A chain of if and else if, each with a text in quotes as its value.', 'Ask for the highest first: `if mark >= 80 { "great" }`.', 'The last `else { "again" }` needs no question.'],
      slips: [
        { id: 'edges', out: ['great good good\n', 'pass again again\n', 'again\n'], say: 'The marks exactly on an edge get the lower word. "From 80" includes 80.' },
        { id: 'order', out: ['pass pass pass\n', 'pass pass again\n', 'again\n'], say: 'A 95 is also more than 40. Which question has to come first?' },
      ],
    },
    { t: 'check', ids: ['lif-ba-static', 'lif-ba-local', 'lif-ba-advice'] },
    {
      t: 'deeper',
      title: "When the compiler suggests 'static",
      blocks: [
        {
          t: 'md',
          md: `The message about a missing lifetime sometimes offers \`'static\`. Take it only if you really hand back something that lives as long as the program. Nearly always the honest answer is another one: hand back a \`String\`.

\`T: 'static\` in a bound means something milder than it sounds: "T holds no arrows that could go bad". A \`String\` and an \`i32\` fulfil it, because they own all they have. That is what \`thread::spawn\` asks of you.

Read more: *The Rust Programming Language*, chapter 10.3, [the static lifetime](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html#the-static-lifetime). Rust by Example, [static](https://doc.rust-lang.org/rust-by-example/scope/lifetime/static_lifetime.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [outlive, write, rules, records, back]
