import type { Page } from '@/learn/types'

/* Option, Result and ?: the shared words. The Rust is in in/rust.ts. */

const option: Page = {
  id: 'option',
  title: 'There, or not there',
  summary: 'Option is Some with a value, or None.',
  blocks: [
    {
      t: 'start',
      title: 'Is there anything in the letterbox?',
      scene: 'You go to the letterbox. Sometimes there is a letter, sometimes nothing. Nobody tries to read the letter before opening the box.',
      before: 'Many languages have a value called null. It can stand anywhere, in place of any object.',
      trouble: 'Forget one check and the program crashes. Tony Hoare, who introduced it, called it his billion-dollar mistake.',
      idea: 'The type says it: an `Option` is either **`Some`** with a value or **`None`**. You must open it before you can use the value.',
      like: [
        ['inbox', 'The letterbox', '`Option<i32>`'],
        ['mail', 'A letter in it', '`Some(5)`'],
        ['cross', 'Empty', '`None`'],
      ],
      terms: [
        ['Option', 'A type for “maybe a value”. It’s always there; you needn’t import it.'],
        ['Unwrap', 'To take the value out. `unwrap()` stops the program if there’s none.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-res-story-letterbox', caption: 'Open first, then read. Never the other way round.' },
    {
      t: 'reason',
      steps: [
        ['What do I know when I stand in front of the letterbox?', 'That there may be a letter. Not that there is one.'],
        ['Where does the mistake begin?', 'When I act as if there were one: I reach in, and hold nothing in my hand.'],
        ['Who could remind me?', 'My memory, sometimes. Better: something that doesn’t let me read before I have looked.'],
        ['Where would such a reminder have to be?', 'In the type. If “perhaps a number” is another type than “a number”, I can’t mix them up.'],
        ['And how do I get at the letter?', 'I open it and say what I do in both cases. Then I have a plain value.'],
        ['What is this type called?', 'An **`Option`**: `Some(value)` or `None`.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-res-option' },
    { t: 'syntax', id: 'open', title: 'Four ways to open it' },
    {
      t: 'recipe',
      title: 'How to deal with an Option',
      steps: [
        ['Ask what should happen when nothing is there.', 'That is the real question, and only you can answer it.'],
        ['Is there a stand-in value? `unwrap_or(0)`.', 'One line, and it can’t crash.'],
        ['Do the two cases differ? `match`, or `if let Some(x)`.', 'In the arm for Some you have the value itself.'],
        ['Take `unwrap` only when None can’t happen.', 'Otherwise the program stops there.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A name that is there',
      goal: 'This time asha is looked up. Which lines behave differently?',
      algo: 'pl-rust-res-option',
      input: { k: 'asha' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The tallest of nobody',
          ask: '`heights.iter().max()` gives an `Option`. Why not simply a number?',
          work: ['A list can be empty.', 'The tallest of nobody doesn’t exist. 0 would be a lie.', 'So: `Some(&172)`, or `None`.'],
          answer: 'Because there isn’t always an answer, and the type says so.',
        },
        {
          title: 'A second name',
          ask: 'middle is `None` for Om and `Some("Rani")` for Asha. How do you print it only when it is there?',
          work: ['Only one of the two cases needs any work.', '`if let Some(m) = middle { println!("{m}"); }`', 'For Om, nothing happens.'],
          answer: '`if let`. With `match` you would need an empty arm for `None`.',
        },
        {
          title: 'A stand-in that lies',
          ask: 'A sensor gives `None` when it is broken. You write `temp.unwrap_or(0)`. What is wrong?',
          work: ['0 degrees is a real temperature.', 'Whoever reads it later can’t tell frost from a broken sensor.'],
          answer: 'Take a stand-in only if it is true for “nothing”. Here, keep the `None`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Searching', '`find`, `get` and `max` give an Option, since there may be no answer.'],
        ['Fields that may be empty', 'A middle name, a second phone number.'],
        ['The end of a row', '`next()` says None when nothing more comes.'],
      ],
      avoid: [
        'Something went wrong and the reader should know why. That’s a `Result`.',
      ],
    },
    { t: 'breakit', id: 'add', title: 'One above the best', say: 'It should print 9.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `unwrap()` everywhere, to be done with it.', '`called \'Option::unwrap()\' on a \'None\' value`', 'Decide what None means: `unwrap_or`, or a `match`.'],
        ['Using −1 or 0 for “nothing”.', 'Someone adds it to a sum.', 'Give back an `Option`. Then it can’t be mistaken for a number.'],
      ],
      points: [
        '`Some(x)` or `None`: it’s in the type.',
        'You can’t use the value without opening the Option.',
        '`unwrap_or` is the short way, `match` the full one.',
      ],
    },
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
    {
      t: 'start',
      title: 'A relay race',
      scene: 'Four runners pass on a stick. If one drops it, those after them don’t start. There is no result, and nobody falls over.',
      before: 'After each step you ask: was there something? Then comes the next `if`, inside the last one.',
      trouble: 'Three steps, three levels deep. The real work is hidden between the checks.',
      idea: '`map` and `and_then` run only for `Some`. **None falls through** to the end, where you say what counts then.',
      like: [
        ['person', 'A runner with the stick', '`Some(x)`'],
        ['skip', 'The others don’t start', '`None` skips the steps'],
        ['flag', 'What the board shows then', '`unwrap_or`'],
      ],
      terms: [
        ['`map`', 'Changes the value inside. None stays None.'],
        ['`and_then`', 'For a step that can itself say None.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What do my steps have in common?', 'Each needs what the one before it made. If that is missing, it can’t even begin.'],
        ['What do I do each time something is missing?', 'The same: skip all that follows. I write that decision again and again.'],
        ['Could the steps pass “missing” on by themselves?', 'Yes. A step for `Some` does its work. For `None` it hands the `None` on.'],
        ['Are all steps alike?', 'No. Some always succeed, like doubling. Others may find nothing themselves, like reading a number.'],
        ['When do I decide what “missing” means?', 'Once, at the very end. By then it no longer matters where it was lost.'],
        ['What are the two kinds of step called?', '**`map`** for one that always works, **`and_then`** for one that may come back with nothing.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-res-chain' },
    { t: 'syntax', id: 'steps', title: 'What each one does' },
    {
      t: 'recipe',
      title: 'How to build such a chain',
      steps: [
        ['Start with something that gives an Option.', 'For example the first word of a line.'],
        ['Does the step always work? Use `map`.', 'It puts the result back into Some.'],
        ['Can the step fail too? Use `and_then`.', 'It doesn’t wrap a second time.'],
        ['End with `unwrap_or(…)`.', 'One place that decides what None means.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A text without a number',
      goal: '“km” instead of “21 km”. Where does it stop?',
      algo: 'pl-rust-res-chain',
      input: { s: 'km' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The first letter, large',
          ask: 'name is "om". You want "O", or "?" for an empty name.',
          work: ["`name.chars().next()` gives `Some('o')`.", "`.map(|c| c.to_ascii_uppercase())` gives `Some('O')`.", "`.unwrap_or('?')` takes the `Some` off."],
          answer: 'O. For "", `next` gives `None`, `map` is skipped, and out comes ?.',
        },
        {
          title: 'map or and_then?',
          ask: '`Some("7").map(|s| s.parse::<i32>().ok())`: what type comes out?',
          work: ['The step gives an `Option` itself: `Some(7)`.', '`map` wraps whatever it gets in a `Some`.', 'That makes `Some(Some(7))`.'],
          answer: 'An Option in an Option. With `and_then` it is `Some(7)`.',
        },
        {
          title: 'Nothing at all',
          ask: 'The text is a word that is no number: "x 5". At which step is it lost?',
          algo: 'pl-rust-res-chain',
          input: { s: 'x 5' },
          answer: 'At the reading. The first word is there, but “x” is no number. The doubling never runs.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Settings', 'Look up, read as a number, else take 8080.'],
        ['Input', 'The first word of the line, if there is one.'],
        ['From Result to Option', '`.ok()` throws the reason away and keeps the value.'],
      ],
      avoid: [
        'Every step needs its own message. Then use `?` with a `Result`, on the next page.',
      ],
    },
    { t: 'breakit', id: 'nested', title: 'Read a digit', say: 'It should print Some(7).' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting `unwrap_or(load())` to work only for None.', '`load` always runs.', 'Use `unwrap_or_else(load)`.'],
        ['Reading the first Option without asking whether the text is empty.', 'None, although you expected a word.', '`"".split_whitespace().next()` is None, and that’s right.'],
      ],
      points: [
        '`map` for steps that always work, `and_then` for those that may not.',
        'One None, and all later steps are skipped.',
        'Say once, at the end, what None means.',
      ],
    },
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
    {
      t: 'start',
      title: 'Stopped at the first check',
      scene: 'At the airport there are three checks. Fail the first, and you go straight back. The second never sees you.',
      before: 'C functions often return a number: 0 for good, something else for an error. You have to look at it yourself.',
      trouble: 'Nothing happens when you don’t look. The program works on with a value that means nothing.',
      idea: 'A `Result` is **`Ok`** with a value or **`Err`** with a reason. A `?` opens the Ok, or leaves at once with the Err.',
      like: [
        ['tick', 'Passed, go on', '`Ok(12)`'],
        ['cross', 'Back, with a reason', '`Err(…)`'],
        ['door', 'The way out at each check', '`?`'],
      ],
      terms: [
        ['Result', 'A type for “worked, or not and why”.'],
        ['`?`', 'After a call: take the value out of Ok, or return with the Err.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-res-story-checks', caption: 'Three checks. Where does a traveller turn back? Try 0 for “all is well”.' },
    {
      t: 'reason',
      steps: [
        ['What should happen after a step that failed?', 'Nothing more of this kind. Every further step would build on something that isn’t there.'],
        ['Who can repair it?', 'Seldom the place where it happens. More likely the one who asked for the whole thing.'],
        ['What does that one need to know?', 'That it failed, and why. A bare “no” doesn’t help.'],
        ['So what does my function do at a failure?', 'It stops at once, and hands the reason up to its caller.'],
        ['How often do I write that?', 'After every step that can fail. Always the same four lines, and they hide the real work.'],
        ['Can it be said in one sign?', 'Yes: **`?`** behind the step. Good: take the value out and go on. Bad: leave with the `Err`.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-res-question' },
    { t: 'syntax', id: 'mark', title: 'What the ? stands for' },
    {
      t: 'recipe',
      title: 'How to write a function that can fail',
      steps: [
        ['Write `-> Result<T, E>`.', 'The caller sees at once that it can fail.'],
        ['Put `?` after each call that can fail.', 'You go on with the plain value.'],
        ['End with `Ok(value)`.', 'The good result is wrapped as well.'],
        ['Let the caller decide with a `match`.', 'Up there you know whether to ask again or give up.'],
      ],
    },
    {
      t: 'lab',
      id: 'quarter',
      title: 'How far does it get?',
      ask: {
        q: 'half gives None for an odd number. What does quarter(6) print and hand back?',
        options: ['half 3, then None', 'Only None', 'half 3, then Some(1)'],
        miss: ['', '6 can be halved, so the first ? lets it go on.', '3 cannot be halved without a rest.'],
        answer: 0,
        why: 'The first half is Some(3), so ? opens it. The second half is None, and that is the answer.',
      },
    },
    {
      t: 'worked',
      title: 'Only numbers this time',
      goal: '4, 9 and 2: no word is wrong. Which way does it take?',
      algo: 'pl-rust-res-question',
      input: { s: '4 9 2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three lines in one',
          ask: 'What does `let n = s.parse::<i32>()?;` stand for, written out with `match`?',
          work: ['`Ok(n) => n,` the value goes into n.', '`Err(e) => return Err(e.into()),` the function ends here.', 'Nothing else is hidden in it.'],
          answer: 'A `match` with a `return` in one arm. That is why the function itself must give a `Result`.',
        },
        {
          title: 'A bill in two steps',
          ask: 'read("12 x")?; then pay()?; The reading fails. Is anything paid?',
          work: ['The first ? meets an `Err`.', 'The function ends in that line.', 'pay() stands below it.'],
          answer: 'No. What stands below a `?` runs only if all above it went well.',
        },
        {
          title: 'Wrong at the very end',
          ask: 'The words are 7, 1 and “x”. What does the caller get: 8, or an error?',
          algo: 'pl-rust-res-question',
          input: { s: '7 1 x' },
          answer: 'The error. The 8 was only a value on the way, and nobody gets to see it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Files', 'Open, read, close: each step may fail, and each gets a `?`.'],
        ['Input from people', 'Any word may be a typing mistake.'],
        ['main itself', '`fn main() -> Result<…>` lets you use `?` there too.'],
      ],
      avoid: [
        'You can repair it on the spot, for example by asking again. Then use `match`.',
      ],
    },
    { t: 'breakit', id: 'main', title: 'Read and add', say: 'It should print 43.' },
    {
      t: 'recap',
      mistakes: [
        ['Not looking at a Result.', 'A warning: `unused \'Result\' that must be used`', 'Add `?`, or say with a `match` what should happen.'],
        ['Ending with `n` instead of `Ok(n)`.', '`mismatched types`: expected `Result`', 'Wrap it: `Ok(n)`.'],
      ],
      points: [
        '`Ok` or `Err`, and Err carries a reason.',
        '`?` goes on, or goes out.',
        'Whoever calls decides what to do.',
      ],
    },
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
    {
      t: 'start',
      title: '“Error 5”, or something that helps?',
      scene: 'The door at the station stays shut. The display says “Error 5”. Another one says: “Your ticket is for tomorrow.” Which one helps you?',
      before: 'One number or one empty value for everything that can go wrong.',
      trouble: 'The user is helpless. And you search the code for hours for the reason that was known in that moment.',
      idea: 'Put into the `Err` **what went wrong, and with what**. The place that notices it knows best.',
      like: [
        ['ticket', '“It’s for tomorrow”', '`Err("too old")`'],
        ['form', 'One of several known reasons', 'an `enum` of errors'],
        ['languages', 'Said in your own words', '`map_err`'],
      ],
      terms: [
        ['`map_err`', 'Changes the reason in an Err. An Ok stays as it is.'],
        ['`into()`', 'Turns a value into the type that is wanted here, such as a text in quotes into a `String`.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['Who reads the error?', 'Someone in front of a shut door. Or another part of the program, which has to decide what to do.'],
        ['What do they want to know first?', 'What they can do now: another ticket, another day, another word.'],
        ['What do I know at the moment it fails?', 'Everything: which rule was broken, and by which value. Later, nobody knows that.'],
        ['Is the message I got from below good enough?', '“invalid digit” is true, but it doesn’t say in which field. I can add that.'],
        ['Text or a type of its own?', 'A sentence is right for people. If the program must choose between reasons, give each one a name.'],
        ['So what goes into the `Err`?', 'What is wrong, and with what. **`map_err`** turns a foreign error into **my own**.'],
      ],
    },
    { t: 'viz', algo: 'pl-rust-res-reason' },
    { t: 'syntax', id: 'make', title: 'Making an error' },
    {
      t: 'recipe',
      title: 'How to write a good reason',
      steps: [
        ['Collect what can go wrong.', 'Each case needs its own answer.'],
        ['Turn foreign errors into your words: `map_err(…)`.', '“invalid digit” says little to someone typing an age.'],
        ['Leave early: `return Err(…)`.', 'After that, everything below may count on good values.'],
        ['Name the value it is about.', '“200 is too old” is better than “too old”.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three other answers',
      goal: 'Which of them is good, and what is the reason for the others?',
      algo: 'pl-rust-res-reason',
      input: { s: '130 5 abc' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Make it better',
          ask: 'A form answers `Err("bad input")` for the date 31/02. What would help?',
          work: ['Say which field: the date.', 'Say what is wrong with it: February has no 31st.', 'Say the value that came: `format!("no such day: {d}/{m}")`.'],
          answer: '“no such day: 31/2”. The user can correct that without calling you.',
        },
        {
          title: 'Try again, or give up?',
          ask: 'Loading can fail in two ways: no network, or no such page. The program should try again only for one of them.',
          work: ['With a text it would have to compare sentences. Change a word, and it breaks.', '`enum LoadError { Offline, NotFound }` gives each reason a name.', '`match` then decides.'],
          answer: 'An enum. `Offline` tries again, `NotFound` doesn’t.',
        },
        {
          title: 'At the edge',
          ask: 'The rule says: not above 120. What about 120 and 121? And 0?',
          algo: 'pl-rust-res-reason',
          input: { s: '120 121 0' },
          answer: '120 and 0 are good, 121 is refused. Test your own rules at the edge, too.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Forms', 'Each field says what is wrong with it.'],
        ['Libraries', 'An `enum` of reasons lets the caller react to each one.'],
        ['Small programs', '`Box<dyn Error>` takes any error, and `?` turns it into one.'],
      ],
      avoid: [
        'A mistake in your own code, such as a wrong index. Let it stop with a panic; nobody can react to it.',
      ],
    },
    { t: 'breakit', id: 'text', title: 'Below zero', say: 'It should print Err("below zero").' },
    {
      t: 'recap',
      mistakes: [
        ['Throwing the old reason away with `map_err(|_| "error")`.', 'Nobody knows what happened.', 'Keep it in the message: `|e| format!("age: {e}")`.'],
        ['Printing the reason inside the function and giving back 0.', 'The caller goes on with 0.', 'Give back the Err. Let the caller print.'],
      ],
      points: [
        'An Err says what, and with which value.',
        '`map_err` puts it in your words.',
        'An enum for programs, a sentence for people.',
      ],
    },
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
