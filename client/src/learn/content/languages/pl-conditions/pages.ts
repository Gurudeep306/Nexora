import type { Page } from '@/learn/types'

/*
 * Booleans and conditions (docs/languages/PLAN.md §5): one idea a page. What
 * an id is in the reader's language is in in/<language>.ts.
 */

const booleans: Page = {
  id: 'booleans',
  title: 'True and false',
  summary: 'A question whose answer is a value.',
  blocks: [
    {
      t: 'opening',
      title: 'What this part is for',
      points: [
        ['list', 'What you can do already', 'Write lines that run from top to bottom, each one once.'],
        ['question', 'What is missing', 'A lift goes up **or** down. It stops at **every** floor that was pressed. No straight list of lines can say that.'],
        ['fork', 'Choosing', 'Run some lines only when an answer is yes.'],
        ['repeat', 'Repeating', 'Run the same lines again, for as long as an answer is yes.'],
      ],
      stops: [
        ['Booleans and conditions', 'You can ask a question that has a yes or a no.'],
        ['if, else and switch', 'You can do one thing or another, depending on the answer.'],
        ['Loops', 'You can do the same work again, and know when it ends.'],
        ['Nested loops and patterns', 'You can put one loop in another, for rows and columns.'],
      ],
    },
    {
      t: 'start',
      title: 'Why a program keeps a yes or a no',
      scene: 'A student has 72 marks. The report card, the message to the parents and the prize list all need to know: did they pass?',
      before: 'You could ask “at least 40?” again in all three places.',
      trouble: 'One day the pass mark becomes 45. You change two places, forget the third, and the message contradicts the report card.',
      idea: 'Ask the question **once** and keep the answer under a name. The answer is a value like any other: true or false.',
      like: [
        ['question', '“At least 40?”', 'the **condition** `marks >= 40`'],
        ['tick', 'A tick in the box “passed”', 'the value **true**'],
        ['box', 'The empty box', 'the value **false**'],
      ],
      but: 'A tick can be rubbed out when the marks change. The stored answer stays as it was, until you ask again.',
      terms: [
        ['Condition', 'A question whose answer is only true or false.'],
        ['Boolean', 'The type of such an answer. It has two values.'],
      ],
    },
    { t: 'viz', algo: 'pl-cond-story-report', caption: 'One look at the marks, one tick, three readers. Try 39, then 40.' },
    {
      t: 'reason',
      steps: [
        ['How many of them need the marks themselves?', 'None. The report card, the message and the prize list only need to know: enough, or not.'],
        ['Who should work that out?', 'One of them, once. If three people check, they can disagree.'],
        ['What do I write down, then?', 'Not 72. I write the answer: a tick, or no tick.'],
        ['How many different answers can there be?', 'Two. “A little” or “perhaps” can’t come out of “at least 40?”.'],
        ['Can a program keep something that is only yes or no?', 'Yes. It is a type of its own with two values, true and false: a **boolean**. The question is a **condition**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cond-question', caption: 'Ask a question, keep the answer. Try 39 and 40.' },
    { t: 'syntax', id: 'store', title: 'Keep an answer' },
    {
      t: 'recipe',
      title: 'How to keep an answer',
      steps: [
        ['Say it as a yes-or-no question.', '“How good?” has many answers. “At least 40?” has two.'],
        ['Write the question with a comparison.', 'The computer works it out to true or false.'],
        ['Store it under a name that sounds like the answer.', '`passed` reads well later: if passed.'],
        ['Ask again when the value behind it changes.', 'What you stored is the answer of that moment.'],
      ],
    },
    {
      t: 'lab',
      id: 'store',
      title: 'Two questions about 72',
      ask: { q: 'What does it print?', options: ['`false`, then `true`', '`true`, then `false`', '`1`, then `0`', '`72`, then `72`'], answer: 1, miss: ['It is the other way round: 72 >= 40 is a yes.', '', 'That is how C prints them. Here they come out as words.', 'A comparison gives an answer, not the number.'], why: '72 is at least 40 but not above 90.' },
    },
    {
      t: 'worked',
      title: 'One number, two answers',
      goal: 'Two questions about the same 72 marks.',
      lab: 'store',
      rows: [
        { do: '72 marks are stored.', now: { marks: '72' } },
        { do: 'Is 72 at least 40? Yes. `passed` keeps that answer.', now: { marks: '72' } },
        { do: 'Is 72 above 90? No. `topper` keeps that one.', now: { marks: '72' } },
        { do: 'Print `passed`.', now: { marks: '72' }, out: { any: 'true', python: 'True', c: '1' } },
        { do: 'Print `topper`.', now: { marks: '72' }, out: { any: 'false', python: 'False', c: '0' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which are yes-or-no questions?',
          ask: 'Three questions about a phone: how full is the battery? Is it charging? Is the battery below 20 percent?',
          work: ['“How full” is answered with a number.', '“Is it charging” has two answers.', '“Below 20” has two as well, although it looks at a number.'],
          answer: 'The second and the third. A number goes in, and a yes or a no comes out.',
        },
        {
          title: 'Exactly on the pass mark',
          ask: 'A student has 40 marks. What is kept, a yes or a no?',
          algo: 'pl-cond-question',
          input: { marks: '40' },
          answer: 'Yes. “At least 40” takes 40 in.',
        },
        {
          title: 'The answer gets old',
          ask: 'You stored `is_open` at 9 in the morning. At night you read it again. Is the shop open?',
          work: ['The stored value is still yes.', 'It was true at 9. Nobody has asked since.'],
          answer: 'You can’t tell. A stored answer belongs to its moment, so ask again.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Settings', 'Dark mode, sound, notifications: each switch on a phone is a yes or a no that is kept.'],
        ['Checks that several places need', 'Signed in? Paid? Ask once, and use the name everywhere.'],
      ],
      avoid: [
        'There are more than two answers: won, lost or drawn. Two yes-or-no values for that can contradict each other.',
      ],
    },
    { t: 'breakit', id: 'spelling', title: 'Did they pass?', say: 'It should print that the answer is yes.' },
    {
      t: 'recap',
      mistakes: [
        ['Storing the answer too early.', 'The marks go up to 45, and `passed` still says no.', 'Ask after the last change.'],
        ['Naming it so that no means yes: `not_failed`.', 'Every reader has to turn it round twice.', 'Name the good case: `passed`.'],
      ],
      points: [
        'A question gives a value: true or false.',
        'The value can be stored, printed and used later.',
        'It keeps the answer, not the question.',
        { any: 'The two values are `true` and `false`.', python: 'The two values are `True` and `False`, with capitals.', c: 'Printed with `%d`, true is 1 and false is 0.' },
      ],
    },
    { t: 'arrange', id: 'bonus', title: 'Five bonus marks', goal: 'Add 5 to the marks. Then print `yes` for 40 or more, otherwise `no`.', stdin: '35\n' },
    {
      t: 'make',
      id: 'pass',
      title: 'Did they pass?',
      task: 'The input is the marks, 0 to 100. Print `yes` for 40 or more, otherwise `no`. The part that picks between the two words is written for you; the next stop explains it.',
      tests: [
        { input: '72\n', output: 'yes\n' },
        { input: '40\n', output: 'yes\n' },
        { input: '39\n', output: 'no\n' },
        { input: '0\n', output: 'no\n' },
        { input: '100\n', output: 'yes\n' },
      ],
      hints: ['Only the line that sets passed has to change.', 'passed can hold the answer to a question about marks.', 'The question is: marks >= 40.'],
      slips: [
        { id: 'edge', out: ['yes\n', 'no\n', 'no\n', 'no\n', 'yes\n'], say: '40 itself should be a pass. Does your question let exactly 40 through?' },
        { id: 'reversed', out: ['no\n', 'no\n', 'yes\n', 'yes\n', 'no\n'], say: 'Every answer is the wrong way round. Your question asks who failed.' },
      ],
    },
    { t: 'bridge', id: 'store', rows: [{ id: 'name', name: 'Making the name' }, { id: 'prints', name: 'How true prints' }] },
    { t: 'check', ids: ['pc-bool-store', 'pc-bool-count', 'pc-bool-later'] },
    {
      t: 'deeper',
      title: 'Why it is called a boolean',
      blocks: [
        {
          t: 'md',
          md: `George Boole showed in 1847 that true and false can be calculated with, like numbers. The type carries his name.

Some languages still treat the answers as numbers. In C a comparison *is* the number 1 or 0. Python's True and False are a kind of whole number, so \`True + True\` is 2, which is handy for counting. Java, Go and Rust keep the two apart.

**Sources.** Kernighan and Ritchie, *The C Programming Language*, §2.6. Ramalho, *Fluent Python*, ch. 1. Java Language Specification, §4.2.5. The Python Language Reference, "Comparisons".`,
        },
      ],
    },
  ],
}

const comparison: Page = {
  id: 'comparison',
  title: 'Comparing values',
  summary: 'Six ways to compare, and the edges of a range.',
  blocks: [
    {
      t: 'start',
      title: 'Where exactly is the edge?',
      scene: 'A youth ticket is for ages 13 to 19. Someone turned 13 today, someone else turns 20 tomorrow. Who gets it?',
      before: 'You could write “older than 13 and younger than 19”, as people say it.',
      trouble: 'Then the 13-year-old and the 19-year-old pay the full price. The sentence sounds right, and both edges are wrong.',
      idea: 'A comparison says **exactly** whether the edge belongs to it: `>` leaves it out, `>=` takes it in.',
      like: [
        ['ruler', 'Ages in a row', 'the **numbers** you compare'],
        ['gauge', 'From 13, and up to 19', '**two** questions, one for each end'],
        ['pin', 'Exactly 13 today', 'the **edge**: in or out?'],
      ],
    },
    { t: 'viz', algo: 'pl-cond-story-tickets', caption: 'Five people, two edges. Change the ages and stand somebody on an edge.' },
    {
      t: 'reason',
      steps: [
        ['What does “13 to 19” mean at the counter?', 'Everybody who is 13, 14 and so on, up to 19. Those two are in as well.'],
        ['Can one question check that?', 'No. “13 or more” lets a man of 60 in. “19 or less” lets a baby in.'],
        ['So how many do I need?', 'One for each end. Only when both say yes is it a youth ticket.'],
        ['Where could I go wrong?', 'Only at 13 and at 19. In the middle, any way of saying it gives the right answer.'],
        ['How do I say that the edge is in?', 'With “or equal”. These signs are **comparisons**: `<` and `>` leave the edge out, `<=` and `>=` take it in.'],
      ],
    },
    { t: 'viz', algo: 'pl-cond-range', caption: 'A range has two ends, so it takes two questions. Try 2, 3 and 8.' },
    { t: 'syntax', id: 'six', title: 'Six questions about two values' },
    { t: 'syntax', id: 'range', title: 'From 3 to 7' },
    {
      t: 'recipe',
      title: 'How to write a range',
      steps: [
        ['Name the lowest value that still counts.', 'That gives the first question: `x >= 13`.'],
        ['Name the highest value that still counts.', 'That gives the second question: `x <= 19`.'],
        ['Join them with “and”.', 'A value has to pass both.'],
        ['Try the edges and their neighbours: 12, 13, 19 and 20.', 'Mistakes sit at the edges, hardly ever in the middle.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another number, step by step',
      goal: 'Is 8 from 3 to 7?',
      algo: 'pl-cond-range',
      input: { x: '8' },
    },
    {
      t: 'lab',
      id: 'edges',
      title: 'Standing on the edge',
      ask: { q: 'x is 10. What do the three lines print?', options: ['`true`, then `true`, then `false`', '`false`, then `true`, then `true`', '`false`, then `true`, then `false`', '`false`, then `false`, then `true`'], answer: 2, miss: ['10 is not below 10. It stands right on the edge.', '`!=` asks whether they differ, and 10 is 10.', '', '`<=` includes the edge itself.'], why: '10 is not below 10, but it is "below or equal". And it is not different from 10.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three ways to say it',
          ask: 'Which sign fits: “at most 5 bags”, “under 5 bags”, “more than 5 bags”?',
          work: ['At most 5: 5 is still allowed, so `<=`.', 'Under 5: 5 is too many, so `<`.', 'More than 5: 5 is not enough, so `>`.'],
          answer: '`<=`, `<` and `>`. Ask each time: is 5 itself in?',
        },
        {
          title: 'Standing on the first edge',
          ask: 'The range goes from 3 to 7, and x is 3. In or out?',
          algo: 'pl-cond-range',
          input: { x: '3' },
          answer: 'In. The first question says “3 or more”, and 3 is exactly that.',
        },
        {
          title: 'Too hot or too cold',
          ask: 'A fridge should have 2 to 6 degrees. When does the alarm ring?',
          work: ['Fine means: at least 2 and at most 6.', 'The alarm is the opposite: below 2, or above 6.', 'At 2 and at 6 it is silent.'],
          answer: 'At `t < 2` or `t > 6`. In the opposite the edges change sides, and “and” becomes “or”.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Limits', 'A bag up to 15 kilos, an age from 18, a password of at least 8 characters.'],
        ['Clean input', 'A month has to be from 1 to 12 before you work with it.'],
      ],
      avoid: [
        'Results with decimals, tested with “equal”. They may be a tiny bit off, so ask whether they are close.',
      ],
    },
    { t: 'breakit', id: 'assign', title: 'Is x equal to 5?', say: 'x is 3, so the answer should be no.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `=>` for “at least”.', { any: 'An error.', js: 'JavaScript takes it for the start of a function.' }, 'The equals sign comes last, as you say it: greater or equal.'],
        ['Taking “not above 10” for “below 10”.', '10 itself gets the wrong answer.', 'The opposite of `> 10` is `<= 10`.'],
      ],
      points: [
        '`<` and `>` leave the edge out, `<=` and `>=` take it in.',
        { any: '`==` asks, `=` stores.', js: '`===` asks, `=` stores.' },
        'A range needs two questions.',
        'Test the edges.',
      ],
    },
    { t: 'arrange', id: 'range', title: 'All teenagers?', goal: 'The input is the youngest and the oldest age in a group. Print `yes` when everyone is 13 to 19, both included.', stdin: '13 19\n' },
    {
      t: 'make',
      id: 'digits',
      title: 'Two digits',
      task: 'The input is a number, 0 or more. Print `yes` when it has exactly two digits, otherwise `no`.',
      tests: [
        { input: '42\n', output: 'yes\n' },
        { input: '10\n', output: 'yes\n' },
        { input: '99\n', output: 'yes\n' },
        { input: '9\n', output: 'no\n' },
        { input: '100\n', output: 'no\n' },
      ],
      hints: ['The starter only looks at the lower end. Try 100 in your head.', 'The smallest number with two digits is 10. What is the biggest?', 'Two questions joined: at least 10, and at most 99.'],
      slips: [
        { id: 'ends', out: ['yes\n', 'no\n', 'no\n', 'no\n', 'no\n'], say: '10 and 99 have two digits as well. Do your two questions let the ends in?' },
        { id: 'or', out: ['yes\n', 'yes\n', 'yes\n', 'yes\n', 'yes\n'], say: 'It says yes to every number. How many of your two questions have to be true?' },
      ],
    },
    { t: 'bridge', id: 'range', rows: [{ id: 'both', name: 'Both questions' }, { id: 'chain', name: 'Written as in maths' }, { id: 'equal', name: 'Are they equal?' }] },
    { t: 'check', ids: ['pc-cmp-edge', 'pc-cmp-opposite', 'pc-cmp-outside'] },
    {
      t: 'deeper',
      title: 'Equal text, and equal decimals',
      blocks: [
        {
          t: 'md',
          md: `**Text** is not always compared the way numbers are. C needs \`strcmp(a, b) == 0\` and Java needs \`a.equals(b)\`: there, \`==\` asks whether both are the *same piece* of text in memory. The other languages compare the letters.

**Decimals** are rarely exactly equal: \`0.1 + 0.2\` is a hair above \`0.3\`. Ask whether the difference is small instead.

**Sources.** Bloch, *Effective Java*, item 10. Bryant and O'Hallaron, *Computer Systems*, §2.4. cppreference, "Comparison operators". MDN, "Equality comparisons and sameness".`,
        },
      ],
    },
  ],
}

const logic: Page = {
  id: 'logic',
  title: 'And, or, not',
  summary: 'Small questions joined into bigger ones.',
  blocks: [
    {
      t: 'start',
      title: 'One answer from several questions',
      scene: 'Is 2100 a leap year? It divides by 4, so yes. But it is a century, so no. Unless it divides by 400. Three questions, one answer.',
      before: 'You could remember a list of leap years.',
      trouble: 'The list ends somewhere, and 1900 is easily put in by mistake. The rule is short, if you can join its parts.',
      idea: 'Join small yes-or-no questions with **and**, **or** and **not**. The result is again a single yes or no.',
      like: [
        ['key', 'Two locks on one door', '**and**: both must be open'],
        ['door', 'Two doors into one hall', '**or**: one is enough'],
        ['switch', '“Unless it is a century”', '**not**: the answer turned round'],
      ],
    },
    { t: 'viz', algo: 'pl-cond-story-years', caption: 'Four years, one rule. Put in the year you were born.' },
    {
      t: 'reason',
      steps: [
        ['Can I say the rule in one breath?', 'Every fourth year. But not a century. But every fourth century again. Three small questions.'],
        ['Which one goes first?', '“Does it divide by 4?” If not, I am finished. The others only matter after a yes.'],
        ['What does the second one do?', 'It takes a yes away. So the sentence is “by 4, and **not** a century”.'],
        ['And the third?', 'It gives the yes back. It is another way in: “**or** by 400”.'],
        ['So what did I use to join them?', 'Three small words: **and**, **or**, **not**. They make one answer out of several, and are called **logical operators**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cond-leap', caption: 'Every fourth year is a leap year, but a century only every 400 years. Try 2000 and 2024.' },
    { t: 'syntax', id: 'logic', title: 'Free at the weekend, unless there is an exam' },
    {
      t: 'recipe',
      title: 'How to join questions',
      steps: [
        ['Write each small question on its own.', 'Small questions are easy to check.'],
        ['Must all of them be true? Use “and”.', 'One no makes the whole answer no.'],
        ['Is one enough? Use “or”.', 'One yes makes the whole answer yes. Two yeses are fine as well.'],
        ['Put brackets around what belongs together.', '“not” goes first, then “and”, then “or”. Few readers know that by heart.'],
      ],
    },
    {
      t: 'worked',
      title: 'The same rule, another year',
      goal: 'Is 2024 a leap year?',
      algo: 'pl-cond-leap',
      input: { y: '2024' },
    },
    {
      t: 'lab',
      id: 'not',
      title: 'What does not hold on to?',
      ask: { q: 'It is neither raining nor cold. What does it print?', options: ['`false`, then `true`', '`true`, then `true`', '`false`, then `false`', '`true`, then `false`'], answer: 0, miss: ['', 'Without brackets, `!` flips rain only. Then && still needs cold.', '`!` flips the whole answer in the second line, from false to true.', 'The two lines are the wrong way round.'], why: '! grabs only what touches it. Without brackets it flips rain alone; with them, the whole answer.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The third question at work',
          ask: 'Is 2000 a leap year? Follow the rule to its end.',
          algo: 'pl-cond-leap',
          input: { y: '2000' },
          answer: 'Yes. It is a century, but it divides by 400, and one yes on the side of the “or” is enough.',
        },
        {
          title: 'May I go out and play?',
          ask: '“You may go if your homework is done and it isn’t raining.” The homework is done, and it rains. May you?',
          work: ['Homework: yes.', 'Raining: yes, so “not raining” is no.', '“And” needs two yeses.'],
          answer: 'No. One no is enough to stop an “and”.',
        },
        {
          title: 'Tea or coffee?',
          ask: 'At breakfast you are asked “tea or coffee?”, and you want both. Does a program’s “or” allow that?',
          work: ['People often mean: one of them, not both.', 'For a program, “or” means: at least one.'],
          answer: 'Yes. Two yeses are a yes. If you mean “only one of them”, you have to say so.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Searching', '“Under 500 and in stock, or on order”: a shop’s filter joins questions like these.'],
        ['Calendars', 'The leap-year rule stands in every calendar program.'],
      ],
      avoid: [
        'Five or more questions in one line. Give the parts names of their own, and join the names.',
      ],
    },
    { t: 'breakit', id: 'either', title: 'Saturday or Sunday', say: 'Day 6 is Saturday and 7 is Sunday. Today is day 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Mixing “and” with “or” and leaving out the brackets.', 'A free day turns up in the middle of the exams.', '`(sat or sun) and not exam`: the brackets say what you mean.'],
        ['Turning round only half of it.', '“not (a and b)” is not the same as “not a and not b”.', 'When you turn it round, “and” becomes “or”.'],
      ],
      points: [
        'and: all of them. or: at least one. not: turned round.',
        'not goes before and, and before or.',
        'Every part is a full question.',
        'Brackets show what belongs together.',
      ],
    },
    {
      t: 'make',
      id: 'leap',
      title: 'Leap year',
      task: 'The input is a year. Print `yes` for a leap year, otherwise `no`: it divides by 4, except centuries, which must divide by 400.',
      tests: [
        { input: '2024\n', output: 'yes\n' },
        { input: '1900\n', output: 'no\n' },
        { input: '2000\n', output: 'yes\n' },
        { input: '2023\n', output: 'no\n' },
        { input: '2100\n', output: 'no\n' },
      ],
      hints: ['The starter says yes to 1900. Which question would stop it?', 'A century divides by 100. So: divides by 4 and does not divide by 100.', '2000 still has to pass: add "or divides by 400" around the pair.'],
      slips: [
        { id: 'four', out: ['yes\n', 'yes\n', 'yes\n', 'no\n', 'yes\n'], say: 'Right for most years, but 1900 was not a leap year. Centuries need a question of their own.' },
        { id: 'century', out: ['yes\n', 'no\n', 'no\n', 'no\n', 'no\n'], say: 'Now no century is a leap year, but 2000 was one. What is special about it?' },
      ],
    },
    { t: 'bridge', id: 'logic', rows: [{ id: 'and', name: 'And: both' }, { id: 'or', name: 'Or: at least one' }, { id: 'not', name: 'Not: the opposite' }] },
    { t: 'check', ids: ['pc-log-prec', 'pc-log-leap', 'pc-log-demorgan'] },
    {
      t: 'deeper',
      title: 'Turning a condition inside out',
      blocks: [
        { t: 'viz', algo: 'pl-cond-demorgan', caption: 'Moving a not inside brackets swaps and with or. Try law 2 as well.' },
        {
          t: 'md',
          md: `These are **De Morgan's laws**. "Not (from 3 to 7)" becomes "below 3 or above 7".

**What binds first:** and always goes before or, and both wait for the comparisons. Only not differs. In Python it waits for the comparison, so \`not x > 5\` flips the answer. In the other languages it goes first, so \`!x > 5\` asks about a flipped x. Java and Go refuse that; C, C++, JavaScript and Rust quietly answer something else. Write \`!(x > 5)\`. When and and or meet on one line, write the brackets anyway.

A single \`&\` or \`|\` is a different operator: it works on the bits of numbers and always runs both sides.

**Sources.** King, *C Programming: A Modern Approach*, §5.1. The Python Language Reference, "Operator precedence". The Go specification, "Logical operators". The Rust Reference, "Lazy boolean operators".`,
        },
      ],
    },
  ],
}

const shortCircuit: Page = {
  id: 'short-circuit',
  title: 'Short-circuiting',
  summary: 'The right side sometimes never runs.',
  blocks: [
    {
      t: 'start',
      title: 'The question that must not be asked',
      scene: 'Ten sweets for the children at the party: does each get at least two? First look whether any children came. With nobody there, sharing makes no sense.',
      before: 'You could work out the share first and look at the number of children afterwards.',
      trouble: { any: 'With 0 children the program divides by 0, and stops in the middle.', js: 'With 0 children JavaScript says Infinity, and “at least two” is suddenly true.', c: 'With 0 children the program divides by 0. In C and C++ anything may happen then, usually a crash.', cpp: 'With 0 children the program divides by 0. In C and C++ anything may happen then, usually a crash.' },
      idea: 'Ask the **safe** question first. When its answer settles everything, the computer doesn’t ask the second one at all.',
      like: [
        ['shield', '“Did anybody come?”', 'the **guard**, on the left'],
        ['calculator', 'Sharing the sweets', 'the right side: `10 / x`'],
        ['skip', 'Nobody came: no sharing', 'the right side is **never run**'],
      ],
      terms: [
        ['Guard', 'A question that makes the next one safe.'],
      ],
    },
    { t: 'viz', algo: 'pl-cond-story-party', caption: 'Nobody came, and nobody tried to share. Put 5 children and look again.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to know in the end?', 'Whether each child gets at least two sweets.'],
        ['When does that question make no sense?', 'When no child is there. Ten sweets shared among nobody has no answer.'],
        ['So what must I know before I share?', 'That somebody came. That question is always safe to ask.'],
        ['If nobody came, do I still need the second one?', 'No. “Somebody came **and** gets two” is a no already, whatever the second would say.'],
        ['Does the computer see that too?', 'Yes. It asks from left to right and stops when the answer is clear: **short-circuiting**. The safe question in front is a **guard**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cond-short', caption: 'With x at 0, the right side goes dark. Try 5 to wake it up.' },
    { t: 'syntax', id: 'guard', title: 'A guard and what it guards' },
    {
      t: 'recipe',
      title: 'How to write a guard',
      steps: [
        ['Ask what could go wrong on the right.', 'Dividing by 0, or reading something that isn’t there.'],
        ['Write the question that rules it out.', '`x != 0` is true only when dividing is safe.'],
        ['Put it on the left, joined with “and”.', 'The left side always runs first. A no there ends it.'],
        ['Try the bad value.', 'A guard on the wrong side looks right until 0 comes.'],
      ],
    },
    {
      t: 'worked',
      title: 'The same condition with 5',
      goal: 'Now the guard says yes.',
      algo: 'pl-cond-short',
      input: { x: '5' },
    },
    {
      t: 'lab',
      id: 'guard',
      title: 'Is it safe?',
      ask: { q: 'What happens when it runs?', options: ['`true`, then `still running`', '`false`, then `still running`', 'it crashes: division by zero'], answer: 1, miss: ['x is 0, so the first question already says no.', '', 'It would, with the sides swapped. The guard goes first.'], why: 'x != 0 is false, so && already knows the answer. The division never runs.' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Looking for a coat',
          ask: '“Is it warm, or do I have my coat?” It is warm. Do you still go and look for the coat?',
          work: ['With “or”, one yes is enough.', 'The first question gave it.'],
          answer: 'No. An “or” stops at the first yes, as an “and” stops at the first no.',
        },
        {
          title: 'The first letter of a name',
          ask: 'You want to know: does the name begin with A? The name may be empty. Which question goes first?',
          work: ['An empty name has no first letter, so looking at it can fail.', '“Is there at least one letter?” is always safe.'],
          answer: 'First “is it not empty”, then “is the first letter an A”, joined with “and”.',
        },
        {
          title: 'One child',
          ask: 'What happens when x is 1? Is the right side asked?',
          algo: 'pl-cond-short',
          input: { x: '1' },
          answer: 'Yes. 1 is not 0, so the guard opens and 10 / 1 is worked out.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Averages', 'A class without tests has no average. Look at the count, then divide.'],
        ['Commands on Linux', '`make && ./game` starts the game only when building it worked.'],
      ],
      avoid: [
        'The right side does work that must always happen, such as counting a visitor. Do that on a line of its own.',
      ],
    },
    { t: 'breakit', id: 'order', title: 'A guard at the door', say: { any: 'x is 0. It should print `false`, and not stop.', c: 'x is 0. It should print `0`, and not stop.', cpp: 'x is 0. It should print `0`, and not stop.', python: 'x is 0. It should print `False`, and not stop.', js: 'There is no name yet. It should print `false`, and not stop.' }, stdin: '0\n' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting that both sides always run.', 'Something you do on the right happens only sometimes.', 'On the right, only ask. Don’t change anything there.'],
        ['Guarding with “or” instead of “and”.', 'With 0, “or” goes on to the division.', 'Use “and”: go on only when it is safe.'],
      ],
      points: [
        'The left side runs first, always.',
        'and: a no on the left ends it.',
        'or: a yes on the left ends it.',
        'The guard stands on the left.',
      ],
    },
    {
      t: 'make',
      id: 'average',
      title: 'A safe average',
      task: 'The input is a total and a count. Print `yes` when the average (total divided by count) is 40 or more. With a count of 0, print `no`.',
      tests: [
        { input: '240 3\n', output: 'yes\n' },
        { input: '119 3\n', output: 'no\n' },
        { input: '100 0\n', output: 'no\n' },
        { input: '0 5\n', output: 'no\n' },
        { input: '40 1\n', output: 'yes\n' },
      ],
      hints: ['Which input makes the division go wrong?', 'Ask about count before you divide by it.', 'Put "count is not 0, and" in front of the question that is there.'],
      slips: [
        { id: 'above', out: ['yes\n', 'no\n', 'no\n', 'no\n', 'no\n'], say: 'An average of exactly 40 is enough. Does your question let it through?' },
        { id: 'zero', out: ['yes\n', 'no\n', 'yes\n', 'no\n', 'yes\n'], say: 'A count of 0 gives yes here. With nobody to count there is no average, so the answer should be no.' },
        { id: 'late', langs: ['python', 'java', 'go', 'rust'], out: ['yes\n', 'no\n', { stops: { python: 'ZeroDivisionError', java: 'ArithmeticException', go: 'divide by zero', rust: 'divide by zero' } }, 'no\n', 'yes\n'], say: 'A count of 0 stops the program: it still divides by 0. Which side of your condition runs first?' },
      ],
    },
    { t: 'bridge', id: 'guard', rows: [{ id: 'stop', name: 'Stops when settled' }, { id: 'fallback', name: 'A value to fall back on' }] },
    { t: 'check', ids: ['pc-sc-skip', 'pc-sc-or', 'pc-sc-guard'] },
    {
      t: 'deeper',
      title: 'Work that may not happen',
      blocks: [
        {
          t: 'md',
          md: `Since the right side may be skipped, never put work there that must happen. In "ready and save the file", nothing is saved when ready is false. Do the work first, keep its answer, then ask.

**Sources.** The C17 standard, §6.5.13 and §6.5.14. Java Language Specification, §15.23 and §15.24. Flanagan, *JavaScript: The Definitive Guide*, §4.10. The Python Language Reference, "Boolean operations".`,
        },
      ],
    },
  ],
}

const truthiness: Page = {
  id: 'truthiness',
  title: 'What counts as true',
  summary: 'Numbers, text and lists as conditions.',
  blocks: [
    {
      t: 'start',
      title: 'When a value itself is the question',
      scene: 'The name field of a form comes back empty. “Is there a name?” is a yes-or-no question, yet all you have is the text.',
      before: 'You could put the value itself where a question belongs, and hope.',
      trouble: { any: 'Python lets you. But the word “no” is a text with letters in it, so it counts as yes.', js: 'JavaScript lets you. But the word “no” counts as yes, and so does an empty list.', c: 'C lets you with a number. With a text it always says yes, even when nothing is in it.', cpp: 'C++ lets you with a number, not with a `std::string`. Each type has a rule of its own.', java: 'Your language refuses: a number or a text is no answer to a yes-or-no question.', go: 'Your language refuses: a number or a text is no answer to a yes-or-no question.', rust: 'Your language refuses: a number or a text is no answer to a yes-or-no question.' },
      idea: { any: '**Empty or zero** counts as false, nearly all the rest as true. Know the rule, and write the full question when in doubt.', js: '**0 and empty text** count as false. An empty list does not. Know the rule, and write the full question when in doubt.', java: 'Write the **full question**: is the number different from 0, is the text empty?', go: 'Write the **full question**: is the number different from 0, is the text empty?', rust: 'Write the **full question**: is the number different from 0, is the text empty?', c: '**Zero** counts as false, every other number as true. For a text, write the full question.', cpp: '**Zero** counts as false, every other number as true. For a text, write the full question.' },
      like: [
        ['box', 'An empty box', { any: 'counts as **false**', js: 'empty text counts as **false**, an empty list as **true**', java: 'ask: **is it empty?**', go: 'ask: **is it empty?**', rust: 'ask: **is it empty?**', c: 'ask: **is the text empty?**', cpp: 'ask: **is the text empty?**' }],
        ['gift', 'A box with something in it', { any: 'counts as **true**', java: 'the answer is no: something is there', go: 'the answer is no: something is there', rust: 'the answer is no: something is there', c: 'the answer is no: something is there', cpp: 'the answer is no: something is there' }],
        ['coins', 'No money at all', { any: '**0** counts as false', java: 'ask: `count != 0`', go: 'ask: `count != 0`', rust: 'ask: `count != 0`' }],
      ],
    },
    { t: 'viz', algo: 'pl-cond-story-form', caption: '“Filled in?” is not the same as “what does it say?”.' },
    {
      t: 'reason',
      steps: [
        ['What do I have in my hand?', 'A text: “Asha”, or nothing at all. It is not a yes and not a no.'],
        ['What do I want to know?', 'Is something there? That is a question **about** the text, and it has two answers.'],
        ['Could I leave the question out?', { any: 'Between people, yes: “name?” and everybody understands. A computer needs a rule for it.', java: 'Between people, yes: “name?” and everybody understands. This language wants the question itself.', go: 'Between people, yes: “name?” and everybody understands. This language wants the question itself.', rust: 'Between people, yes: “name?” and everybody understands. This language wants the question itself.' }],
        ['What would be a sensible rule?', '“Nothing there” is a no, “something there” is a yes. It looks only at whether, not at what.'],
        ['Then what about someone who writes “no”?', 'Something is there. By that rule it is a yes, and that surprises people.'],
        ['What is this called?', { any: '**Truthiness**: what a value counts as when it stands where a yes or a no belongs.', java: '**Truthiness**. Here only a boolean may stand where a yes or a no belongs, so write the question.', go: '**Truthiness**. Here only a boolean may stand where a yes or a no belongs, so write the question.', rust: '**Truthiness**. Here only a boolean may stand where a yes or a no belongs, so write the question.' }],
      ],
    },
    { t: 'viz', algo: 'pl-cond-truthy', caption: 'Guess each one before you press next.' },
    { t: 'syntax', id: 'empty', title: 'Did they type anything?' },
    {
      t: 'recipe',
      title: 'How to ask a value for a yes or a no',
      steps: [
        ['Say what you want to know about it.', '“Is it empty?” and “is it the word yes?” are two questions.'],
        ['Write that question in full.', '`count != 0` says what you mean, to people and to the computer.'],
        ['Think of values below zero.', '−1 is not zero either. For “some left”, ask `> 0`.'],
        ['Compare words with words.', 'A text that says `no` is still a text, and it isn’t empty.'],
      ],
    },
    {
      t: 'lab',
      id: 'truthy',
      title: 'True or false?',
      ask: { q: 'What does it print?', options: ['`false`, then `false`', '`true`, then `true`', '`true`, then `false`', 'it does not compile'], answer: 2, miss: ['`-1` is not 0, and != 0 asks just that.', 'The name has no characters in it, so it is empty.', '', 'Both lines ask a question, and a question is what it wants.'], why: 'Each line asks a real question: -1 is not 0, and the name is empty.' },
    },
    {
      t: 'worked',
      title: 'Value by value',
      goal: { any: 'Which of these counts as true?', java: 'Two values, two full questions.', go: 'Two values, two full questions.', rust: 'Two values, two full questions.', c: 'Two numbers, stored as a yes or a no.', cpp: 'Two numbers, stored as a yes or a no.' },
      lab: 'truthy',
      rows: [
        { do: { python: 'The number 0 counts as false.', js: 'The number 0 counts as false.', java: 'The count is −1. Is it different from 0? Yes.', go: 'The count is −1. Is it different from 0? Yes.', rust: 'The count is −1. Is it different from 0? Yes.', c: '0 turns into false.', cpp: '0 turns into false.' }, out: { python: 'False', js: 'false', java: 'true', go: 'true', rust: 'true', c: '0', cpp: 'false' } },
        { do: { python: 'The text “0” has one character in it, so it isn’t empty: true.', js: 'The text “0” has one character in it, so it isn’t empty: true.', java: 'The name is empty. Is there anything in it? No.', go: 'The name is empty. Is there anything in it? No.', rust: 'The name is empty. Is there anything in it? No.', c: '−1 is not 0, so it turns into true.', cpp: '−1 is not 0, so it turns into true.' }, out: { python: 'True', js: 'true', java: 'false', go: 'false', rust: 'false', c: '1', cpp: 'true' } },
        { do: { python: 'The list has nothing in it: false.', js: 'The list is empty. In JavaScript every list counts as true.', java: 'So only a full question tells a yes from a no.', go: 'So only a full question tells a yes from a no.', rust: 'So only a full question tells a yes from a no.', c: 'So only 0 means no. Every other number means yes.', cpp: 'So only 0 means no. Every other number means yes.' }, out: { python: 'False', js: 'true' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'An empty wallet and an overdraft',
          ask: 'A balance can be 50, 0 or −20. You want to know: is there money left? Is “not zero” the right question?',
          work: ['50: not zero, and there is money. Right.', '0: zero, and there is none. Right.', '−20: not zero, but there is no money. Wrong.'],
          answer: 'No. Ask `balance > 0`.',
        },
        {
          title: 'A space in the field',
          ask: 'Someone presses the space bar once in the name field. Is it empty?',
          work: ['A space is a character, with a code of its own.', 'So the text has the length 1.'],
          answer: 'No. Take the spaces off first, then ask whether it is empty.',
        },
        {
          title: 'Zero is an answer too',
          ask: 'A form asks “how many brothers and sisters?”, and somebody writes 0. Has the field been filled in?',
          work: ['There is something in it: the character 0.', 'As a number it is zero, and that easily counts as “nothing”.'],
          answer: 'Yes. Ask “is the text empty?” before you make a number of it. Zero is not the same as no answer.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Fields of a form', 'Is something typed in at all? Look before you use it.'],
        ['Lists of results', 'Nothing found? Then show “no results” and not an empty page.'],
      ],
      avoid: [
        '0 is a proper answer, such as 0 degrees or 0 marks. Ask whether there is a value, not whether it is zero.',
      ],
    },
    { t: 'breakit', id: 'truthy', title: 'Yes or no?', say: { any: 'count is 3. It should print `true`.', c: 'Nobody typed a name. It should print `0`.', cpp: 'Nobody typed a name. It should print `0`.', python: 'The answer was the word False. It should print `False`.', js: 'The cart is empty. It should print `false`.' } },
    {
      t: 'recap',
      mistakes: [
        ['Taking the word “no” for a no.', { any: 'The program goes on as if it said yes.', java: 'The compiler refuses, or you test only whether it is empty.', go: 'The compiler refuses, or you test only whether it is empty.', rust: 'The compiler refuses, or you test only whether it is empty.' }, 'Compare it with the text you expect.'],
        ['Asking “not zero” where you mean “above zero”.', '−3 tickets left counts as “some left”.', 'Write `> 0`.'],
      ],
      points: [
        { any: 'Empty and zero count as false.', js: '0 and empty text count as false. An empty list counts as true.', java: 'Only true and false are conditions here.', go: 'Only true and false are conditions here.', rust: 'Only true and false are conditions here.', c: '0 is false, every other number is true.', cpp: '0 is false, every other number is true.' },
        'The word “no” is not a no.',
        'Below zero is not zero.',
        'The full question is always the clearest.',
      ],
    },
    {
      t: 'make',
      id: 'left',
      title: 'Tickets left',
      task: 'The input is how many tickets are left. When too many were sold it is below 0. Print `yes` when at least one is left, otherwise `no`.',
      tests: [
        { input: '3\n', output: 'yes\n' },
        { input: '1\n', output: 'yes\n' },
        { input: '0\n', output: 'no\n' },
        { input: '-2\n', output: 'no\n' },
      ],
      hints: ['The starter asks "is it anything but 0?". For which input is that wrong?', '-2 is not 0, but nobody can buy a ticket.', 'Say it as it is meant: is it above 0?'],
      slips: [
        { id: 'none', out: ['yes\n', 'yes\n', 'yes\n', 'no\n'], say: '0 tickets left is not "at least one", but your question lets 0 through.' },
        { id: 'two', out: ['yes\n', 'no\n', 'no\n', 'no\n'], say: '1 ticket left is enough. Which number does your question start from?' },
        { id: 'minus', out: ['yes\n', 'yes\n', 'no\n', 'yes\n'], say: '-2 gets a yes. It is not 0, but is there a ticket to buy?' },
      ],
    },
    { t: 'bridge', id: 'empty', rows: [{ id: 'number', name: 'A number as a condition' }, { id: 'text', name: 'Is there any text?' }, { id: 'list', name: 'An empty list' }] },
    { t: 'check', ids: ['pc-truth-say', 'pc-truth-space', 'pc-truth-word'] },
    {
      t: 'deeper',
      title: 'The full lists',
      blocks: [
        {
          t: 'md',
          md: `**Counts as false**

- **C, C++**: zero of any number type, and a pointer to nothing.
- **Python**: False, None, zero, and anything empty (text, list, tuple, dictionary, set).
- **JavaScript**: false, 0, -0, 0n, NaN, empty text, null and undefined. Nothing else.
- **Java, Go, Rust**: only false. Other types are refused, which turns a slip like \`x = 5\` for \`x == 5\` into an error you see at once.

**Sources.** The Python Library Reference, "Truth value testing". MDN, "Falsy". Stroustrup, *The C++ Programming Language*, §6.2.2. Klabnik and Nichols, *The Rust Programming Language*, ch. 3.5.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [booleans, comparison, logic, shortCircuit, truthiness]
