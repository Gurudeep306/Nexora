import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-iteration',
  problems: [
    {
      id: 'better',
      kind: 'like',
      title: 'Better than last time',
      task: 'The program reads how many students there are, their marks in the last test, and then their marks in this one, in the same order. Print how many got **better**, and how many marks they gained together.',
      tests: [
        { input: '4\n50 60 70 80\n55 60 72 75\n', output: '2 7\n' },
        { input: '1\n40\n40\n', output: '0 0\n' },
        { input: '3\n10 20 30\n30 20 10\n', output: '1 20\n' },
        { input: '2\n10 20\n15 30\n', output: '2 15\n' },
        { input: '2\n9 8\n5 4\n', output: '0 0\n' },
      ],
      hints: [
        'Both lists have the same order. So walk through them side by side.',
        'For each student there are two marks, the old one and the new one. Only a higher new one counts.',
        'For those, count 1 and add the difference. Everyone else changes neither number.',
      ],
      after: {
        idea: 'Two lists in the same order are one list of pairs. Take one pair at a time.',
        use: '`SUMPRODUCT` in Excel walks along two columns side by side in this way.',
      },
      slips: [
        { id: 'losses-too', out: ['2 2\n', '0 0\n', '1 0\n', '2 15\n', '0 -8\n'], say: 'The marks that others lost are in your sum. Only those who got better count.' },
        { id: 'same-too', out: ['3 7\n', '1 0\n', '2 20\n', '2 15\n', '0 0\n'], say: 'Someone with the same mark as last time did not get better.' },
      ],
    },
    {
      id: 'bicycle',
      kind: 'like',
      title: 'Enough for the bicycle',
      task: 'Read the price of a bicycle, and then how much goes into the money box each day. Print the number of the **first day** on which there is enough, or `not yet`.',
      tests: [
        { input: '100\n40 30 30 50\n', output: '3\n' },
        { input: '50\n60\n', output: '1\n' },
        { input: '90\n20 30\n', output: 'not yet\n' },
        { input: '30\n10 10 10\n', output: '3\n' },
        { input: '25\n10 10 10 40\n', output: '3\n' },
        { input: '60\n10 20 70 5\n', output: '3\n' },
        { input: '30\n10 19 5\n', output: '3\n' },
      ],
      hints: [
        'Keep a sum, and let it grow day by day.',
        'After each day, look: is it enough now? Exactly the price is enough.',
        'With the first yes the answer is known. What comes later does not matter any more.',
      ],
      after: {
        idea: 'Keep a sum, ask after every step, and stop at the first yes.',
        use: 'The search tool `grep -q` stops at the first match too. Reading the rest of a large file would change nothing.',
      },
      slips: [
        { id: 'more-than', out: ['4\n', '1\n', 'not yet\n', 'not yet\n', '3\n', '3\n', '3\n'], say: 'When the box holds exactly the price, you can buy the bicycle.' },
        { id: 'last-day', out: ['4\n', '1\n', 'not yet\n', '3\n', '4\n', '4\n', '3\n'], say: 'There was enough before that day. You walked on to the end, although the answer was known.' },
        { id: 'one-day', out: ['not yet\n', '1\n', 'not yet\n', 'not yet\n', '4\n', '3\n', 'not yet\n'], say: 'You compared the price with what came in on one day. The money of the days before is still in the box.' },
      ],
    },
    {
      id: 'short-name',
      kind: 'mix',
      stop: 'pl-strings',
      title: 'The short form of a name',
      task: '`Board of Control for Cricket in India` is called BCCI. Read a name and print its short form: the first letters of all words that begin with a **capital** letter, with nothing between them.',
      tests: [
        { input: 'Board of Control for Cricket in India\n', output: 'BCCI\n' },
        { input: 'Indian Space Research Organisation\n', output: 'ISRO\n' },
        { input: 'Reserve Bank of India\n', output: 'RBI\n' },
        { input: 'Nexora\n', output: 'N\n' },
        { input: 'the State Bank of Mysore\n', output: 'SBM\n' },
        { input: 'McLeod Road School\n', output: 'MRS\n' },
      ],
      hints: [
        'Three small steps: split the line into words, keep some of them, take one letter of each.',
        'Which words stay? Look at the first letter, and ask whether it is a capital.',
        'Capitals lie between `A` and `Z`. At the end, join the letters without a space.',
      ],
      after: {
        idea: 'Keep some, change each, join them. Many programs are just these three steps in a row.',
        use: 'Apache Spark has the same two steps, filter and map, for data spread over many computers.',
      },
      slips: [
        { id: 'every-word', out: ['BoCfCiI\n', 'ISRO\n', 'RBoI\n', 'N\n', 'tSBoM\n', 'MRS\n'], say: 'Small words like `of` and `for` are in it too. Keep only words with a capital at the start.' },
        { id: 'spaced', out: ['B C C I\n', 'I S R O\n', 'R B I\n', 'N\n', 'S B M\n', 'M R S\n'], say: 'The right letters, but with gaps. A short form is written as one word.' },
        { id: 'all-capitals', out: ['BCCI\n', 'ISRO\n', 'RBI\n', 'N\n', 'SBM\n', 'MLRS\n'], say: 'You took every capital letter. In McLeod the L is a capital too, but it does not begin the word.' },
      ],
    },
    {
      id: 'empty-shop',
      kind: 'hard',
      title: 'Nobody in the shop',
      task: 'Every visit to a shop is a pair of times in minutes: in and out. Read how many visits there are, and the visits in **any** order. Print for how many minutes the shop was empty between the first visit and the last.',
      tests: [
        { input: '3\n20 30\n0 10\n5 12\n', output: '8\n' },
        { input: '3\n0 100\n10 20\n120 130\n', output: '20\n' },
        { input: '2\n0 10\n10 20\n', output: '0\n' },
        { input: '1\n5 9\n', output: '0\n' },
        { input: '3\n0 50\n10 20\n30 40\n', output: '0\n' },
        { input: '4\n40 50\n0 10\n60 65\n45 58\n', output: '32\n' },
        { input: '2\n70 80\n10 20\n', output: '50\n' },
      ],
      hints: [
        'Sort the visits by the time they begin. Keep each pair together.',
        'Then walk through them. The shop is empty if the next one comes after everybody has left.',
        'Who came last does not have to leave last. So remember the **latest** time anyone goes, not the time of the visit before.',
      ],
      after: {
        idea: 'Put things in order first. Then one number, the latest end so far, is all you must remember.',
        use: 'Google Calendar can tell an app when a person is busy. The free times are the gaps, found like this.',
      },
      slips: [
        { id: 'one-before', out: ['8\n', '100\n', '0\n', '0\n', '10\n', '32\n', '50\n'], say: 'You looked at the visit before only. Someone who came earlier may still be in the shop.' },
        { id: 'as-written', out: ['0\n', '20\n', '0\n', '0\n', '0\n', '10\n', '0\n'], say: 'The visits are not in order of time. Without sorting, the one before in the list is not the one before in time.' },
        { id: 'below-zero', out: ['3\n', '-70\n', '0\n', '0\n', '-60\n', '27\n', '50\n'], say: 'When two visits overlap, your gap is below 0, and it takes minutes away from the real gaps.' },
      ],
    },
  ],
}
export default set
