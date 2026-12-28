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
    {
      t: 'start',
      title: 'Who checks it tomorrow?',
      scene: 'You mend the back light of your bicycle, and now the front light is off. You find out on the road, in the dark.',
      before: 'After each change, you start the program, type a few numbers and look at the answers.',
      trouble: 'On the tenth change you check only what you just touched. What broke elsewhere stays unseen, until somebody else finds it.',
      idea: 'Write down once **what must come out**, and let the program compare. Then every check is run again after every change.',
      like: [
        ['checklist', 'A list by the front door: keys, phone, water', 'the **tests**'],
        ['tick', 'A tick on the list', 'the test says **ok**'],
        ['bell', 'Something is missing', 'the test says **FAIL**, and what it asked'],
      ],
      but: 'A checklist only reminds you. A test does the looking itself.',
      terms: [
        ['Test', 'A line of code that asks a function something, and compares its answer with the right one.'],
        ['Passes, fails', 'It passes when both are equal, and fails when they are not.'],
        ['Rewrite', 'Writing code anew, while its answers should stay the same.'],
      ],
    },
    { t: 'viz', algo: 'pl-test-story-bicycle', caption: 'One repair, and a cable that came loose.' },
    {
      t: 'reason',
      steps: [
        ['I changed one line. What can be broken now?', 'Anything that uses it. Often I don’t even know what does.'],
        ['So what do I have to check?', 'Everything that worked before. Not only what I touched.'],
        ['By hand, after every change?', 'I would do that twice, and the third time I’m tired. So somebody else must do it.'],
        ['What does the program need to check itself?', 'A question for each thing, and the right answer. It can compare, but it can’t know what is right.'],
        ['Where do the right answers come from?', 'From me, from the rule, from paper. Never from the program I want to check.'],
        ['What do I call one question with its answer?', 'A **test**. Kept together, they guard what works.'],
      ],
    },
    { t: 'viz', algo: 'pl-test-guard', caption: 'Now type 499 for the middle test, and run it again.' },
    { t: 'syntax', id: 'check', title: 'One check' },
    {
      t: 'recipe',
      title: 'How to write a test, and why',
      steps: [
        ['Pick one question for the function.', 'If a test asks one thing, a failure points at one thing.'],
        ['Work out the right answer yourself.', 'Copy it from the program, and you copy its mistakes.'],
        ['Let the code compare the two.', 'It does not get tired, and it does not overlook anything.'],
        ['Say which test failed.', 'You want to know where to look.'],
        ['Keep the test, and run all of them after each change.', 'What worked yesterday is checked again today.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three tests, step by step',
      goal: 'The program above has just been rewritten. Up to 500 g should cost 40, up to 2000 g 70, and more costs 100.',
      lab: 'rewrite',
      rows: [
        { do: 'Test 100. It is below 500, so the answer is 40. Wanted: 40.', out: 'ok 100' },
        { do: 'Test 500. It is not below 500, so the next line answers: 70. Wanted: 40.', out: 'FAIL 500' },
        { do: 'Test 3000. It is above both limits, so the answer is 100. Wanted: 100.', out: 'ok 3000' },
        { do: 'One failed, so look at the limit of 500: `<` should be `<=`.' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A light that turns itself off',
          ask: 'A lamp should go off after 30 seconds. Which three questions would you keep?',
          work: ['Is it on at 0 seconds? Yes.', 'Is it still on at 29? Yes.', 'Is it off at 31? Yes.'],
          answer: 'Whoever changes the lamp next year asks the three again, in no time.',
        },
        {
          title: 'Answers from the program',
          ask: 'Someone runs the program, copies its 50 answers into the tests, and all 50 pass. What is that worth?',
          work: ['Are the answers right? Nobody has checked that.', 'A mistake in the program is now a mistake in the tests too.', 'But they do notice when an answer **changes**.'],
          answer: 'They guard against changes, not against mistakes that are there already.',
        },
        {
          title: 'A guard that sleeps',
          ask: 'In the animation, change the middle test from 500 g to 300 g. Is the rewrite still found out?',
          algo: 'pl-test-guard',
          input: { middle: '300' },
          answer: 'No. All tests pass, and 500 g is still wrong. A test guards only what it asks.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Programs that many rely on', 'SQLite, a small database, has about 590 times as much test code as program code.'],
        ['Work in a team', 'Each change is sent to a computer that runs all tests before the change gets in.'],
      ],
      avoid: ['A program you run once and throw away. Look at its answer, and you are done.'],
    },
    { t: 'breakit', id: 'fail', title: 'A test speaks up', say: 'Up to 2000 g should cost 70.' },
    {
      t: 'recap',
      mistakes: [
        ['Changing the test until it passes.', 'All is green, and the answer is still wrong.', 'Ask first which of the two is right: test or program.'],
        ['Deleting the test once it passes.', 'The same mistake comes back, and nobody notices.', 'Keep it. It costs nothing to run.'],
      ],
      points: ['A test is a question with its right answer.', 'The right answer comes from you, not from the program.', 'Run all tests after every change.', 'A test that fails has found something. That is its job.'],
    },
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
  plainWords: ['exception'],
  blocks: [
    {
      t: 'start',
      title: 'You can’t try every number',
      scene: 'Entry is free up to 12 years. At the counter stands a girl who is exactly 12. The machine wants money. Who is right?',
      before: 'You try a few numbers that come to mind: 5, 8, 30. All of them are right.',
      trouble: 'You could try a hundred more and still miss the one number that is wrong.',
      idea: 'Mistakes sit where the answer **changes**. So test each limit itself, and its neighbour on both sides.',
      like: [
        ['ticket', '“Free up to 12” at the counter', 'a **limit** in an `if`'],
        ['people', 'Children of 11, 12 and 13', 'the **three tests** for that limit'],
        ['person', 'A baby of 0 years', 'the **smallest** input: 0, or an empty list'],
      ],
      terms: [
        ['Limit', 'The number where the answer starts to follow another rule.'],
        ['Edge', 'A limit, or the smallest thing there is: 0, an empty list, a single item.'],
      ],
    },
    { t: 'viz', algo: 'pl-test-story-entry', caption: 'Three ages far away, then three ages around the limit.' },
    {
      t: 'reason',
      steps: [
        ['How many inputs could I try?', 'All ages from 0 to 120, say. For weights or texts there are far too many.'],
        ['Do they all tell me something new?', 'No. 3, 5 and 8 follow the same rule. If one is right, the others are as well.'],
        ['Where does the rule change?', 'At the limit. On one side it is free, on the other you pay.'],
        ['What do people get wrong there?', 'Whether the limit itself belongs to this side or that. `<` or `<=`: one sign.'],
        ['Which numbers would show that?', 'Only the limit itself. And its two neighbours show if I am off by one.'],
        ['What else is like a limit?', 'The smallest there is: 0, an empty list, a text with no letters. These are all **edges**.'],
      ],
    },
    { t: 'viz', algo: 'pl-test-edges', caption: 'Two versions, thousands of weights, and one place to look.' },
    {
      t: 'recipe',
      title: 'How to pick tests, and why',
      steps: [
        ['Find each place where the answer changes.', 'There stands a comparison, and `<` is quickly written for `<=`.'],
        ['Test the limit itself.', 'It is the one number that `<` and `<=` treat differently.'],
        ['Test one below and one above.', 'They catch a limit that is off by one.'],
        ['Test the smallest input: 0, or an empty list.', 'Dividing by a count of 0 goes wrong only there.'],
        ['Then one number from the middle.', 'All others in between follow the same rule.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another limit, step by step',
      goal: 'Another shop takes 40 for everything up to 2000 g. Which weight tells the two versions apart?',
      algo: 'pl-test-edges',
      input: { limit: '2000' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Marks and grades',
          ask: 'From 40 you pass, and from 75 it is a distinction. Marks go from 0 to 100. Which marks do you test?',
          work: ['Around 40: 39, 40 and 41.', 'Around 75: 74, 75 and 76.', 'The two ends: 0 and 100.', 'What must be refused: −1 and 101.'],
          answer: 'Ten marks instead of 101.',
        },
        {
          title: 'The largest of a list',
          ask: 'There is no limit in this task. Where are the edges?',
          work: ['The largest can stand first, or last.', 'A list with one number only.', 'All numbers equal, or all below 0.', 'An empty list has no largest at all.'],
          answer: 'Ask where a loop begins, where it ends, and what it does with nothing.',
        },
        {
          title: 'Another limit',
          ask: 'The limit is 100 now. Which weight tells the two versions apart?',
          algo: 'pl-test-edges',
          input: { limit: '100' },
          answer: 'Only 100. The place moves with the limit, and the rule for finding it stays the same.',
        },
      ],
    },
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
    {
      t: 'use',
      good: [
        ['Limits of a database', 'SQLite’s tests go right up to each limit, such as the most columns a table may have.'],
        ['The calendar', 'Excel thinks that 1900 was a leap year. Every fourth year is one, but 1900 is an exception.'],
      ],
      avoid: ['There are only a few inputs, such as seven days or two answers. Then test every one.'],
    },
    { t: 'arrange', id: 'around', title: 'Both sides of every limit', goal: 'Print the numbers to test: for each limit, the one before it, the limit, and the one after.' },
    { t: 'breakit', id: 'empty', title: 'The class average', say: 'It has been right for every class so far. Today’s class has no marks yet, and it should say so.' },
    {
      t: 'recap',
      mistakes: [
        ['Testing five numbers from the middle.', 'Five tests pass, and they all ask the same thing.', 'Take one from the middle, and the others from the edges.'],
        ['Testing only the limit.', 'A limit that is one too high can still get by.', 'Test both neighbours too.'],
      ],
      points: ['Every limit gets three tests: below, on it, above.', 'Then the empty case and the single item.', 'More tests help only if they ask something new.'],
    },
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
    {
      t: 'start',
      title: 'When is it finished?',
      scene: 'A shop page says “1 pens left”. The programmer had tried 3 and 5, and both looked fine. When would they have noticed?',
      before: 'First you write all the code. Then, if there is time, you test it.',
      trouble: 'You test what you have built, not what was wanted. And with everything finished, nobody likes to look for mistakes.',
      idea: 'Turn it round. **First write down what should come out**, see it fail, and only then write the code.',
      like: [
        ['question', 'A question on the exam paper', 'the **test**, written first'],
        ['pencil', 'Your answer', 'the **code** that makes it pass'],
        ['sparkles', 'Writing it out neatly', '**tidying**, while the tests watch'],
      ],
      terms: [
        ['Red, green', 'Red: a test fails. Green: all of them pass.'],
        ['Special case', 'An input that needs a rule of its own, such as 1.'],
      ],
    },
    { t: 'viz', algo: 'pl-test-story-pens', caption: 'The sentences come first, and the page comes after.' },
    {
      t: 'reason',
      steps: [
        ['When do I know what a program should do?', 'Before I write it. If I don’t know it then, what am I writing?'],
        ['How can I say it so that it is clear?', 'With an example: for 1, it should say “1 pen left”.'],
        ['Can the computer read such an example?', 'Yes, it is a test. It has a question and the right answer.'],
        ['The test fails. Is that bad?', 'No, it is what I expect: there is no code yet. If it passed now, it would test nothing.'],
        ['How much code do I write?', 'Just enough to make it pass. Then I think of the next example.'],
        ['When am I finished?', 'When no example comes to my mind that would fail. They call it **test first**: red, green, tidy up.'],
      ],
    },
    { t: 'viz', algo: 'pl-test-ring', caption: 'Small rounds. After each one you have a program that works.' },
    { t: 'syntax', id: 'texts', title: 'Is this the text I wanted?' },
    {
      t: 'recipe',
      title: 'One round, and why each step',
      steps: [
        ['Write one small test.', 'It says what you want before you think about how.'],
        ['Run it, and see it fail.', 'A test that can’t fail checks nothing.'],
        ['Write just enough code to pass.', 'What no test asks for may never be needed.'],
        ['Run all tests.', 'The new code may have broken an old answer.'],
        ['Tidy up, and run them again.', 'Now you can change the code without fear.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three questions, step by step',
      goal: 'The program above adds an s when the number is above 1. Is every line good English?',
      lab: 'zero',
      rows: [
        { do: '3 is above 1: add the s. Good.', out: '3 pens' },
        { do: '1 is not above 1: no s. Good.', out: '1 pen' },
        { do: '0 is not above 1 either: no s. But we say “0 pens”.', out: '0 pen' },
        { do: 'So the next test is found: 0 should give “0 pens”. It fails, and the next round begins.' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A leap year',
          ask: 'You are to write `is_leap`. Which lines do you write before any code?',
          work: ['2024 is one, and 2023 is not.', '1900 is not one: a full hundred.', '2000 is one: it can be divided by 400.'],
          answer: 'Four examples, and with them you have understood the rule. The code is short after that.',
        },
        {
          title: 'A test that never fails',
          ask: 'You write a test, and it passes at once, before you have written the code. What do you do?',
          work: ['Either the program can do it already.', 'Or the test asks nothing, for example because it compares a thing with itself.', 'Break the code on purpose and run it again.'],
          answer: 'If it still passes, the test is broken. Repair that first.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Repairing a mistake', 'At SQLite, a bug counts as fixed only when a new test shows it.'],
        ['Rules you know beforehand', 'Prices, dates and endings: the right answers are clear before any code is written.'],
      ],
      avoid: ['You are still trying out an idea and don’t know what should come out. Play first, test later.'],
    },
    { t: 'breakit', id: 'self', title: 'This test says ok', say: '`plural(1, "pen")` gives "1 pens". The test should have said FAIL.' },
    {
      t: 'recap',
      mistakes: [
        ['Never seeing the test fail.', 'It stays green, whatever the code does.', 'Run it once before the code is there.'],
        ['Writing ten tests at once.', 'Ten are red, and you don’t know where to begin.', 'One test, one step.'],
      ],
      points: ['Red, green, tidy, and again.', 'The test comes from what you want, not from the code.', 'Small rounds: a program that works is never far away.'],
    },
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
    {
      t: 'start',
      title: 'What the last one left behind',
      scene: 'You weigh flour, but the last cook left sugar in the bowl. The scale is right, and your number is wrong.',
      before: 'All tests use the same cart, because it is there already.',
      trouble: 'The second test finds the things of the first. It fails, though its own code is right, and in another order it passes.',
      idea: 'Let **each test make its own things** and use nothing from before. Then the order doesn’t matter.',
      like: [
        ['cup', 'A clean bowl for each cook', 'a **new cart** in each test'],
        ['scale', 'Setting the scale to 0', 'the **get ready** part'],
        ['receipt', 'Reading the number', 'the **check** at the end'],
      ],
      terms: [
        ['Shared', 'Made once and used by several tests.'],
        ['Get ready', 'The first part of a test: it makes everything the test needs.'],
      ],
    },
    { t: 'viz', algo: 'pl-test-story-bowl', caption: 'Two cooks and one bowl.' },
    {
      t: 'reason',
      steps: [
        ['A test fails, but its code is right. How can that be?', 'It didn’t start from where I thought. Something was there before it.'],
        ['Where does that come from?', 'From the test before. Both use the same cart, and the first one left its things in it.'],
        ['Why did it work yesterday?', 'Yesterday this test ran first. Or it ran alone.'],
        ['Should I empty the cart at the end of each test?', 'If a test fails in the middle, it never gets to its end. Then the next one finds a full cart.'],
        ['So when do I tidy up?', 'At the beginning. Each test makes a **new** cart, and doesn’t care what others did.'],
        ['What have I gained?', 'Every test tells the truth on its own: in any order, alone or with a thousand others.'],
      ],
    },
    { t: 'viz', algo: 'pl-test-fresh', caption: 'Let test 2 go first. Which one fails now?' },
    { t: 'syntax', id: 'setup', title: 'A new cart for each test' },
    {
      t: 'recipe',
      title: 'A test in three parts, and why',
      steps: [
        ['Get ready: make a new cart in the test.', 'Nothing in it can come from somewhere else.'],
        ['Do it: call the one thing you test.', 'If it fails, you know who did it.'],
        ['Check it: compare with the right answer.', 'That is what the test is for.'],
        ['Leave nothing behind.', 'A file or an entry left over is a trap for the next test.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same test twice, step by step',
      goal: 'The program above has one cart for all. The test puts in 40 and 20, and runs two times.',
      lab: 'again',
      rows: [
        { do: 'The cart is made, once. It is empty.' },
        { do: 'First run: 40 and 20 go in. The cart holds 40, 20.', out: 'total 60' },
        { do: 'The run is over, but nobody empties the cart.' },
        { do: 'Second run: 40 and 20 go in again. The cart holds 40, 20, 40, 20.', out: 'total 120' },
        { do: 'Same test, same code, other answer. The cart should be made inside the test.' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A file that is there already',
          ask: 'A test writes marks.txt and checks that it has 3 lines. The second time you run it, there are 6. Why?',
          work: ['The test adds its lines at the end of the file.', 'The file from the first run is still there: 3 lines.', 'So start with a file of its own, in a new empty folder.'],
          answer: 'It was the test’s own old file. Yesterday’s run can leave things behind too.',
        },
        {
          title: 'What day is it?',
          ask: 'A test for “is the shop open?” passes from Monday to Friday and fails on Sunday. What does it share?',
          work: ['It asks the computer for today’s date.', 'The date is something from outside, and it changes.', 'Hand the day in: open("Monday") is true, open("Sunday") is false.'],
          answer: 'The calendar. Whatever a test needs, it should bring along.',
        },
        {
          title: 'The other one first',
          ask: 'In the animation, let test 2 run first. Which one fails now?',
          algo: 'pl-test-fresh',
          input: { first: '2' },
          answer: 'Test 1, though not a letter of it has changed. The one that comes second gets the blame.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Test tools', 'JUnit, a tool for Java, makes a new object of your test class for each test.'],
        ['Finding tests that lean on each other', 'Go can run the tests in a mixed order: `go test -shuffle=on`.'],
      ],
      avoid: ['Things that nobody changes, such as a fixed list of prices. All tests may read the same one.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Making the cart once, above all tests.', 'Each test passes alone, but together they fail.', 'Make it inside each test.'],
        ['Letting test 2 use what test 1 has saved.', 'When test 1 fails, test 2 fails as well, for no reason of its own.', 'Test 2 makes what it needs.'],
      ],
      points: ['Get ready, do it, check it.', 'A test must pass alone, first, last and twice.', 'If the order matters, something is shared.'],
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
    {
      t: 'start',
      title: 'Two hundred tests, one command',
      scene: 'Your program has 200 checks in 12 files. Do you call each of them by hand, and count what failed?',
      before: 'You write a list of calls in main, and add a line for each new test.',
      trouble: 'One forgotten line, and a test never runs. Nobody notices, because a test that doesn’t run doesn’t fail.',
      idea: 'Let a **tool** find the tests by itself, run each one, count, and say what went wrong.',
      like: [
        ['clipboard', 'The teacher with the class list', 'the **test tool**'],
        ['tag', 'The name on each paper', 'the mark by which it **finds** a test'],
        ['stamp', 'Passed or failed, on each paper', 'the **report**'],
      ],
      terms: [
        ['Report', 'What the tool prints at the end: which tests failed, and how many passed.'],
        ['Exit code', 'A number a program hands back when it ends. 0 means that all went well.'],
      ],
    },
    { t: 'viz', algo: 'pl-test-story-doors', caption: 'A list from last year, and a walk along the corridor.' },
    {
      t: 'reason',
      steps: [
        ['Who calls my tests?', 'So far I do: one line in main for each.'],
        ['What if I forget one?', 'Then it never runs. And I hear nothing, because only a test that runs can fail.'],
        ['Can the program find them by itself?', { any: 'Yes, if they can be recognised: by their name, or by a mark in front of them.', c: 'C can’t look through its own functions. But I can put all tests into one table and walk along that.' }],
        ['What should happen when one fails?', 'Note it and go on. I want to know about **all** of them, not only the first.'],
        ['What do I want to read at the end?', 'How many ran, how many failed, and for each of those: what came, and what was wanted.'],
        ['And if nobody is there to read it?', 'Then a number must say it: the **exit code**, 0 for all well. Another program can look at that.'],
      ],
    },
    { t: 'viz', algo: 'pl-test-tool', caption: 'One of the three fails. What happens to the test after it?' },
    { t: 'syntax', id: 'tool', title: 'A test the tool can find' },
    { t: 'project', id: 'tool', title: 'One command', say: 'The limit in `cost` is wrong again. Read what the tool says about it.' },
    {
      t: 'recipe',
      title: 'What the tool does, and why',
      steps: [
        ['Find all tests.', 'You can’t forget to call one.'],
        ['Run them one by one.', 'So each failure has a name.'],
        ['Say what came back and what was wanted.', 'Often that alone shows the mistake.'],
        ['Count, and hand back an exit code.', 'Then another program can see at once whether all is well.'],
      ],
    },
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
      t: 'worked',
      title: 'The small tool, step by step',
      goal: 'The program above runs three tests from a table: 100 g for 40, 2000 g for 70, and 3000 g for 100.',
      lab: 'runner',
      rows: [
        { do: 'Before the first test, nothing has passed.', now: { passed: '0' } },
        { do: '100 g gives 40. That is right: count it.', now: { passed: '1' } },
        { do: '2000 g is not below 2000, so it gives 100, not 70.', now: { passed: '1' }, out: 'FAIL 2000' },
        { do: '3000 g gives 100. That is right: count it.', now: { passed: '2' } },
        { do: 'All tests have run. Print the count.', now: { passed: '2' }, out: '2 of 3 passed' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A test nobody ran',
          ask: 'The report says “0 failed”. You are happy. Then you see “0 tests ran”. What happened?',
          work: ['The tool found nothing, for example because the names are not what it looks for.', '0 failed is true, and worth nothing.', 'Look at both numbers.'],
          answer: 'Always read how many ran. If it was 212 yesterday and is 180 today, ask why.',
        },
        {
          title: 'A guard at the gate',
          ask: 'Five people work on one program. How do you make sure that nobody hands in something broken?',
          work: ['Each change is sent to a server first.', 'It runs all tests and looks at the exit code.', '0: the change goes in. Anything else: it goes back, with the report.'],
          answer: 'Nobody has to remember anything. It is called **continuous integration**.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Checking each change', 'On GitHub, a computer runs the tests. Exit code 0 is a success, any other number a failure.'],
        ['The languages themselves', 'Python is tested with its own test tools. The tests are in its source, in `Lib/test`.'],
      ],
      avoid: ['A program of 20 lines that you try once. The tool then takes longer to set up than the check.'],
    },
    {
      t: 'recap',
      mistakes: [
        ['Giving a test a name the tool doesn’t look for.', 'All is green, but the number of tests is too small.', 'Look at the count, not only at the colour.'],
        ['Reading only that something failed.', 'You guess and change things at random.', 'Read the line with what came back and what was wanted.'],
      ],
      points: ['The tool finds, runs, compares and counts.', 'One command, so you really do it.', 'Exit code 0 means that all tests passed.'],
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
