import type { Page } from '@/learn/types'

/*
 * Testing: the shared words. It goes on from the last page of "Debugging",
 * where a table of tests was used to check a repair. Programs, messages and
 * the real test tools are in in/<language>.ts.
 */

const guard: Page = {
  id: 'guard',
  title: 'Tests that stand guard',
  summary: 'Write it once, and it checks every version.',
  blocks: [
    { t: 'viz', algo: 'pl-test-guard', caption: 'Now type 499 for the middle test, and run it again.' },
    { t: 'syntax', id: 'check', title: 'One check' },
    {
      t: 'lab',
      id: 'rewrite',
      title: 'After the rewrite',
      ask: {
        q: 'Up to 500 g costs 40. Which test fails?',
        options: ['100', '500', '3000', 'none'],
        answer: 1,
        why: '500 is not below 500, so it falls through to the next price.',
        miss: ['100 is far below 500, so it still costs 40.', '', '3000 is above both limits.', 'One of the tests sits exactly on a limit.'],
      },
    },
    { t: 'breakit', id: 'fail', title: 'A test speaks up', say: 'Up to 2000 g should cost 70.' },
    {
      t: 'make',
      id: 'changed',
      title: 'Old answers, new answers',
      task: 'The input holds pairs: what a function gave before a rewrite, and what it gives now. Print `safe` if every pair agrees. Otherwise print how many don’t, as in `2 changed`.',
      tests: [
        { input: '40 40 40 70 100 100\n', output: '1 changed\n' },
        { input: '40 40 70 70\n', output: 'safe\n' },
        { input: '1 2 5 5 3 4 0 9\n', output: '3 changed\n' },
        { input: '7 7\n', output: 'safe\n' },
      ],
      hints: ['Count the pairs that differ, starting from 0.', 'You can only say `safe` after the last pair.', 'After the loop: if the count is 0 print safe, else print the count and the word changed.'],
      slips: [
        { id: 'overlap', out: ['2 changed\n', '1 changed\n', '6 changed\n', 'safe\n'], say: 'Too many. After the pair of numbers 1 and 2 comes the pair 3 and 4, not 2 and 3.' },
        { id: 'agree', out: ['2 changed\n', '2 changed\n', '1 changed\n', '1 changed\n'], say: 'That is how many pairs agree. Which ones should be counted?' },
        { id: 'zero', out: ['1 changed\n', '0 changed\n', '3 changed\n', '0 changed\n'], say: 'The count is right. When it is 0, the program should print another word.' },
        { id: 'first', out: ['1 changed\n', 'safe\n', '1 changed\n', 'safe\n'], say: 'It finds a pair that differs and then stops looking. Later pairs count too.' },
      ],
    },
    {
      t: 'bridge',
      id: 'check',
      title: 'Checks in another language',
      rows: [
        { id: 'check', name: 'One check' },
        { id: 'after', name: 'If it fails' },
        { id: 'off', name: 'Can it be switched off?' },
      ],
    },
    { t: 'check', ids: ['te-prove', 'te-red', 'te-when'] },
    {
      t: 'deeper',
      title: 'What a test can’t tell you',
      blocks: [
        {
          t: 'md',
          md: `In 1969 Edsger Dijkstra put it this way: testing shows the **presence** of bugs, not their absence. Three green tests say that three answers are right, and nothing about the fourth.

So a good test is one that *could* fail. If you can’t think of a mistake it would catch, write another one.

**Sources.** Kernighan & Pike, *The Practice of Programming*, ch. 6; Dijkstra in *Software Engineering Techniques* (NATO, 1969); each language’s documentation of its assertions.`,
        },
      ],
    },
  ],
}

const edges: Page = {
  id: 'edges',
  title: 'Where mistakes hide',
  summary: 'Three good numbers beat a thousand others.',
  blocks: [
    { t: 'viz', algo: 'pl-test-edges', caption: 'Two versions, thousands of weights, and one place to look.' },
    {
      t: 'lab',
      id: 'five',
      title: 'Five green lights?',
      ask: {
        q: 'Up to 500 g costs 40, but the program says `<` instead of `<=`. How many of the five tests fail?',
        options: ['0', '1', '2', '5'],
        answer: 0,
        why: 'Only 500 itself gets a wrong price, and no test asks for it.',
        miss: ['', 'One would fail if somebody had tested 500.', 'There is one mistake, and it touches one weight.', 'Only one weight gets a wrong price. The others are right.'],
      },
    },
    { t: 'arrange', id: 'around', title: 'Both sides of every limit', goal: 'Print the numbers to test: for each limit, the one before it, the limit, and the one after.' },
    { t: 'breakit', id: 'empty', title: 'The class average', say: 'It has been right for every class so far. Today’s class has no marks yet, and it should say so.' },
    { t: 'syntax', id: 'sweep', title: 'When you can try them all' },
    {
      t: 'make',
      id: 'differ',
      title: 'Slow but right, fast but new',
      task: '`slow` counts the digits of a number and is right. `quick` is new. Read `top`, and print the first number from 0 to `top` where they differ, or `same`.',
      tests: [
        { input: '50\n', output: 'same\n' },
        { input: '1000\n', output: '1000\n' },
        { input: '999\n', output: 'same\n' },
        { input: '5000\n', output: '1000\n' },
        { input: '10000\n', output: '1000\n' },
      ],
      hints: ['Try every number from 0 up to and including `top`.', 'At the first difference, print the number and stop.', '`same` may be printed only after the last number was tried.'],
      slips: [
        { id: 'short', out: ['same\n', 'same\n', 'same\n', '1000\n', '1000\n'], say: 'With top 1000 it says same. Is `top` itself ever tried?' },
        { id: 'top', out: ['same\n', '1000\n', 'same\n', 'same\n', '10000\n'], say: 'It looks only at `top`. The difference may sit at any smaller number.' },
        { id: 'newest', out: ['same\n', '1000\n', 'same\n', '1000\n', '10000\n'], say: 'Up to 10000 they differ twice, and this is the second place. What should happen at the first?' },
        { id: 'every', out: ['same\n', '1000\n', 'same\n', '1000\n', '1000\n10000\n'], say: 'It prints every difference. Only the first was asked for.' },
        { id: 'soon', out: ['same\n', 'same\n', 'same\n', 'same\n', 'same\n'], say: 'It says same after looking at 0 alone. When can you be sure that they never differ?' },
      ],
    },
    {
      t: 'bridge',
      id: 'sweep',
      title: 'Trying many in another language',
      rows: [
        { id: 'loop', name: 'Every value in a range' },
        { id: 'tool', name: 'A tool that picks values' },
      ],
    },
    { t: 'check', ids: ['te-pick', 'te-count', 'te-list'] },
    {
      t: 'deeper',
      title: 'Numbers you didn’t think of',
      blocks: [
        {
          t: 'md',
          md: `An edge is where the answer starts to follow another rule: a limit, 0, an empty list, one item, the last item, two equal ones.

A **property test** goes further. You give a rule that must always hold, such as *sorting twice changes nothing*, and a tool invents hundreds of inputs to break it. When it succeeds, it makes the input as small as it can before showing it to you.

**Sources.** Myers, Sandler & Badgett, *The Art of Software Testing*, ch. 4 (boundary values); Kernighan & Pike, *The Practice of Programming*, ch. 6; Claessen & Hughes, *QuickCheck* (2000).`,
        },
      ],
    },
  ],
}

const first: Page = {
  id: 'first',
  title: 'The test comes first',
  summary: 'See it fail, make it pass, tidy up.',
  blocks: [
    { t: 'viz', algo: 'pl-test-ring', caption: 'Small rounds. After each one you have a program that works.' },
    { t: 'syntax', id: 'texts', title: 'Is this the text I wanted?' },
    {
      t: 'lab',
      id: 'zero',
      title: 'Three, one, none',
      ask: {
        q: 'What is printed for 0?',
        options: ['0 pen', '0 pens', 'nothing'],
        answer: 0,
        why: 'The s is added only above 1, and 0 is not. In English we say "0 pens", so the next test is written.',
        miss: ['', 'That is good English, but the code adds an s only above 1.', 'The function always hands something back.'],
      },
    },
    { t: 'breakit', id: 'self', title: 'This test says ok', say: '`plural(1, "pen")` gives "1 pens". The test should have said FAIL.' },
    {
      t: 'make',
      id: 'ago',
      title: 'How long ago?',
      task: 'For each number of minutes, print what a chat app shows: `just now` for 0, `1 minute ago`, `5 minutes ago`, and from 60 on whole hours: `1 hour ago`, `3 hours ago`.',
      tests: [
        { input: '0 1 5\n', output: 'just now\n1 minute ago\n5 minutes ago\n' },
        { input: '59 60 61\n', output: '59 minutes ago\n1 hour ago\n1 hour ago\n' },
        { input: '119 120 300\n', output: '1 hour ago\n2 hours ago\n5 hours ago\n' },
      ],
      hints: ['Make one test line pass, then the next. Begin with 0 and 5.', 'From 60 on, divide by 60 and keep the whole part.', 'The s is missing in one case only: when the number shown is exactly 1.'],
      slips: [
        { id: 'nothing', out: ['0 minutes ago\n1 minute ago\n5 minutes ago\n', '59 minutes ago\n1 hour ago\n1 hour ago\n', '1 hour ago\n2 hours ago\n5 hours ago\n'], say: 'Only 0 is wrong. A chat app says it in words, without a number.' },
        { id: 'point', langs: ['python'], out: ['just now\n1 minute ago\n5 minutes ago\n', '59 minutes ago\n1.0 hour ago\n1.0166666666666666 hours ago\n', '1.9833333333333334 hours ago\n2.0 hours ago\n5.0 hours ago\n'], say: 'The hours have a point in them. Only the whole part should be shown.' },
        { id: 'parts', langs: ['js'], out: ['just now\n1 minute ago\n5 minutes ago\n', '59 minutes ago\n1 hour ago\n1.0166666666666666 hours ago\n', '1.9833333333333334 hours ago\n2 hours ago\n5 hours ago\n'], say: '61 minutes became 1.01… hours. Only the whole part should be shown.' },
        { id: 'plural', out: ['just now\n1 minutes ago\n5 minutes ago\n', '59 minutes ago\n1 hours ago\n1 hours ago\n', '1 hours ago\n2 hours ago\n5 hours ago\n'], say: 'Read it aloud: "1 minutes ago". One number needs another ending.' },
        { id: 'late', out: ['just now\n1 minute ago\n5 minutes ago\n', '59 minutes ago\n60 minutes ago\n1 hour ago\n', '1 hour ago\n2 hours ago\n5 hours ago\n'], say: '59 and 61 are right, and 60 is not. On which side of your limit does 60 belong?' },
      ],
    },
    {
      t: 'bridge',
      id: 'texts',
      title: 'Same text, in another language',
      rows: [
        { id: 'equal', name: 'Two texts are the same' },
        { id: 'sign', name: 'What == asks' },
      ],
    },
    { t: 'check', ids: ['te-order', 'te-fail', 'te-tidy'] },
    {
      t: 'deeper',
      title: 'Always first?',
      blocks: [
        {
          t: 'md',
          md: `Kent Beck described these rounds in 2002 and called them **test-driven development**: red, green, refactor. Many programmers don’t work this way all day. The part worth keeping is small: **see each test fail once**. A test you have only seen green may not be testing anything.

It works best when you know what the answer should be. When you are still exploring, play first and write the tests when the idea stands.

**Sources.** Beck, *Test-Driven Development: By Example*; Freeman & Pryce, *Growing Object-Oriented Software, Guided by Tests*, ch. 1; each language’s reference on comparing strings.`,
        },
      ],
    },
  ],
}

const fresh: Page = {
  id: 'fresh',
  title: 'Every test starts fresh',
  summary: 'No test may need what another left behind.',
  blocks: [
    { t: 'viz', algo: 'pl-test-fresh', caption: 'Let test 2 go first. Which one fails now?' },
    { t: 'syntax', id: 'setup', title: 'A new cart for each test' },
    {
      t: 'lab',
      id: 'again',
      title: 'Run it twice',
      ask: {
        q: 'The same test runs two times. What does the second run print?',
        options: ['total 60', 'total 0', 'total 120'],
        answer: 2,
        why: 'The cart is made once and never emptied, so the second run adds to the first.',
        miss: ['That was the first run. What was in the cart afterwards?', 'Nothing emptied the cart, and 60 more were put in.', ''],
      },
    },
    { t: 'arrange', id: 'aaa', title: 'Get ready, do it, check it', goal: 'One test in its usual three parts: make a cart, add 40 and 20, compare the total with 60.' },
    {
      t: 'make',
      id: 'carts',
      title: 'A cart per test',
      task: 'The input is a script of tests. `new` starts one with an empty cart, a number puts that price in, and `end` prints the total.',
      tests: [
        { input: 'new 40 20 end new 5 end\n', output: '60\n5\n' },
        { input: 'new end\n', output: '0\n' },
        { input: 'new 7 7 7 end new end new 1 end\n', output: '21\n0\n1\n' },
      ],
      hints: ['Three kinds of words, so three cases.', 'Keep a running total. Two of the cases change it, and one prints it.', 'At `new`, the total goes back to 0.'],
      slips: [
        { id: 'shared', out: ['60\n65\n', '0\n', '21\n21\n22\n'], say: 'The first test is right, and later ones are too high. What should `new` do to the total?' },
        { id: 'only', out: ['20\n5\n', '0\n', '7\n0\n1\n'], say: 'Only the last price of each cart is there. Are you adding the number, or replacing the total with it?' },
      ],
    },
    {
      t: 'bridge',
      id: 'setup',
      title: 'Starting fresh in another language',
      rows: [
        { id: 'before', name: 'Before each test' },
        { id: 'order', name: 'The order they run in' },
      ],
    },
    { t: 'check', ids: ['te-alone', 'te-clock', 'te-parts'] },
    {
      t: 'deeper',
      title: 'The clock, the dice and the network',
      blocks: [
        {
          t: 'md',
          md: `A test is **flaky** when it passes today and fails tomorrow with the same code. Usual reasons: today’s date, a random number, a file from yesterday, another computer that is slow.

The cure is the same each time: hand the thing in. A function \`greet(hour)\` can be tested at any time of day. A function that looks at the clock itself can’t.

**Sources.** Khorikov, *Unit Testing: Principles, Practices, and Patterns*, ch. 3; Winters, Manshreck & Wright, *Software Engineering at Google*, ch. 12; each test tool’s own documentation.`,
        },
      ],
    },
  ],
}

const tools: Page = {
  id: 'tools',
  title: 'The real tools',
  summary: 'One command finds and runs every test.',
  blocks: [
    { t: 'viz', algo: 'pl-test-tool' },
    { t: 'syntax', id: 'tool', title: 'A test the tool can find' },
    { t: 'project', id: 'tool', title: 'One command', say: 'The limit in `cost` is wrong again. Read what the tool says about it.' },
    {
      t: 'lab',
      id: 'runner',
      title: 'A tool in a few lines',
      ask: {
        q: 'What is the last line?',
        options: ['1 of 3 passed', '2 of 3 passed', '3 of 3 passed'],
        answer: 1,
        why: 'The one for 2000 fails: the program says below 2000, not up to 2000.',
        miss: ['100 and 3000 both get the right price.', '', 'One price at the limit of 2000 is wrong.'],
      },
    },
    {
      t: 'make',
      id: 'report',
      title: 'Write the report',
      task: 'Each three words are a test: its name, what the program gave, what it should give. Print `ok name` or `FAIL name: 70, not 40`, and at the end `2 of 3 passed`.',
      tests: [
        { input: 'small 40 40 edge 70 40 large 100 100\n', output: 'ok small\nFAIL edge: 70, not 40\nok large\n2 of 3 passed\n' },
        { input: 'one 1 1\n', output: 'ok one\n1 of 1 passed\n' },
        { input: 'a 0 1 b 1 0\n', output: 'FAIL a: 0, not 1\nFAIL b: 1, not 0\n0 of 2 passed\n' },
      ],
      hints: ['Read three words at a time.', 'Keep two counts: all tests, and the ones that passed.', 'A failing test raises only the first count. The last line comes after the loop.'],
      slips: [
        { id: 'always', out: ['ok small\n1 of 1 passed\nFAIL edge: 70, not 40\n1 of 2 passed\nok large\n2 of 3 passed\n', 'ok one\n1 of 1 passed\n', 'FAIL a: 0, not 1\n0 of 1 passed\nFAIL b: 1, not 0\n0 of 2 passed\n'], say: 'The count comes after every test. It should come once, when all tests are done.' },
        { id: 'stops', out: ['ok small\nFAIL edge: 70, not 40\n1 of 2 passed\n', 'ok one\n1 of 1 passed\n', 'FAIL a: 0, not 1\n0 of 1 passed\n'], say: 'It gives up at the first failure. The tests after it have something to say as well.' },
        { id: 'turned', out: ['ok small\nFAIL edge: 40, not 70\nok large\n2 of 3 passed\n', 'ok one\n1 of 1 passed\n', 'FAIL a: 1, not 0\nFAIL b: 0, not 1\n0 of 2 passed\n'], say: 'The two numbers changed places. First comes what the program gave, then what it should give.' },
      ],
    },
    {
      t: 'bridge',
      id: 'tool',
      title: 'Test tools in another language',
      rows: [
        { id: 'comes', name: 'Comes with it' },
        { id: 'often', name: 'Also used a lot' },
        { id: 'run', name: 'Run them all' },
        { id: 'find', name: 'How it finds a test' },
      ],
    },
    { t: 'check', ids: ['te-cover', 'te-ci', 'te-message'] },
    {
      t: 'deeper',
      title: 'Tests that run without you',
      blocks: [
        {
          t: 'md',
          md: `On a team, a computer runs every test each time someone sends a change, and a change with a red test doesn’t get in. This is called **continuous integration**. It is why the exit code matters: a test tool ends with 0 when all is well and with another number when not, and that number is all the other computer looks at.

**Coverage** tells you which lines ran during the tests. A line that never ran is certainly not tested. A line that ran may still be wrong.

**Sources.** Winters, Manshreck & Wright, *Software Engineering at Google*, ch. 11 and 23; Khorikov, *Unit Testing*, ch. 1; the documentation of each tool.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [guard, edges, first, fresh, tools]
