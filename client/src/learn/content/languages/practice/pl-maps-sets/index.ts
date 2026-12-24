import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-maps-sets',
  problems: [
    {
      id: 'inside',
      kind: 'like',
      title: 'Still in the library',
      task: 'The door of a library notes every name that passes. The first time someone goes in, the next time out, then in again, and so on. Read the names. Print how many people are still **inside** at the end.',
      tests: [
        { input: 'asha ravi asha meena\n', output: '2\n' },
        { input: 'ravi\n', output: '1\n' },
        { input: 'dev dev\n', output: '0\n' },
        { input: 'zoya zoya zoya\n', output: '1\n' },
        { input: 'asha ravi meena meena ravi dev ravi\n', output: '3\n' },
      ],
      hints: [
        'Keep a set of everyone who is inside right now.',
        'For each name, ask whether it is in the set. That tells you if the person goes in or out.',
        'Not in the set: put the name in. In the set: take it out again.',
      ],
      after: {
        idea: 'A set can remember a state: in it or not. Nothing has to be counted.',
        use: 'Web pages switch things on and off like this: `classList.toggle` takes a name out if it is there, and adds it if not.',
      },
      slips: [
        { id: 'ever', out: ['3\n', '1\n', '1\n', '1\n', '4\n'], say: 'That is how many people came at all. Some of them have gone home.' },
        { id: 'gone-for-good', out: ['2\n', '1\n', '0\n', '0\n', '2\n'], say: 'Someone who left can come back. After three passes Zoya is inside again.' },
      ],
    },
    {
      id: 'socks',
      kind: 'like',
      title: 'Pairs of socks',
      task: 'The washing is dry. Read the colour of every sock. Two socks of the same colour make a pair. Print how many pairs there are.',
      tests: [
        { input: 'red blue red red blue green\n', output: '2\n' },
        { input: 'red red red red\n', output: '2\n' },
        { input: 'red\n', output: '0\n' },
        { input: 'blue red\n', output: '0\n' },
        { input: 'grey blue grey grey blue grey grey\n', output: '3\n' },
      ],
      hints: [
        'First find out how many socks there are of each colour.',
        'How many pairs do 5 grey socks make? One of them stays alone.',
        'Count each colour, then add up the counts, each divided by 2 without a rest.',
      ],
      after: {
        idea: 'First count by kind, then ask each count one question. The order of the socks does not matter.',
        use: 'Databases answer such questions all day: `GROUP BY city` with `count(*)` gives the number of addresses in each city.',
      },
      slips: [
        { id: 'half', out: ['3\n', '2\n', '0\n', '1\n', '3\n'], say: 'Half of all socks are not all pairs. A blue one and a red one do not go together.' },
        { id: 'colours', out: ['2\n', '1\n', '0\n', '0\n', '2\n'], say: 'You counted the colours that have a pair. Four red socks make two pairs, not one.' },
      ],
    },
    {
      id: 'letters',
      kind: 'mix',
      stop: 'pl-text',
      title: 'Names by letter',
      task: 'Read names in small letters. For each first letter print one line: the letter, then its names in the order you read them, with spaces between. The letters come in order of the **alphabet**.',
      tests: [
        { input: 'ravi asha ria amit\n', output: 'a asha amit\nr ravi ria\n' },
        { input: 'zoya\n', output: 'z zoya\n' },
        { input: 'meena dev mohan isha dev\n', output: 'd dev dev\ni isha\nm meena mohan\n' },
        { input: 'tara sana tina uma sonu\n', output: 's sana sonu\nt tara tina\nu uma\n' },
      ],
      hints: [
        'You need a list of names for each letter: a map from a letter to a list.',
        'If a letter is new, it gets an empty list first. Then the name is added to its list.',
        'At the end, walk through the letters in order. A map that sorts its keys does it for you.',
      ],
      after: {
        idea: 'The value of a map can be a list. So one key can lead to many things.',
        use: 'A search in a database uses such a map: from each word to the list of places where it stands.',
      },
      slips: [
        { id: 'last-one', out: ['a amit\nr ria\n', 'z zoya\n', 'd dev\ni isha\nm mohan\n', 's sonu\nt tina\nu uma\n'], say: 'Only the last name of each letter is left. A new name should join the list, not replace it.' },
        { id: 'as-they-came', out: ['r ravi ria\na asha amit\n', 'z zoya\n', 'm meena mohan\nd dev dev\ni isha\n', 't tara tina\ns sana sonu\nu uma\n'], say: 'The groups are right, but their letters stand in the order you met them. The alphabet should decide.' },
      ],
    },
    {
      id: 'tickets',
      kind: 'hard',
      title: 'The tickets on the floor',
      task: 'A traveller dropped the tickets of a journey, and now they lie in any order. Each has two cities: **from** and **to**. No city was visited twice. Read the pairs. Print the cities in the order of the journey, one on each line.',
      tests: [
        { input: 'pune nashik mumbai pune nashik indore\n', output: 'mumbai\npune\nnashik\nindore\n' },
        { input: 'delhi agra\n', output: 'delhi\nagra\n' },
        { input: 'goa kochi surat bhopal bhopal goa\n', output: 'surat\nbhopal\ngoa\nkochi\n' },
        { input: 'agra delhi delhi jaipur jaipur ajmer\n', output: 'agra\ndelhi\njaipur\najmer\n' },
        { input: 'puri patna gaya surat patna gaya agra puri\n', output: 'agra\npuri\npatna\ngaya\nsurat\n' },
      ],
      hints: [
        'Once you know the first city, a map from **from** to **to** leads you on, ticket by ticket.',
        'Which city is the first? There is something every other city has, and this one does not.',
        'Every other city is the **to** of some ticket. The first one is only ever a **from**.',
      ],
      after: {
        idea: 'A map from each thing to the next one is a chain. Find the start, then follow it.',
        use: 'Memory cards with the FAT system store a file so: for each piece, a table says which piece comes next.',
      },
      slips: [
        { id: 'top-ticket', out: ['pune\nnashik\nindore\n', 'delhi\nagra\n', 'goa\nkochi\n', 'agra\ndelhi\njaipur\najmer\n', 'puri\npatna\ngaya\nsurat\n'], say: 'You started with the ticket on top. The journey may have begun with another one.' },
        { id: 'one-short', out: ['mumbai\npune\nnashik\n', 'delhi\n', 'surat\nbhopal\ngoa\n', 'agra\ndelhi\njaipur\n', 'agra\npuri\npatna\ngaya\n'], say: 'The last city is missing. No ticket leaves from it, but the journey ends there.' },
        { id: 'pile', out: ['pune\nmumbai\nnashik\nindore\n', 'delhi\nagra\n', 'goa\nkochi\nsurat\nbhopal\n', 'agra\ndelhi\njaipur\najmer\n', 'puri\ngaya\nsurat\npatna\nagra\n'], say: 'That is the order in which the tickets lie on the floor. Follow them: where one ends, the next begins.' },
      ],
    },
  ],
}
export default set
