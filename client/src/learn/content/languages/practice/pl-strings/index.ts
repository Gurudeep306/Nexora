import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-strings',
  problems: [
    {
      id: 'station',
      kind: 'like',
      title: 'What is in the brackets?',
      task: 'A timetable writes `New Delhi (NDLS) 16:55`. Read a line. Print what stands between the first `(` and the `)` that comes **after** it, or `none` if there is no such pair.',
      tests: [
        { input: 'New Delhi (NDLS) 16:55\n', output: 'NDLS\n' },
        { input: 'Platform (3)\n', output: '3\n' },
        { input: 'no brackets here\n', output: 'none\n' },
        { input: 'a smile :) and then (this) one\n', output: 'this\n' },
        { input: 'only (open\n', output: 'none\n' },
        { input: '(first) and (second)\n', output: 'first\n' },
        { input: 'bus 12)\n', output: 'none\n' },
      ],
      hints: [
        'Two searches: one for `(`, one for `)`. Each can come back with nothing.',
        'The second search has to begin at the `(`, not at the start of the line.',
        'Cut from one after the `(` up to the `)`. The end of a cut is not in it.',
      ],
      after: {
        idea: 'Each search starts where the last one ended. So the two ends always belong together.',
        use: 'A link in Markdown is written `[text](address)`. The program that shows it has to find the pairs of brackets.',
      },
      slips: [
        { id: 'with-brackets', out: ['(NDLS)\n', '(3)\n', 'none\n', '(this)\n', 'none\n', '(first)\n', 'none\n'], say: 'The brackets came along. Where does the cut begin, and where does it end?' },
        { id: 'first-close', out: ['NDLS\n', '3\n', 'none\n', 'none\n', 'none\n', 'first\n', 'none\n'], say: 'In “a smile :) and then (this) one” the first `)` belongs to the smile. Look for the one after the `(`.' },
        { id: 'to-the-end', out: ['NDLS) 16:55\n', '3)\n', 'none\n', 'this) one\n', 'none\n', 'first) and (second)\n', 'none\n'], say: 'You cut after the `(`, but the rest of the line is still there. A cut has two ends.' },
      ],
    },
    {
      id: 'surname',
      kind: 'like',
      title: 'Surname first',
      task: 'A line holds names, with commas between them. Most are a first name and a surname. Print them on one line with the **surname first**, and `, ` between two people. Someone with only one name stays as they are.',
      tests: [
        { input: 'Asha Rao,Meena,Ravi Das\n', output: 'Rao Asha, Meena, Das Ravi\n' },
        { input: 'Om Puri\n', output: 'Puri Om\n' },
        { input: 'Zoya\n', output: 'Zoya\n' },
        { input: 'Dev Shah,Tara Nair\n', output: 'Shah Dev, Nair Tara\n' },
        { input: 'Dev,Isha,Omar Khan\n', output: 'Dev, Isha, Khan Omar\n' },
      ],
      hints: [
        'First split the line at the commas. Then take one name at a time.',
        'Look for the space in a name. If there is none, nothing has to change.',
        'What stands after the space goes first, then a space, then what stood before it. Commas go only **between** people.',
      ],
      after: {
        idea: 'Large text, small pieces: split it, change one piece at a time, join them again.',
        use: 'The files in which phones pass on contacts, vCards, keep the surname first too.',
      },
      slips: [
        { id: 'comma-end', out: ['Rao Asha, Meena, Das Ravi,\n', 'Puri Om,\n', 'Zoya,\n', 'Shah Dev, Nair Tara,\n', 'Dev, Isha, Khan Omar,\n'], say: 'There is a comma after the last person. Between three people there are only two commas.' },
        { id: 'glued', out: ['RaoAsha, Meena, DasRavi\n', 'PuriOm\n', 'Zoya\n', 'ShahDev, NairTara\n', 'Dev, Isha, KhanOmar\n'], say: 'First name and surname stick together. When you cut at the space, it is gone, and nobody puts it back.' },
        { id: 'lost', out: ['Rao Asha, Das Ravi\n', 'Puri Om\n', '\n', 'Shah Dev, Nair Tara\n', 'Khan Omar\n'], say: 'Somebody is missing. Meena has only one name, but she is on the list too.' },
      ],
    },
    {
      id: 'playlist',
      kind: 'mix',
      stop: 'pl-numbers',
      title: 'How long is the playlist?',
      task: 'The program has read the lengths of some songs, such as `3:45`. Print how long they are **together**, in minutes and seconds. The seconds always have two digits.',
      tests: [
        { input: '3:45 4:20 2:05\n', output: '10:10\n' },
        { input: '0:30 0:30\n', output: '1:00\n' },
        { input: '4:05\n', output: '4:05\n' },
        { input: '59:59 0:02\n', output: '60:01\n' },
        { input: '1:10 2:20\n', output: '3:30\n' },
      ],
      hints: [
        'Cut each length at the `:`. Both parts are still text: turn them into numbers.',
        'Add everything up in seconds. One minute has 60 of them.',
        'At the end, `/` and `%` make minutes and seconds again. With fewer than 10 seconds, a 0 goes in front.',
      ],
      after: {
        idea: 'Bring everything into the smallest unit, do the sum there, and change back only at the end.',
        use: 'The video tool FFmpeg takes times written like this, minutes and seconds with a colon.',
      },
      slips: [
        { id: 'no-zero', out: ['10:10\n', '1:0\n', '4:5\n', '60:1\n', '3:30\n'], say: '`4:5` is not how a clock writes it. Below 10, the seconds need a 0 in front.' },
        { id: 'hundred', out: ['9:70\n', '0:60\n', '4:05\n', '59:61\n', '3:30\n'], say: 'You added minutes and seconds apart. 60 seconds and more have to become minutes.' },
      ],
    },
    {
      id: 'lakhs',
      kind: 'hard',
      title: 'Rupees with commas',
      task: 'In India a large amount is written like this: `12,34,567`. The last **three** digits stay together, and in front of them the digits go in **twos**. Read a whole number and print it with its commas.',
      tests: [
        { input: '1234567\n', output: '12,34,567\n' },
        { input: '1000\n', output: '1,000\n' },
        { input: '100000\n', output: '1,00,000\n' },
        { input: '999\n', output: '999\n' },
        { input: '7\n', output: '7\n' },
        { input: '45000\n', output: '45,000\n' },
        { input: '10000000\n', output: '1,00,00,000\n' },
        { input: '12\n', output: '12\n' },
      ],
      hints: [
        'Take the number as a text. Go through its digits, and sometimes put a comma in front of one.',
        'What matters is how many digits are **still to come**, not how many you have printed.',
        'A comma stands where 3, 5, 7, … digits are left. But never in front of the very first digit.',
      ],
      after: {
        idea: 'Count from the end that is fixed. The groups depend on the digits still to come.',
        use: 'Browsers have this built in: `Intl.NumberFormat` writes numbers the Indian way when you ask for `en-IN`.',
      },
      slips: [
        { id: 'threes', out: ['1,234,567\n', '1,000\n', '100,000\n', '999\n', '7\n', '45,000\n', '10,000,000\n', '12\n'], say: 'Groups of three everywhere: many countries do it that way. Here only the last three stay together.' },
        { id: 'twos', out: ['1,23,45,67\n', '10,00\n', '10,00,00\n', '9,99\n', '7\n', '4,50,00\n', '10,00,00,00\n', '12\n'], say: 'The last group has three digits, the thousands are not split. You cut all of it into twos.' },
        { id: 'front', out: [',12,34,567\n', '1,000\n', '1,00,000\n', ',999\n', '7\n', ',45,000\n', '1,00,00,000\n', '12\n'], say: 'Some numbers begin with a comma now. Before the first digit there is nothing to separate.' },
      ],
    },
  ],
}
export default set
