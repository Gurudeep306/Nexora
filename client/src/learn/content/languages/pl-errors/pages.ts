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
    {
      t: 'start',
      title: 'Why a program needs a plan for failure',
      scene: 'You add up the numbers on a paper list, and one line is smudged. You don’t throw the list away. You add the rest and say that one is missing.',
      before: 'Without a plan, the program knows only the good case.',
      trouble: {
        any: 'One word that is no number ends the whole program.',
        c: 'A word that is no number becomes 0, and nobody notices.',
        go: 'A word that is no number becomes 0, and nobody notices.',
        js: 'One word that is no number turns the whole total into `NaN`.',
      },
      idea: {
        any: '**Try** it. If it fails, jump to the lines that deal with it, and then go on.',
        c: 'A call that can fail **says so**. Look at its answer before you use the number.',
        go: 'A call that can fail **says so**. Look at its answer before you use the number.',
        rust: 'A call that can fail **says so**. Look at its answer before you use the number.',
      },
      like: [
        ['receipt', 'One line of the list', 'a call that **can fail**'],
        ['eye', 'Can I read it?', { any: '`try`', c: 'looking at the **answer** of the call', go: 'looking at the **answer** of the call', rust: 'looking at the **answer** of the call' }],
        ['note', 'Writing down “one missing”', { any: '`catch`: what to do then', python: '`except`: what to do then', c: 'the **other branch**: what to do then', go: 'the **other branch**: what to do then', rust: 'the **other branch**: what to do then' }],
      ],
      terms: [
        ['Fail', 'A call could not do its job. That is no bug: the word was bad.'],
        [
          { any: 'Exception', c: 'Error value', go: 'Error value', rust: 'Error value' },
          { any: 'An error that leaves the normal path and looks for someone who deals with it.', c: 'What a call hands back to say “it failed”.', go: 'What a call hands back to say “it failed”, with the reason.', rust: 'What a call hands back to say “it failed”, with the reason.' },
        ],
        [
          { any: 'Throw and catch', python: 'Raise and except', c: 'Handle', go: 'Handle', rust: 'Handle' },
          { any: 'To report a failure, and to deal with it.', c: 'To look at a failure and do something sensible.', go: 'To look at a failure and do something sensible.', rust: 'To look at a failure and do something sensible.' },
        ],
      ],
    },
    { t: 'viz', algo: 'pl-err-story-smudge', caption: 'Four prices, one of them smudged. Two ways to deal with it.' },
    {
      t: 'reason',
      steps: [
        ['What do I want from the list?', 'The sum of the numbers. For that, every line must become a number.'],
        ['Can every line become a number?', 'No. I can turn `25` into one, but not `x`. And I don’t write the list, somebody else does.'],
        ['Is that a bug in my program?', 'No. My program is right and the word is bad. That will happen, and I can plan for it now.'],
        ['What should happen to the rest?', 'It should go on. One bad word says nothing about the next.'],
        ['How does my program learn that a line was bad?', { any: 'The call that turns it into a number **fails**: it leaves the normal path. I wait for that beside it.', c: 'The call that turns it into a number tells me. I must ask, or I get a 0.', go: 'The call hands back two things: the number, and an error. I look at the error first.', rust: 'The call hands back a box: the number, or the error. I have to open it to get anything.' }],
        ['What do I call this?', { any: 'The failure is an **exception**. Waiting for it with a plan is to **catch** it.', python: 'The failure is an **exception**. Waiting for it with a plan is to catch it, with `except`.', c: 'What comes back is an **error value**. Looking at it and acting on it is to **handle** it.', go: 'What comes back is an **error value**. Looking at it and acting on it is to **handle** it.', rust: 'What comes back is an **error value**. Looking at it and acting on it is to **handle** it.' }],
      ],
    },
    { t: 'viz', algo: 'pl-err-parse', caption: 'The word that fails ends its own turn. The loop goes on.' },
    { t: 'syntax', id: 'catch', title: 'Try it, and say what happens if not' },
    {
      t: 'recipe',
      title: 'How to deal with a failure, and why',
      steps: [
        ['Find the call that can fail.', 'Whatever comes from outside can: typed text, a file, the network.'],
        [
          { any: 'Put it into `try`, with the lines that need its result.', c: 'Look at its answer at once, before you use the number.', go: 'Look at its answer at once, before you use the number.', rust: 'Look at its answer at once, before you use the number.' },
          { any: 'If it fails, those lines are skipped.', c: 'After a failure, there is no number worth using.', go: 'After a failure, there is no number worth using.', rust: 'After a failure, there is no number worth using.' },
        ],
        ['Write what should happen instead.', 'Skip it, ask again or use another value: only you know which.'],
        ['Let the loop go on.', 'One bad word says nothing about the next.'],
      ],
    },
    {
      t: 'lab',
      id: 'catch',
      title: 'Three words',
      ask: { q: 'The words are 7, x and 5. What is the last line?', options: ['x is not a number', 'read 7', 'nothing more', 'read 5'], answer: 3, miss: ['That is the second line. Is the loop over then?', 'That is the first line.', 'The failure was handled, so the program goes on.', ''], why: 'x is dealt with in its own turn of the loop. Then 5 is read as if nothing had happened.' },
    },
    {
      t: 'worked',
      title: 'The same program, word by word',
      goal: 'The words are 7, x and 5. Watch what the bad one stops, and what it doesn’t.',
      lab: 'catch',
      rows: [
        { do: 'The word is 7. That works.', now: { n: '7' }, out: 'read 7' },
        {
          do: {
            any: 'The word is x. The call fails, the rest of `try` is skipped, and `catch` runs.',
            python: 'The word is x. The call fails, the rest of `try` is skipped, and `except` runs.',
            c: 'The word is x. The call says that it failed, so the other branch runs.',
            go: 'The word is x. The call hands back an error, so the other branch runs.',
            rust: 'The word is x. The call hands back an `Err`, so the other branch runs.',
          },
          out: 'x is not a number',
        },
        { do: 'The loop goes on. The word is 5, and that works again.', now: { n: '5' }, out: 'read 5' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Sending 500 invitations',
          ask: 'Address number 37 is broken. What should the program do?',
          work: ['Which call can fail? The sending of one mail.', 'Does a broken address stop the others? No.', 'So deal with it inside the loop: note number 37, go on with 38.', 'At the end: “499 sent, 1 failed: number 37”.'],
          answer: 'Note it and go on. Outside the loop, 463 people would get nothing.',
        },
        {
          title: 'A form with an age',
          ask: 'Someone types “twelve” into the field for the age. Skip it, use 0, or ask again?',
          work: ['Skip it? The age is needed.', 'Use 0? Then a baby signs up.', 'The person is still sitting there and can answer.'],
          answer: 'Ask again, and say what you expect: “Please write the age in digits, like 12.”',
        },
        {
          title: 'Two bad words in a row',
          ask: 'The words are 7, x, y and 2. What does the program do after the first bad one?',
          algo: 'pl-err-parse',
          input: { words: '7 x y 2' },
          answer: 'The same as for any other word: it takes the next. Two in a row are nothing special.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['What people type', 'Someone writes “two” where you wanted 2. It will happen.'],
        ['Files and the network', 'The file is gone, or the other computer doesn’t answer.'],
        ['Web pages with mistakes', 'A tag is missing, and the page still shows. The HTML standard says how to go on after each kind of mistake.'],
      ],
      avoid: ['A mistake in your own code, such as a wrong index. Repair it, don’t handle it.'],
    },
    { t: 'breakit', id: 'catch', title: 'A total of what is there', say: 'The words are 7, x and 5. It should print 12 from 2 numbers.' },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Putting the whole loop into one `try`.', c: 'Leaving the function at the first bad word.', go: 'Leaving the function at the first bad word.', rust: 'Leaving the function at the first bad word.' },
          'The words after the bad one are never read.',
          { any: 'Put the `try` inside the loop.', c: 'Go on with the next word.', go: 'Go on with the next word.', rust: 'Go on with the next word.' },
        ],
        ['Skipping a word in silence.', 'The total is too small, and nobody knows why.', 'Count what you skip, and say so.'],
      ],
      points: [
        'Some calls can’t do their job. Plan for it.',
        { any: '`try` holds what may fail, `catch` says what happens then.', python: '`try` holds what may fail, `except` says what happens then.', c: 'Look at the answer first, then use the value.', go: 'Look at `err` first, then use the value.', rust: '`Ok` holds the value, `Err` holds the reason.' },
        'A failure that is dealt with doesn’t end the program.',
      ],
    },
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
    {
      t: 'start',
      title: 'Who should hear about it?',
      scene: 'In a café you order tea and cake. The cook finds no cake. The cook can’t choose for you, so the news travels back to your table.',
      before: 'Without a way to report it, `price` has to hand back some number, such as 0.',
      trouble: 'The bill looks fine, and it is wrong.',
      idea: {
        any: 'Let the error travel **up through the calls**, until it reaches one that knows what to do.',
        c: 'Hand the error **up, one call at a time**, until it reaches one that knows what to do.',
        go: 'Hand the error **up, one call at a time**, until it reaches one that knows what to do.',
        rust: 'Hand the error **up, one call at a time**, until it reaches one that knows what to do.',
      },
      like: [
        ['food', 'The cook finds no cake', '`price` **reports** the failure'],
        ['person', 'The waiter brings the news', 'it goes **past** `bill`'],
        ['table', 'You decide', 'main **deals** with it'],
      ],
      but: {
        any: 'A waiter walks every step. A thrown error jumps past every call that doesn’t catch it.',
        c: 'A waiter brings the news without being told. Here `bill` needs a line that passes it on.',
        go: 'A waiter brings the news without being told. Here `bill` needs a line that passes it on.',
        rust: 'A waiter brings the news without being told. Here `bill` needs the `?` that passes it on.',
      },
      terms: [
        ['Caller', 'The function that made the call and waits for its answer.'],
      ],
    },
    { t: 'viz', algo: 'pl-err-story-cafe', caption: 'Follow the news from the kitchen. Who can decide?' },
    {
      t: 'reason',
      steps: [
        ['Who finds out that something is wrong?', 'The one furthest inside: the cook, the function that looks up the price.'],
        ['Can that one repair it?', 'No. It knows that there is no cake. It doesn’t know who ordered, or what they would like instead.'],
        ['Could it hand back 0 and say nothing?', 'Then the bill says cake, 0 rupees. A wrong answer that looks right is the worst of all.'],
        ['Who can decide, then?', 'Someone further out: main, which knows the guest. Between them stand calls that only pass things on.'],
        ['What do the ones in between do?', { any: 'Nothing. The error goes past them by itself, and the rest of their lines doesn’t run.', c: 'They look, stop their own work, and pass the error on.', go: 'They look, stop their own work, and pass the error on.', rust: 'They stop their own work and pass the error on. The `?` does both.' }],
        ['Where does it end?', { any: 'At the first call that catches it. If there is none, the program ends with a message.', c: 'At the first call that does something about it.', go: 'At the first call that does something about it.', rust: 'At the first call that does something about it.' }],
      ],
    },
    { t: 'viz', algo: 'pl-err-way', caption: 'Thrown, it jumps to the nearest catch. Handed back, it goes one call at a time.' },
    { t: 'syntax', id: 'way', title: 'Leaving it to the caller' },
    {
      t: 'recipe',
      title: 'How to choose the place, and why',
      steps: [
        ['Report the failure where it is found.', 'That function knows what went wrong.'],
        ['Ask in each call above: can I do something sensible?', 'Most can’t. They only wanted the result.'],
        [
          { any: 'If not, let it pass. You write nothing.', c: 'If not, hand it on: `if (p < 0) return -1;`', go: 'If not, hand it on: `return 0, err`', rust: 'If not, hand it on with `?`.' },
          'Without a price, there can be no bill.',
        ],
        ['Deal with it where the decision is made.', 'Only main knows whether to ask again or give up.'],
      ],
    },
    {
      t: 'lab',
      id: 'way',
      title: 'Tea and cake',
      ask: { q: 'tea is on the menu, cake is not. How often does it print “bill ready”?', options: ['once', 'twice', 'never', 'three times'], answer: 0, miss: ['', 'For cake, bill never gets that far.', 'tea has a price, so its bill is finished.', 'There are only two items.'], why: 'For cake, bill ends at the call of price. The line after it is never reached.' },
    },
    {
      t: 'worked',
      title: 'The same program, call by call',
      goal: 'Tea works, cake fails. Watch which lines still run.',
      lab: 'way',
      rows: [
        { do: 'Tea: `price` finds it on the menu.', now: { p: '20' } },
        { do: '`bill` has its price, so it goes on.', now: { p: '20' }, out: 'bill ready' },
        { do: 'It adds 5, and main prints the bill.', out: '25' },
        { do: { any: 'Cake: `price` finds nothing, and an error is thrown.', python: 'Cake: `price` finds nothing, and an error is raised.', c: 'Cake: `price` finds nothing and hands back −1.', go: 'Cake: `price` finds nothing and hands back an error.', rust: 'Cake: `price` finds nothing and hands back an `Err`.' } },
        { do: { any: '`bill` doesn’t catch it, so its call ends here. “bill ready” is never reached.', c: '`bill` looks at it and hands it on. “bill ready” is never reached.', go: '`bill` looks at it and hands it on. “bill ready” is never reached.', rust: 'The `?` in `bill` hands it on. “bill ready” is never reached.' } },
        { do: 'main gets the error, and decides.', out: 'no bill' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A ticket machine',
          ask: '`main` calls `buy`, `buy` calls `pay`, and `pay` can’t reach the bank. Who tells the customer?',
          work: ['`pay` knows it: no connection. It reports that.', '`buy` can’t print a ticket without the money. It passes the error on.', '`main` has the screen and the customer in front of it.'],
          answer: '`main`: “No connection. Pay in cash?” And `buy` never printed a ticket.',
        },
        {
          title: 'When the one in between can help',
          ask: '`load` asks for a photo from the network and fails. `show`, which called it, has an older copy.',
          work: ['Can `show` do something sensible? Yes: show the older copy.', 'So it deals with the error there.', '`main` never hears of it.'],
          answer: 'The error stops at the first one who can help. That needn’t be `main`.',
        },
        {
          title: 'Something that is there',
          ask: 'The animation ordered cake. Order tea. Who has to decide something now?',
          algo: 'pl-err-way',
          input: { item: 'tea' },
          answer: 'Nobody. The price comes back the same way, and the lines for the error never run.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Email', 'A mail server that can’t deliver your letter sends a notice back to you. Only you know the right address.'],
        ['Building programs', 'A tool that fails reports a number other than 0. `make` sees it and gives up on that step.'],
        ['Code for others', 'A library reports the failure and leaves the decision to you.'],
      ],
      avoid: ['The function can repair it, for example by trying once more. Then nobody above has to know.'],
    },
    { t: 'breakit', id: 'way', title: 'A bill for cake', say: 'There is no cake. It should print `no bill`, then `bye`.' },
    {
      t: 'recap',
      mistakes: [
        ['Printing a message deep down, and then going on.', 'It says “no cake”, and a wrong bill comes after it.', 'Report it upwards, and let main print.'],
        ['Handling an error only to say “it failed”.', 'The reason is lost.', 'Let it pass, or add what you know.'],
      ],
      points: [
        'Whoever finds the failure reports it.',
        { any: 'A thrown error goes up to the nearest place that catches it.', c: 'An error value goes up one call at a time.', go: 'An error value goes up one call at a time.', rust: 'An error value goes up one call at a time.' },
        'A call that lets an error pass does not finish its work.',
        'It ends where somebody can decide.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why the check comes first',
      scene: 'There are 100 rupees in the cash box, and someone wants 120. You say no, and you have not touched the box.',
      before: 'Without a check, the program takes the money, and −20 is left.',
      trouble: 'There is no such amount, and every later step builds on it.',
      idea: '**Check first**, change afterwards. If something is wrong, refuse with a reason and leave everything as it was.',
      like: [
        ['question', 'Is there enough?', 'the **check**'],
        ['hand', 'Saying no, and why', 'the **error** and its reason'],
        ['wallet', 'Only then opening the box', 'the **change**'],
      ],
      terms: [
        ['Refuse', 'Report an error and change nothing.'],
        ['Balance', 'How much is there now.'],
      ],
    },
    { t: 'viz', algo: 'pl-err-story-box', caption: 'First hands in the box, then eyes in the box.' },
    {
      t: 'reason',
      steps: [
        ['What must never happen?', 'Less than 0 in the box. There is no such thing.'],
        ['When could it happen?', 'When someone takes more than there is. So I have to compare the two numbers.'],
        ['Before or after taking it out?', 'After means putting it back, and I may forget a part. Before means there is nothing to put back.'],
        ['Is “too much” the only bad wish?', 'No. Taking −50 would **add** 50. And taking 0 is no wish at all. I look for all of them.'],
        ['What do I say when I refuse?', 'What was wrong, with the numbers. Then the other one can do better the next time.'],
        ['What is this order called?', '**Check first, change last.** After a refusal, everything is exactly as it was.'],
      ],
    },
    { t: 'viz', algo: 'pl-err-refuse', caption: 'The check stands before the change, so a refusal costs nothing.' },
    { t: 'syntax', id: 'refuse', title: 'Saying no, with a reason' },
    {
      t: 'recipe',
      title: 'How to refuse, and why in this order',
      steps: [
        ['List what makes no sense: too much, 0, less than 0.', 'Each of them will come one day.'],
        ['Check all of it before the first change.', 'Then a refusal leaves nothing half done.'],
        ['Give the reason, with the numbers.', '“Can’t take 90, only 70 left” says what is possible.'],
        ['Make the change last.', 'By now you know that the amount is good.'],
      ],
    },
    {
      t: 'lab',
      id: 'refuse',
      title: 'Take 30, then 90',
      ask: { q: 'It starts with 100. It takes 30, then tries to take 90. What is the last line?', options: ['-20 left', '70 left', '0 left', '10 left'], answer: 1, miss: ['It would be, without the check.', '', 'It never takes just a part.', 'That is 100 − 90. The 30 are gone already.'], why: '90 is more than the 70 that are there. It is refused, and balance keeps its 70.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Someone takes 30, then someone wants 90. Follow `balance`.',
      lab: 'refuse',
      rows: [
        { do: 'There are 100, and someone wants 30.', now: { balance: '100' } },
        { do: '30 is not more than 100, so it is taken.', now: { balance: '70' }, out: '70 left' },
        { do: 'Now someone wants 90. That is more than 70, so `take` refuses, before the line that takes anything.', now: { balance: '70' }, out: "can't take 90, only 70 left" },
        { do: 'The refusal has changed nothing.', now: { balance: '70' }, out: '70 left' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two seats in the cinema',
          ask: 'A family wants the seats 7 and 8. Seat 7 is free, 8 is taken. What does the program do?',
          work: ['Seat 7 is free. Book it at once? Not yet.', 'Seat 8 is taken. So the wish can’t be met.', 'Nothing was booked, so nothing has to be given back.'],
          answer: 'Refuse, and seat 7 is still free for others. Check **all**, then change.',
        },
        {
          title: 'A date of birth',
          ask: 'Someone enters 31 February. Where do you check it?',
          work: ['The day is from 1 to 31, and the month from 1 to 12. Each alone looks fine.', 'Together they are not a date: February never has 31 days.', 'Check it before the account is made.'],
          answer: 'Right at the start, with the reason: “February has no day 31.”',
        },
        {
          title: 'Exactly everything',
          ask: 'There are 100. Someone takes all 100, then someone wants 1. Is taking everything allowed?',
          algo: 'pl-err-refuse',
          input: { takes: '100 1' },
          answer: 'Yes. 0 is a fine balance, so the test is “more than”, not “as much as”. The 1 is refused.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Databases', 'Tell PostgreSQL that a price must be above 0, and it refuses to store any other.'],
        ['A transfer between accounts', 'Everything is checked before the first rupee moves.'],
        ['The top of a function', 'Say there what you accept, and the rest of it stays simple.'],
      ],
      avoid: ['Checking the same thing again in every function. Check where the data comes in, then trust it.'],
    },
    { t: 'breakit', id: 'refuse', title: 'Too much at once', say: 'It holds 100 and is asked for 120. It should still say 100 left.' },
    {
      t: 'recap',
      mistakes: [
        ['Turning bad input into good input in silence, such as −5 into 5.', 'Somebody meant something else, and never hears of it.', 'Refuse, and say why.'],
        ['Saying only “error”.', 'Nobody knows what to do next.', 'Say what was wanted, and what there is.'],
      ],
      points: [
        'First every check, then the change.',
        'After a refusal, all is as it was.',
        'A good reason has the numbers in it.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why a made-up value is worse than none',
      scene: 'Three exam sheets: 80, a blank one, and 90. Count the blank as 0, and the average falls below 60. Leave it out, and it is 85.',
      before: 'Without thinking, you write 0 wherever a value is missing.',
      trouble: 'The 0 looks like a real mark, and nobody asks.',
      idea: 'Never **make up** a value. Say that there is none, and say how many you left out.',
      like: [
        ['page', 'A blank sheet', '**no value**'],
        ['pencil', 'Writing a 0 on it', '**hiding** the failure'],
        ['note', 'A note: one is missing', '**saying** it'],
      ],
      terms: [
        [{ any: '`null`', python: '`None`', cpp: '`std::optional`', java: '`OptionalInt`', go: '`ok`', rust: '`Option`', c: '`false`' }, { any: 'Handed back here, it says: there is no answer.', cpp: 'Holds an answer, or nothing.', java: 'Holds an answer, or nothing.', rust: 'Holds an answer, `Some`, or nothing, `None`.', go: 'A second value that says whether there is an answer.' }],
      ],
    },
    { t: 'viz', algo: 'pl-err-story-sheets', caption: 'One blank sheet, and two ways to treat it.' },
    {
      t: 'reason',
      steps: [
        ['What does an average need?', 'Marks. And at least one of them.'],
        ['Is a blank sheet a mark of 0?', 'No. 0 says “nothing was right”. Blank says “I don’t know”. Those are two different things.'],
        ['What happens if I write 0 anyway?', 'The sum stays, but I divide by one more. The average falls, and nobody can see why.'],
        ['And if every sheet is blank?', 'Then there is no average. Not 0, not 100: none.'],
        ['How can a function hand back “none”?', { any: 'With a value that can’t be mistaken for a mark. The caller sees it and has to deal with it.', c: 'With a second answer, true or false. The caller has to look at it.', go: 'With a second answer, `ok`. The caller has to look at it.' }],
        ['And what if I leave something out?', 'I say so. The result and the number left out belong together.'],
      ],
    },
    { t: 'viz', algo: 'pl-err-hide', caption: 'A made-up 0 looks like a mark. A skipped one is reported.' },
    { t: 'syntax', id: 'quiet', title: 'When there is no answer' },
    {
      t: 'recipe',
      title: 'How to stay honest, and why',
      steps: [
        ['Ask: can there be no answer?', 'An empty list has no average.'],
        ['Look for that case before you divide.', { any: 'Dividing by 0 ends the program.', js: '0 divided by 0 is `NaN`, and it spoils every sum after it.', c: 'Dividing by 0 can end the program.', cpp: 'Dividing by 0 can end the program.' }],
        ['Hand back “no answer”, not a number.', 'A number would pass for a real one.'],
        ['Say what you left out.', '“85, 1 skipped” can be checked. “85” alone can’t.'],
      ],
    },
    {
      t: 'worked',
      title: 'Two bad words this time',
      goal: 'The words are 70, x, 80 and y. Compare the two averages.',
      algo: 'pl-err-hide',
      input: { words: '70 x 80 y' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A sensor that fails',
          ask: 'A thermometer reports 21, 22, −999, 23. What is the average temperature?',
          work: ['−999 is no temperature. It is how this sensor says “I don’t know”.', 'With it, the average would be about −233.', 'Without it: 21 + 22 + 23 = 66, divided by 3.'],
          answer: '22, and one reading was left out.',
        },
        {
          title: 'Is there a sale today?',
          ask: 'The highest price of today is asked for, and nothing was sold. Hand back 0?',
          work: ['0 would mean: the best sale brought 0 rupees.', 'There was no sale at all.', 'So hand back “none”, and let the page print a dash.'],
          answer: 'No. “None” is an answer too, and the true one.',
        },
        {
          title: 'A real 0',
          ask: 'The words are 0, x and 90. Somebody really got 0. Is that one left out as well?',
          algo: 'pl-err-hide',
          input: { words: '0 x 90' },
          answer: 'No. A real 0 counts, and a missing mark doesn’t. That is why the two must not look alike.',
        },
      ],
    },
    {
      t: 'lab',
      id: 'quiet',
      title: 'A class without marks',
      ask: { q: 'The first class has 80 and 90. The second has no marks yet. What is the second line?', options: ['0', '85', 'no marks', 'an error'], answer: 2, miss: ['0 would look like a very bad class.', 'That is the first class.', '', 'The empty list is checked before anything is divided.'], why: 'An empty list has no average. The program says so instead of making one up.' },
    },
    {
      t: 'use',
      good: [
        ['Averages in a database', 'SQL’s `avg` leaves missing values out. With no value at all it says `NULL`, not 0.'],
        ['A search without a hit', 'Nothing found is a normal answer, not an error.'],
        ['Spreadsheets', 'Excel has a mark for a missing value, `#N/A`. A sum that uses it shows `#N/A` too, so nobody overlooks it.'],
      ],
      avoid: ['When there is a natural start value, use it: an empty basket really costs 0.'],
    },
    { t: 'breakit', id: 'quiet', title: 'The average of 80 and 90', say: 'It should print 85.' },
    {
      t: 'recap',
      mistakes: [
        ['Using −1 or 0 for “no answer”.', 'Later somebody adds it up like a real one.', { any: 'Use what your language has for “nothing”.', c: 'Hand back `false`, and give the answer through a pointer.' }],
        ['Dividing by all the words, not by the numbers you added.', 'The average is too low, and it looks fine.', 'Count what you really added.'],
      ],
      points: [
        'A made-up 0 looks like an answer.',
        'No answer is an answer: hand back “nothing”.',
        'Say how much you left out.',
      ],
    },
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
