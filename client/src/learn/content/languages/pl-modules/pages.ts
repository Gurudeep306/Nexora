import type { Page } from '@/learn/types'

/*
 * Modules and packages: the shared words. Files, commands and messages are in
 * in/<language>.ts.
 */

const split: Page = {
  id: 'split',
  title: 'One file becomes three',
  summary: 'What belongs together shares a file.',
  blocks: [
    {
      t: 'opening',
      title: 'What this part is for',
      points: [
        ['tick', 'What you can do already', 'Write a program that works, in one file, on your own.'],
        ['question', 'What is missing', 'A real program has many files and more than one author. And it changes for years.'],
        ['shield', 'Keeping it right', 'Yesterday it worked. How do you know that it still does after today’s change?'],
        ['rocket', 'Three whole programs', 'You will build them step by step, from an empty file to something you can use.'],
      ],
      stops: [
        ['Modules and packages', 'You can cut a program into files, and use code that others wrote.'],
        ['Testing your code', 'You can let the program check itself after every change.'],
        ['Three projects', 'You can build an expense tracker, a text tool and a small game.'],
        ['Your next language', 'You can learn another language in days, because you know what to ask.'],
      ],
    },
    {
      t: 'start',
      title: 'The drawer that holds everything',
      scene: 'One drawer holds spoons, screws, stamps and plasters. You need a plaster, now. How long do you search?',
      before: 'The whole program stands in one file, one function below the other.',
      trouble: 'After 2,000 lines you scroll more than you write. And two people can’t work well in the same place.',
      idea: 'Put what belongs together into **a file of its own**. Another file then asks for it by name.',
      like: [
        ['archive', 'A drawer with a label', 'a **module**: one file, one subject'],
        ['hand', 'Taking a plaster from that drawer', { any: 'an **import**', c: 'an **#include**', cpp: 'an **#include**', rust: '**mod** and **use**' }],
        ['library', 'Borrowing a book, not writing it', 'a **ready-made** module'],
      ],
      but: 'A drawer can be opened by anyone. Which names of a module others may use is on the next page.',
      terms: [
        ['Module', 'Code in a place of its own, with a name. Mostly that is one file.'],
        ['Import', 'Saying in one file that you want to use names from another.'],
        ['Standard library', 'The modules that come with the language.'],
      ],
    },
    { t: 'viz', algo: 'pl-mod-story-drawer', caption: 'Six things in one drawer, then in three boxes.' },
    {
      t: 'reason',
      steps: [
        ['Why is it hard to find something in a long file?', 'Because the place says nothing. Prices, printing and reading stand mixed, just as they were written.'],
        ['What do I ask when I look for a function?', '“What is it about?” So the answer to that should tell me the file.'],
        ['Which functions belong together, then?', 'Those that change for the same reason. A new tax touches the prices, not the printing.'],
        ['What happens when I move them out?', 'The old file can’t see them any more. It has to say what it wants, and from where.'],
        ['Is that a burden?', 'It is a help. The first lines of a file now tell me what it depends on.'],
        ['What do I call such a file?', 'A **module**. Asking for its names is an **import**.'],
      ],
    },
    { t: 'viz', algo: 'pl-mod-split', caption: 'The program stays the same. Only where things live changes.' },
    { t: 'syntax', id: 'import', title: 'Asking for a name from another file' },
    {
      t: 'recipe',
      title: 'How to split a file, and why',
      steps: [
        ['Look for functions about one subject, such as prices.', 'They change for the same reason, so they should change in one place.'],
        ['Move them to a new file, and name it after the subject.', 'Then you know where to look.'],
        ['In the old file, ask for the names it still needs.', 'A file knows only what it makes or asks for.'],
        ['Run it. Nothing should have changed.', 'You moved code. You did not rewrite it.'],
      ],
    },
    { t: 'project', id: 'shop', title: 'A program in two files', say: 'Open both files. Then read what running them says.' },
    {
      t: 'lab',
      id: 'ready',
      title: 'Code you did not write',
      ask: {
        q: 'You walk 3 steps east and 4 steps north. How far are you from the start, in a straight line?',
        options: ['7', '12', '5', '25'],
        answer: 2,
        why: '3² + 4² is 25, and its root is 5. The formula came ready-made.',
        miss: ['You can’t walk through the corner: 7 is the way along the streets.', 'That is 3 times 4. The formula adds squares.', '', 'That is 3² + 4², before the root is taken.'],
      },
    },
    {
      t: 'worked',
      title: 'Using a ready-made one, step by step',
      goal: 'The program above needs the straight way after 3 steps east and 4 steps north.',
      lab: 'ready',
      rows: [
        { do: { any: 'The first lines ask for the maths part of the standard library.', js: 'The first line takes `hypot` out of `Math`, which every program has.', rust: 'Nothing to ask for: the standard library is always there.' } },
        { do: 'It has a formula for the long side of a triangle. Hand it 3 and 4.' },
        { do: 'Inside, it works out 9 + 16, which is 25. The root of 25 is 5.' },
        { do: 'It hands back 5. You print it, and never saw its code.', out: { any: 'distance 5.0', cpp: 'distance 5', js: 'distance 5', go: 'distance 5', rust: 'distance 5' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A game of cards',
          ask: 'The functions are shuffle, deal, draw_window, play_sound, count_points and show_score. Which files?',
          work: ['shuffle, deal and count_points are the rules of the game: `rules`.', 'draw_window and show_score are what you see: `screen`.', 'play_sound is what you hear: `sound`.', 'Check: new rules touch only `rules`.'],
          answer: 'Three files. The rules could now be used in a game with no window at all.',
        },
        {
          title: 'A file called utils',
          ask: 'Someone puts everything that fits nowhere into a file `utils`. After a year it has 3,000 lines. What went wrong?',
          work: ['What is `utils` about? About nothing.', 'So nobody knows what is in it, and everybody adds to it.', 'It is the drawer again, with a label that says “drawer”.'],
          answer: 'Name a file after its subject. If you can’t, the things in it don’t belong together.',
        },
        {
          title: 'Another price',
          ask: 'The animation used a price of 40. Take 100. Which of the three files must you change for that?',
          algo: 'pl-mod-split',
          input: { price: '100' },
          answer: 'None of the functions. Only the value that goes in is different.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Large programs', 'SQLite, a small database, is written in more than 100 files, each with its own subject.'],
        ['Maths, dates, files', 'The standard library has them, and many people have tested them.'],
      ],
      avoid: ['A script of 50 lines. One file is easier to read than five.', 'Splitting by size alone. Two halves of one subject always change together.'],
    },
    { t: 'breakit', id: 'missing', title: 'Why does this stop?', say: { any: 'Nothing is misspelled. It should print `3`.', c: 'Nothing is misspelled. It should print `1`.', python: 'Nothing is misspelled. It should print `distance 5.0`.', js: 'Nothing is misspelled. It should print `notes.txt`.', go: 'Nothing is misspelled. It should print `distance 5`.' } },
    {
      t: 'recap',
      mistakes: [
        ['Copying a function into the second file.', 'You correct one copy, and the other stays wrong.', 'Keep one, and ask for it by name.'],
        ['Making a file called `utils` for all the rest.', 'It is the old drawer again.', 'Name each file after one subject.'],
      ],
      points: ['One module, one subject.', 'What changes together stays together.', 'A file must ask for a name before it can use it.', 'Look in the standard library before you write it yourself.'],
    },
    {
      t: 'make',
      id: 'bulk',
      title: 'Fill in the module',
      task: 'The program reads a price and a quantity. Finish `total` in the prices part: price times quantity, and **10 off** the whole when the quantity is 5 or more.',
      tests: [
        { input: '40 3\n', output: '120\n' },
        { input: '20 5\n', output: '90\n' },
        { input: '20 4\n', output: '80\n' },
        { input: '7 10\n', output: '60\n' },
      ],
      hints: ['Only `total` changes. The main part is finished.', 'Work out price times quantity first and keep it in a variable.', 'If the quantity is 5 or more, take 10 away before handing it back.'],
      slips: [
        { id: 'plain', out: ['120\n', '100\n', '80\n', '70\n'], say: 'Price times quantity is right. Five or more should cost less, and nothing asks about that yet.' },
        { id: 'percent', out: ['120\n', '90\n', '80\n', '63\n'], say: 'A tenth was taken off. In the second test that happens to be 10 too. The task takes off the same 10 every time.' },
        { id: 'strict', out: ['120\n', '100\n', '80\n', '60\n'], say: 'Five of them should already be cheaper. Look at the comparison: is 5 itself in or out?' },
        { id: 'each', out: ['120\n', '50\n', '80\n', '-30\n'], say: 'The discount came off every single piece. It should come off once, from the whole amount.' },
      ],
    },
    {
      t: 'bridge',
      id: 'import',
      title: 'Importing in another language',
      rows: [
        { id: 'one', name: 'Your own file' },
        { id: 'ready', name: 'A ready-made one' },
        { id: 'call', name: 'Using a name from it' },
        { id: 'unused', name: 'Imported, never used' },
      ],
    },
    { t: 'check', ids: ['md-split-why', 'md-split-import', 'md-split-together'] },
    {
      t: 'deeper',
      title: 'Where to cut',
      blocks: [
        {
          t: 'md',
          md: `A good module hides **one decision that may change**: how tax works, where data is saved, how a report looks. David Parnas wrote this in 1972, in *On the Criteria To Be Used in Decomposing Systems into Modules*. He split one program twice: by its steps, and by its decisions. Only the second split kept a change inside one file.

Signs of a bad cut: every change touches three files, or a file is called \`utils\` and holds everything.

**Sources.** Parnas's paper; Kernighan & Ritchie, *The C Programming Language*, ch. 4; the Python Tutorial, ch. 6.`,
        },
      ],
    },
  ],
}

const names: Page = {
  id: 'names',
  title: 'What others may use',
  summary: 'A module shows some names, hides others.',
  blocks: [
    {
      t: 'start',
      title: 'The kitchen door',
      scene: 'In a restaurant you order from the menu. You don’t walk into the kitchen and stir the soup. Why not?',
      before: 'Every file may use everything in every other file.',
      trouble: 'You rename a small helper, and five files break. You did not even know that they used it.',
      idea: 'A module **shows a few names** and keeps the others to itself. What nobody outside can use, you can change freely.',
      like: [
        ['note', 'The menu', 'the **open** names'],
        ['lock', 'The kitchen', 'the **closed** names'],
        ['food', 'The dish on your table', 'what the function **hands back**'],
      ],
      but: {
        any: 'A closed name is no safe for secrets. Who has the code can read it.',
        python: 'In Python the kitchen door has a sign, not a lock: `_` only asks others to stay out.',
      },
      terms: [
        ['Helper', 'A function that only the module itself needs.'],
        ['Open, closed', 'An open name can be used from other files. A closed one is for the module only.'],
      ],
    },
    { t: 'viz', algo: 'pl-mod-story-menu', caption: 'A guest who counts on pot 2, and a cook who moves the pots.' },
    {
      t: 'reason',
      steps: [
        ['When can I change a function without fear?', 'When I know everyone who uses it.'],
        ['Who may use a function in my file?', 'If nothing stops them: anybody. People I never met, in files I never saw.'],
        ['Can I ask them all?', 'No. So I decide beforehand which few functions they may use, and stand by those.'],
        ['How do I choose them?', 'I ask what others **want**, not how I do it. They want a total. That I work out a tax on the way is my business.'],
        ['And the rest?', 'I close it. Then I may rename it, rewrite it or throw it away tomorrow.'],
        ['What are the open names together?', 'What the module promises. Programmers call it its **interface**, or its API.'],
      ],
    },
    { t: 'viz', algo: 'pl-mod-door', caption: 'The fewer names a module shows, the more of it you can change later.' },
    { t: 'syntax', id: 'public', title: 'Open and closed names' },
    {
      t: 'recipe',
      title: 'What to open, and why',
      steps: [
        ['Begin with every name closed.', 'Opening one later breaks nobody. Closing one does.'],
        ['Open what other files must call.', 'Without that, the module would be of no use.'],
        ['Let the open functions guard the data.', 'Then nobody can set a balance to −500.'],
        ['Change the inside as you like.', 'Only the open names are a promise.'],
      ],
    },
    { t: 'project', id: 'closed', title: 'Using the helper from outside', say: 'main skips `total` and calls the helper itself.' },
    {
      t: 'lab',
      id: 'ids',
      title: 'Numbers for orders and users',
      ask: {
        q: 'Orders and users both ask the same module for a number. What is the third line?',
        options: ['order 1', 'order 2', 'order 3'],
        answer: 2,
        why: 'The program has one copy of the module, so one counter. The user took number 2.',
        miss: ['That was the first number, and it is taken.', 'The user took number 2.', ''],
      },
    },
    {
      t: 'worked',
      title: 'One counter for all, step by step',
      goal: 'In the program above, the module keeps a closed counter. Orders and users each ask for a number.',
      lab: 'ids',
      rows: [
        { do: 'The module starts, and its counter is 0. Nobody outside may touch it.' },
        { do: 'An order asks. The counter goes to 1, and 1 is handed back.', out: 'order 1' },
        { do: 'A user asks the same module. The counter goes to 2.', out: 'user 2' },
        { do: 'Another order asks. The counter goes to 3, so no number is given twice.', out: 'order 3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A cash machine',
          ask: 'It counts notes, checks the PIN, prints a slip and opens the flap. What does the customer get to press?',
          work: ['The customer wants money, or to see the balance.', 'Opening the flap alone? Never. That happens after all the checks.', 'So two buttons are open, and everything else is inside.'],
          answer: 'Withdraw and balance. The order of the checks can’t be got wrong from outside.',
        },
        {
          title: 'A stopwatch',
          ask: 'A module has start, stop, seconds, and a variable started_at. Which should be closed?',
          work: ['Others call start and stop, and read seconds.', 'If they could write started_at, the time would be nonsense.', 'And one day you may store the time in another way.'],
          answer: '`started_at`. The three functions say all that others need.',
        },
        {
          title: 'A higher price',
          ask: 'Take 900 instead of 200. What does the other file learn about the helper?',
          algo: 'pl-mod-door',
          input: { price: '900' },
          answer: 'Nothing. It gets one number, whatever happened inside.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Changing the inside', 'Java 9 began to keep many texts in half the space. Its open names stayed the same, so programs did not have to change.'],
        ['Linux', 'What programs may call stays stable for years. What is inside the kernel changes all the time.'],
      ],
      avoid: ['A small program that only you use. Hiding names there is more work than help.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Opening everything, to be on the safe side.', 'Others use your helpers, and you can’t change them any more.', 'Open a name when somebody needs it.'],
        ['Opening the balance itself.', 'Another file sets it to −500, and no check runs.', 'Open a function that checks first.'],
      ],
      points: ['Few open names, much freedom inside.', 'An open name is a promise to others.', 'The program has one copy of a module, so its data is shared.'],
    },
    {
      t: 'make',
      id: 'wallet',
      title: 'Guard the balance',
      task: 'The balance starts at 100. For each amount read, `take` hands back the new balance, or **−1** if there is not enough, and then the balance stays as it was. Finish `take`.',
      tests: [
        { input: '30 50 40\n', output: '70\n20\n-1\n' },
        { input: '100 1\n', output: '0\n-1\n' },
        { input: '500 60\n', output: '-1\n40\n' },
      ],
      hints: ['Two cases: the amount is larger than the balance, or it is not.', 'In the first case, hand back -1 and change nothing.', 'Otherwise take the amount off the balance, then hand the balance back.'],
      slips: [
        { id: 'fresh', out: ['70\n50\n60\n', '0\n99\n', '-1\n40\n'], say: 'Every amount is taken from the full 100. Does the module remember what is left after the first one?' },
        { id: 'strict', out: ['70\n20\n-1\n', '-1\n99\n', '-1\n40\n'], say: '100 out of 100 should be allowed. What does your comparison say when both are equal?' },
        { id: 'gone', out: ['70\n20\n-1\n', '0\n-1\n', '-1\n-1\n'], say: 'The first −1 is right, but the money left anyway, and the next answer shows it. Check before you change anything.' },
      ],
    },
    {
      t: 'bridge',
      id: 'public',
      title: 'Open and closed in another language',
      rows: [
        { id: 'open', name: 'For everyone' },
        { id: 'closed', name: 'For this module' },
        { id: 'nothing', name: 'If you say nothing' },
        { id: 'breach', name: 'Using a closed name' },
      ],
    },
    { t: 'check', ids: ['md-names-why', 'md-names-default', 'md-names-state'] },
    {
      t: 'deeper',
      title: 'A promise to strangers',
      blocks: [
        {
          t: 'md',
          md: `Once somebody uses a name of yours, you can't remove it without breaking them. That set of names is the module's **interface**, or API. So start closed, and open a name when someone needs it. Going the other way hurts.

Published packages say this with numbers. In **semantic versioning**, 2.4.1 means: second promise, four additions to it, one repair. Only the first number may break your code.

**Sources.** Bloch, *Effective Java*, item 15; Klabnik & Nichols, *The Rust Programming Language*, ch. 7; semver.org.`,
        },
      ],
    },
  ],
}

const build: Page = {
  id: 'build',
  title: 'From files to a program',
  summary: 'What happens before the first line prints.',
  blocks: [
    {
      t: 'start',
      title: 'Chop the onions once',
      scene: 'The soup, the salad and the rice all need onions. Do you chop onions three times, or once, and put the bowl where everybody can reach it?',
      before: {
        any: 'After every change, all files are compiled again, changed or not.',
        python: 'Every file that imports prices would run its whole code again.',
        js: 'Every file that imports prices would run its whole code again.',
      },
      trouble: {
        any: 'With 1,000 files, you change one line and wait for minutes.',
        python: 'Two files need prices, so it would be set up twice, and each would have its own copy of the data.',
        js: 'Two files need prices, so it would be set up twice, and each would have its own copy of the data.',
      },
      idea: {
        any: 'Compile **each file once, and keep the result**. Do it again only for what has changed.',
        go: 'Compile **each package once, and keep the result**. Do it again only for what has changed.',
        rust: 'Compile **each crate once, and keep the result**. Do it again only for what has changed.',
        python: 'Run **each module once, and keep it**. Whoever imports it later gets the same one.',
        js: 'Run **each module once, and keep it**. Whoever imports it later gets the same one.',
      },
      like: [
        ['food', 'Chopping the onions', { any: '**compiling** one file', go: '**compiling** one package', rust: '**compiling** one crate', python: '**running** a module the first time', js: '**running** a module the first time' }],
        ['box', 'The bowl on the table', 'the result that is **kept**'],
        ['clock', 'Dinner is served', 'the program **runs**'],
      ],
      terms: [
        [
          { any: 'Linker', java: 'JVM', python: 'Loading a module', js: 'Loading a module', go: 'Package', rust: 'Crate' },
          {
            any: 'The tool that joins the compiled files into one program.',
            java: 'The program that runs your compiled classes.',
            python: 'Finding its file, running it from the top, and keeping its names.',
            js: 'Finding its file, running it from the top, and keeping its names.',
            go: 'All the files of one folder. They are compiled together.',
            rust: 'All the files that are compiled together, as one unit.',
          },
        ],
        ['Set-up code', 'Code of a module that gets things ready before others use it.'],
      ],
    },
    { t: 'viz', algo: 'pl-mod-story-onions', caption: 'Count the minutes: once for each dish, or once for all.' },
    {
      t: 'reason',
      steps: [
        ['What must happen before a file can be used?', { any: 'It must be compiled: turned into something the machine can run.', python: 'It must be run once from the top. Only then do its functions exist.', js: 'It must be run once from the top. Only then do its functions exist.' }],
        ['Two files need the same third one. Do it twice?', 'The second time would give the same result. That is work for nothing.'],
        ['So what do I keep?', { any: 'The compiled result of each file, on the disk.', python: 'The loaded module, under its name.', js: 'The loaded module, under its name.' }],
        ['When is the kept result no longer good?', { any: 'When the file has changed, or something it depends on. Then only this one is done again.', python: 'As long as the program runs, it is good. A new start begins from nothing.', js: 'As long as the program runs, it is good. A new start begins from nothing.' }],
        ['What does everybody share, then?', { any: 'One result. Change one file out of 1,000, and 999 results are ready.', python: 'One module, with one set of data. What one file changes in it, the other one sees.', js: 'One module, with one set of data. What one file changes in it, the other one sees.' }],
      ],
    },
    { t: 'viz', algo: 'pl-mod-build', caption: 'Keep an eye on the prices file. How often does it have its turn?' },
    { t: 'syntax', id: 'tie', title: 'The line that ties a file in' },
    {
      t: 'recipe',
      title: 'What happens to your files, and why',
      steps: [
        [
          { any: 'Compile each file that has changed.', go: 'Compile each package that has changed.', rust: 'Compile each crate that has changed.', python: 'Ask: is this module loaded already?', js: 'Ask: is this module loaded already?' },
          { any: 'What has not changed would give the same result as last time.', python: 'Several files may import the same one.', js: 'Several files may import the same one.' },
        ],
        [
          { any: 'Keep each result.', python: 'If not, run it from the top, once.', js: 'If not, run it from the top, once.' },
          { any: 'The next build can use it again.', python: 'Its functions must be made before anybody can call them.', js: 'Its functions must be made before anybody can call them.' },
        ],
        [
          { any: 'Join all results into one program.', java: 'Load each class when it is first used.', python: 'Keep it under its name.', js: 'Keep it under its name.' },
          { any: 'One file calls functions of another, so the two have to be brought together.', java: 'What is never used need not be loaded.', python: 'The next import finds it there.', js: 'The next import finds it there.' },
        ],
        [
          { any: 'Then start.', python: 'Go on with the file that asked.', js: 'Go on with the file that asked.' },
          { any: 'Running it needs none of these steps again.', java: 'The kept classes can be started again and again.', python: 'Now the names it needs are there.', js: 'Now the names it needs are there.' },
        ],
      ],
    },
    { t: 'project', id: 'twice', title: 'Two files need prices', say: 'Count how often "prices ready" is printed.' },
    {
      t: 'lab',
      id: 'before',
      title: 'Which line comes first?',
      ask: {
        q: 'What does this print first?',
        options: ['ready', 'main starts'],
        answer: 0,
        why: 'The set-up runs before main does.',
        miss: ['', 'Set-up code comes before main, wherever it stands.'],
      },
    },
    {
      t: 'worked',
      title: 'Which line comes first, step by step',
      goal: 'The program above has a set-up line and a main. Follow it from the start.',
      lab: 'before',
      rows: [
        {
          do: {
            any: 'You start the program. Before main, its set-up code has its turn.',
            c: 'You start the program. It begins at main, although set_up stands higher in the file.',
            rust: 'You start the program. It begins at main, wherever main stands in the file.',
            python: 'You start the file. It runs from the top, and `main` is only made, not called.',
            js: 'You start the file. It runs from the top, and `main` is only made, not called.',
          },
        },
        { do: { any: 'The set-up line prints.', c: 'main prints its first line.', rust: 'main prints its first line.' }, out: { any: 'ready', c: 'main starts', rust: 'main starts' } },
        { do: { any: 'Now main runs.', c: 'main calls the set-up, and only now does it run.', rust: 'main calls the set-up, and only now does it run.' }, out: { any: 'main starts', c: 'ready', rust: 'ready' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two thousand small photos',
          ask: 'A phone shows 2,000 photos as small pictures. Making one takes a tenth of a second. Make them each time you scroll?',
          work: ['2,000 of them would take 200 seconds, every time.', 'The photos haven’t changed, so the small ones would come out the same.', 'Make each one once and keep it.', 'You edit one photo: only its small picture is made again.'],
          answer: 'Once, and then only for the photo that changed.',
        },
        {
          title: 'Baking bread every day',
          ask: 'A bakery makes 12 kinds of bread from one dough. The recipe of one topping changes. What is made again?',
          work: ['The dough hasn’t changed: keep it.', 'Eleven kinds don’t use that topping: keep them.', 'One kind does.'],
          answer: 'One of the twelve. Ask what depends on the change, and do only that.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Building large programs', 'The tool `make` compares when files were saved, and builds again only what is out of date.'],
        ['Starting quickly', 'Python keeps the compiled form of imported modules in a folder `__pycache__`, and uses it the next time.'],
      ],
      avoid: ['One small file. Run or compile it directly. A build tool would be one more thing to learn.'],
    },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Changing a file and starting the old program.', python: 'Changing a module while the program runs.', js: 'Changing a module while the program runs.' },
          'Your change seems to do nothing.',
          { any: 'Build first, then run.', python: 'Stop the program, and start it again.', js: 'Stop the program, and start it again.' },
        ],
        [
          { any: 'Compiling everything again after each change.', python: 'Doing slow work at the top of a module.', js: 'Doing slow work at the top of a module.' },
          { any: 'You wait, and get the same results as before.', python: 'Every program that imports it has to wait.', js: 'Every program that imports it has to wait.' },
          { any: 'Let a build tool find what has changed.', python: 'Put it into a function, and call that when you need it.', js: 'Put it into a function, and call that when you need it.' },
        ],
      ],
      points: [
        { any: 'Each part is compiled once and kept.', python: 'Each module runs once and is kept.', js: 'Each module runs once and is kept.' },
        { any: 'Only what has changed, or uses something that has, is built again.', python: 'A second import gets the module that is there.', js: 'A second import gets the module that is there.' },
        { any: 'Set-up code runs before main.', c: 'Nothing you write runs before main.', rust: 'Nothing you write runs before main.', python: 'Code at the top of a file runs when it is imported.', js: 'Code at the top of a file runs when it is imported.' },
      ],
    },
    { t: 'arrange', id: 'rebuild', title: 'What must be built again?', goal: '`times` holds when each file was saved, `built` when it was last built. Count the files saved after they were built.' },
    {
      t: 'make',
      id: 'once',
      title: 'Load it once',
      task: 'Read the names of modules in the order they are imported. The first time, print `load` and the name. After that, print `keep` and the name.',
      tests: [
        { input: 'report prices prices\n', output: 'load report\nload prices\nkeep prices\n' },
        { input: 'a b a b\n', output: 'load a\nload b\nkeep a\nkeep b\n' },
        { input: 'math\n', output: 'load math\n' },
      ],
      hints: ['Remember every name you have loaded, in a set or a list.', 'For each name, ask first: is it already remembered?', 'If yes, print keep. If no, print load and remember it.'],
      slips: [
        { id: 'neighbour', out: ['load report\nload prices\nkeep prices\n', 'load a\nload b\nload a\nload b\n', 'load math\n'], say: 'The first test passes, but in the second `a` is loaded twice. Do you look further back than the name just before?' },
        { id: 'silent', out: ['load report\nload prices\n', 'load a\nload b\n', 'load math\n'], say: 'Lines are missing. A name that is known already gets a line too.' },
        { id: 'forgets', out: ['load report\nload prices\nload prices\n', 'load a\nload b\nload a\nload b\n', 'load math\n'], say: 'Nothing is ever kept. After loading a name, does your program write it down somewhere?' },
        { id: 'early', out: ['keep report\nkeep prices\nkeep prices\n', 'keep a\nkeep b\nkeep a\nkeep b\n', 'keep math\n'], say: 'Even the first name counts as known. What happens first in your loop: asking, or remembering?' },
      ],
    },
    {
      t: 'bridge',
      id: 'build',
      title: 'Building in another language',
      rows: [
        { id: 'run', name: 'Run a project' },
        { id: 'unit', name: 'Built in one go' },
        { id: 'late', name: 'A missing function is found' },
      ],
    },
    { t: 'check', ids: ['md-build-late', 'md-build-once', 'md-build-link'] },
    {
      t: 'deeper',
      title: 'Tools that build for you',
      blocks: [
        {
          t: 'md',
          md: `Nobody types these commands for 1,000 files. A build tool reads which file needs which, compares the times they were saved, and rebuilds only what is out of date. \`make\` has done that since 1976.

Newer tools compare a **hash** of the content instead of the time. Then saving a file without changing it rebuilds nothing.

**Sources.** Donovan & Kernighan, *The Go Programming Language*, ch. 10; Bryant & O'Hallaron, *Computer Systems*, ch. 7 (linking); the GNU Make manual.`,
        },
      ],
    },
  ],
}

const layout: Page = {
  id: 'layout',
  title: 'Folders and circles',
  summary: 'Keep every import going one way.',
  // The page explains it itself: in Go it is a folder of files, not only code from others.
  plainWords: ['package'],
  blocks: [
    {
      t: 'start',
      title: 'The key is in the locked box',
      scene: 'The key to the cupboard lies in the box. The key to the box lies in the cupboard. Which one do you open first?',
      before: 'Files ask for each other just as it comes: the cart uses the offers, and the offers use the cart.',
      trouble: 'Neither can be understood, tested or moved without the other. In some languages, the program does not even start.',
      idea: 'Move what both need into **a third file**. Then every arrow points one way, and there is a first file again.',
      like: [
        ['key', 'A key on a hook by the door', 'the **shared piece**, in a file of its own'],
        ['repeat', 'Box, cupboard, box, cupboard', 'a **circle** of imports'],
        ['folder', 'Folders on a shelf', 'files about one subject, in one **folder**'],
      ],
      terms: [
        ['Circle', 'Two or more files that need each other, so that none of them can come first.'],
        ['Package', { any: 'Code from other people that you download and use.', go: 'A folder of Go files that belong together. You can also download packages that others wrote.' }],
        ['Lock file', 'A list of the exact version of every package a project uses.'],
      ],
    },
    { t: 'viz', algo: 'pl-mod-story-keys', caption: 'Every key is locked in. Which one comes first?' },
    {
      t: 'reason',
      steps: [
        ['Which file must be ready first?', 'The one that needs no other. Then those that need only this one, and so on.'],
        ['What if two files need each other?', 'Then neither can be first. Each waits for the other.'],
        ['Do they really need all of each other?', 'Hardly ever. Mostly it is one small piece that both want, such as the price list.'],
        ['Where should that piece live?', 'In neither of the two. In a third file that needs nobody.'],
        ['What does the picture look like now?', 'Two arrows go down to the new file, and none goes back up.'],
        ['Is that a rule I can keep in mind?', 'Yes: **arrows point one way**, from what is special to what is general.'],
      ],
    },
    { t: 'viz', algo: 'pl-mod-circle', caption: 'When two files need each other, a third one is missing.' },
    {
      t: 'recipe',
      title: 'How to open a circle, and why',
      steps: [
        ['Draw an arrow from each file to what it uses.', 'You can’t see a circle inside one file.'],
        ['Find the piece that both files want.', 'It is the reason for the circle.'],
        ['Move it into a file of its own.', 'It needs neither of the two, so its arrows can’t lead back.'],
        ['Let both use the new file.', 'Now one file is at the bottom, and it can be ready first.'],
      ],
    },
    { t: 'project', id: 'circle', title: 'The same circle, for real' },
    { t: 'syntax', id: 'folder', title: 'A module in a folder' },
    { t: 'project', id: 'folders', title: 'A project with folders' },
    {
      t: 'lab',
      id: 'users',
      title: 'Who feels a change?',
      ask: {
        q: 'Each pair reads "left uses right". `prices` changes. Which files use it directly?',
        options: ['cart', 'cart and offers', 'main, cart and offers'],
        answer: 1,
        why: 'Two pairs have prices on the right. main feels it only through them.',
        miss: ['offers uses prices as well.', '', 'main uses only cart. It has no pair with prices.'],
      },
    },
    {
      t: 'worked',
      title: 'Who feels the change, step by step',
      goal: 'The program above goes through four pairs, and looks for `prices` on the right.',
      lab: 'users',
      rows: [
        { do: 'main uses cart. That is not prices, so go on.' },
        { do: 'cart uses offers. Not prices either.' },
        { do: 'cart uses prices. Found: print the left side.', out: 'cart' },
        { do: 'offers uses prices. Found again.', out: 'offers' },
        { do: 'Test these two after the change. main feels it only through them.' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Students and courses',
          ask: 'The file `student` prints the courses of a student, and `course` prints its students. Each uses the other. What now?',
          work: ['What do both need? Who takes which course.', 'Put that list into a file of its own, `enrolment`.', '`student` and `course` both ask `enrolment`, and it asks neither.'],
          answer: 'A third file with the pairs. The circle is gone.',
        },
        {
          title: 'A circle of three',
          ask: '`a` needs `b`, `b` needs `c`, and `c` needs one constant from `a`. Where do you cut?',
          work: ['The way round is a, b, c, a.', 'Which arrow carries the least? The last: one constant.', 'Move the constant to a file `limits`. `a` and `c` both use it.'],
          answer: 'At the constant. Cutting one arrow is enough to break a circle.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Very large projects', 'Chromium, the browser under Chrome, has written rules for which folder may use which, and a tool that checks them.'],
        ['The same versions for all', 'npm writes the exact version of every package into `package-lock.json`.'],
      ],
      avoid: ['Three files. Folders would only hide them.', 'Folders by kind, such as “functions” and “numbers”. One change then touches all of them.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Joining both files into one to end the circle.', 'The circle is gone, and the big drawer is back.', 'Move out only the shared piece.'],
        ['Adding a package for three lines of code.', 'It brings its own packages, and each can break.', 'Write the three lines yourself.'],
      ],
      points: ['Arrows between files go one way.', 'Two files need each other? A third one is missing.', 'Folders follow subjects.', 'The lock file goes with the project.'],
    },
    { t: 'arrange', id: 'first', title: 'Where does it start?', goal: '`used` lists every file that somebody imports. Print the file that nobody imports.' },
    {
      t: 'make',
      id: 'pairs',
      title: 'Spot the circle',
      task: 'Read pairs of names: the first uses the second. Print `circle` if two files use **each other**, else `fine`.',
      tests: [
        { input: 'main cart cart offers offers cart\n', output: 'circle\n' },
        { input: 'main cart cart prices\n', output: 'fine\n' },
        { input: 'a b c d b a d e\n', output: 'circle\n' },
        { input: 'a b b c c a\n', output: 'fine\n' },
        { input: 'a c b c\n', output: 'fine\n' },
      ],
      hints: ['Compare every pair with every other pair: a loop in a loop.', 'Pair i goes from A to B. You are looking for a pair that goes from B to A.', 'Remember a hit in a variable, and print once, after both loops.'],
      slips: [
        { id: 'half', out: ['circle\n', 'circle\n', 'circle\n', 'circle\n', 'fine\n'], say: 'main uses cart and cart uses prices: a chain, not a circle. The way back has to lead to the same file.' },
        { id: 'last', out: ['fine\n', 'fine\n', 'fine\n', 'fine\n', 'fine\n'], say: 'It says fine every time. Can a later pair wipe out a circle you already found?' },
        { id: 'next', out: ['circle\n', 'fine\n', 'fine\n', 'fine\n', 'fine\n'], say: 'In the third test, `a b` and `b a` have another pair between them. Which pairs does yours compare?' },
        { id: 'round', out: ['circle\n', 'fine\n', 'circle\n', 'circle\n', 'fine\n'], say: 'In the fourth test a, b and c go round, but no two of them use each other. One single pair must lead back.' },
      ],
    },
    {
      t: 'bridge',
      id: 'outside',
      title: 'Projects in another language',
      rows: [
        { id: 'list', name: 'Lists what you use' },
        { id: 'get', name: 'Get a package' },
        { id: 'shelf', name: 'Where they come from' },
        { id: 'tests', name: 'Where tests live' },
      ],
    },
    { t: 'check', ids: ['md-lay-circle', 'md-lay-list', 'md-lay-lock'] },
    {
      t: 'deeper',
      title: 'Before you add a package',
      blocks: [
        {
          t: 'md',
          md: `Every package you add brings the packages **it** uses. In March 2016 an 11-line one, \`left-pad\`, was removed from npm, and thousands of projects stopped building.

Ask three things first: could I write this in ten minutes? Is someone still looking after it? What else does it bring? Then commit the **lock file**, so everyone on your team builds with exactly the same versions.

**Sources.** Donovan & Kernighan, ch. 10; the npm blog on left-pad (2016); each language's own package documentation.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [split, names, build, layout]
