import type { Page } from '@/learn/types'

/*
 * Scope and lifetime: the words every language shares. The code is in
 * in/<language>.ts.
 */

export const blocksPage: Page = {
  id: 'blocks',
  title: 'Where a name can be used',
  summary: 'Names live in rooms. Leave the room and the name is gone.',
  blocks: [
    {
      t: 'start',
      title: 'Why names have a place',
      scene: 'A teacher adds up three marks for each pupil on a slip of paper. The class total stays on the board. When may a slip be thrown away?',
      before: 'You could keep every number on the board: all the slips, and the total too.',
      trouble: 'Soon the board is full, and two numbers have the same label. Somebody reads the sum of the wrong pupil.',
      idea: {
        any: 'A name lives in a **room**. When the program leaves the room, the name is gone and can be used again.',
        python: 'A name lives in a **room**: here that is a whole function. When the call is over, its names are gone.',
      },
      like: [
        ['note', 'The slip for one pupil', { any: 'a name made **inside** the loop', python: 'a name made **inside** a function' }],
        ['bin', 'The slip is thrown away', { any: 'the closing brace', python: 'the end of the call' }],
        ['clipboard', 'The class total on the board', { any: 'a name made **before** the loop', python: 'a name made **outside** the function' }],
      ],
      terms: [
        ['Scope', 'The part of a program where a name can be used.'],
        ['Local', { any: 'Made inside a room, and gone with it.', python: 'Made inside a function, and gone when the call is over.' }],
        ['Block', { any: 'The lines between `{` and `}`. Each block is a room.', python: 'The indented lines under a `for` or an `if`. In Python they are **not** a room.' }],
      ],
    },
    { t: 'viz', algo: 'pl-scope-story-slips', caption: 'A fresh slip for each pupil, one board for the whole class.' },
    {
      t: 'reason',
      steps: [
        ['Which numbers do I need while I add up one pupil?', 'The sum of that pupil. Nobody else’s sum matters now.'],
        ['And after that pupil?', 'Nothing of it. The sum is on the board now, so the slip only gets in the way.'],
        ['Which number must last until the end?', 'The class total. So it can’t be on a slip. It has to be there before the first pupil and after the last.'],
        ['How do I choose the place for a new number, then?', 'I ask who still needs it. Only this round: on the slip. The rounds after it too: on the board.'],
        ['What does that mean for a program?', { any: 'Make a name in the smallest room that holds everybody who needs it. The part where it can be used is its **scope**.', python: 'Make a name inside the function that needs it. The part where it can be used is its **scope**.' }],
      ],
    },
    { t: 'viz', algo: 'pl-scope-blocks', caption: 'A scope is the part of a program where a name can be used.' },
    { t: 'syntax', id: 'blocks', title: 'Where each name begins and ends' },
    {
      t: 'recipe',
      title: 'Where to make a name',
      steps: [
        ['Ask which lines need the value.', 'They decide how large the room must be.'],
        [{ any: 'Needed in one round only? Make it inside the loop.', python: 'Needed for one round only? Give it its starting value inside the loop.' }, 'It starts fresh in every round, with nothing left from the last one.'],
        ['Needed after the loop? Make it before the loop.', { any: 'A name made inside is gone at the closing brace.', python: 'If the loop never runs, a name made inside it does not exist.' }],
        ['Read from the name outwards, to the end of its room.', { any: 'Below that line nobody can use it, and you can forget it.', python: 'Outside that function nobody can use it, and you can forget it.' }],
      ],
    },
    {
      t: 'lab',
      id: 'blocks',
      title: 'Two loops, one counter name',
      ask: { q: 'Both loops call their counter i. What does the last line print?', options: ['35', '14', '21', 'Nothing: i is taken'], answer: 0, miss: ['', 'That is after the first loop only.', 'That is what the second loop adds. total already held 14.', 'Each loop has an i of its own, so nothing is taken.'], why: 'The second loop has an i of its own, and total lives outside both: 14 + 10 + 11 = 35.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'One total for everything, and small names that come and go.',
      lab: 'blocks',
      rows: [
        { do: 'total is made before both loops, so it will see both.', now: { total: '0' } },
        { do: 'The first loop makes i, and inside it square. Add 1.', now: { i: '1', square: '1', total: '1' } },
        { do: { any: 'Next round: a new square, 4. The old one is gone.', python: 'Next round: square gets a new value, 4.' }, now: { i: '2', square: '4', total: '5' } },
        { do: 'Last round: square is 9.', now: { i: '3', square: '9', total: '14' } },
        { do: { any: 'The second loop has its own i, which starts at 10. The first i is gone.', python: 'The second loop uses the same i again and gives it 10.' }, now: { i: '10', total: '24' } },
        { do: 'One more round, with 11.', now: { i: '11', total: '35' } },
        { do: 'total is still there. Print it.', now: { total: '35' }, out: '35' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The bill for each table',
          ask: 'A waiter adds up each table’s bill, and all bills together. Table 1: 100 and 50. Table 2: 200. Which sum is made where?',
          work: ['The bill of a table starts at 0 for each table: make it inside the loop.', 'The sum of all bills goes on from table to table: make it before the loop.', 'Table 1: the bill is 150, the sum of all bills 150.', 'Table 2: a fresh bill of 200, and 350 in all.'],
          answer: 'The bill inside, the sum of all bills before the loop. They end at 200 and 350.',
        },
        {
          title: 'Too far inside',
          ask: 'Someone makes the sum of all bills inside the loop too, for the same two tables. What is it at the end?',
          work: ['Table 1: the sum starts at 0 and becomes 150.', 'Table 2: it starts at 0 again and becomes 200.', 'The 150 of the first table was forgotten on the way.'],
          answer: { any: '200 in the last round, and after the loop not even that: the name is gone.', python: '200, only the last table. Python keeps the name, but it started again each time.' },
        },
        {
          title: 'One round only',
          ask: 'The animation runs with n = 1. How many rounds, and what is total?',
          algo: 'pl-scope-blocks',
          input: { n: '1' },
          answer: '1 round, and total is 1. The inner names came and went once, total stayed.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Short names in small places', 'Two loops can both count with `i`, and neither knows of the other.'],
        ['A rule in big companies', 'Google’s C++ guide says: place a function’s variables in the narrowest scope possible.'],
        ['Work for each row, person or file', 'A fresh sum, a fresh list, a fresh answer in every round.'],
      ],
      avoid: ['The value is needed after the loop, like a total or the best so far. Then make it outside.'],
    },
    { t: 'breakit', id: 'blocks', title: 'The last square', say: 'Three squares, then the last one again: 1, 4, 9 and last: 9.' },
    {
      t: 'recap',
      mistakes: [
        ['Making the total inside the loop.', 'It starts at 0 in every round, so only the last round counts.', 'Make it on the line before the loop.'],
        ['Making the sum of one pupil outside the outer loop.', 'The second pupil starts with the marks of the first.', 'Make it as the first line inside that loop.'],
      ],
      points: [
        { any: 'A name lives from its line to the closing brace of its block.', python: 'A name made in a function lives until the call is over.' },
        'What must start fresh belongs inside the loop. What must last belongs before it.',
        'The smaller the room, the less you have to keep in mind.',
      ],
    },
    { t: 'arrange', id: 'rows', title: 'Put each name in the right room', goal: 'Add up each row from zero, then add the row to the total. The program prints 18.' },
    {
      t: 'make',
      id: 'marks',
      title: 'A fresh sum for everyone',
      task: 'First the number of pupils, then a line with three marks for each. Print the sum of each line. The first is right, the others are not.',
      tests: [
        { input: '2\n1 2 3\n4 5 6\n', output: '6\n15\n' },
        { input: '1\n5 5 5\n', output: '15\n' },
        { input: '3\n0 1 0\n9 9 9\n2 2 2\n', output: '1\n27\n6\n' },
      ],
      hints: ['The sum is made once, for all pupils together.', 'Each pupil needs a sum that starts at 0.', 'Move the line that makes the sum into the body of the outer loop.'],
      slips: [
        { id: 'keeps', out: ['6\n21\n', '15\n', '1\n28\n34\n'], say: 'The second pupil starts with the marks of the first. Where is the sum made?' },
        { id: 'last', out: ['3\n6\n', '5\n', '0\n9\n2\n'], say: 'That is only the last mark of each line.' },
        { id: 'grand', out: ['21\n', '15\n', '34\n'], say: 'That is one sum for everybody together. Each pupil needs a line of their own.' },
        { id: 'each-mark', out: ['1\n3\n6\n4\n9\n15\n', '5\n10\n15\n', '0\n1\n1\n9\n18\n27\n2\n4\n6\n'], say: "There is a line after every mark. The sum should wait until a pupil's three marks are in." },
      ],
    },
    {
      t: 'bridge',
      id: 'blocks',
      title: 'Rooms elsewhere',
      rows: [
        { id: 'end', name: 'A name made in a loop body' },
        { id: 'counter', name: 'The counter, after the loop' },
        { id: 'bare', name: 'A room without a loop' },
      ],
    },
    { t: 'check', ids: ['sc-blk-after', 'sc-blk-python', 'sc-blk-var', 'sc-blk-error'] },
    {
      t: 'deeper',
      title: 'How small should a room be?',
      blocks: [
        { t: 'md', md: 'Make a name where it is first needed, in the smallest room that works. Nothing outside can change it by accident, and a reader can forget it when the room closes.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'In Python the room is the whole **function**, or the whole file outside functions. An `if` or a loop makes none. Comprehensions are the exception: in `[n * n for n in row]` the n stays inside the brackets.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'The old word `var` ignores blocks: `for (var i = 0; i < 3; i++) {}` leaves i = 3 behind. Use `let` and `const`, and treat `var` as something to recognise.' }] },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'A plain local starts with whatever was in its memory. A new `int square;` in each round is a new box, not an empty one, so always give it a value.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`if v, err := work(); err != nil { … }` makes v and err for the `if` and its `else` only. Since Go 1.22 a `for` loop also makes a new i for every round.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A block is also a value: `let area = { let side = 4; side * side };` works out 16 and forgets side.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'A local has no starting value in Java. The compiler refuses to read one that might not have been set.' }] },
        { t: 'md', md: '**Sources.** Bloch, *Effective Java*, item 57; Klabnik & Nichols, *The Rust Programming Language*, ch. 4.1; each language\'s own reference on blocks and scope.' },
      ],
    },
  ],
}

export const globalsPage: Page = {
  id: 'globals',
  title: 'Shared by the whole program',
  summary: 'A name made outside every function, and who may change it.',
  blocks: [
    {
      t: 'start',
      title: 'One number for everybody',
      scene: 'A shop has one till and three people who sell. Each puts money in or takes some out. How much is in it tonight?',
      before: 'With names in small rooms only, every sale would start with a till of its own, at 0.',
      trouble: 'Three people, three little tills, and nobody knows the sum. Each call forgets what the one before it took.',
      idea: { any: 'Make the name **outside every function**. Then all of them use the same one.', python: 'Make the name **outside every function**. To change it from inside, say so with `global`.', rust: 'Make it a `static`, **outside every function**. Shared by all, it has to be of a type made for sharing.', java: 'Make it a `static` field, **outside every method**. Then all of them use the same one.' },
      like: [
        ['coins', 'The till on the counter', 'a **global**: made outside every function'],
        ['person', 'Someone selling', 'a function that changes it'],
        ['receipt', 'The price of one sale', 'a **local**: only this call knows it'],
      ],
      but: 'In a shop you see who opens the till. In a program nobody notes which function changed the number.',
      terms: [
        ['Global', 'A name made outside every function. The whole program can use it.'],
        ['Constant', 'A value that has a name and never changes.'],
      ],
    },
    { t: 'viz', algo: 'pl-scope-story-till', caption: 'Everyone uses the same till. That is handy, until the money is wrong.' },
    {
      t: 'reason',
      steps: [
        ['Who needs to know what is in the till?', 'Everyone who sells, everyone who gives money back, and whoever counts it at night.'],
        ['Can it lie in the room of one of them?', 'No. When that person is done, the room is cleared, and the money with it.'],
        ['So where must it stand?', 'Outside all the rooms, where each of them can reach it.'],
        ['What does that cost me?', 'If the sum is wrong, everyone may have done it. With 3 people I can ask around, with 300 functions I can’t.'],
        ['When is it worth it?', 'When something exists only once, or never changes. A name made out there is a **global**.'],
      ],
    },
    { t: 'viz', algo: 'pl-scope-global', caption: 'A global lives in the outermost room. A local lives in one call.' },
    { t: 'syntax', id: 'globals', title: 'Making one and changing it' },
    {
      t: 'recipe',
      title: 'How to share a name, and when to stop',
      steps: [
        ['Ask first: could the value go in as an argument and come back as a result?', 'Then the call shows what it needs and what it changes. Most of the time this is enough.'],
        ['If not, make it outside every function.', 'There it exists once, for the whole run.'],
        [
          { any: 'Change it in as few functions as you can.', python: 'Write `global` in each function that changes it, and keep them few.', rust: 'Change it with `fetch_add` or `store`, in as few functions as you can.' },
          'When the number is wrong, you have to read only those.',
        ],
        [
          { any: 'If it never changes, say so: `const`.', java: 'If it never changes, say so: `static final`.', python: 'If it never changes, write it in capitals: `MAX`.', cpp: 'If it never changes, say so: `constexpr`.' },
          { any: 'Then nobody can spoil it, and sharing it is harmless.', python: 'Python does not check it, but readers know what you mean.' },
        ],
      ],
    },
    {
      t: 'lab',
      id: 'globals',
      title: 'Two functions, one till',
      ask: { q: 'Two sales and a refund. What is printed?', options: ['80', '50', '30', '0'], answer: 1, miss: ['The refund is missing: it takes 30 away again.', '', 'One sale is missing.', 'A shared till does not start again for every call.'], why: 'All calls change the same till: 30 + 50 − 30 = 50.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Three calls, two functions, one till.',
      lab: 'globals',
      rows: [
        { do: 'The till is made outside both functions and holds 0.' },
        { do: 'The first sale: price is 30, and the till goes to 30.', now: { price: '30' } },
        { do: 'The second sale has a price of its own, 50. The till is the same one: 80.', now: { price: '50' } },
        { do: 'refund is another function, but it uses the same till: 80 − 30.', now: { price: '30' } },
        { do: 'The till is still there after all the calls. Print it.', out: '50' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How much paper is gone?',
          ask: 'One function prints letters and used 12 sheets. Another prints photos and used 7. Where is the count of sheets made?',
          work: ['Both functions add to it, and the program shows it at the end.', 'So it belongs to neither of the two.', 'Outside both it goes from 0 to 12, and then to 19.'],
          answer: 'Outside every function. In the end it says 19.',
        },
        {
          title: 'Does tax have to be shared?',
          ask: 'A function `tax` needs the price. Someone makes the price a global, so that `tax` can see it. What would be simpler?',
          work: ['`tax` needs one value from outside.', 'That is what a parameter is for: `tax(price)`.', 'It can now be used for two prices one after the other, without changing anything outside.'],
          answer: 'Hand the price over. A shared name would only hide where it comes from.',
        },
        {
          title: 'Two equal sales',
          ask: 'The animation sells for 20 and again for 20. How many locals called price were there, and how many tills?',
          algo: 'pl-scope-global',
          input: { a: '20', b: '20' },
          answer: 'Two prices, one after the other, and one till. It holds 40.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Something that exists only once', {
          c: '`stdout`, the screen your program writes to, is shared by the whole program.',
          cpp: '`std::cout`, the screen your program writes to, is shared by the whole program.',
          java: '`System.out`, the screen your program writes to, is a static field.',
          python: '`sys.path`, the list of folders Python looks in for modules, is shared by the whole program.',
          js: '`console` is there in every function without being handed over.',
          go: '`os.Args`, the words typed after the program’s name, is a shared variable.',
          rust: '`std::env::args()` hands every function the same words: those typed after the program’s name.',
        }],
        ['Values that never change', {
          any: 'Seconds in a day, the largest file allowed: one name, read everywhere.',
          java: '`Math.PI` is a static final field.',
          python: '`math.pi` is made once and read everywhere.',
          js: '`Math.PI` is made once and read everywhere.',
          go: '`math.Pi` is a constant for the whole program.',
          rust: '`std::f64::consts::PI` is a constant for the whole program.',
        }],
      ],
      avoid: ['One function works something out and another needs it. Return it and hand it over.', 'The counter of a loop. Two loops would spoil each other’s count.'],
    },
    {
      t: 'only',
      langs: ['c', 'cpp', 'java', 'python', 'js', 'go'],
      blocks: [{ t: 'breakit', id: 'globals', title: 'Three rows of stars', say: 'It should print three rows with three stars each.' }],
    },
    { t: 'only', langs: ['rust'], blocks: [{ t: 'breakit', id: 'till', title: 'Thirty in the till', say: 'One sale of 30. It should print 30.' }] },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Making the name again inside the function.', python: 'Writing `till = price` in a function without `global`.', rust: 'Writing `static mut` to get around the rules.', go: 'Writing `till := price` inside the function.' },
          { any: 'The function fills a till of its own. The shared one stays 0.', rust: 'The compiler asks for `unsafe`: it can no longer protect you.' },
          { any: 'Inside, use the name only. Make it once, outside.', python: 'Write `global till` as the first line of the function.', rust: 'Use an atomic, or keep the value in `main` and lend it out.' },
        ],
        ['Sharing a value to save writing a parameter.', 'The function gives another answer although the call looks the same.', 'Hand the value over.'],
      ],
      points: [
        'A global is made outside every function and exists once.',
        'Every function can use it, so every function can spoil it.',
        'Share what never changes. Hand over the rest.',
      ],
    },
    {
      t: 'make',
      id: 'add',
      title: 'Fill the shared total',
      task: 'Finish `add` so that every number it is given lands in the shared total.',
      tests: [
        { input: '3 9 4\n', output: '16\n' },
        { input: '7\n', output: '7\n' },
        { input: '5 -5 2 1\n', output: '3\n' },
      ],
      hints: ['add receives every number, but nothing adds up yet.', 'The total outside the function must change, not a new one inside.', 'Add n to the shared total.'],
      slips: [
        { id: 'last', out: ['4\n', '7\n', '1\n'], say: 'Only the last number is left. Each call throws away what was there.' },
        { id: 'counts', out: ['3\n', '1\n', '4\n'], say: 'That is how many numbers there were, not their sum.' },
        { id: 'own', langs: ['c', 'cpp', 'java', 'python', 'js'], out: ['0\n', '0\n', '0\n'], say: 'The shared total never moved. add changed a total of its own.' },
        { id: 'undeclared', langs: ['python'], out: [{ stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }], say: 'Python took total for a name of add itself, and that one has no value yet. Which word says you mean the shared one?' },
      ],
    },
    {
      t: 'bridge',
      id: 'globals',
      title: 'Shared names elsewhere',
      rows: [
        { id: 'make', name: 'Making one' },
        { id: 'change', name: 'Changing it in a function' },
        { id: 'fixed', name: 'One that never changes' },
      ],
    },
    { t: 'check', ids: ['sc-glob-shared', 'sc-glob-python', 'sc-glob-read', 'sc-glob-go'] },
    {
      t: 'deeper',
      title: 'Why programmers avoid them',
      blocks: [
        { t: 'md', md: 'When a shared value is wrong, every function is a suspect. Share what never changes, such as a limit or a table. Pass the rest as arguments and hand results back.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Python decides for the **whole function**: one assignment to a name anywhere in it makes the name local everywhere in it. Reading alone needs no `global`. For a name in an outer function, the word is `nonlocal`.' }] },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'A global starts at 0 when no value is given. Written with `static` in front, it stays private to its file.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java has nothing outside a class, so a `static` field does the job. `private` keeps it inside the class; `final` stops it from changing.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'A module keeps its top-level names to itself; other files see only what it exports. Assigning to a name nobody declared makes a true global in old scripts, and an error in modules.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'The first letter decides who sees a package-level name: `Total` is visible to other packages, `total` only to its own.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Two threads could change a shared number at the same moment, so Rust refuses plain changing globals. An **atomic** makes each change in one step. Most programs keep the value in main and lend it to functions, which is the next stop.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, §4.3 and §4.4; the Python FAQ on local and global variables; the Go specification, "Exported identifiers"; the Rust reference on static items.' },
      ],
    },
  ],
}

export const shadowingPage: Page = {
  id: 'shadowing',
  title: 'Two variables, one name',
  summary: 'An inner name can hide an outer one. Sometimes by accident.',
  blocks: [
    {
      t: 'start',
      title: 'Two people, one name',
      scene: 'Your sister is called Priya, and so is a girl in your class. At school someone says “Priya has won a prize”. Who has won?',
      before: 'You could forbid it: no name may be given twice in a whole program.',
      trouble: 'Then nobody could write `i` or `total` without reading every other line first, even those of other people.',
      idea: { any: 'The **nearest** one is meant. The outer one is hidden for a while, and it is **not changed**.', python: 'Inside a function the function’s **own** name is meant. The outer one is hidden, and it is **not changed**.' },
      like: [
        ['house', 'Priya at home', { any: 'the outer x', rust: 'the outer x' }],
        ['people', 'Priya in the class', { any: 'an inner x: another variable' }],
        ['umbrella', 'At school you think only of the second', 'the inner one **shadows** the outer one'],
      ],
      terms: [['Shadowing', 'An inner name hides an outer one with the same name, as long as you are inside.']],
    },
    { t: 'viz', algo: 'pl-scope-story-priya', caption: 'The prize goes to one of them. The other never hears of it.' },
    {
      t: 'reason',
      steps: [
        ['May two people have the same name?', 'Of course, as long as nobody mixes them up. At home and at school it works every day.'],
        ['How do I know who is meant?', 'By where I am. The nearest one is meant, and the other one does not come to mind.'],
        ['Does anything happen to the other one?', 'No. She is not in the room, so the prize is not hers. At home I meet her exactly as before.'],
        ['When does it go wrong?', 'When I am at school and want to say something about my sister. The bare name leads to the wrong girl.'],
        ['What do I look for in a program?', { any: 'Whether an inner line **makes** a name again or only uses it. Making it again is **shadowing**.', python: 'Whether a function assigns to a name that also exists outside. Without `global` it makes a new one: **shadowing**.' }],
      ],
    },
    { t: 'viz', algo: 'pl-scope-shadow', caption: 'The inner name shadows the outer one: hidden for a while, never changed.' },
    { t: 'syntax', id: 'shadowing', title: 'New variable, or the old one?' },
    {
      t: 'recipe',
      title: 'New variable, or the old one?',
      steps: [
        ['Go to the line that gives the name a value.', 'Only there can a second variable begin.'],
        [
          { c: 'Does a type stand in front, as in `int x = 9`?', cpp: 'Does a type or `auto` stand in front, as in `int x = 9`?', java: 'Does a type stand in front, as in `int x = 9`?', python: 'Is it inside a function, with no `global` line for this name?', js: 'Does `let` or `const` stand in front?', go: 'Is it `:=`, with the colon?', rust: 'Does `let` stand in front?' },
          'Then it is a new one. The outer one is hidden from here on.',
        ],
        [
          { any: 'Nothing in front?', python: 'A `global` line for it?', go: 'Only `=`?' },
          'Then it is the outer one, and the change stays.',
        ],
        ['If you need both, give one of them another name.', 'A reader then never has to ask which one is meant.'],
      ],
    },
    {
      t: 'lab',
      id: 'shadowing',
      title: 'One change, one new x',
      ask: { q: 'First x is changed to 5, then an inner x is made with 9. What does the last line print?', options: ['1', '5', '9'], answer: 1, miss: ['The first inner room changed the outer x.', '', 'The x with 9 was a new one, and it went away with its room.'], why: 'The first inner room changed the outer x. The second made its own, and took it away again.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'One line changes the outer x, another makes an x of its own.',
      lab: 'shadowing',
      rows: [
        { do: { any: 'The outer x is made with 1.', rust: 'The outer x is made with 1, and printed.' }, now: { x: '1' }, out: { any: '', rust: '1' } },
        { do: { any: 'The first inner room only uses the name. So the outer x becomes 5.', python: 'change says `global`. So the outer x becomes 5.', java: 'change only uses the name. So the shared x becomes 5.' }, now: { x: '5' }, out: '5' },
        { do: { any: 'The second inner room makes an x of its own with 9, and prints that one.', python: 'own has no `global`. It makes an x of its own with 9, and prints that one.', java: 'own makes an x of its own with 9, and prints that one.' }, now: { x: '9' }, out: '9' },
        { do: 'That x is gone now. The outer one was only hidden, and still holds 5.', now: { x: '5' }, out: '5' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The board in the kitchen',
          ask: 'The menu at the door says tea 10. On a card in the kitchen the cook writes tea 12. What does a guest read?',
          work: ['The cook made a second note, with the same word on it.', 'In the kitchen it hides the menu: there tea is 12.', 'Nobody touched the menu at the door.'],
          answer: '10. To change the price for guests, the menu itself must be changed.',
        },
        {
          title: 'The warmest day',
          ask: 'warmest is 0. On each of two days, 31 and 35, the loop makes a **new** warmest. What is printed after it?',
          work: ['Day 31: a new warmest gets the 31, and goes away with its room.', 'Day 35: again a new one, and gone again.', 'The outer warmest was never touched.'],
          answer: { any: '0. Changing the outer one would give 35.', python: '0, if the loop is in a function of its own. In the main program it would be the same name, and 35.' },
        },
        {
          title: 'Twice the same number',
          ask: 'In the animation both x hold 7. Are they one variable now?',
          algo: 'pl-scope-shadow',
          input: { outer: '7', inner: '7' },
          answer: 'No. Two variables, and by chance the same value. Change one, and the other stays 7.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Functions you did not write', 'They have their own `i` and `total`. Yours are safe, and nobody had to agree on names.'],
        ['A parameter with a common name', { any: 'A parameter `n` is the function’s own, whatever else is called n.', rust: 'A parameter `n` is the function’s own. And `let n: i32 = n.parse()…` keeps one name for one thing.' }],
      ],
      avoid: ['The value should still be there after the block. Then you want the outer one, not a new one.'],
    },
    { t: 'breakit', id: 'shadowing', title: 'The best score', say: 'The last line should say best 9.' },
    {
      t: 'recap',
      mistakes: [
        ['Hoping that a value given to an inner name reaches the outer one.', 'Inside everything looks right. After the block the old value is back.', { any: 'Use the name without making it again.', python: 'Say `global`, or return the value and store it.' }],
        [
          { c: 'Naming a local after a function you need, such as `printf`.', cpp: 'Naming a local `max` and then calling `max(…)` in the same block.', java: 'Writing `x = x` where a parameter hides a field of the same name.', python: 'Calling a list of your own `list`, or a sum `sum`.', js: 'Calling a variable of your own `console`.', go: 'Calling a variable `len` or `max`.', rust: 'Writing `let total = total + n` inside the loop.' },
          { any: 'The library’s one is hidden, and the next call to it fails.', java: 'The parameter gets its own value. The field stays as it was.', js: 'The one that was there before is hidden, and the next use of it fails.', rust: 'Each round makes a new total and throws it away.' },
          { any: 'Pick another name.', java: 'Write `this.x = x`.', rust: 'Make total `mut`, and write `total += n`.' },
        ],
      ],
      points: [
        'Two variables may have one name if they live in different rooms.',
        'Inside, the inner one hides the outer one.',
        'Hidden does not mean changed.',
        { any: 'What makes a new one: the word in front of the name.', python: 'What makes a new one: an assignment in a function.', go: 'What makes a new one: the colon in `:=`.' },
      ],
    },
    {
      t: 'make',
      id: 'best',
      title: 'Find the best score',
      task: 'Every mark is 0 or more. The program should print the best one, but keeps printing 0. One line makes a second best.',
      tests: [
        { input: '3 9 4\n', output: '9\n' },
        { input: '12\n', output: '12\n' },
        { input: '1 2 8 8 5\n', output: '8\n' },
      ],
      hints: ['There are two variables called best.', 'The inner best disappears as soon as its room closes.', 'Change the outer best instead of making a new one.'],
      slips: [
        { id: 'zero', out: ['0\n', '0\n', '0\n'], say: 'The outer best is still 0. Another best got the numbers.' },
        { id: 'last', out: ['4\n', '12\n', '5\n'], say: 'That is the last number, not the largest. When should best change?' },
        { id: 'each-time', out: ['3\n9\n9\n', '12\n', '1\n2\n8\n8\n8\n'], say: 'The largest number is there, but a line comes out for every mark. Where does the last line belong?' },
        { id: 'undeclared', langs: ['python'], out: [{ stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }], say: 'Python took best for a name of look itself, and that one has no value yet. Which word says you mean the shared one?' },
      ],
    },
    {
      t: 'bridge',
      id: 'shadowing',
      title: 'Hiding a name elsewhere',
      rows: [
        { id: 'inner', name: 'The same name in an inner block' },
        { id: 'same', name: 'Twice in the same block' },
        { id: 'fresh', name: 'What makes it a new one' },
      ],
    },
    { t: 'check', ids: ['sc-sh-out', 'sc-sh-java', 'sc-sh-go', 'sc-sh-rust'] },
    {
      t: 'deeper',
      title: 'When hiding a name is fine',
      blocks: [
        { t: 'md', md: 'A parameter called `n` that hides a shared `n` does no harm when the function only means its own. It hurts when you wanted the outer one. A different name costs nothing.' },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'Build with `-Wshadow` and the compiler points at every name that hides another. `-Wall` does not include it.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java lets a local hide a **field**, but never another local. The hidden field can still be reached: `Main.x` for a static one, `this.x` for one that belongs to an object.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'The trap is `:=`. In an inner block `v, err := work()` makes a **new** err, and the outer err stays nil. Declare v first and use `=`.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Rust programs use this on purpose. `let n = "42"; let n: i32 = n.parse().unwrap();` gives one thing one name as it changes type. The old n cannot be used by mistake.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Built-in names can be hidden too. After `list = [1, 2]` the call `list("ab")` fails, because list is now your own list.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Two `let x` in the same block are refused, but in an inner block a second one is quietly allowed. ESLint has the rule `no-shadow` for it.' }] },
        { t: 'md', md: '**Sources.** Klabnik & Nichols, *The Rust Programming Language*, ch. 3.1 ("Shadowing"); Donovan & Kernighan, *The Go Programming Language*, §2.7; the Java Language Specification, §6.4.' },
      ],
    },
  ],
}

export const lifetimePage: Page = {
  id: 'lifetime',
  title: 'How long a value lives',
  summary: 'Scope is about where. Lifetime is about when.',
  blocks: [
    {
      t: 'start',
      title: 'What is remembered, and what is not',
      scene: 'The ticket machine in a bank prints 41, then 42. You throw your ticket away when you leave. The machine never forgets its number.',
      before: 'With locals alone, every press of the button starts at 0 again.',
      trouble: 'Everybody gets ticket number 1.',
      idea: {
        any: 'Keep the number **outside** the function that uses it. A local ends with its call, but this one stays.',
        c: 'Mark the variable `static`. A plain local ends with its call, but this one **stays until the program ends**.',
        cpp: 'Mark the variable `static`. A plain local ends with its call, but this one **stays until the program ends**.',
      },
      like: [
        ['ticket', 'The ticket in your hand', 'a local: gone when the call is over'],
        ['printer', 'The number inside the machine', 'a value that is **kept** between calls'],
        ['hand', 'One press of the button', 'one call'],
      ],
      terms: [
        ['Lifetime', 'The time from when a value is made until it is gone.'],
        ['Scope', '*Where* a name can be used. Lifetime is about *when* the value exists.'],
      ],
    },
    { t: 'viz', algo: 'pl-scope-story-tickets', caption: 'Tickets come and go. One number stays.' },
    {
      t: 'reason',
      steps: [
        ['What does the machine have to know when I press?', 'Which number came last. I don’t know it, and I can’t tell it.'],
        ['Who could have kept that number?', 'Not the last customer: that one has gone home, with the ticket. So the machine itself.'],
        ['When does the number begin?', 'Once, in the morning, at 0. If it began at every press, everyone would get a 1.'],
        ['When does it end?', 'When the machine is switched off. It outlives every single press.'],
        ['What do I need in the program, then?', { any: 'A value with a longer **lifetime** than the call: made once, outside, and kept.', c: 'A value with a longer **lifetime** than the call: made once and kept. In C that is a `static` variable.', cpp: 'A value with a longer **lifetime** than the call: made once and kept. In C++ that is a `static` variable.' }],
      ],
    },
    { t: 'viz', algo: 'pl-scope-life', caption: 'The lifetime of a value is the time from when it is made until it is gone.' },
    { t: 'syntax', id: 'lifetime', title: 'Asking for a value that stays' },
    {
      t: 'recipe',
      title: 'How to keep a value between calls',
      steps: [
        ['Ask what the next call must know from this one.', 'Only that has to stay. All the rest can go with the call.'],
        [
          { c: 'Write `static` in front of that one variable.', cpp: 'Write `static` in front of that one variable.', java: 'Make it a `static` field of the class.', python: 'Store it on the function, or outside with `global`.', js: 'Make it with `let` outside the function.', go: 'Make it with `var` outside the function.', rust: 'Make it a `static` atomic.' },
          { any: 'Now it no longer lies in the frame, so it does not go away with it.' },
        ],
        ['Give it its first value there, and only there.', 'That line runs once, not at every call.'],
        ['Call the function twice when you test it.', 'After one call, a forgotten value and a kept one look the same.'],
      ],
    },
    {
      t: 'lab',
      id: 'lifetime',
      title: 'Three calls',
      ask: { q: 'Each call adds 1 to both and prints fresh, then kept. What does the third call print?', options: ['1 1', '3 3', '1 3', '3 1'], answer: 2, miss: ['fresh starts again. The other one does not.', 'Only one of them remembers.', '', 'The first number is the one that starts again.'], why: 'fresh starts again at 0 in every call. The other one remembers the two calls before.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Three calls. Watch which number starts again.',
      lab: 'lifetime',
      rows: [
        { do: 'The kept number is made once, with 0. No call has run yet.' },
        { do: 'First call: fresh is made with 0 and becomes 1. The kept one becomes 1 too.', now: { fresh: '1' }, out: '1 1' },
        { do: 'The call is over, and fresh is gone. The kept 1 is still there.' },
        { do: 'Second call: a new fresh, again from 0. The kept one goes from 1 to 2.', now: { fresh: '1' }, out: '1 2' },
        { do: 'Third call: the same again. fresh is 1, the kept one 3.', now: { fresh: '1' }, out: '1 3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The milk card',
          ask: 'A family takes 2 litres of milk a day. The milkman adds it up on a card. What does it say after 3 days?',
          work: ['Each day has its own number: 2. It is forgotten in the evening.', 'The card is made once, with 0.', 'It goes to 2, to 4 and to 6.'],
          answer: '6 litres. The day is the local, and the card is what is kept.',
        },
        {
          title: 'Three wrong PINs',
          ask: 'A cash machine stops after three wrong PINs in a row. What must be kept from try to try, and what must not?',
          work: ['The PIN you typed is needed only for this try. It must not be kept.', 'The number of wrong tries must outlive the try, or it is always 1.', 'A right PIN sets it back to 0.'],
          answer: 'Keep the count, forget the PIN.',
        },
        {
          title: 'A single call',
          ask: 'The animation makes one call only. Can you tell the two numbers apart by what is printed?',
          algo: 'pl-scope-life',
          input: { calls: '1' },
          answer: 'No: it prints `1 1`. The difference shows from the second call on.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['In the library', {
          c: '`strtok` cuts a text into words. Between two calls it remembers where it stopped.',
          cpp: '`std::rand` remembers where it is in its row of numbers. That is why the next call gives another one.',
          java: '`Math.random()` makes its generator at the first call and keeps it for all the others.',
          python: 'The functions of `random` share one hidden generator, which goes on from call to call.',
          js: '`Math.random()` keeps its own seed between calls. You cannot choose it or set it back.',
          go: 'The functions of `math/rand` share one source, which goes on from call to call.',
          rust: '`OnceLock` holds a value that is worked out once and then kept for the whole run.',
        }],
        ['Numbers that must never repeat', 'Tickets, bills, orders: each call hands out the next one.'],
        ['Work that takes long', 'Do it at the first call, keep the answer, and hand it out from then on.'],
      ],
      avoid: ['The answer should depend only on what goes in. A function that remembers is harder to test.', 'You need two machines, each with its own number. One kept value can’t be two.'],
    },
    { t: 'breakit', id: 'lifetime', title: 'The ticket machine', say: 'Two people take a ticket. It should print 1, then 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Setting the kept value back at the top of the function.', 'It is kept, but each call begins by wiping it out.', 'Give the first value once, where it is made.'],
        ['Thinking that a name you can’t use means a value that is gone.', { any: 'You are surprised that the number goes on although nobody else can see it.', python: 'You are surprised that a list lives on because another name still leads to it.', js: 'You are surprised that a list lives on because another name still leads to it.' }, 'Ask two questions: where can I use the name, and how long does the value exist?'],
      ],
      points: [
        'Scope says where. Lifetime says when.',
        'A local lives as long as its call.',
        'A kept value is made once and lives until the program ends.',
        'Two calls show what one call hides.',
      ],
    },
    { t: 'arrange', id: 'tickets', title: 'Build the ticket machine', goal: 'Three calls should print 1, 2 and 3.' },
    {
      t: 'make',
      id: 'highest',
      title: 'The highest so far',
      task: 'Each call of `highest` is given a mark, 0 or more. It should hand back the largest one so far.',
      tests: [
        { input: '3 9 4 12\n', output: '3\n9\n9\n12\n' },
        { input: '8 2 5\n', output: '8\n8\n8\n' },
        { input: '6\n', output: '6\n' },
      ],
      hints: ['One call cannot know what the calls before it were given.', 'Keep the largest number somewhere that outlives the call.', 'If n is larger than the kept number, replace it. Then hand the kept number back.'],
      slips: [
        { id: 'own', out: ['3\n9\n4\n12\n', '8\n2\n5\n', '6\n'], say: 'Every call hands back its own number. Nothing is kept from the calls before.' },
        { id: 'late', out: ['0\n3\n9\n9\n', '0\n8\n8\n', '0\n'], say: 'Every answer comes one call late. Look at the order: replace, then hand back.' },
        { id: 'undeclared', langs: ['python'], out: [{ stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }], say: 'Python took top for a name of highest itself, and that one has no value yet. Which word says you mean the shared one?' },
        { id: 'stuck', out: ['0\n0\n0\n0\n', '0\n0\n0\n', '0\n'], say: 'The kept number never leaves 0. When should it be replaced?' },
        { id: 'adds', out: ['3\n12\n16\n28\n', '8\n10\n15\n', '6\n'], say: 'The numbers are added up. The task wants the largest of them.' },
      ],
    },
    {
      t: 'bridge',
      id: 'lifetime',
      title: 'Keeping a value elsewhere',
      rows: [
        { id: 'kept', name: 'Kept between calls' },
        { id: 'who', name: 'Who else can touch it' },
        { id: 'freed', name: 'Who clears up unused data' },
      ],
    },
    { t: 'check', ids: ['sc-life-static', 'sc-life-vs', 'sc-life-gc', 'sc-life-dangle'] },
    {
      t: 'deeper',
      title: 'Three kinds of lifetime',
      blocks: [
        { t: 'md', md: '- **One call.** Locals come and go with their frame.\n- **The whole run.** Globals, and anything else kept beside the stack.\n- **As long as needed.** Data made while the program runs, such as a growing list. It outlives the call that made it.' },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'Never hand back the address of a local. `return &value;` points at a frame that is gone, and gcc warns: *function returns address of local variable*. Hand back the value itself.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Memory from `malloc` lives until you call `free`. Forgetting is a leak; using it afterwards is a bug. The Memory stop draws both.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'A `std::vector` or `std::string` frees its memory when its own room closes. That is why modern C++ rarely writes `delete`.' }] },
        { t: 'only', langs: ['java', 'js', 'go'], blocks: [{ t: 'md', md: 'A **garbage collector** looks for data that nothing refers to any more and frees it. You never free by hand, but a list kept in a global is never garbage.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Python counts how many names refer to each object and frees it at zero. A second collector finds groups that only refer to each other.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Every value has one owner. When the owner\'s room closes, the value is freed at once, with no collector. The compiler refuses a reference that would outlive its value.' }] },
        { t: 'md', md: '**Sources.** Bryant & O\'Hallaron, *Computer Systems: A Programmer\'s Perspective*, ch. 9; Klabnik & Nichols, *The Rust Programming Language*, ch. 4.1; cppreference, "Storage duration".' },
      ],
    },
  ],
}

export const lookupPage: Page = {
  id: 'lookup',
  title: 'Finding a name',
  summary: 'The nearest room that has the name wins.',
  blocks: [
    {
      t: 'start',
      title: 'Which one counts here?',
      scene: 'In town the limit is 50. In front of the school stands a sign with 30. You drive past the school. Which limit do you keep to?',
      before: 'You could make a list of all places and all limits, and look it up at every corner.',
      trouble: 'Every place would need an entry, and most entries would say the same: 50.',
      idea: 'Look **near you first**, then further out. The first one you find counts, and you stop looking.',
      like: [
        ['place', 'The sign in this street', 'a name in the **innermost** room'],
        ['map', 'The sign at the edge of the town', 'a name further out'],
        ['search', 'You look near first, then further away', { any: 'how a name is found' }],
      ],
      but: 'A function goes by the place where it is **written**, not by the place where it is called.',
      terms: [
        ['Enclosing', 'The room around this one.'],
        ['Built-in', { any: 'A name the language brings along, further out than all your own.' }],
      ],
    },
    { t: 'viz', algo: 'pl-scope-story-signs', caption: 'Give this street a sign, or take one away. Which sign counts?' },
    {
      t: 'reason',
      steps: [
        ['I need a limit. Where do I look first?', 'In this street. A sign here was put up for exactly this place.'],
        ['There is none. Is there no limit now?', 'There is. I look one step further out, in this part of town, and then in the whole town.'],
        ['I have found one. Should I go on looking?', 'No. What stands further away is more general, and the nearer sign was meant to replace it.'],
        ['Nothing at all, even at the edge of town?', 'Then nobody ever said it, and I can’t make one up. That is an error.'],
        ['And when a friend from another town asks me to drive?', 'I still keep to the signs on my road, not to theirs.'],
        ['What is this way of searching called?', 'From the place where the line is written, outwards, room by room: **lexical scope**.'],
      ],
    },
    { t: 'viz', algo: 'pl-scope-lookup', caption: 'Look in this room, then the one around it, and so on outwards. The first match wins.' },
    { t: 'syntax', id: 'lookup', title: 'One line, three rooms' },
    {
      t: 'recipe',
      title: 'How to find out which name is meant',
      steps: [
        ['Begin at the line with the name.', 'Not at the top of the file.'],
        [{ any: 'Look in the block around it, then in the next one out.', python: 'Look in this function, then in the function around it.' }, 'The nearest one hides all the others.'],
        [{ any: 'Then look outside every function.', java: 'Then look at the fields of the class.' }, 'The shared names live there.'],
        ['Stop at the first match.', 'What stands further out plays no part, even if its value looks better.'],
        ['Never look into the function that made the call.', 'Its names are its own. What it wants to share, it hands over.'],
      ],
    },
    {
      t: 'lab',
      id: 'lookup',
      title: 'Whose x does f see?',
      ask: { q: 'g has its own x and calls f, which hands back x. What is printed?', options: ['1 2', '2 2', '1 1', '2 1'], answer: 0, miss: ['', 'f does not see into g, even when g calls it.', 'The second one is printed by g itself, and g has its own.', 'It is the other way round: f sees the outer one.'], why: 'The rooms are the ones around the place where f is written. Who calls f makes no difference.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: { any: 'Two variables called x. Find out for each line which one it means.', rust: 'Two constants called X. Find out for each line which one it means.' },
      lab: 'lookup',
      rows: [
        { do: { any: 'The outer x is 1. Then g is called and makes an x of its own: 2.', rust: 'The outer X is 1. Then g is called, and it has an X of its own: 2.' } },
        { do: { any: 'g calls f, and f needs x. Look in f: there is none.', rust: 'g calls f, and f needs X. Look in f: there is none.' } },
        { do: { any: 'Look around the place where f is written. There is the outer x, so f hands back 1.', rust: 'Look around the place where f is written. There is the outer X, so f hands back 1.' } },
        { do: { any: 'Then g needs x itself. Look in g: there it is, 2. Stop looking.', rust: 'Then g needs X itself. Look in g: there it is, 2. Stop looking.' } },
        { do: 'Print both.', out: '1 2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The light in the hall',
          ask: 'At home the light goes off at 11, in the children’s room at 9. What holds there, and what in the kitchen?',
          work: ['Children’s room: look inside first. There is a rule: 9.', 'Kitchen: look inside. There is none.', 'One step out, the house has one: 11.'],
          answer: '9 and 11. The nearer rule hides the other one only in its own room.',
        },
        {
          title: 'A rule for guests',
          ask: '`greet` prints the shared `name`, “Asha”. A function with a `name` of its own, “Ravi”, calls `greet`. What is printed?',
          work: ['The search starts inside `greet`: no name there.', 'Around `greet` there is only the shared one: “Asha”.', 'The function that called it is never asked.'],
          answer: 'Asha. To greet Ravi, hand the name over.',
        },
        {
          title: 'A name nobody has',
          ask: 'The animation looks for `z`. How far does it search, and what happens then?',
          algo: 'pl-scope-lookup',
          input: { name: 'z' },
          answer: { any: 'Through every room, to the outermost one. Then there is nothing left to search, and it is an error.' },
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading somebody else’s program', 'You know where to look for a name, and when to stop.'],
        ['In your editor', '“Go to definition” does this search for you and jumps to the match.'],
        ['A usual value, and one exception', 'Limit 50 for the program, 30 in one block. All other lines stay as they are.'],
      ],
      avoid: ['The function should follow whoever calls it. The search never does that, so hand the value over.'],
    },
    { t: 'breakit', id: 'lookup', title: 'The price of a ticket', say: 'It should print 40.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting a function to see the locals of its caller.', { any: 'It takes an outer name instead, or finds none.', rust: 'The compiler says: `cannot find value`.' }, 'Hand the value over as an argument.'],
        ['Searching further after the first match.', 'You explain the line with a value that it never sees.', 'Stop at the nearest one. It hides the rest.'],
      ],
      points: [
        'Search from the inside to the outside. The first match counts.',
        'Where a function is written decides what it sees, not who calls it.',
        'If no room has the name, it is an error.',
      ],
    },
    {
      t: 'make',
      id: 'limit',
      title: 'Two speed limits',
      task: 'Print how far a car is over the limit of 50. The second number is 1 near a school: give that room its own `limit` of 30. The last line shows the limit everywhere else.',
      tests: [
        { input: '60 0\n', output: '10\n50\n' },
        { input: '60 1\n', output: '30\n50\n' },
        { input: '40 1\n', output: '10\n50\n' },
        { input: '30 0\n', output: '0\n50\n' },
      ],
      hints: ['The search for limit starts in the room where the line stands.', 'If that room has a limit, the outer one is never looked at.', 'Make a new limit of 30 in the school room, above the line that prints.'],
      slips: [
        { id: 'fifty', out: ['10\n50\n', '10\n50\n', '0\n50\n', '0\n50\n'], say: 'Near the school the limit is still 50. That room has no limit of its own yet.' },
        { id: 'everywhere', out: ['30\n30\n', '30\n30\n', '10\n30\n', '0\n30\n'], say: 'Now the limit is 30 on every road. Leave the outer one alone.' },
        { id: 'leaks', langs: ['c', 'cpp', 'java', 'python', 'go'], out: ['10\n50\n', '30\n30\n', '10\n30\n', '0\n50\n'], say: 'Near the school it is right. But the limit of all other roads went down as well. Leave that one alone.' },
      ],
    },
    {
      t: 'bridge',
      id: 'lookup',
      title: 'The search elsewhere',
      rows: [
        { id: 'last', name: 'The outermost room' },
        { id: 'early', name: 'Used above its own line' },
        { id: 'nobody', name: 'A name nobody has' },
      ],
    },
    { t: 'check', ids: ['sc-look-order', 'sc-look-builtin', 'sc-look-start', 'sc-look-lexical'] },
    {
      t: 'deeper',
      title: 'Written, not called',
      blocks: [
        { t: 'md', md: 'This rule is called **lexical scope**: you can see what a name means by reading the text around it, without running anything. All seven languages here use it.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'The four rooms have a nickname, **LEGB**: Local, Enclosing, Global, Built-in.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'A `let` owns its whole block, even above its own line. Using it there is an error, not a look further out. The stretch before the line is called the *temporal dead zone*.' }] },
        { t: 'only', langs: ['c', 'cpp', 'java', 'go', 'rust'], blocks: [{ t: 'md', md: 'The search happens while the program is being compiled. Nothing is searched for while it runs, so a name far outside costs no time.' }] },
        { t: 'md', md: '**Sources.** Nystrom, *Crafting Interpreters*, ch. 11; the Python tutorial, §9.2; MDN, "let".' },
      ],
    },
  ],
}
