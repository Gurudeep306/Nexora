import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-files',
  problems: [
    {
      id: 'on-top',
      kind: 'like',
      title: 'The newest on top',
      task: '`news.txt` has one message per line, the newest first. Now a new message has come. Put it on **top** of the file, and keep all the old ones below it. The rest prints the file with line numbers.',
      tests: [
        { input: 'rain today\nbus is late\nno class on friday\n', output: '1 rain today\n2 bus is late\n3 no class on friday\n' },
        { input: 'hello\n', output: '1 hello\n' },
        { input: 'third\nsecond\nfirst\n', output: '1 third\n2 second\n3 first\n' },
      ],
      hints: [
        'You can add at the end of a file, but not at the front. So the file has to be written new.',
        'Opening for writing empties the file. What do you have to do before that?',
        'Read all old lines into a list first. Then write the new message, and after it the old lines.',
      ],
      after: {
        idea: "A file can't be pushed down. Read it, then write it again in the new order.",
        use: 'Lists of what is new in a program are kept in this order: the latest version comes first.',
      },
      slips: [
        { id: 'below', out: ['1 bus is late\n2 no class on friday\n3 rain today\n', '1 hello\n', '1 second\n2 first\n3 third\n'], say: 'The new message stands below the old ones. Adding always goes to the end of a file.' },
        { id: 'old-gone', out: ['1 rain today\n', '1 hello\n', '1 third\n'], say: 'Only the new message is left. Opening for writing has emptied the file.' },
      ],
    },
    {
      id: 'settings',
      kind: 'like',
      title: 'Look it up in the settings',
      task: '`settings.txt` has lines such as `size=12`. Lines with a `#` in front are notes, and some lines are empty. Print the value of the name that was read. If it stands there twice, the **last** one counts. If it is missing, print `not set`.',
      tests: [
        { input: 'size\ncolour=red\nsize=12\n', output: '12\n' },
        { input: 'colour\ncolour=red\n\nsize=9\ncolour=blue\n', output: 'blue\n' },
        { input: 'size\n# our settings\n#size=8\nsizes=3\n', output: 'not set\n' },
        { input: 'size\nfontsize=20\nsize=11\n\n', output: '11\n' },
        { input: 'sound\n', output: 'not set\n' },
        { input: 'sound\nsound=off\nsize=4\n', output: 'off\n' },
      ],
      hints: [
        'Go through the file line by line. Which lines are about your name?',
        'Such a line **begins** with the name and `=`. A note begins with `#`, so it is out by itself.',
        'Keep the value and read on. A later line may bring a newer one.',
      ],
      after: {
        idea: 'One pass, one answer kept, and a later line may replace it. That is why the last one counts.',
        use: 'The settings of Git follow the same rule: if a value is there twice, the last one counts.',
      },
      slips: [
        { id: 'first-one', out: ['12\n', 'red\n', 'not set\n', '11\n', 'not set\n', 'off\n'], say: 'You took the first one. If a name comes twice, the last line counts.' },
        { id: 'inside', out: ['12\n', 'blue\n', '8\n', '11\n', 'not set\n', 'off\n'], say: 'You found the name in the middle of a line, in a note or in a longer name. The line has to begin with it.' },
        { id: 'whole-line', out: ['size=12\n', 'colour=blue\n', 'not set\n', 'size=11\n', 'not set\n', 'sound=off\n'], say: 'That is the whole line. Only what comes after the `=` is the value.' },
      ],
    },
    {
      id: 'unpaid',
      kind: 'mix',
      stop: 'pl-maps-sets',
      title: 'Who has not paid yet?',
      task: '`class.txt` has one name per line, and so has `paid.txt`. Print everyone in the class who is **not** in `paid.txt`, in the order of the class. If nobody is missing, print `all paid`.',
      tests: [
        { input: 'asha ravi meena zoya\nmeena asha\n', output: 'ravi\nzoya\n' },
        { input: 'asha ravi\nravi asha\n', output: 'all paid\n' },
        { input: 'goa pune\n\n', output: 'goa\npune\n' },
        { input: 'ravi asha om\nasha zoya\n', output: 'ravi\nom\n' },
        { input: 'om meena\nmeena meena\n', output: 'om\n' },
        { input: 'om asha\nomkar asha\n', output: 'om\n' },
      ],
      hints: [
        'Read `paid.txt` first, and keep the names. You only need to ask later: is this one in there?',
        'Then go through `class.txt`, and ask for each name.',
        'How do you know at the end that nobody was missing? Count, or remember it.',
      ],
      after: {
        idea: 'Load the list you ask about into a set. Then every name of the other file needs just one question.',
        use: 'Databases have a word for it: `EXCEPT` gives everything that is in one list and not in the other.',
      },
      slips: [
        { id: 'turned-round', out: ['asha\nmeena\n', 'asha\nravi\n', 'all paid\n', 'asha\n', 'meena\n', 'asha\n'], say: 'These are the ones who **have** paid.' },
        { id: 'same-line', out: ['asha\nravi\nmeena\nzoya\n', 'asha\nravi\n', 'goa\npune\n', 'ravi\nasha\nom\n', 'om\n', 'om\n'], say: 'You compare line 1 with line 1 and line 2 with line 2. The names in the two files don’t stand in the same order.' },
        { id: 'part-of-name', out: ['ravi\nzoya\n', 'all paid\n', 'goa\npune\n', 'ravi\nom\n', 'om\n', 'all paid\n'], say: 'Omkar has paid, and Om was let off. You looked for the letters anywhere in the file. Compare whole names.' },
      ],
    },
    {
      id: 'chat',
      kind: 'hard',
      title: 'The longest message',
      task: 'In `chat.txt` a message begins with a name, a colon **and a space**: `Asha: hi`. A line without that belongs to the message above it. Print who wrote the message with the most lines, and how many lines. If two are equal, take the first.',
      tests: [
        { input: 'Asha: hello\nRavi: bring\nrice\nmilk\nAsha: ok\n', output: 'Ravi 3\n' },
        { input: 'Ravi: hi\nAsha: list\ntea\n\nmilk\n', output: 'Asha 4\n' },
        { input: 'Om: one\ntwo\nZoya: one\ntwo\n', output: 'Om 2\n' },
        { input: 'Meena: hi\n', output: 'Meena 1\n' },
        { input: 'Om: come\nZoya: the bus\nleaves at\n8:30\nOm: a\nb\n', output: 'Zoya 3\n' },
        { input: 'Asha: a\nb\nRavi: c\nAsha: d\ne\nRavi: f\ng\nh\n', output: 'Ravi 3\n' },
      ],
      hints: [
        'Go line by line, and remember two things: whose message it is, and how many lines it has so far.',
        'A new message starts the count again. Any other line makes it longer.',
        'When can a message be the longest one so far? After every line, not only when the next message begins.',
      ],
      after: {
        idea: 'Not every line is a thing of its own. Decide for each line: does something new begin, or does it go on?',
        use: 'Error reports often take many lines. Filebeat, a tool that collects them, joins lines to one message in this way.',
      },
      slips: [
        { id: 'last-lost', out: ['Ravi 3\n', 'Ravi 1\n', 'Om 2\n', 'nobody 0\n', 'Zoya 3\n', 'Asha 2\n'], say: 'The last message was never compared. After it comes no new message, only the end of the file.' },
        { id: 'last-tie', out: ['Ravi 3\n', 'Asha 4\n', 'Zoya 2\n', 'Meena 1\n', 'Zoya 3\n', 'Ravi 3\n'], say: 'Two are equally long. The first one counts, so a new one needs more lines, not just as many.' },
        { id: 'no-restart', out: ['Asha 5\n', 'Asha 5\n', 'Zoya 4\n', 'Meena 1\n', 'Om 6\n', 'Ravi 8\n'], say: 'The lines of all messages were added up. Every message starts to count again.' },
        { id: 'any-colon', out: ['Ravi 3\n', 'Asha 4\n', 'Om 2\n', 'Meena 1\n', 'Zoya 2\n', 'Ravi 3\n'], say: '`8:30` is not a name. A name has a colon and then a space.' },
      ],
    },
  ],
}
export default set
