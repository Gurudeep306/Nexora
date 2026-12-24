import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-scope',
  problems: [
    {
      id: 'last-empty',
      kind: 'like',
      title: 'The last empty hour',
      task: 'The program has read how many customers came in each hour. Print the number of the **last** hour with nobody, counting from 1. If there was none, print 0.',
      tests: [
        { input: '3 0 5 0 2\n', output: '4\n' },
        { input: '1 2\n', output: '0\n' },
        { input: '0 7 7\n', output: '1\n' },
        { input: '4 0\n', output: '2\n' },
      ],
      hints: [
        'The answer is found inside the loop but printed after it. Where must its name be made?',
        'The number of the hour has to live as long as the loop, too.',
        'Whenever an hour is empty, write its number down. A later one simply replaces it.',
      ],
      slips: [
        { id: 'first', out: ['2\n', '0\n', '1\n', '2\n'], say: 'That is the first empty hour. A later one should replace it.' },
        { id: 'position', out: ['3\n', '0\n', '0\n', '1\n'], say: 'You count from 0. The first hour is number 1.' },
      ],
    },
    {
      id: 'cinema',
      kind: 'like',
      title: 'In and out of the cinema',
      task: '1 means that somebody goes in, 0 that somebody comes out. Finish the two functions. Both change the same **shared** counter. Print how many are inside at the end.',
      tests: [
        { input: '1 1 0 1\n', output: '2\n' },
        { input: '1 0\n', output: '0\n' },
        { input: '1 1 1 1 0\n', output: '3\n' },
      ],
      hints: [
        'The counter is made outside both functions, so both can reach it.',
        'Coming in adds 1, going out takes 1 away.',
        'If nothing changes, a function may have made a counter of its own.',
      ],
      slips: [
        { id: 'only-in', out: ['3\n', '1\n', '4\n'], say: 'You count everybody who went in. Those who came out are still counted.' },
        { id: 'turned', out: ['-2\n', '0\n', '-3\n'], say: 'In and out are the wrong way round.' },
        { id: 'own', langs: ['c', 'cpp', 'java', 'python', 'js', 'go'], out: ['0\n', '0\n', '0\n'], say: 'The shared counter never moved. Each function changed a counter of its own.' },
      ],
    },
    {
      id: 'best-week',
      kind: 'mix',
      stop: 'pl-patterns',
      title: 'The best week',
      task: 'You run on 4 days a week. The program has read the number of weeks, then all the km in one line. Print the number of the week with the **most** km, and its km. If two are equal, take the first.',
      tests: [
        { input: '2\n5 3 0 8 10 10 5 6\n', output: '2 31\n' },
        { input: '3\n4 4 4 4 1 2 3 4 0 0 0 9\n', output: '1 16\n' },
        { input: '2\n1 1 1 1 2 2 0 0\n', output: '1 4\n' },
        { input: '1\n0 6 0 0\n', output: '1 6\n' },
        { input: '1\n0 0 0 0\n', output: '1 0\n' },
      ],
      hints: [
        'Two loops: the outer one goes through the weeks, the inner one through 4 days.',
        'One name starts afresh for every week. Two others must live through all of them.',
        'Day `day` of week `week` stands at position `week * 4 + day`, when both count from 0.',
      ],
      slips: [
        { id: 'carried', out: ['2 47\n', '3 35\n', '2 8\n', '1 6\n', '1 0\n'], say: 'The second week starts with the km of the first. Where is your sum made?' },
        { id: 'from-zero', out: ['1 31\n', '0 16\n', '0 4\n', '0 6\n', '0 0\n'], say: 'The km are right, but the first week is number 1, not 0.' },
        { id: 'no-run', out: ['2 31\n', '1 16\n', '1 4\n', '1 6\n', '0 0\n'], say: 'There is no week 0. When nobody ran at all, the first week is still the best one, with 0 km.' },
      ],
    },
    {
      id: 'bell',
      kind: 'hard',
      title: 'The impatient visitor',
      task: 'Write a function for a doorbell. It gets the second of a press. The bell rings only when its last **ring** is at least 5 seconds ago; the first press always rings. Print how many rings there were.',
      tests: [
        { input: '0 3 6 8 12\n', output: '3\n' },
        { input: '3 4\n', output: '1\n' },
        { input: '10 15 19 20\n', output: '3\n' },
        { input: '1 2 3 4 5 6 7\n', output: '2\n' },
        { input: '0 4 8\n', output: '2\n' },
      ],
      hints: [
        'The function has to remember one thing from call to call. What is it?',
        "A press that doesn't ring changes nothing. So when do you write the time down?",
        'Before the first press there was no ring. Start with a time so early that 0 is fine too.',
      ],
      slips: [
        { id: 'press', out: ['1\n', '1\n', '2\n', '1\n', '1\n'], say: "You measure from the last press. A press that stayed silent doesn't count." },
        { id: 'forgets', out: ['5\n', '2\n', '4\n', '7\n', '3\n'], say: "Every press rings. The function doesn't remember when it last rang." },
        { id: 'first', out: ['2\n', '0\n', '3\n', '1\n', '1\n'], say: 'The first press must ring. Your memory starts as if the bell had rung at second 0.' },
      ],
    },
  ],
}
export default set
