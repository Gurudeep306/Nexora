import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-errors',
  problems: [
    {
      id: 'again',
      kind: 'like',
      title: 'Ask until it is a number',
      task: 'A machine asks how many tickets. Go through the words: for each one that is not a number, print `again`. At the **first** number, print it with `tickets` and stop. If no number comes at all, print `nobody answered`.',
      tests: [
        { input: 'two 2 3\n', output: 'again\n2 tickets\n' },
        { input: '4\n', output: '4 tickets\n' },
        { input: 'many some\n', output: 'again\nagain\nnobody answered\n' },
        { input: '5 x\n', output: '5 tickets\n' },
        { input: 'abc 3x 7\n', output: 'again\nagain\n7 tickets\n' },
        { input: '0 1\n', output: '0 tickets\n' },
      ],
      hints: [
        'Try to turn each word into a number. What does your language do if that fails?',
        'A failed word is no reason to stop the loop, only to print `again`. A number is.',
        'How do you know after the loop that no number came? Remember it when one comes.',
      ],
      after: {
        idea: 'A wrong answer is a normal thing, not the end. Catch it, say so, and ask for the next one.',
        use: 'A number field on a web page does this for you: it does not accept text that is no number.',
      },
      slips: [
        { id: 'goes-on', out: ['again\n2 tickets\n3 tickets\n', '4 tickets\n', 'again\nagain\nnobody answered\n', '5 tickets\nagain\n', 'again\nagain\n7 tickets\n', '0 tickets\n1 tickets\n'], say: 'The first number is the answer. After it, nobody is asked any more.' },
        { id: 'made-zero', out: ['0 tickets\n', '4 tickets\n', '0 tickets\n', '5 tickets\n', '0 tickets\n', '0 tickets\n'], say: 'A word that is no number has become 0. That is an answer nobody gave.' },
        { id: 'still-nobody', out: ['again\n2 tickets\nnobody answered\n', '4 tickets\nnobody answered\n', 'again\nagain\nnobody answered\n', '5 tickets\nnobody answered\n', 'again\nagain\n7 tickets\nnobody answered\n', '0 tickets\nnobody answered\n'], say: 'Someone answered, and then the program says that nobody did.' },
        { id: 'half-number', out: ['again\n2 tickets\n', '4 tickets\n', 'again\nagain\nnobody answered\n', '5 tickets\n', 'again\n3 tickets\n', '0 tickets\n'], say: '`3x` is not a number. This way of reading takes the 3 and drops the rest without a word.', langs: ['c', 'cpp', 'js'] },
      ],
    },
    {
      id: 'seat',
      kind: 'like',
      title: 'A seat on the bus',
      task: 'The bus has seats 1 to 5. Finish `book`: it marks the seat as taken, or it **fails with a reason**, `no such seat` or `already taken`. The rest of the program prints the reason, or `booked` and the seat.',
      tests: [
        { input: '3 3 6 1\n', output: 'booked 3\nalready taken\nno such seat\nbooked 1\n' },
        { input: '0 5\n', output: 'no such seat\nbooked 5\n' },
        { input: '1 2 3 4 5\n', output: 'booked 1\nbooked 2\nbooked 3\nbooked 4\nbooked 5\n' },
        { input: '5 5 5\n', output: 'booked 5\nalready taken\nalready taken\n' },
        { input: '2 -1 2\n', output: 'booked 2\nno such seat\nalready taken\n' },
      ],
      hints: [
        'Two things can go wrong. Check both before you change anything.',
        'Which check has to come first? You can’t look at a seat that isn’t there.',
        'Only when nothing is wrong, mark the seat. The next one who asks for it must be refused.',
      ],
      after: {
        idea: 'Check everything first, change something only then. And say which of the reasons it was.',
        use: 'Web servers keep reasons apart too: 404 means that it is not there, 409 that it does not go with how things are now.',
      },
      slips: [
        { id: 'seat-zero', out: ['booked 3\nalready taken\nno such seat\nbooked 1\n', 'booked 0\nbooked 5\n', 'booked 1\nbooked 2\nbooked 3\nbooked 4\nbooked 5\n', 'booked 5\nalready taken\nalready taken\n', 'booked 2\nno such seat\nalready taken\n'], say: 'There is no seat 0. The seats begin at 1.' },
        { id: 'not-marked', out: ['booked 3\nbooked 3\nno such seat\nbooked 1\n', 'no such seat\nbooked 5\n', 'booked 1\nbooked 2\nbooked 3\nbooked 4\nbooked 5\n', 'booked 5\nbooked 5\nbooked 5\n', 'booked 2\nno such seat\nbooked 2\n'], say: 'A seat was given to two people. Nobody has marked it as taken.' },
        { id: 'one-reason', out: ['booked 3\nno such seat\nno such seat\nbooked 1\n', 'no such seat\nbooked 5\n', 'booked 1\nbooked 2\nbooked 3\nbooked 4\nbooked 5\n', 'booked 5\nno such seat\nno such seat\n', 'booked 2\nno such seat\nno such seat\n'], say: 'Someone asks for a seat that is taken, and hears that there is no such seat. The two reasons are different.' },
      ],
    },
    {
      id: 'clock',
      kind: 'mix',
      stop: 'pl-strings',
      title: 'Is that a time?',
      task: 'Finish `minutes`: it turns a text such as `7:45` into the minutes since midnight, here 465. Hours go from 0 to 23, minutes from 0 to 59. For any other text it fails, and the program prints `no time`.',
      tests: [
        { input: '7:45 25:10\n', output: '465\nno time\n' },
        { input: '7:60 7:59\n', output: 'no time\n479\n' },
        { input: '745 0:00\n', output: 'no time\n0\n' },
        { input: '23:59 24:00\n', output: '1439\nno time\n' },
        { input: '7:5x x:30\n', output: 'no time\nno time\n' },
        { input: '-1:30 12:-1 12:05\n', output: 'no time\nno time\n725\n' },
        { input: '7: :30 7:45:10\n', output: 'no time\nno time\nno time\n' },
      ],
      hints: [
        'Find the colon. What if there is none?',
        'What stands before it and what comes after it must both be numbers.',
        'A number alone is not enough. Check both limits before you work out the answer.',
      ],
      after: {
        idea: 'Text from outside is only a time after three questions: the right form, real numbers, inside the limits.',
        use: '`LocalTime.of` in Java checks the same limits, 0 to 23 and 0 to 59, and fails for anything else.',
      },
      slips: [
        { id: 'no-limits', out: ['465\n1510\n', '480\n479\n', 'no time\n0\n', '1439\n1440\n', 'no time\nno time\n', '-30\n719\n725\n', 'no time\nno time\nno time\n'], say: 'Numbers with a colon are not enough. A day has no hour 25.' },
        { id: 'one-too-many', out: ['465\nno time\n', '480\n479\n', 'no time\n0\n', '1439\n1440\n', 'no time\nno time\n', 'no time\nno time\n725\n', 'no time\nno time\nno time\n'], say: 'There is no minute 60 and no hour 24. After 59 comes 0 again.' },
      ],
    },
    {
      id: 'group',
      kind: 'hard',
      title: 'All of it, or nothing',
      task: 'There are 100 rupees in the box. Each line is a group of payments. Pay a group only if **every** word is a number and there is enough for all of them. If not, take nothing and print `refused`. Otherwise print what is left.',
      tests: [
        { input: '30 20\n40 20\n50\n', output: '50\nrefused\n0\n' },
        { input: '10 x\n100\n', output: 'refused\n0\n' },
        { input: '60 60\n60\nx\n40\n', output: 'refused\n40\nrefused\n0\n' },
        { input: 'x\n', output: 'refused\n' },
        { input: '99\n2\n1\n', output: '1\nrefused\n0\n' },
        { input: '20 30 90\n50 x 10\n25\n', output: 'refused\nrefused\n75\n' },
      ],
      hints: [
        'Do one line at a time. How much does the whole group cost?',
        'You only know at the end of the line whether all of it is fine. So nothing may be paid before that.',
        'Work on a second number, and give it back to the box when the line has gone well.',
      ],
      after: {
        idea: 'Try it on a copy. Only when all of it has worked does the copy become the real thing.',
        use: 'A bank transfer works like this: the money leaves one account and reaches the other, or nothing happens at all.',
      },
      slips: [
        { id: 'half-paid', out: ['50\nrefused\nrefused\n', 'refused\nrefused\n', 'refused\nrefused\nrefused\n0\n', 'refused\n', '1\nrefused\n0\n', 'refused\nrefused\nrefused\n'], say: 'The group was refused, but its first payments are gone from the box. Refused means that nothing has changed.' },
        { id: 'skipped', out: ['50\nrefused\n0\n', '90\nrefused\n', 'refused\n40\n40\n0\n', '100\n', '1\nrefused\n0\n', 'refused\n40\n15\n'], say: 'A word was no number. You left it out and paid the others, but then the whole group should be refused.' },
        { id: 'gives-up', out: ['50\nrefused\n', 'refused\n', 'refused\n', 'refused\n', '1\nrefused\n', 'refused\n'], say: 'After a refused group it is the next one’s turn. Your program stops there.' },
      ],
    },
  ],
}
export default set
