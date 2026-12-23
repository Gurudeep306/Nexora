import type { Page } from '@/learn/types'

/*
 * Errors, thrown or handed back: the beats and the words every language
 * shares. C, Go and Rust hand an error back as a value; C++, Java, Python and
 * JavaScript throw it. Each page shows both where the two differ.
 */

export const attempt: Page = {
  id: 'catch',
  title: 'When a call fails',
  summary: 'Some calls can’t do their job. Plan for it.',
  blocks: [
    { t: 'viz', algo: 'pl-err-parse', caption: 'The word that fails ends its own turn. The loop goes on.' },
    { t: 'syntax', id: 'catch', title: 'Try it, and say what happens if not' },
    {
      t: 'lab',
      id: 'catch',
      title: 'Three words',
      ask: { q: 'The words are 7, x and 5. What is the last line?', options: ['x is not a number', 'read 7', 'nothing more', 'read 5'], answer: 3, miss: ['That is the second line. Is the loop over then?', 'That is the first line.', 'The failure was handled, so the program goes on.', ''], why: 'x is dealt with in its own turn of the loop. Then 5 is read as if nothing had happened.' },
    },
    { t: 'breakit', id: 'catch', title: 'A total of what is there', say: 'The words are 7, x and 5. It should print 12 from 2 numbers.' },
    { t: 'arrange', id: 'try', title: 'A number, or −1', goal: 'Turn the word into a number. If it is none, use −1. Then print it.' },
    {
      t: 'make',
      id: 'sum',
      title: 'Add up what you can',
      task: 'Go through the words. Add up the numbers, count the words that are **not** numbers, and print both.',
      tests: [
        { input: '4\n7 x 5 two\n', output: '12 2\n' },
        { input: '2\n3 4\n', output: '7 0\n' },
        { input: '1\nno\n', output: '0 1\n' },
        { input: '4\n-5 five 5 1\n', output: '1 1\n' },
      ],
      hints: ['Every word is one of two things: a number, or not.', 'Try to turn it into a number. Only if that works, add it to total.', 'If it fails, add 1 to bad. Either way the loop goes on to the next word.'],
      slips: [
        { id: 'stops', out: ['7 1\n', '7 0\n', '0 1\n', '-5 1\n'], say: 'It stops at the first bad word. There may be good ones after it.' },
        { id: 'counts-all', out: ['12 4\n', '7 2\n', '0 1\n', '1 4\n'], say: 'The sum is right. The second number counts every word: when should it go up?' },
        { id: 'counts-good', out: ['12 2\n', '7 2\n', '0 0\n', '1 3\n'], say: 'The second number counts the words that are numbers. The task asks for the others.' },
        { id: 'no-minus', out: ['12 2\n', '7 0\n', '0 1\n', '6 2\n'], say: '−5 was not taken for a number. A check for digits only does not know the minus.', langs: ['python'] },
        { id: 'uncaught', out: [{ stops: { python: 'ValueError', java: 'NumberFormatException', cpp: 'invalid_argument', rust: 'ParseIntError' } }, '7 0\n', { stops: { python: 'ValueError', java: 'NumberFormatException', cpp: 'invalid_argument', rust: 'ParseIntError' } }, { stops: { python: 'ValueError', java: 'NumberFormatException', cpp: 'invalid_argument', rust: 'ParseIntError' } }], say: 'The first word that is no number ends the whole program. Which line can fail, and who catches that?', langs: ['python', 'java', 'cpp', 'rust'] },
        { id: 'not-a-number', out: ['NaN 0\n', '7 0\n', 'NaN 0\n', 'NaN 0\n'], say: 'NaN means “not a number”. Number gives it for x without an error, and it spoils every sum. When should you look?', langs: ['js'] },
        { id: 'ignored', out: ['12 0\n', '7 0\n', '0 0\n', '1 0\n'], say: 'No word was counted as bad. Atoi hands back an error beside the number: what do you do with it?', langs: ['go'] },
      ],
    },
    {
      t: 'bridge',
      id: 'catch',
      title: 'The same try elsewhere',
      rows: [
        { id: 'try', name: 'A call that can fail' },
        { id: 'fail', name: 'If it fails' },
        { id: 'quiet', name: 'If you forget' },
      ],
    },
    { t: 'check', ids: ['err-which', 'err-sum', 'err-try', 'err-says'] },
    {
      t: 'deeper',
      title: 'Two schools',
      blocks: [
        { t: 'md', md: 'There are two ways to report a failure. An **exception** leaves the normal path at once and looks for somebody who catches it. An **error value** is handed back like any result, and the caller looks at it.\n\nExceptions keep the normal path short and can’t be ignored by accident, but the code does not show which calls may throw. Error values show every place that can fail, at the price of more lines.' },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::stoi("5x")` hands back 5: it reads as far as it can. `std::from_chars` tells you where it stopped and throws nothing.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`atoi` hands back 0 for a word that is no number, so you can’t tell it from a real 0. `strtol` also says where it stopped reading, and that is how `to_int` knows.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`Number("x")` is NaN and `Number("")` is 0, both without an error. That is why the lab has a `toNumber` that throws. `JSON.parse` does throw by itself.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java knows two kinds. A **checked** exception, such as `IOException`, must be caught or named with `throws`, or the program does not compile. `NumberFormatException` is unchecked.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`Result<T, E>` is an enum with two choices, `Ok(value)` and `Err(reason)`. You reach the value only through the choice, so forgetting the error is hard.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Python people say “easier to ask forgiveness than permission”: try it, and catch the failure, instead of checking first.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'By custom, err is the last value a function hands back, and `nil` means that all went well. Look at err first, and use the other value only after that.' }] },
        { t: 'md', md: '**Sources.** Hunt & Thomas, *The Pragmatic Programmer*, topic 24; Bloch, *Effective Java*, ch. 10; the Go blog, “Error handling and Go”; Klabnik & Nichols, *The Rust Programming Language*, ch. 9; Python’s tutorial, ch. 8.' },
      ],
    },
  ],
}

export const way: Page = {
  id: 'way',
  title: 'Up through the calls',
  summary: 'Who gets the error when a call can’t help?',
  blocks: [
    { t: 'viz', algo: 'pl-err-way', caption: 'Thrown, it jumps to the nearest catch. Handed back, it goes one call at a time.' },
    { t: 'syntax', id: 'way', title: 'Leaving it to the caller' },
    {
      t: 'lab',
      id: 'way',
      title: 'Tea and cake',
      ask: { q: 'tea is on the menu, cake is not. How often does it print “bill ready”?', options: ['once', 'twice', 'never', 'three times'], answer: 0, miss: ['', 'For cake, bill never gets that far.', 'tea has a price, so its bill is finished.', 'There are only two items.'], why: 'For cake, bill ends at the call of price. The line after it is never reached.' },
    },
    { t: 'breakit', id: 'way', title: 'A bill for cake', say: 'There is no cake. It should print `no bill`, then `bye`.' },
    {
      t: 'make',
      id: 'order',
      title: 'One bill for the whole order',
      task: '`total` adds the prices of an order. If an item is not on the menu, main should print `no bill` and nothing else. Repair the program.',
      tests: [
        { input: '2\ntea milk\n', output: '50\n' },
        { input: '3\ntea cake milk\n', output: 'no bill\n' },
        { input: '3\nmilk milk tea\n', output: '80\n' },
        { input: '1\nrice\n', output: 'no bill\n' },
      ],
      hints: ['price already reports the failure. Who does nothing about it?', 'total can’t repair a missing item, so the failure has to reach main.', 'In main: if total failed, print no bill. Otherwise print the total.'],
      slips: [
        { id: 'skips', out: ['50\n', '50\n', '80\n', '0\n'], say: 'cake was left out in silence. An order with something missing should have no bill.' },
        { id: 'both', out: ['50\n', 'no bill\n50\n', '80\n', 'no bill\n0\n'], say: 'It says no bill, and then prints one. After a failure, should total still hand back a number?' },
        { id: 'none', out: ['50\n', 'no bill\nNone\n', '80\n', 'no bill\nNone\n'], say: 'After “no bill” comes None: total printed the message and handed back nothing. Who should print it?', langs: ['python'] },
        { id: 'uncaught', out: ['50\n', { stops: { python: 'KeyError', js: 'not on the menu', java: 'IllegalArgumentException', cpp: 'out_of_range', rust: 'not on the menu' } }, '80\n', { stops: { python: 'KeyError', js: 'not on the menu', java: 'IllegalArgumentException', cpp: 'out_of_range', rust: 'not on the menu' } }], say: 'The error went past total and past main, and the program stopped. Where should it be met?', langs: ['python', 'js', 'java', 'cpp', 'rust'] },
      ],
    },
    {
      t: 'bridge',
      id: 'way',
      title: 'The way up elsewhere',
      rows: [
        { id: 'on', name: 'Leaving it to the caller' },
        { id: 'see', name: 'Can you see it in the code?' },
        { id: 'nobody', name: 'If nobody deals with it' },
      ],
    },
    { t: 'check', ids: ['err-order', 'err-frames', 'err-nobody', 'err-value'] },
    {
      t: 'deeper',
      title: 'Who should deal with it?',
      blocks: [
        { t: 'md', md: 'The one who can do something sensible. A function deep down knows what went wrong, but not what the user wanted. So it reports, and a call further up decides: ask again, use something else, or give up politely.\n\nIf you can only say “it failed”, don’t catch it. Let it pass.' },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`?` does the whole step: on `Ok` it takes the value out, on `Err` it ends this function and hands the error back.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'On the way up, add what you know: `fmt.Errorf("bill for %s: %w", item, err)`. The `%w` keeps the first error inside, and `errors.Is` still finds it.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`raise OrderError("no bill") from e` throws an error of your own and keeps the first one as its cause.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`throw new OrderException("no bill", e)` keeps the first error as the cause, and the printout shows both.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'On the way up every local variable is cleaned up at its closing brace: vectors free their memory, files are closed. `noexcept` promises that a function never throws.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`throw new Error("no bill", { cause: e })` keeps the first error. In an `async` function a throw becomes a rejected promise, and `await` throws it again.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'C’s library also leaves a number in `errno`. Read it at once, before the next call changes it; `perror` turns it into words.' }] },
        { t: 'md', md: '**Sources.** Nystrom, *Crafting Interpreters*, ch. 7 and 10 (how a stack is unwound); Donovan & Kernighan, *The Go Programming Language*, §5.4; Stroustrup, *A Tour of C++*, ch. 4; the Rust book, ch. 9.2.' },
      ],
    },
  ],
}

export const refuse: Page = {
  id: 'refuse',
  title: 'Refuse bad input',
  summary: 'Check first, change afterwards.',
  blocks: [
    { t: 'viz', algo: 'pl-err-refuse', caption: 'The check stands before the change, so a refusal costs nothing.' },
    { t: 'syntax', id: 'refuse', title: 'Saying no, with a reason' },
    {
      t: 'lab',
      id: 'refuse',
      title: 'Take 30, then 90',
      ask: { q: 'It starts with 100. It takes 30, then tries to take 90. What is the last line?', options: ['-20 left', '70 left', '0 left', '10 left'], answer: 1, miss: ['It would be, without the check.', '', 'It never takes just a part.', 'That is 100 − 90. The 30 are gone already.'], why: '90 is more than the 70 that are there. It is refused, and balance keeps its 70.' },
    },
    { t: 'breakit', id: 'refuse', title: 'Too much at once', say: 'It holds 100 and is asked for 120. It should still say 100 left.' },
    { t: 'arrange', id: 'take', title: 'Build take', goal: 'Refuse more than there is; otherwise take it. The program takes 100, then 1.' },
    {
      t: 'make',
      id: 'withdraw',
      title: 'Only sensible amounts',
      task: 'It starts with 100. Refuse an amount that is **0 or less**, or more than there is: print `refused`. Otherwise take it and print what is left.',
      tests: [
        { input: '3\n30 90 20\n', output: '70\nrefused\n50\n' },
        { input: '2\n100 1\n', output: '0\nrefused\n' },
        { input: '3\n-5 0 10\n', output: 'refused\nrefused\n90\n' },
        { input: '1\n101\n', output: 'refused\n' },
      ],
      hints: ['There are two reasons to refuse. Write both before anything changes.', 'Refuse if the amount is 0 or less, or if it is more than balance.', 'After the check, take the amount off balance. The caller prints refused or what is left.'],
      slips: [
        { id: 'negative', out: ['70\nrefused\n50\n', '0\nrefused\n', '105\n105\n95\n', 'refused\n'], say: 'Someone took −5, and now there is more than before. Which amounts make no sense?' },
        { id: 'edge', out: ['70\nrefused\n50\n', 'refused\n99\n', 'refused\nrefused\n90\n', 'refused\n'], say: 'There are 100, and somebody wants exactly 100. Is that too much?' },
        { id: 'zero', out: ['70\nrefused\n50\n', '0\nrefused\n', 'refused\n100\n90\n', 'refused\n'], say: 'Somebody took 0 and it went through. The task refuses 0 as well: look at the edge of that check.' },
      ],
    },
    {
      t: 'bridge',
      id: 'refuse',
      title: 'Saying no elsewhere',
      rows: [
        { id: 'refuse', name: 'Refusing' },
        { id: 'type', name: 'The usual kind for this' },
        { id: 'text', name: 'Reading the reason' },
      ],
    },
    { t: 'check', ids: ['err-left', 'err-first', 'err-text', 'err-refuse'] },
    {
      t: 'deeper',
      title: 'Where to check',
      blocks: [
        { t: 'md', md: 'Check where data comes in: typed text, a file, another program. Behind that border your own code may trust it, and need not check everything again.\n\nA good message says what was wanted, what was there, and leaves out what only you understand.' },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'C has no message that travels with the error. Large programs hand back an enum, `OK`, `TOO_MUCH`, `BAD_AMOUNT`, and one function turns it into text.' }] },
        { t: 'only', langs: ['cpp', 'c'], blocks: [{ t: 'md', md: '`assert(n > 0)` is for your own mistakes, not for the user’s: with `-DNDEBUG` it is gone from the program.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`assert n > 0` is for your own mistakes, not for the user’s: `python -O` leaves it out.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'When callers must tell errors apart, give one a name: `var ErrTooMuch = errors.New("not enough")`, and compare with `errors.Is(err, ErrTooMuch)`.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A String as the error is fine for small programs. Larger ones use an enum with one choice for each kind of failure, so callers can `match` on it.' }] },
        { t: 'only', langs: ['java', 'js'], blocks: [{ t: 'md', md: 'When callers must tell errors apart, make a kind of your own that extends the general one, and give it the numbers as fields.' }] },
        { t: 'md', md: '**Sources.** Bloch, *Effective Java*, items 49, 72 and 76; Martin, *Clean Code*, ch. 7; McConnell, *Code Complete*, ch. 8; the Go docs for the errors package.' },
      ],
    },
  ],
}

export const quiet: Page = {
  id: 'quiet',
  title: 'Don’t hide it',
  summary: 'Hidden errors come back as wrong answers.',
  blocks: [
    { t: 'viz', algo: 'pl-err-hide', caption: 'A made-up 0 looks like a mark. A skipped one is reported.' },
    { t: 'syntax', id: 'quiet', title: 'When there is no answer' },
    {
      t: 'lab',
      id: 'quiet',
      title: 'A class without marks',
      ask: { q: 'The first class has 80 and 90. The second has no marks yet. What is the second line?', options: ['0', '85', 'no marks', 'an error'], answer: 2, miss: ['0 would look like a very bad class.', 'That is the first class.', '', 'The empty list is checked before anything is divided.'], why: 'An empty list has no average. The program says so instead of making one up.' },
    },
    { t: 'breakit', id: 'quiet', title: 'The average of 80 and 90', say: 'It should print 85.' },
    {
      t: 'make',
      id: 'average',
      title: 'An honest average',
      task: 'Print the average of the words that are numbers, without decimals, and how many words were skipped. If there is no number at all, print `no marks`.',
      tests: [
        { input: '3\n80 x 90\n', output: '85 1\n' },
        { input: '2\n70 75\n', output: '72 0\n' },
        { input: '2\nx y\n', output: 'no marks\n' },
        { input: '4\n100 a b 1\n', output: '50 2\n' },
      ],
      hints: ['You need three things: the sum, how many numbers there were, and how many words were skipped.', 'Divide by the numbers you counted, not by all the words.', 'Before you divide, look: if no number was counted, print no marks.'],
      slips: [
        { id: 'as-zero', out: ['56 1\n', '72 0\n', '0 2\n', '25 2\n'], say: '80 and 90 can’t have an average of 56. By how many words did you divide?' },
        { id: 'zero-if-none', out: ['85 1\n', '72 0\n', '0 2\n', '50 2\n'], say: 'x and y have no average, not an average of 0. What should it say then?' },
        { id: 'decimals', out: ['85.0 1\n', '72.5 0\n', 'no marks\n', '50.5 2\n'], say: 'The average has a decimal point. The task wants it without: which division gives whole numbers?', langs: ['python'] },
        { id: 'half', out: ['85 1\n', '72.5 0\n', 'no marks\n', '50.5 2\n'], say: 'The average has decimals now. The task wants it without: what cuts them off?', langs: ['js'] },
        { id: 'by-nothing', out: ['85 1\n', '72 0\n', { stops: 'by zero' }, '50 2\n'], say: 'With x and y no number was counted, and nothing can be divided by 0. What should you look at before you divide?', langs: ['python', 'java', 'go', 'rust'] },
        { id: 'nan', out: ['85 1\n', '72 0\n', 'NaN 2\n', '50 2\n'], say: 'x and y give NaN: that is 0 divided by 0. What should you look at before you divide?', langs: ['js'] },
      ],
    },
    {
      t: 'bridge',
      id: 'quiet',
      title: 'Being exact elsewhere',
      rows: [
        { id: 'only', name: 'Only this error' },
        { id: 'none', name: 'No answer, but no error' },
        { id: 'bug', name: 'Stop at a bug' },
      ],
    },
    { t: 'check', ids: ['err-zero', 'err-empty', 'err-broad', 'err-kind'] },
    {
      t: 'deeper',
      title: 'Which one, when?',
      blocks: [
        { t: 'md', md: '- **Not there** is a normal answer: a name that is not in the list, a class without marks. Hand back “nothing”.\n- **It failed** needs a reason: the file is gone, the text is no number. Hand back or throw an error.\n- **A bug** is yours: a wrong index, a missing case. Don’t catch it. Let the program stop, and repair it.' },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'The three have names here: `Option`, `Result` and `panic!`.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'The three are `value, ok`, `value, err` and a panic. `recover` can stop a panic, but it is meant for servers that must not go down with one request.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::optional` is for “not there”. C++23 adds `std::expected<T, E>`: a value, or the reason why there is none.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`Optional`, or here `OptionalInt`, is for “not there”. Never write `catch (Exception e) {}`: at the very least print it.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'A bare `except:` even catches Ctrl+C. Name the error you expect, and keep the `try` as short as you can.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'JavaScript’s `catch` takes everything. Look with `instanceof`, deal with what you expect, and `throw` the rest again.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'gcc can warn when a result is ignored: put `__attribute__((warn_unused_result))` before the function. C23 has `[[nodiscard]]`.' }] },
        { t: 'md', md: '**Sources.** Hunt & Thomas, *The Pragmatic Programmer*, topic 24, “Dead programs tell no lies”; Bloch, *Effective Java*, items 55 and 77; the Rust book, ch. 9.3; Python’s docs for built-in exceptions.' },
      ],
    },
  ],
}
