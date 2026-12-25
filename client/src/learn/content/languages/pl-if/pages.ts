import type { Page } from '@/learn/types'

/*
 * if, else and switch (docs/languages/PLAN.md §5): one idea a page. What an
 * id is in the reader's language is in in/<language>.ts.
 */

const ifElse: Page = {
  id: 'if-else',
  title: 'if and else',
  summary: 'Ask a question, run one block or the other.',
  blocks: [
    {
      t: 'start',
      title: 'When not every line should run',
      scene: 'A bus ticket costs 20. Children under 5 ride free. The machine has to charge one passenger and wave the next one through.',
      before: 'So far every line of a program runs, from top to bottom.',
      trouble: 'Then the machine does both for everybody: it charges 20, and it says “free”.',
      idea: 'Put a **question** in front of a group of lines. They run only when the answer is yes. Other lines wait for the no.',
      like: [
        ['question', '“Under 5?”', 'the **condition**'],
        ['branch', 'Two ways, and you take one', 'the `if` block and the `else` block'],
        ['route', 'After that, everyone gets on', 'the lines **after** the if'],
      ],
      terms: [
        ['Block', 'Lines that belong together. They all run, or none of them does.'],
      ],
    },
    { t: 'viz', algo: 'pl-if-story-bus', caption: 'Three passengers, two ways. Change their ages.' },
    {
      t: 'reason',
      steps: [
        ['What is different from one passenger to the next?', 'Only the price. Everybody shows up, and everybody gets on.'],
        ['What decides the price?', 'One question: under 5? It has two answers, so there are two ways.'],
        ['Can both ways be right for one person?', 'No. Somebody pays or rides free. So when I take one way, I have to leave the other out.'],
        ['Where do the two ways meet again?', 'At the door of the bus. What comes after it is the same for both, so I say it once.'],
        ['How do I tell a program to leave lines out?', 'With a question in front of them: **if**. The lines for the no stand under **else**.'],
      ],
    },
    { t: 'viz', algo: 'pl-if-gate', caption: 'One road runs, the other is skipped. Try 39.' },
    { t: 'syntax', id: 'if', title: 'An if and its else' },
    {
      t: 'recipe',
      title: 'How to write an if',
      steps: [
        ['Write the question.', 'Its answer decides which block runs.'],
        ['Under it, the lines for a yes.', { any: 'The brackets `{ }` show which lines belong to it.', python: 'Moving them to the right shows which lines belong to it.' }],
        ['Is there something to do on a no? Add `else`.', 'You may leave it out. Then nothing happens on a no.'],
        ['What everybody needs goes after both.', 'Written once, it can’t differ between the two ways.'],
      ],
    },
    {
      t: 'worked',
      title: 'One mark less',
      goal: 'The same question, asked about 39.',
      algo: 'pl-if-gate',
      input: { marks: '39' },
    },
    {
      t: 'lab',
      id: 'branch',
      title: 'Which lines run?',
      ask: { q: 'marks is 35. What does it print?', options: ['`fail`, then `needs 5 more`', '`pass`, then `done`', '`fail`, then `needs 5 more`, then `done`', '`pass`, then `fail`, then `done`'], answer: 2, miss: ['`done` stands after the if statement, so it runs too.', '35 is below 40, so the answer is no.', '', 'Only one of the two blocks can run.'], why: '35 is not at least 40, so only the else block runs, both lines of it. "done" stands after the if and always runs.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'An umbrella',
          ask: '“If it rains, take an umbrella. Then lock the door.” It is dry. What do you do?',
          work: ['The question: does it rain? No.', 'The umbrella belongs to the yes, so leave it.', 'Locking the door comes after the question.'],
          answer: 'You only lock the door. An `if` without `else` does nothing on a no.',
        },
        {
          title: 'Exactly the pass mark',
          ask: 'Which way does 40 go?',
          algo: 'pl-if-gate',
          input: { marks: '40' },
          answer: 'The way of the yes. Always try the value on the edge, here 40, and the one beside it, 39.',
        },
        {
          title: 'Two questions or an else?',
          ask: 'A purse has 100. Two separate ifs: “At least 100? Spend 50.” “Less than 100? Borrow 20.” What happens?',
          work: ['First: 100 is at least 100. Spend 50, and 50 are left.', 'Second: 50 is less than 100. Borrow 20.', 'Both ran, because the first changed the purse.'],
          answer: '70 in the end, and a debt nobody wanted. With `else`, only one of the two can run.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Prices and discounts', 'From 500 up the delivery is free: one question, two sums.'],
        ['Checking before doing', 'Is there enough money? Pay out. Otherwise say so.'],
      ],
      avoid: [
        'Both blocks differ in one value only. Work out the value first, then use it once.',
      ],
    },
    { t: 'breakit', id: 'block', title: 'No second try', say: 'marks is 72. Nobody has to try again.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing the same line in both blocks.', 'Later you change one of them and forget the other.', 'Put it after the if.'],
        ['Asking the opposite question in a second `if`.', 'When the value changes in between, both blocks run, or none.', 'Use `else`: exactly one runs.'],
      ],
      points: [
        'A yes runs the first block, a no the else block.',
        'Never both, never neither.',
        '`else` can be left out.',
        'Lines after the if always run.',
      ],
    },
    { t: 'arrange', id: 'price', title: 'Small children travel free', goal: 'The price is 20, and 0 for anyone under 5. Print it.', stdin: '5\n' },
    {
      t: 'make',
      id: 'result',
      title: 'How many more?',
      task: 'The input is the marks. For 40 or more print `pass`. Otherwise print how many are missing, like `needs 5 more`.',
      tests: [
        { input: '72\n', output: 'pass\n' },
        { input: '35\n', output: 'needs 5 more\n' },
        { input: '40\n', output: 'pass\n' },
        { input: '0\n', output: 'needs 40 more\n' },
      ],
      hints: ['The starter says nothing on a no. What runs on a no?', 'Add an else with one print in it.', 'What is missing is 40 - marks.'],
      slips: [
        { id: 'edge', out: ['pass\n', 'needs 5 more\n', 'needs 0 more\n', 'needs 40 more\n'], say: 'With 40 marks it says "needs 0 more". 40 is a pass already. Look at the question.' },
        { id: 'minus', out: ['pass\n', 'needs -5 more\n', 'pass\n', 'needs -40 more\n'], say: 'The number comes out below 0. Look at the order of the subtraction.' },
        { id: 'both', out: ['pass\nneeds -32 more\n', 'needs 5 more\n', 'pass\nneeds 0 more\n', 'needs 40 more\n'], say: 'It says "needs ... more" after a pass too. Which word makes a line run only on a no?' },
      ],
    },
    { t: 'bridge', id: 'if', rows: [{ id: 'question', name: 'The question' }, { id: 'block', name: 'The block' }, { id: 'what', name: 'A number as the question' }] },
    { t: 'check', ids: ['pi-if-run', 'pi-if-both', 'pi-if-twice'] },
    {
      t: 'deeper',
      title: 'The missing braces that broke the lock',
      blocks: [
        {
          t: 'md',
          md: `In 2014 Apple's code for checking secure websites had one line written twice under an if without braces. The second copy looked as if it belonged to the if. It did not: it always ran and skipped the last check, so a fake site could pass as a real one. It is known as "goto fail" (CVE-2014-1266).

Go and Rust make the braces compulsory, and in Python the indentation itself is the rule, so this can't happen there.

**Sources.** Kernighan and Ritchie, *The C Programming Language*, §3.2. Lutz, *Learning Python*, ch. 12. The Go specification, "If statements". The Rust Reference, "if expressions".`,
        },
      ],
    },
  ],
}

const chains: Page = {
  id: 'chains',
  title: 'Chains of conditions',
  summary: 'Ask from the top, stop at the first yes.',
  blocks: [
    {
      t: 'start',
      title: 'More than two ways',
      scene: 'A bus has four fares: under 5 free, under 18 half, under 60 full, and then half again. One passenger pays one fare.',
      before: 'You could write four questions, one under the other, each with its own `if`.',
      trouble: 'A child of 3 is under 5, under 18 and under 60 as well. The machine would ask for three fares.',
      idea: 'Hang the questions together. Ask from the top, and stop at the **first yes**. The rest is skipped.',
      like: [
        ['steps', 'Going down step by step', 'the **chain** of questions'],
        ['tick', 'The first one that fits', 'its block runs, and only that one'],
        ['bin', 'Nothing fitted', 'the last `else`'],
      ],
    },
    { t: 'viz', algo: 'pl-if-story-fares', caption: 'Read the board as you would at the bus stop. Try 3, then 70.' },
    {
      t: 'reason',
      steps: [
        ['How do I read the fares on the board?', 'From the top. I stop at the first line that fits me.'],
        ['Why don’t I read on?', 'Because I pay one fare. The line below might fit too: a child of 3 is also under 18.'],
        ['What do I know when I reach the third line?', 'That the first two said no. So I am at least 18, and nobody has to say it.'],
        ['May I mix the lines?', 'No. With “under 60” at the top, every child would stop there and pay in full.'],
        ['And if no line fits?', 'Then the last one takes me, the one without a question.'],
        ['How is that written?', 'As a **chain**: `if`, then more questions tied on with else, and a last `else`.'],
      ],
    },
    { t: 'viz', algo: 'pl-if-ladder', caption: 'The first yes wins. Try 95, 40 and 12.' },
    { t: 'syntax', id: 'chain', title: 'One more question' },
    {
      t: 'recipe',
      title: 'How to order the questions',
      steps: [
        ['List all the cases, from one end to the other.', 'In order, a gap or a double shows at once.'],
        ['Put the narrowest question first.', 'An easy question at the top catches everyone, and the ones below are never reached.'],
        ['Use what you know already.', 'After a no to “under 5”, the next question need not say “5 or more”.'],
        ['End with `else`.', 'It catches whatever you didn’t think of.'],
      ],
    },
    {
      t: 'worked',
      title: 'The same chain with 40',
      goal: 'Go down until the first yes.',
      algo: 'pl-if-ladder',
      input: { marks: '40' },
    },
    {
      t: 'lab',
      id: 'order',
      title: 'The easiest question first',
      ask: { q: 'marks is 82. What does it print?', options: ['`B`', '`D`', '`D`, then `C`, then `B`', '`F`'], answer: 1, miss: ['82 is above 75, but that question is never reached.', '', 'One yes ends the chain. The rest is skipped.', '`F` needs a no from every question.'], why: 'The first yes wins, and 82 is at least 40. The questions below are never asked: start with the hardest one.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Shirt sizes',
          ask: 'Under 90 cm is S, under 100 is M, under 110 is L, otherwise XL. What size is 100?',
          work: ['Under 90? No.', 'Under 100? No, 100 is not under 100.', 'Under 110? Yes.'],
          answer: 'L. The edge belongs to the next step down, because every question says “under”.',
        },
        {
          title: 'All the way down',
          ask: 'How many questions does the chain ask for 12 marks?',
          algo: 'pl-if-ladder',
          input: { marks: '12' },
          answer: 'All of them, and each says no. Then the last `else` gives the grade.',
        },
        {
          title: 'A line nobody reaches',
          ask: 'A chain asks: above 0? above 100? otherwise. For which number does the second line run?',
          work: ['A number above 100 is above 0 as well.', 'So it stops at the first line.', 'A number that gets past it is 0 or less, and not above 100.'],
          answer: 'For none. Turn the two around: the narrow question goes first.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Grades, fares, taxes', 'Each value falls into exactly one step of a scale.'],
        ['Messages by the hour', 'Good morning, good afternoon, good evening.'],
      ],
      avoid: [
        'You compare one value with single fixed values, such as 1, 2 and 3. The next page has a clearer form.',
      ],
    },
    { t: 'breakit', id: 'separate', title: 'One mark, one grade', say: 'marks is 82, so it should print B and nothing else.' },
    {
      t: 'recap',
      mistakes: [
        ['Two steps that leave a hole: above 60, and below 60.', 'Exactly 60 gets no answer, or the wrong one.', 'Use one number as the edge, and put it in one of the two.'],
        ['Leaving out the last `else`.', 'An odd value does nothing, without a word.', 'End with an else, even if it only says “not possible”.'],
      ],
      points: [
        'Asked from the top, the first yes wins.',
        'One block runs, at most.',
        'The order of the questions matters.',
        'The last else takes the rest.',
      ],
    },
    { t: 'arrange', id: 'grades', title: 'Grades in order', goal: 'Print `B` from 75 up, `D` from 40 up, and `F` below that.', stdin: '40\n' },
    {
      t: 'make',
      id: 'fare',
      title: 'Bus fare',
      task: 'The input is an age. Print the fare: under 5 is `0`, under 18 is `10`, under 60 is `20`, and 60 or more is `10`.',
      tests: [
        { input: '3\n', output: '0\n' },
        { input: '5\n', output: '10\n' },
        { input: '17\n', output: '10\n' },
        { input: '18\n', output: '20\n' },
        { input: '60\n', output: '10\n' },
      ],
      hints: ['The starter knows two cases. There are four.', 'Put the new questions between the first block and the else.', 'After "under 5" said no, "under 18" already means 5 to 17.'],
      slips: [
        { id: 'order', out: ['20\n', '20\n', '20\n', '20\n', '10\n'], say: 'A child pays 20: "under 60" is asked first, and a child is under 60 too. Which question should come first?' },
        { id: 'apart', out: ['0\n10\n20\n', '10\n20\n', '10\n20\n', '20\n', '10\n'], say: 'It prints more than one fare. Separate ifs are all asked. How do you ask only after a no?' },
      ],
    },
    { t: 'bridge', id: 'chain', rows: [{ id: 'next', name: 'The next question' }, { id: 'last', name: 'The last resort' }] },
    { t: 'check', ids: ['pi-chain-first', 'pi-chain-order', 'pi-chain-dead'] },
    {
      t: 'deeper',
      title: 'No gaps, no surprises',
      blocks: [
        {
          t: 'md',
          md: `**Let the ranges touch.** After "at least 90" said no, "at least 75" already means 75 to 89. Writing both ends again is one more place to make a mistake.

**End with an else.** Without it, a value nobody thought of passes through in silence. Java and Rust go further: they refuse a variable that some path leaves without a value.

**Sources.** King, *C Programming: A Modern Approach*, §5.2. The Go specification, "If statements". Java Language Specification, ch. 16, "Definite Assignment".`,
        },
      ],
    },
  ],
}

const switchMatch: Page = {
  id: 'switch',
  title: 'switch and match',
  summary: 'One value, many cases: run the one that fits.',
  blocks: [
    {
      t: 'start',
      title: 'One value, a list of cases',
      scene: 'Someone types a day as a number, 1 to 7. For 6 and 7 the sign says weekend, for the others weekday. And if they type 9?',
      before: 'You could write a chain: is it 1, is it 2, is it 3, and so on.',
      trouble: 'The same name stands in every question, and one typing mistake among seven lines is hard to see.',
      idea: 'Name the value **once**. Under it, list the cases, and what to do in each.',
      like: [
        ['inbox', 'Shelves with numbers on them', 'the **cases**'],
        ['letters', 'A letter goes on the shelf with its number', 'the **value** you look at'],
        ['archive', '“All others”', { any: '`default`', python: '`_`, the last case', rust: '`_`, the last case' }],
      ],
    },
    { t: 'viz', algo: 'pl-if-story-shelves', caption: 'One card, one shelf. The number on the card says which.' },
    {
      t: 'reason',
      steps: [
        ['What do I do with a card that says 6?', 'It goes on shelf 6, and on no other. One number, one place.'],
        ['Why does that work here, and not with the bus fares?', 'Because the cards have a few exact values. “Under 18” is not a place where I could put a shelf.'],
        ['Do I need seven shelves for two signs?', 'I need the numbers, but some can share. 6 and 7 get the same sign.'],
        ['What do I do with a 9?', 'There is no such shelf. So I put a box beside them, for everything that fits nowhere.'],
        ['Does the program look at the other cases too?', { any: 'It tries them from the top, and the first that fits wins. What you save is writing the same question seven times.', c: 'No. It goes straight to the case with that number, however long the list is.', cpp: 'No. It goes straight to the case with that number, however long the list is.', java: 'No. It goes straight to the case with that number, however long the list is.' }],
        ['What is this called in a program?', { any: 'A **switch**: one value, a list of **cases**, and a **default** for the rest.', python: 'A **match**: one value, a list of **cases**, and `_` for the rest.', rust: 'A **match**: one value, a list of **cases**, and `_` for the rest.' }],
      ],
    },
    { t: 'viz', algo: 'pl-if-jump', caption: 'Watch how it finds its case. Try 1, 2 and 5.' },
    { t: 'syntax', id: 'case', title: 'One case' },
    {
      t: 'recipe',
      title: 'How to write one',
      steps: [
        ['Write the value you want to look at.', 'It is worked out once, at the top.'],
        ['Write a case for each value that matters.', 'Values with the same work share one case.'],
        [{ any: 'End each case.', java: 'Use the arrow `->`.', python: 'Move its lines to the right.', go: 'Write its lines under it.', rust: 'Write the work after `=>`.' }, { c: 'Without `break` the program runs on into the next case.', cpp: 'Without `break` the program runs on into the next case.', js: 'Without `break` the program runs on into the next case.', java: 'With it a case never runs on into the next one.', python: 'A case never runs on into the next one.', go: 'A case never runs on into the next one.', rust: 'A case never runs on into the next one.' }],
        ['Add a case for all the rest.', { any: 'Someone will type a 9.', rust: 'Someone will type a 9, and the compiler won’t let you forget it.' }],
      ],
    },
    {
      t: 'worked',
      title: 'The same cases with 5',
      goal: 'None of the first cases fits.',
      algo: 'pl-if-jump',
      input: { place: '5' },
    },
    {
      t: 'lab',
      id: 'days',
      title: 'Two days, one block',
      ask: { q: 'day is 6. What does it print?', options: ['`weekend`', '`weekday`', '`weekend`, then `weekday`', 'nothing at all'], answer: 0, miss: ['', '6 is on the list, so the case for the rest is not used.', 'Only one block runs.', '6 is on the list, so its block runs.'], why: '6 and 7 share one block, and only that block runs.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Switch or chain?',
          ask: 'Which fits better: the colour of a traffic light, or the weight of a parcel?',
          work: ['The light has three exact values: red, yellow, green.', 'A weight can be anything: 1.2 kg, 1.25 kg.', 'It needs “up to 2 kg”, and that is a range.'],
          answer: 'The light gets cases, the parcel a chain of questions.',
        },
        {
          title: 'Straight to third place',
          ask: 'Which case runs for 3, and what happens to the others?',
          algo: 'pl-if-jump',
          input: { place: '3' },
          answer: 'Only the case for 3. The others are not run, before it or behind it.',
        },
        {
          title: 'Keys of a game',
          ask: 'W goes up, S goes down, and any other key does nothing. How many cases do you write, and what about w?',
          work: ['One for W, one for S, one for all the rest.', 'w is another character than W, so it lands with the rest.', 'Let W and w share a case, and S and s too.'],
          answer: 'Three. A case fits only when the value is exactly the same.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Menus', 'The user types 1, 2 or 3, and each number starts something else.'],
        ['Commands', 'In a game, `n` goes north and `s` goes south.'],
      ],
      avoid: [
        { any: 'Ranges such as 60 to 74. A chain with `<` or `>=` says that more simply.', rust: 'A single yes-or-no question. An `if` says that more simply.' },
      ],
    },
    { t: 'breakit', id: 'stop', title: 'The case that fits', say: { any: 'place is 2. It should print `silver`, and nothing else.', python: 'day is 6. It should print `weekend`.', go: 'day is 6. It should print `weekend`, and then `done`.' } },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out the case for the rest.', { any: 'For 9 nothing is printed, and nobody knows why.', rust: 'The compiler refuses, and names what is missing.' }, 'Say something for values you don’t expect.'],
        ['Repeating the same lines for 6 and for 7.', 'Later only one of them is changed.', 'Give both values to one case.'],
      ],
      points: [
        'One value, compared with fixed cases.',
        'Several values can share a case.',
        { any: '`break` ends a case.', java: 'The arrow ends a case by itself.', python: 'A case ends by itself.', go: 'A case ends by itself.', rust: 'A case ends by itself.' },
        'The last case takes the rest.',
      ],
    },
    {
      t: 'make',
      id: 'days',
      title: 'What kind of day?',
      task: 'The input is a day number. Print `weekday` for 1 to 5, `weekend` for 6 and 7, and `no such day` for anything else.',
      tests: [
        { input: '3\n', output: 'weekday\n' },
        { input: '6\n', output: 'weekend\n' },
        { input: '7\n', output: 'weekend\n' },
        { input: '9\n', output: 'no such day\n' },
        { input: '0\n', output: 'no such day\n' },
      ],
      hints: ['The starter sends 6 and 9 to the same place.', 'The last case should be for days that do not exist, so weekdays need a case of their own.', 'One case can hold 1 to 5 together, and another 6 and 7.'],
      slips: [
        { id: 'six', out: ['weekday\n', 'weekday\n', 'weekend\n', 'no such day\n', 'no such day\n'], say: 'Day 6 came out as a weekday. Which day does it belong with?' },
        { id: 'below', out: ['weekday\n', 'weekend\n', 'weekend\n', 'no such day\n', 'weekday\n'], say: 'Day 0 came out as a weekday. A question like "below 6" has no lower end.' },
      ],
    },
    { t: 'bridge', id: 'switch', rows: [{ id: 'word', name: 'The first line' }, { id: 'many', name: 'Two values, one case' }, { id: 'end', name: 'Where a case ends' }, { id: 'other', name: 'Every other value' }] },
    { t: 'check', ids: ['pi-sw-when', 'pi-sw-other', 'pi-sw-range'] },
    {
      t: 'deeper',
      title: 'Running on, on purpose',
      blocks: [
        {
          t: 'md',
          md: `In C, C++ and JavaScript a case runs on until a break. It lets several cases share a block, and it is also a well-known source of bugs. C++ can mark it as meant with \`[[fallthrough]];\`, and Go has the word \`fallthrough\` for the rare time you want it.

**Jump or ask?** C, C++ and Java go straight to the case. JavaScript, Go, Python and Rust try the cases from the top, and the first that fits wins. With plain numbers you never notice.

Newer designs dropped the running on: Java's arrow cases, Python's match (3.10) and Rust's match never run on. Java's older form, \`case 1:\` with a colon, still does. Python and Rust can also match shapes, not only values.

**Sources.** Van der Linden, *Expert C Programming*, ch. 2. Java Language Specification, §14.11. PEP 636, "Structural Pattern Matching: Tutorial". The Go specification, "Switch statements".`,
        },
      ],
    },
  ],
}

const ternary: Page = {
  id: 'ternary',
  title: 'Choosing a value',
  summary: 'Two values, one question, one line.',
  blocks: [
    {
      t: 'start',
      title: 'A choice in one line',
      scene: '“1 items in your cart.” The number is right, and the shop still looks careless. One item, two items: one small word depends on the number.',
      before: 'You could write a whole if, with a block for each word.',
      trouble: 'Four or five lines for one letter. And the name `word` stands there twice.',
      idea: { any: 'Ask the question **inside** the line. A yes gives one value, a no gives the other.', go: 'Go has no short form. Start with the usual value, and change it in an **if** when needed.' },
      like: [
        ['question', '“Exactly one?”', 'the **question**'],
        ['split', '“item” or “items”', 'the **two values**'],
        ['tag', 'The word on the label', { any: 'the **result**, one of the two', go: 'the variable `word`' }],
      ],
    },
    { t: 'viz', algo: 'pl-if-story-cart', caption: 'One question picks one word. Try 0: what do you say for none?' },
    {
      t: 'reason',
      steps: [
        ['What changes in the sentence?', 'The number, and one word: “item” or “items”. The rest is always the same.'],
        ['What decides the word?', 'One question: is it exactly 1? Not “more than one?”, because 0 also says “items”.'],
        ['Do I need two different actions?', 'No. I do the same thing in both cases: I say the sentence. Only a **value** is different.'],
        ['Then do I need two blocks?', { any: 'Not really. The question could stand right in the place where the word belongs.', go: 'One is enough. I begin with “items”, and change it when there is exactly one.' }],
        ['Is there a form for that?', { any: 'Yes, the **conditional expression**. With `? :` it is also called the **ternary**, because it has three parts.', python: 'Yes, the **conditional expression**: value, `if`, question, `else`, other value. Three parts, so people also say **ternary**.', rust: 'Yes. In Rust an `if` with an `else` is itself a value. Other languages have a sign for it, the **ternary**.', go: 'Many languages have one, the **ternary**. Go leaves it out on purpose: one way to write a choice is enough.' }],
      ],
    },
    { t: 'viz', algo: 'pl-if-choose', caption: 'Watch the line shrink to one value. Try a at 20.' },
    { t: 'syntax', id: 'choose', title: 'Item or items?' },
    {
      t: 'recipe',
      title: 'How to choose between two values',
      steps: [
        ['Write the question.', 'It decides between two values, not between two pieces of work.'],
        [{ any: 'Write the value for a yes, then the value for a no.', python: 'Write the value for a yes before the question, and the value for a no after `else`.', go: 'Store the usual value first.' }, { any: 'Both are needed: there must be a value in any case.', go: 'Then there is a value in any case.' }],
        [{ any: 'Store or print the result.', go: 'Change it in an `if` for the other case.' }, { any: 'The whole thing is one value, so it stands wherever a value may stand.', go: 'One `if` without an `else` is enough.' }],
        ['Read the line aloud.', 'If you have to breathe in between, write a normal if.'],
      ],
    },
    {
      t: 'worked',
      title: 'Now a is the bigger one',
      goal: 'The same question with 20 and 12.',
      algo: 'pl-if-choose',
      input: { a: '20' },
    },
    {
      t: 'lab',
      id: 'plural',
      title: 'None of them',
      ask: { q: 'count is 0. What does it print?', options: ['`0 item`', '`1 item`', '`0 items`', '`items`'], answer: 2, miss: ['`item` is for exactly 1. 0 is not 1.', 'Nothing changes count.', '', 'The number is printed as well.'], why: 'The question is "is it exactly 1?". 0 is not, so the second value is chosen.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Morning or evening',
          ask: 'A greeting says “Good morning” before 12, otherwise “Good evening”. What is the question, and what are the two values?',
          work: ['The question: `hour < 12`.', 'The value for a yes: `morning`. For a no: `evening`.', '“Good” is the same in both, so it stays outside.'],
          answer: 'Only the last word is chosen. The smaller the part that is chosen, the easier the line is to read.',
        },
        {
          title: 'The same number twice',
          ask: 'a is 12 and b is 12. Which one is taken as the larger?',
          algo: 'pl-if-choose',
          input: { a: '12', b: '12' },
          answer: 'The result is 12 either way. When both are equal it doesn’t matter which one you take.',
        },
        {
          title: 'Is this a choice of values?',
          ask: '“If the door is open, close it and ring the bell, otherwise go home.” Would you write that as one value?',
          work: ['On a yes there are two things to do.', 'Nothing here is a value to store or to print.'],
          answer: 'No. This is work, so write an if with two blocks.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['One word in a message', 'item or items, open or closed, am or pm.'],
        ['The bigger or the smaller of two', 'One question, one value.'],
      ],
      avoid: [
        'The two sides do something, such as printing or saving. That is work, and it belongs in a normal if.',
      ],
    },
    { t: 'breakit', id: 'half', title: 'A single item', say: 'It should print `1 item`.' },
    {
      t: 'recap',
      mistakes: [
        ['Putting one choice inside another.', { any: 'It runs, but nobody can read it without a pencil.', go: 'Two ifs change the same name, and the later one wins.' }, 'Write a chain with if and else.'],
        ['Choosing between true and false.', '“If the age is 18 or more, then true, otherwise false” says it twice.', 'The question already is the value: `age >= 18`.'],
      ],
      points: [
        { any: 'A question, a value for yes, a value for no.', go: 'The usual value first, then an if that changes it.' },
        'The result is one value.',
        'For values, not for work.',
        { any: 'One choice in a line, not two.', go: 'For more than two values, write a chain.' },
      ],
    },
    {
      t: 'make',
      id: 'bigger',
      title: 'The bigger one',
      task: 'The input is two numbers. Print the bigger one.',
      tests: [
        { input: '7 12\n', output: '12\n' },
        { input: '12 7\n', output: '12\n' },
        { input: '5 5\n', output: '5\n' },
        { input: '-3 -8\n', output: '-3\n' },
      ],
      hints: ['The starter always takes a. When is that wrong?', 'Ask whether a is above b.', 'On a yes take a, otherwise take b.'],
      slips: [
        { id: 'smaller', out: ['7\n', '7\n', '5\n', '-8\n'], say: 'That is the smaller one. When your question says yes, which of the two do you take?' },
        { id: 'zero', out: ['7\n', '12\n', '5\n', '-8\n'], say: 'You get a whenever a is above 0. Which two numbers should be compared?' },
        { id: 'tie', out: ['12\n', '12\n', '', '-3\n'], say: '5 and 5 print nothing: neither is above the other. What should happen when the answer is no?' },
      ],
    },
    { t: 'bridge', id: 'choose', rows: [{ id: 'pick', name: 'Pick a value' }] },
    { t: 'check', ids: ['pi-tern-value', 'pi-tern-fit', 'pi-tern-same'] },
    {
      t: 'deeper',
      title: 'Only one side is worked out',
      blocks: [
        {
          t: 'md',
          md: `The value that isn't picked is never worked out. So "0 if count is 0, otherwise total divided by count" is a safe average.

In C, C++ and Java the two values are brought to one type first: \`true ? 1 : 2.0\` prints \`1.0\` in Java. Rust insists that both already have the same type.

One choice in a line reads well. Two or more read better as a chain. Go left the short form out for that reason.

**Sources.** Java Language Specification, §15.25. The Go FAQ, "Why does Go not have the ?: operator?". Slatkin, *Effective Python*, on conditional expressions. The Rust Reference, "if expressions".`,
        },
      ],
    },
  ],
}

const clearBranches: Page = {
  id: 'clear-branches',
  title: 'Ifs inside ifs',
  summary: 'A question behind a question.',
  blocks: [
    {
      t: 'start',
      title: 'A question behind a question',
      scene: 'At the cinema door: Do you have a ticket? If not, go to the desk. If you do: are you 18? Nobody asks your age before the ticket.',
      before: 'You could ask both at once: ticket and 18?',
      trouble: 'On a no you don’t know which one it was. A child with a ticket is told to buy one.',
      idea: 'Put the second question **inside** the first. It is asked only where it matters, and every way out gets its own message.',
      like: [
        ['ticket', '“Your ticket, please”', 'the **outer** question'],
        ['id', '“Are you 18?”', 'the **inner** question'],
        ['door', 'Three ways it can end', 'three **messages**'],
      ],
    },
    { t: 'viz', algo: 'pl-if-story-cinema', caption: 'Three people, three endings. Give Ravi a ticket and see what he is asked next.' },
    {
      t: 'reason',
      steps: [
        ['What is the first thing the doorman wants to see?', 'The ticket. Without it nothing else matters today.'],
        ['When does he ask for the age?', 'Only after a ticket. So the second question lives behind the yes of the first.'],
        ['Why not ask both at once?', 'Then a no would be only a no. The visitor wants to know what to do: buy a ticket, or come back in some years.'],
        ['How many ways out are there?', 'No ticket. A ticket but too young. A ticket and old enough. Three, each with its own sentence.'],
        ['How does that look in a program?', 'An `if` inside the block of another: a **nested** if.'],
      ],
    },
    { t: 'viz', algo: 'pl-if-nested', caption: 'Three endings, one path. Try ticket 0, then age 18.' },
    { t: 'syntax', id: 'both', title: 'Two ifs in one' },
    {
      t: 'recipe',
      title: 'How to keep nested questions clear',
      steps: [
        ['Write down every way it can end.', 'Each needs a line of its own: here there are three.'],
        ['Ask first what must hold before anything else.', 'Without a ticket the age doesn’t matter.'],
        ['Put the next question inside.', 'It can lean on the answer you already have.'],
        ['Three deep? Turn it round, and deal with the no first.', 'The special cases are then done, and the rest stays flat.'],
      ],
    },
    {
      t: 'worked',
      title: 'A ticket, and old enough',
      goal: 'Now both answers are yes.',
      algo: 'pl-if-nested',
      input: { ticket: '1', age: '20' },
    },
    {
      t: 'lab',
      id: 'nested',
      title: 'At the door',
      ask: { q: 'There is a ticket, and age is 12. What does it print?', options: ['`come in`', '`too young`', '`buy a ticket`', '`too young`, then `buy a ticket`'], answer: 1, miss: ['The ticket is fine, but 12 is below 18.', '', 'That belongs to the outer question, and its answer was yes.', 'The two elses belong to different questions. Only one is reached.'], why: 'There is a ticket, so the outer else is out. Inside, 12 is not at least 18.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'No ticket, and old enough',
          ask: 'Somebody is 40 and has no ticket. Is the age looked at?',
          algo: 'pl-if-nested',
          input: { ticket: '0', age: '40' },
          answer: 'No. The outer question ends it, and the message is about the ticket.',
        },
        {
          title: 'Sending a message',
          ask: 'A phone sends a message only with a signal and with money on the card. How many different messages does the user need?',
          work: ['No signal: “no network”.', 'Signal, but no money: “please top up”.', 'Both: “sent”.'],
          answer: 'Three. If both failures said “not sent”, one “and” would do.',
        },
        {
          title: 'Turned round',
          ask: 'How can the cinema do it without a question inside a question?',
          work: ['No ticket? Say so, and finish with this person.', 'Whoever is still here has one. Under 18? Say so, and finish.', 'Whoever is still here may go in.'],
          answer: 'Deal with every no first and leave. The good case then stands at the end, with nothing around it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Signing in', 'Is there such a user? Only then compare the password.'],
        ['Taking out money', 'Is the PIN right? Only then look at the balance.'],
      ],
      avoid: [
        'Every no gets the same answer. Join the questions with “and”: one if is enough.',
      ],
    },
    { t: 'breakit', id: 'dangling', title: 'Turned away', say: 'Someone with a ticket is told to buy one.' },
    {
      t: 'recap',
      mistakes: [
        ['Putting an if inside an if with nothing else in it.', 'Two levels that say only one thing.', 'Join them with “and”.'],
        ['Testing each way out except one.', 'The one you left out goes wrong at the first customer.', 'Try one input for each message.'],
      ],
      points: [
        'The inner question is asked only after a yes outside.',
        'Each else belongs to one if.',
        'Same answer for every no? Join with “and”.',
        'One test for each way out.',
      ],
    },
    {
      t: 'make',
      id: 'door',
      title: 'The doorkeeper',
      task: 'The input is ticket (1 or 0) and age. Print `buy a ticket` without a ticket, `too young` under 18, otherwise `come in`.',
      tests: [
        { input: '1 20\n', output: 'come in\n' },
        { input: '1 12\n', output: 'too young\n' },
        { input: '0 30\n', output: 'buy a ticket\n' },
        { input: '0 12\n', output: 'buy a ticket\n' },
        { input: '1 18\n', output: 'come in\n' },
      ],
      hints: ['The starter tells a child with a ticket to buy one.', 'Ask about the ticket first. Ask about the age only when there is one.', 'Put a whole if and else inside the yes block of the first if.'],
      slips: [
        { id: 'age', out: ['come in\n', 'too young\n', 'buy a ticket\n', 'too young\n', 'come in\n'], say: 'A child without a ticket hears "too young". Which question has to come first?' },
        { id: 'edge', out: ['come in\n', 'too young\n', 'buy a ticket\n', 'buy a ticket\n', 'too young\n'], say: '18 is old enough: only under 18 is too young. Look at the age question.' },
      ],
    },
    { t: 'bridge', id: 'nested', rows: [{ id: 'flat', name: 'Both in one question' }, { id: 'belongs', name: 'Which if owns the else?' }] },
    { t: 'check', ids: ['pi-clear-flat', 'pi-clear-paths', 'pi-clear-return'] },
    {
      t: 'deeper',
      title: 'Keeping it flat',
      blocks: [
        {
          t: 'md',
          md: `Every level of nesting is one more thing to hold in your head. Two ways out:

- **Join the questions** with and, when the inner if has no else.
- **Send the special cases away first**: no ticket, done; too young, done; and the normal case stands last, not indented at all. A chain does this, and so does leaving a function early, which Functions shows.

**Sources.** Kernighan and Ritchie, *The C Programming Language*, §3.2, on the else that belongs to the nearest if. Bodner, *Learning Go*, ch. 4. Slatkin, *Effective Python*.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [ifElse, chains, switchMatch, ternary, clearBranches]
