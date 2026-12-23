import type { Page } from '@/learn/types'

/* Files, JSON and CSV: the shared words. The Python is in in/python.ts. */

const paths: Page = {
  id: 'paths',
  title: 'pathlib: smart paths',
  summary: 'Join with /, ask for the ending.',
  blocks: [
    { t: 'viz', algo: 'pl-py-fil-path', caption: 'No cutting at slashes and points by hand.' },
    { t: 'syntax', id: 'path', title: 'Build, look, read' },
    {
      t: 'lab',
      id: 'endings',
      title: 'Two points',
      ask: {
        q: 'What is printed for photos.tar.gz?',
        options: ['photos.tar .gz', 'photos .tar.gz', 'photos .gz'],
        miss: ['', 'suffix is only the last ending. suffixes gives both.', 'stem takes off only the last ending.'],
        answer: 0,
        why: 'suffix is what comes from the last point on, and stem is the rest.',
      },
    },
    { t: 'breakit', id: 'plus', title: 'A file in a folder', say: 'It should print data/marks.csv.' },
    { t: 'arrange', id: 'rename', title: 'The same name, another ending', goal: 'Build the path of a report and change its ending. It prints out/may.pdf.' },
    {
      t: 'make',
      id: 'kinds',
      title: 'What kinds of files?',
      task: 'Read file paths, one per line. Print each **ending** and how often it comes, sorted by ending. Capital letters do not matter; no ending is `none`.',
      tests: [
        { input: 'a/x.txt\nb.JPG\nc.jpg\nMakefile\n', output: '.jpg 2\n.txt 1\nnone 1\n' },
        { input: 'v1.2/readme\nbackup.tar.gz\n', output: '.gz 1\nnone 1\n' },
      ],
      hints: ['`Path(line.strip()).suffix` is the ending, or an empty text.', '`.lower()` makes .JPG and .jpg the same.', 'Count with a Counter, and go through `sorted(count.items())`.'],
      slips: [
        { id: 'by-split', out: ['.jpg 2\n.txt 1\nnone 1\n', '.2/readme 1\n.gz 1\n'], say: 'In v1.2/readme the point belongs to the folder. Path knows the difference.' },
        { id: 'capitals', out: ['.JPG 1\n.jpg 1\n.txt 1\nnone 1\n', '.gz 1\nnone 1\n'], say: '.JPG and .jpg are counted apart. Make them equal first.' },
      ],
    },
    { t: 'check', ids: ['fi-pa-exists', 'fi-pa-parts', 'fi-pa-glob'] },
    {
      t: 'deeper',
      title: 'Walking through folders',
      blocks: [
        {
          t: 'md',
          md: `\`\`\`python
for p in Path("data").rglob("*.csv"):
    print(p, p.stat().st_size)
\`\`\`

\`glob\` looks into one folder, \`rglob\` into all folders inside, too. \`p.mkdir(parents=True, exist_ok=True)\` makes a folder and does not mind if it is there.

A path without a / at the front starts at the folder where the program was **started**, not where the file with the code is. For files next to your code, start from \`Path(__file__).parent\`.

Older code uses \`os.path.join\` and its family. Both do the same work.

Read more: [pathlib](https://docs.python.org/3/library/pathlib.html). Slatkin, *Effective Python*. Beazley and Jones, *Python Cookbook*, recipes 5.11 to 5.13.`,
        },
      ],
    },
  ],
}

const text: Page = {
  id: 'text',
  title: 'Write, and lose nothing',
  summary: 'One letter: add, or wipe out.',
  blocks: [
    { t: 'viz', algo: 'pl-py-fil-modes', caption: 'Each letter opens the file once and writes one line.' },
    { t: 'syntax', id: 'open', title: 'Always say which encoding' },
    {
      t: 'lab',
      id: 'returns',
      title: 'Two lines?',
      ask: {
        q: 'write is called twice. What does the file hold?',
        options: ['one, then two on a new line', 'onetwo', 'two'],
        miss: ['write adds no line break. print does.', '', 'w wipes only when opening, not at each write.'],
        answer: 1,
        why: 'write puts down exactly what you give it. A new line needs "\\n".',
      },
    },
    { t: 'breakit', id: 'in-loop', title: 'Three notes', say: 'It should print all three: milk, rice and soap.' },
    {
      t: 'make',
      id: 'size',
      title: 'How large will the file be?',
      task: 'Read one line that will be written to a file in UTF-8, without a line break. Print how many **characters** it has, then how many **bytes** the file will have.',
      tests: [
        { input: 'hello\n', output: '5 5\n' },
        { input: 'नमस्ते\n', output: '6 18\n' },
        { input: '₹50\n', output: '3 5\n' },
      ],
      hints: ['`len(text)` counts characters.', '`text.encode("utf-8")` turns the text into the bytes that go into the file.', 'Bytes have a length, too.'],
      slips: [
        { id: 'same', out: ['5 5\n', '6 6\n', '3 3\n'], say: 'Those are the characters twice. A file holds bytes: encode the text first.' },
        { id: 'break', out: ['5 6\n', '6 19\n', '3 6\n'], say: 'One byte too many: a line break was counted. Only print would add one.' },
      ],
    },
    { t: 'check', ids: ['fi-te-mode', 'fi-te-lines', 'fi-te-enc'] },
    {
      t: 'deeper',
      title: 'Why the encoding matters',
      blocks: [
        {
          t: 'md',
          md: `Without \`encoding=\`, older versions take whatever the computer is set to. A file written on one machine then shows wrong letters on another. From Python 3.15 on, UTF-8 is the default everywhere.

\`read_text\` loads the whole file. For a large one, go line by line: \`for line in f:\` keeps only one line in memory.

A program that stops halfway through writing leaves half a file. The careful way: write to a new file next to it, then \`new.replace(old)\`, which happens in one step.

Read more: [open](https://docs.python.org/3/library/functions.html#open), [PEP 686](https://peps.python.org/pep-0686/). Ramalho, *Fluent Python*, chapter 4. Beazley and Jones, *Python Cookbook*, recipe 5.1.`,
        },
      ],
    },
  ],
}

const json: Page = {
  id: 'json',
  title: 'JSON: data as text',
  summary: 'Dicts and lists that every language can read.',
  blocks: [
    { t: 'viz', algo: 'pl-py-fil-json', caption: 'Nearly the same. Nearly.' },
    { t: 'syntax', id: 'json', title: 'With s for text, without for files' },
    {
      t: 'lab',
      id: 'keys',
      title: 'A number as a key',
      ask: {
        q: 'The key 1 goes to JSON and back. What is printed?',
        options: ["{1: 'a'}", "{'1': 'a'}", 'TypeError'],
        miss: ['JSON has only texts as keys.', '', 'dumps turns numbers into texts without a word.'],
        answer: 1,
        why: 'Keys in JSON are always texts, and loads cannot know that it was a number.',
      },
    },
    { t: 'breakit', id: 'str', title: 'Save it as text', say: 'It should print Asha.' },
    { t: 'arrange', id: 'visit', title: 'One more visit', goal: 'Read the JSON, add one to visits, and print the new JSON.' },
    {
      t: 'make',
      id: 'class',
      title: 'Who has passed?',
      task: 'Read one line of JSON: a list of students with `name` and `mark`. The mark may be **missing or null**: leave those out. Print the average of the rest with one decimal.',
      tests: [
        { input: '[{"name": "asha", "mark": 80}, {"name": "ravi"}, {"name": "zoya", "mark": 61}]\n', output: '70.5\n' },
        { input: '[{"name": "a", "mark": null}, {"name": "b", "mark": 0}, {"name": "c", "mark": 50}]\n', output: '25.0\n' },
      ],
      hints: ['`json.loads(input())` gives a list of dicts.', '`s.get("mark")` gives None if it is missing, and null is None, too.', 'Test with `is not None`. A mark of 0 is a real mark.'],
      slips: [
        { id: 'as-zero', out: ['47.0\n', '16.7\n'], say: 'A missing mark was counted as 0. Leave those students out, also when you divide.' },
        { id: 'no-zero', out: ['70.5\n', '50.0\n'], say: 'The student with 0 marks has vanished. 0 counts as false, but it is a mark.' },
        { id: 'no-key', out: [{ stops: 'KeyError' }, '25.0\n'], say: 'KeyError: ravi has no mark at all, not even null. Which dict method asks for a key that may be missing?' },
      ],
    },
    { t: 'check', ids: ['fi-js-names', 'fi-js-cannot', 'fi-js-quotes'] },
    {
      t: 'deeper',
      title: 'What does not fit into JSON',
      blocks: [
        {
          t: 'md',
          md: `Dates, sets and your own classes raise \`TypeError\`. Give \`default=\` a function that turns them into something simple: \`json.dumps(d, default=str)\` writes a date as text.

\`ensure_ascii=False\` keeps नमस्ते readable. Without it you get \`\\u0928…\`, which is correct, but hard for people to read.

Never read data from others with \`pickle\`. It can run code while it loads. JSON only holds data.

Read more: [json](https://docs.python.org/3/library/json.html), [json.org](https://www.json.org/). Beazley and Jones, *Python Cookbook*, recipe 6.2.`,
        },
      ],
    },
  ],
}

const csv: Page = {
  id: 'csv',
  title: 'CSV: tables as text',
  summary: 'One line per row, commas between.',
  blocks: [
    { t: 'viz', algo: 'pl-py-fil-csv', caption: 'The grey part stands between quotes.' },
    { t: 'syntax', id: 'csv', title: 'Rows as dicts' },
    {
      t: 'lab',
      id: 'names',
      title: 'By column name',
      ask: {
        q: 'What is printed?',
        options: ['Pune, MH', 'Pune', '"Pune, MH"'],
        miss: ['', 'split(",") would cut there.', 'The quotes only protect the comma. They are taken off.'],
        answer: 0,
        why: 'The first line gives the names of the columns, and the quoted field stays whole.',
      },
    },
    { t: 'breakit', id: 'all-text', title: 'The best score', say: 'It should print 85.' },
    {
      t: 'make',
      id: 'by-city',
      title: 'Sales by city',
      task: 'The input is a CSV with the columns `item`, `city` and `amount`, in any order. Print each city and its **total**, sorted by city.',
      tests: [
        { input: 'item,city,amount\npen,Pune,10\n"bag, red",Goa,300\npen,Pune,5\n', output: 'Goa 300\nPune 15\n' },
        { input: 'amount,item,city\n7,egg,Agra\n8,"egg, big",Agra\n', output: 'Agra 15\n' },
      ],
      hints: ['`csv.DictReader(sys.stdin)` reads straight from the input.', 'Each row is a dict: `row["city"]`, and `row["amount"]` is a text.', 'Add up in a `defaultdict(int)`.'],
      slips: [
        { id: 'glued', out: ['Goa 300\nPune 105\n', 'Agra 78\n'], say: '10 and 5 gave 105: they were glued together as texts. Turn the amount into a number first.' },
        { id: 'count', out: ['Goa 1\nPune 2\n', 'Agra 2\n'], say: 'That is how many sales each city has. Add up the amounts instead.' },
        { id: 'by-split', out: [{ stops: 'ValueError' }, { stops: 'ValueError' }], say: 'split(",") also cuts inside the quotes, and the columns can stand in any order. Let the csv module read the rows.' },
      ],
    },
    { t: 'check', ids: ['fi-cs-fields', 'fi-cs-newline', 'fi-cs-which'] },
    {
      t: 'deeper',
      title: 'From Excel and back',
      blocks: [
        {
          t: 'md',
          md: `Open files for \`csv\` with \`newline=""\`. The module handles line breaks itself. Without it, files written on Windows get an empty line after each row.

Files from Excel may begin with an invisible mark, so that the first column seems to be called \`\\ufeffname\`. \`encoding="utf-8-sig"\` takes it off. Some use \`;\` between the fields: \`delimiter=";"\`.

For large tables with sums and groups, people use pandas: \`pd.read_csv(…).groupby("city").amount.sum()\`.

Read more: [csv](https://docs.python.org/3/library/csv.html), [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180). Beazley and Jones, *Python Cookbook*, recipe 6.1.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [paths, text, json, csv]
