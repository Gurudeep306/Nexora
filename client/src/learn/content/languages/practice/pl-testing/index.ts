import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-testing',
  problems: [
    {
      id: 'catch-them',
      kind: 'like',
      title: 'Tests that catch the mistake',
      task: 'A ticket costs 10 for anyone under 12, 20 from 12 to 59, and 10 again from 60 on. Version 1 of `price` is right. Versions 2 to 5 each have one mistake. Finish the list of tests, so that every wrong version is caught.',
      tests: [
        { input: '1\n', output: 'all tests pass\n' },
        { input: '2\n', output: 'caught\n' },
        { input: '3\n', output: 'caught\n' },
        { input: '4\n', output: 'caught\n' },
        { input: '5\n', output: 'caught\n' },
      ],
      hints: [
        'The three tests that are there stand in the middle of each range. Mistakes sit at the limits.',
        'There are two limits, and each has two sides. Which four ages are that?',
        'Work out the price yourself, from the text and not from the program. Otherwise the test repeats the mistake.',
      ],
      after: {
        idea: 'Mistakes sit at limits. Test the last value before each limit, and the first one after it.',
        use: 'The tool PIT tests your tests like this: it puts small mistakes into a Java program and looks whether a test fails.',
      },
      slips: [
        { id: 'one-side', out: ['all tests pass\n', 'caught\n', 'caught\n', 'all tests pass\n', 'all tests pass\n'], say: 'You test the first age after each limit, but not the last one before it. Some wrong versions still get through.' },
        { id: 'wrong-wish', out: ['caught\n', 'all tests pass\n', 'caught\n', 'caught\n', 'caught\n'], say: 'Version 1 is right, and still it is caught. So one of your tests wants a wrong price.' },
      ],
    },
    {
      id: 'close',
      kind: 'like',
      title: 'Near enough',
      task: 'A test that compares numbers with a decimal point should not ask for exactly the same. Each pair is what is wanted and what a program gave. Print `ok` if the two are **less than 0.01** apart, on either side, and `FAIL` otherwise.',
      tests: [
        { input: '0.3 0.30000000000000004\n', output: 'ok\n' },
        { input: '2.5 2.6 2.6 2.5\n', output: 'FAIL\nFAIL\n' },
        { input: '1 1 1 1.02 3 2.95\n', output: 'ok\nFAIL\nFAIL\n' },
        { input: '100 99.995 100 100.005\n', output: 'ok\nok\n' },
        { input: '-2 2 -0.5 -0.501\n', output: 'FAIL\nok\n' },
      ],
      hints: [
        'How far apart are two numbers? Take one away from the other.',
        'The result can be below 0, when the second number is larger. That is still a distance.',
        'Turn a negative distance round, then compare it with 0.01.',
      ],
      after: {
        idea: 'Do not ask whether two such numbers are the same. Ask how far apart they are.',
        use: 'NumPy has a function for it: `isclose` says whether numbers are equal within a small distance.',
      },
      slips: [
        { id: 'exactly', out: ['FAIL\n', 'FAIL\nFAIL\n', 'ok\nFAIL\nFAIL\n', 'FAIL\nFAIL\n', 'FAIL\nFAIL\n'], say: 'You ask for exactly the same number. Numbers with a decimal point are often off by a tiny bit.' },
        { id: 'one-way', out: ['ok\n', 'ok\nFAIL\n', 'ok\nok\nFAIL\n', 'ok\nok\n', 'ok\nok\n'], say: 'Too large is found, too small is not, or the other way round. A difference below 0 is far away too.' },
        { id: 'too-wide', out: ['ok\n', 'FAIL\nFAIL\n', 'ok\nok\nok\n', 'ok\nok\n', 'FAIL\nok\n'], say: '1 and 1.02 are 0.02 apart, and that is too far. How many zeros has your limit?' },
      ],
    },
    {
      id: 'should-fail',
      kind: 'mix',
      stop: 'pl-errors',
      title: 'It should have failed',
      task: '`share` divides sweets among children, and **fails** if there are no children. Each line is a test: sweets, children, and what is wanted, a number or the word `error`. Print `ok` if just that happens, and `FAIL` if not.',
      tests: [
        { input: '12 3 4\n5 0 error\n', output: 'ok\nok\n' },
        { input: '6 2 error\n', output: 'FAIL\n' },
        { input: '6 0 6\n0 0 0\n', output: 'FAIL\nFAIL\n' },
        { input: '7 2 4\n7 2 3\n', output: 'FAIL\nok\n' },
        { input: '0 0 error\n0 4 0\n8 8 error\n', output: 'ok\nok\nFAIL\n' },
      ],
      hints: [
        'Two things can happen: `share` gives a number, or it fails. Two things can be wanted. That makes four cases.',
        'It gave a number: then `ok` only if a number was wanted, and the same one.',
        'It failed: then `ok` only if `error` was wanted.',
      ],
      after: {
        idea: 'An error can be the right answer. Then a test has to fail if the error does not come.',
        use: 'In pytest, `pytest.raises` says just this: here I expect an error, and which one.',
      },
      slips: [
        { id: 'error-is-bad', out: ['ok\nFAIL\n', 'FAIL\n', 'FAIL\nFAIL\n', 'FAIL\nok\n', 'FAIL\nok\nFAIL\n'], say: 'An error was wanted, and it came. That test has passed.' },
        { id: 'none-came', out: ['ok\nok\n', 'ok\n', 'FAIL\nFAIL\n', 'FAIL\nok\n', 'ok\nok\nok\n'], say: 'An error was wanted, and none came. Nobody noticed that `share` went on as if all was well.' },
        { id: 'any-error', out: ['ok\nok\n', 'FAIL\n', 'ok\nok\n', 'FAIL\nok\n', 'ok\nok\nFAIL\n'], say: 'A number was wanted, and `share` failed. You say ok to every error.' },
      ],
    },
    {
      id: 'culprit',
      kind: 'hard',
      title: 'Which change broke it?',
      task: 'A program got `n` changes, up to 1000. One of them broke it, and it has been broken ever since; the last one is broken for sure. `works(i)` runs the test after change `i`, but only **10 times**. Print the change that broke it.',
      tests: [
        { input: '8 3\n', output: '3\n' },
        { input: '1000 700\n', output: '700\n' },
        { input: '1000 1\n', output: '1\n' },
        { input: '1000 1000\n', output: '1000\n' },
        { input: '1 1\n', output: '1\n' },
        { input: '1000 999\n', output: '999\n' },
        { input: '7 2\n', output: '2\n' },
      ],
      hints: [
        'Trying them one by one takes up to 1000 tests. How much can one test tell you?',
        'Test the one in the middle. If it works, the culprit comes later. If not, it is this one or an earlier one.',
        'Keep two limits: everything before the first works, and the second is broken. Stop when they meet.',
      ],
      after: {
        idea: 'One test in the middle rules out half of all changes. So 1000 changes need only 10 tests.',
        use: 'The Linux project asks its users to find a bad change like this, with `git bisect`.',
      },
      slips: [
        { id: 'one-by-one', out: ['3\n', 'too many tests\n', '1\n', 'too many tests\n', '1\n', 'too many tests\n', '2\n'], say: 'That took more than 10 tests. Every test should halve what is left, not take away one change.' },
        { id: 'still-worked', out: ['2\n', '699\n', '0\n', '999\n', '0\n', '998\n', '1\n'], say: 'That is the last one that still worked. The one after it broke the program.' },
      ],
    },
  ],
}
export default set
