import type { Page } from '@/learn/types'

/* Option, Result and ?: the shared words. The Rust is in in/rust.ts. */

const option: Page = {
  id: 'option',
  title: 'There, or not there',
  summary: 'Option is Some with a value, or None.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-res-option' },
    { t: 'syntax', id: 'open', title: 'Four ways to open it' },
    {
      t: 'lab',
      id: 'both',
      title: 'One is there, one is not',
      ask: {
        q: 'a is Some(3) and b is None. What do the two unwrap_or add up to?',
        options: ['3', '13', '10'],
        miss: ['b is None, so its stand-in counts: 10.', '', 'a has a value, so its stand-in is not used.'],
        answer: 1,
        why: 'The stand-in is used only for None. a gives its 3, b gives 10.',
      },
    },
    { t: 'breakit', id: 'add', title: 'One above the best', say: 'It should print 9.' },
    {
      t: 'make',
      id: 'second',
      title: 'The second best',
      task: 'Write `second`. It hands back the second largest **different** number, or None if there is none.',
      tests: [
        { input: '4 9 9 2\n', output: '4\n' },
        { input: '5 5\n', output: 'none\n' },
        { input: '-3 -1\n', output: '-3\n' },
      ],
      hints: ['First find the largest: `let top = v.iter().max()?;` hands back None at once if v is empty.', 'Then the largest of those that are smaller than top.', '`v.iter().filter(|n| *n < top).max().copied()` is already an Option.'],
      slips: [
        { id: 'equal', out: ['9\n', '5\n', '-3\n'], say: 'You counted the best one twice. Only a different number is second.' },
        { id: 'zero', out: ['4\n', '0\n', '-3\n'], say: '0 looks like a number that was there. None says honestly that there is none.' },
      ],
    },
    { t: 'check', ids: ['res-op-null', 'res-op-unwrap', 'res-op-iflet'] },
    {
      t: 'deeper',
      title: 'Why there is no null',
      blocks: [
        {
          t: 'md',
          md: `In many languages every variable may hold null, and nothing in its type says so. Tony Hoare, who had the idea in 1965, later called it his billion-dollar mistake.

In Rust an \`i32\` is always a number. If something may be missing, the type is \`Option<i32>\`, and the compiler does not let you forget the other case.

It often costs nothing: \`Option<&T>\` and \`Option<Box<T>>\` are as large as the arrow alone, because an address is never 0, and 0 can stand for None.

Read more: *The Rust Programming Language*, [The Option enum](https://doc.rust-lang.org/book/ch06-01-defining-an-enum.html). [std::option](https://doc.rust-lang.org/std/option/). Blandy, Orendorff and Tindall, *Programming Rust* (2e), chapter 10. Gjengset, *Rust for Rustaceans*, chapter 2.`,
        },
      ],
    },
  ],
}

const chain: Page = {
  id: 'chain',
  title: 'Step by step, without an if',
  summary: 'map, and_then and unwrap_or carry None along.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-res-chain' },
    { t: 'syntax', id: 'steps', title: 'What each one does' },
    {
      t: 'lab',
      id: 'filter',
      title: 'Where does the value go?',
      ask: {
        q: 'Some(4) goes through map, filter and or. What comes out?',
        options: ['Some(5)', 'None', 'Some(9)'],
        miss: ['5 is not even, so filter does not let it pass.', 'It is None for a moment. What does or do with a None?', ''],
        answer: 2,
        why: '4 becomes 5, the filter turns it into None, and or puts its Some(9) there.',
      },
    },
    { t: 'breakit', id: 'nested', title: 'Read a digit', say: 'It should print Some(7).' },
    { t: 'arrange', id: 'age', title: 'Next year', goal: 'Take what is after the colon, read it, add 1. It prints 18.' },
    {
      t: 'make',
      id: 'port',
      title: 'A setting, or the usual',
      task: 'The first line is a key, the others are `key=value`. Print the number for that key, or `8080` if it is missing or no number.',
      tests: [
        { input: 'port\nhost=om\nport=80\n', output: '80\n' },
        { input: 'port\nport=x\n', output: '8080\n' },
        { input: 'port\nhost=a\n', output: '8080\n' },
        { input: 'port\nport= 90\n', output: '90\n' },
      ],
      hints: ['`lines.find_map(|l| l.split_once(\'=\').filter(|(k, _)| *k == key))` finds the pair.', '`.and_then(|(_, v)| v.trim().parse::<i32>().ok())`', '`ok()` turns a Result into an Option, and `unwrap_or(8080)` closes the chain.'],
      slips: [
        { id: 'space', out: ['80\n', '8080\n', '8080\n', '8080\n'], say: 'With a space before it, the number is not read. Cut the spaces off first.' },
        { id: 'any', out: ['8080\n', '8080\n', '8080\n', '90\n'], say: 'You took the first line that has a =. Does its key match?' },
      ],
    },
    { t: 'check', ids: ['res-ch-map', 'res-ch-then', 'res-ch-okor'] },
    {
      t: 'deeper',
      title: 'Which one do I need?',
      blocks: [
        {
          t: 'md',
          md: `| you have | you want | use |
|---|---|---|
| \`Option<A>\`, a step that always works | \`Option<B>\` | \`map\` |
| \`Option<A>\`, a step that may fail | \`Option<B>\` | \`and_then\` |
| \`Option<A>\` and a stand-in | \`A\` | \`unwrap_or\`, \`unwrap_or_else\` |
| \`Option<A>\` and a reason | \`Result<A, E>\` | \`ok_or\` |
| \`Result<A, E>\`, reason not needed | \`Option<A>\` | \`ok\` |

\`unwrap_or(f())\` calls f every time, even if it is not needed. \`unwrap_or_else(f)\` calls it only for None.

A chain is good for two or three short steps. If the closures get long, \`match\` or \`let … else\` is easier to read.

Read more: [Option, all methods](https://doc.rust-lang.org/std/option/enum.Option.html). *Programming Rust* (2e), chapter 7. *Rust for Rustaceans*, chapter 4.`,
        },
      ],
    },
  ],
}

const question: Page = {
  id: 'question',
  title: 'Out with the first error',
  summary: 'The ? opens an Ok, or leaves with the Err.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-res-question' },
    { t: 'syntax', id: 'mark', title: 'What the ? stands for' },
    {
      t: 'lab',
      id: 'quarter',
      title: 'How far does it get?',
      ask: {
        q: 'half gives None for an odd number. What does quarter(6) print and hand back?',
        options: ['half 3, then None', 'Only None', 'half 3, then Some(1)'],
        miss: ['', '6 can be halved, so the first ? lets it go on.', '3 can not be halved without a rest.'],
        answer: 0,
        why: 'The first half is Some(3), so ? opens it. The second half is None, and that is the answer.',
      },
    },
    { t: 'breakit', id: 'main', title: 'Read and add', say: 'It should print 43.' },
    { t: 'arrange', id: 'two', title: 'Two that may fail', goal: 'add reads two numbers, and leaves at the first error. It prints Ok(42).' },
    {
      t: 'make',
      id: 'totals',
      title: 'A sum for each line',
      task: 'Write `total` with `?`. It adds up one line, and hands back the Err if a word is no number. main then prints `bad`.',
      tests: [
        { input: '1 2\n3 x 4\n5\n', output: '3\nbad\n5\n' },
        { input: 'x\n', output: 'bad\n' },
        { input: '10 -4\n', output: '6\n' },
      ],
      hints: ['Begin with `let mut sum = 0;` and loop over `line.split_whitespace()`.', '`sum += w.parse::<i32>()?;`', 'The last line is `Ok(sum)`, not `sum`.'],
      slips: [
        { id: 'skip', out: ['3\n7\n5\n', '0\n', '6\n'], say: 'A bad word is passed over in silence. The whole line should count as bad.' },
        { id: 'partly', out: ['3\n3\n5\n', '0\n', '6\n'], say: 'The line has an error, but you hand back what you had so far as if all were fine.' },
      ],
    },
    { t: 'check', ids: ['res-qu-type', 'res-qu-where', 'res-qu-match'] },
    {
      t: 'deeper',
      title: 'What the compiler makes of it',
      blocks: [
        {
          t: 'md',
          md: `\`let n = text.parse::<i32>()?;\` is about the same as:

\`\`\`rust
let n = match text.parse::<i32>() {
    Ok(n) => n,
    Err(e) => return Err(From::from(e)),
};
\`\`\`

The \`From::from\` is the interesting part: the error may change its type on the way out. That is why a function with \`Result<T, Box<dyn Error>>\` can use ? on errors of every kind.

\`main\` may hand back a Result too. An Err is then printed, and the program ends with the exit code 1.

Read more: *The Rust Programming Language*, [A shortcut for propagating errors](https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html). [The question mark operator](https://doc.rust-lang.org/reference/expressions/operator-expr.html#the-question-mark-operator). *Programming Rust* (2e), chapter 7. *Rust for Rustaceans*, chapter 4.`,
        },
      ],
    },
  ],
}

const reason: Page = {
  id: 'reason',
  title: 'Say what went wrong',
  summary: 'An Err carries a reason that helps someone.',
  blocks: [
    { t: 'viz', algo: 'pl-rust-res-reason' },
    { t: 'syntax', id: 'make', title: 'Making an error' },
    {
      t: 'lab',
      id: 'empty',
      title: 'What does it say itself?',
      ask: {
        q: 'An empty text is parsed as a number, and the error is printed. What does it say?',
        options: ['invalid digit found in string', 'cannot parse integer from empty string', 'Nothing: it counts as 0'],
        miss: ['There is no digit in it, not even a wrong one.', '', 'Rust never makes up a number.'],
        answer: 1,
        why: 'Errors of the library can be printed with {}. They know what was wrong, but not where: that part you add.',
      },
    },
    { t: 'breakit', id: 'text', title: 'Below zero', say: 'It should print Err("below zero").' },
    {
      t: 'make',
      id: 'password',
      title: 'Is it good enough?',
      task: 'Write `check`. With fewer than 6 **letters** it says `too short:` and how many there are. Without a digit it says `no digit`. Else it is Ok.',
      tests: [
        { input: 'abc\nabcdef\nabc123\n', output: 'too short: 3\nno digit\nok\n' },
        { input: '1\n', output: 'too short: 1\n' },
        { input: '₹₹12\n', output: 'too short: 4\n' },
      ],
      hints: ['Leave early: `if n < 6 { return Err(format!("too short: {n}")); }`.', 'Is there a digit? `word.chars().any(|c| c.is_ascii_digit())`', 'If nothing is wrong, the last line is `Ok(())`: fine, and nothing to tell.'],
      slips: [
        { id: 'bytes', out: ['too short: 3\nno digit\nok\n', 'too short: 1\n', 'ok\n'], say: 'len counts bytes, and ₹ has three. Count the letters.' },
        { id: 'order', out: ['no digit\nno digit\nok\n', 'too short: 1\n', 'too short: 4\n'], say: 'abc has two faults. The length should be looked at first.' },
      ],
    },
    { t: 'check', ids: ['res-re-panic', 'res-re-box', 'res-re-ignore'] },
    {
      t: 'deeper',
      title: 'Text, enum or Box?',
      blocks: [
        {
          t: 'md',
          md: `**A text** (\`Result<T, String>\`) is quick to write, and enough if a person reads it.

**An enum of your own** is better in a library: the caller can \`match\` on it and act. Give it \`Display\` and \`std::error::Error\`, and \`From\` for each error it takes in. The \`thiserror\` crate writes that for you.

**\`Box<dyn Error>\`** takes in every error, and is good for the outer parts of a program. The \`anyhow\` crate does the same and adds where it happened.

**A panic** is for mistakes of the programmer: a place beyond the end, a promise that was broken. Wrong input is not such a mistake, so it deserves a Result.

Read more: *The Rust Programming Language*, [To panic! or not to panic!](https://doc.rust-lang.org/book/ch09-03-to-panic-or-not-to-panic.html). *Programming Rust* (2e), chapter 7. *Rust for Rustaceans*, chapter 4. [std::error](https://doc.rust-lang.org/std/error/).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [option, chain, question, reason]
