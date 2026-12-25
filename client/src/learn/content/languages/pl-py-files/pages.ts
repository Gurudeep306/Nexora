import type { Page } from '@/learn/types'

/* Files, JSON and CSV: the shared words. The Python is in in/python.ts. */

const paths: Page = {
  id: 'paths',
  title: 'pathlib: smart paths',
  summary: 'Join with /, ask for the ending.',
  blocks: [
    {
      t: 'start',
      title: 'Every file has an address',
      scene: 'You sort a box of papers: photos on one pile, letters on another. For each sheet you ask where it belongs and what kind it is.',
      before: 'Without `pathlib`, a path is a plain text. You glue it together with `+` and cut it at the points yourself.',
      trouble: 'One slash too few and the file isn’t found. A point in the name of a folder, and the ending comes out wrong.',
      idea: 'A **Path** is an address that knows its parts. You join with `/` and ask it for its name, its ending or its folder.',
      like: [
        ['house', 'The street and the house', '`parent` and `name`'],
        ['tag', 'What kind of thing is it?', '`suffix`'],
        ['map', 'An address on paper, even if no house stands there', 'a **Path** without a file'],
      ],
      terms: [
        ['Path', 'The way to a file through its folders: `data/marks.csv`.'],
        ['Ending', 'The part from the last point on. It hints at what is inside.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-fil-story-piles', caption: 'Which part of the name decides?' },
    {
      t: 'reason',
      steps: [
        ['What do I want to know about a file?', 'Often only its name, its kind, or the folder it lies in. Not what is in it.'],
        ['Where is all that written?', 'In its address: `photos/goa.jpg`. Folder, name and ending, one after the other.'],
        ['Can’t I cut the text myself?', 'Yes, at the slash and at the last point. But then I have to think of every special case.'],
        ['Which cases?', 'A folder with a point in its name, a file without an ending, and Windows, which uses another slash.'],
        ['So what would I like to have?', 'An address that knows its own parts, so that I only ask for them. That is a **`Path`**.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-fil-path', caption: 'No cutting at slashes and points by hand.' },
    { t: 'syntax', id: 'path', title: 'Build, look, read' },
    {
      t: 'recipe',
      title: 'How to work with paths, and why',
      steps: [
        ['Make one with `Path("data")`.', 'From here on it is more than a text.'],
        ['Join the parts with `/`.', 'It puts the right sign between them, on every computer.'],
        ['Ask for `name`, `stem`, `suffix` or `parent`.', 'No cutting, so no mistakes in cutting.'],
        ['Before you read, ask `exists()`.', 'A Path can be written down without a file being there.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another path, step by step',
      goal: 'Take docs/letter.txt apart.',
      algo: 'pl-py-fil-path',
      input: { p: 'docs/letter.txt' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A copy beside it',
          ask: 'From `docs/cv.pdf` you want the address `docs/cv.txt`. What do you ask the path for?',
          work: ['Folder and name stay, only the ending changes.', '`p.with_suffix(".txt")` does just that.', 'No text was cut.'],
          answer: '`docs/cv.txt`. The file itself is not made or changed.',
        },
        {
          title: 'All the photos',
          ask: 'In the folder `trip` lie a.jpg, b.txt and c.jpg. You want only the photos.',
          work: ['`Path("trip").glob("*.jpg")` asks for all names that end in .jpg.', 'a.jpg fits, b.txt doesn’t, c.jpg fits.'],
          answer: 'a.jpg and c.jpg. The order isn’t fixed, so sort them if it matters.',
        },
        {
          title: 'Three levels',
          ask: 'Take `home/om/song.mp3` apart. What is the parent?',
          algo: 'pl-py-fil-path',
          input: { p: 'home/om/song.mp3' },
          answer: '`home/om`: everything in front of the last slash.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Settings of web projects', 'A new Django project builds its paths from `BASE_DIR`, a Path.'],
        ['Tests that need files', 'pytest hands a test its own empty folder as a Path, called `tmp_path`.'],
        ['Doing something with many files', '`glob("*.csv")` gives a Path for each file.'],
      ],
      avoid: [
        'The address is a web address. `urllib.parse` is made for those.',
        'You want to know for sure what is in a file. The ending is only a hint.',
      ],
    },
    { t: 'breakit', id: 'plus', title: 'A file in a folder', say: 'It should print data/marks.csv.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `p.with_suffix("pdf")`.', '`ValueError: Invalid suffix \'pdf\'`', 'The point belongs to it: `".pdf"`.'],
        ['Joining with a part that begins with `/`.', '`Path("data") / "/a.txt"` gives `/a.txt`.', 'Leave out the slash at the front.'],
      ],
      points: [
        '`/` joins, and the parts have names.',
        '`suffix` begins with the point, or is empty.',
        'Making a Path makes no file.',
      ],
    },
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
    {
      t: 'start',
      title: 'What stays when the program ends?',
      scene: 'You keep a shopping list on the fridge. During the day you add milk, then rice. If you take a fresh sheet each time, only the last word is left.',
      before: 'You keep everything in variables and print it.',
      trouble: 'When the program ends, it’s all gone. Tomorrow you type it in again.',
      idea: 'Variables vanish when the program ends. A **file** stays. One letter decides: a fresh sheet, or writing below the old text.',
      like: [
        ['page', 'A fresh sheet', '`"w"`'],
        ['plus', 'Writing below the last line', '`"a"`'],
        ['eye', 'Only reading', '`"r"`'],
      ],
      but: 'On paper you see the old text before you throw it away. `"w"` empties the file without asking.',
      terms: [
        ['Mode', 'The letter that says what you want to do with the file.'],
        ['Encoding', 'The rule for how letters become bytes. UTF-8 can write every script.'],
        ['Byte', 'The unit in which files are measured. In UTF-8 one letter takes 1 to 4 bytes.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-fil-story-fridge', caption: 'Which word makes things disappear?' },
    {
      t: 'reason',
      steps: [
        ['Where are my variables when the program has ended?', 'Gone. They live in memory, and that is cleared.'],
        ['What stays?', 'What is on the disk. So I must write it there: into a file.'],
        ['The file is there already. What should happen to the old text?', 'That is a real choice. A diary must grow. A score of today replaces the old one.'],
        ['How does Python know which I mean?', 'I say it when I open the file: `"w"` for a fresh sheet, `"a"` for writing below.'],
        ['When is the old text lost?', 'With `"w"`, already when the file is **opened**. Even if I then write nothing.'],
        ['What must I do at the end?', 'Close it, so that everything really gets to the disk. A `with` line does that for me.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-fil-modes', caption: 'Each letter opens the file once and writes one line.' },
    { t: 'syntax', id: 'open', title: 'Always say which encoding' },
    {
      t: 'recipe',
      title: 'How to write a file, and why',
      steps: [
        ['Decide: replace everything with `"w"`, or add with `"a"`.', 'A wrong letter here can cost you the old text.'],
        ['Open it in a `with` line.', 'The file is closed for you, even after an error.'],
        ['Write `encoding="utf-8"`.', 'Then it reads the same on every computer.'],
        ['Put `"\\n"` at the end of each line.', '`write` adds nothing by itself.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other letters, step by step',
      goal: 'Open the file with a, then a, then w. What is in it at the end?',
      algo: 'pl-py-fil-modes',
      input: { m: 'a a w' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'High score',
          ask: 'A game keeps one number, the best score. Which letter do you open the file with?',
          work: ['There should be one number in the file, not a list.', 'The old one is of no use any more.', 'So replace: `"w"`. But first read the old one, to compare.'],
          answer: '`"r"` to read it, then `"w"` to write the new one.',
        },
        {
          title: 'Who came in today?',
          ask: 'A door writes a line for every person. Yesterday’s lines must stay.',
          work: ['Each new line goes below the others.', 'That is `"a"`. If there is no file yet, it is made.', 'Each line ends with `"\\n"`, or they all run together.'],
          answer: '`"a"`, once for each person.',
        },
        {
          title: 'Always a fresh sheet',
          ask: 'The file is opened with w, w and w. What is in it?',
          algo: 'pl-py-fil-modes',
          input: { m: 'w w w' },
          answer: 'Only the last word. The two before are gone.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Log files', 'Python’s `logging` opens its file with mode a, so older messages stay.'],
        ['Results you need tomorrow', 'Reports, scores, notes.'],
        ['Handing data to another program', 'Almost every program can read plain text.'],
      ],
      avoid: [
        'Many people write at the same time. A database is made for that.',
        'It is a picture or a sound. Those are bytes: use `"rb"` and `"wb"`.',
      ],
    },
    { t: 'breakit', id: 'in-loop', title: 'Three notes', say: 'It should print all three: milk, rice and soap.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading a file twice with `f.read()`.', 'The second time you get an empty text.', 'You are at the end. Keep the first result in a name.'],
        ['Printing the lines as they come.', 'An empty line after each one.', 'Each line still ends in `\\n`. Use `line.rstrip("\\n")`.'],
      ],
      points: [
        '`w` empties the file at once, `a` adds, `r` reads.',
        'Always say `encoding="utf-8"`.',
        'Characters and bytes are not the same number.',
      ],
    },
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
    {
      t: 'start',
      title: 'How do two programs talk to each other?',
      scene: 'You send a parcel to someone who speaks another language. You add a list of what is inside, in a form that both of you know.',
      before: 'You write the data line by line in a form of your own.',
      trouble: 'You need code to write it and code to read it back. The other program doesn’t know your form at all.',
      idea: '**JSON** is such a form. `dumps` turns your dicts and lists into a text, and `loads` turns the text back.',
      like: [
        ['parcel', 'Your data, packed', 'the **JSON text**'],
        ['letters', 'A form both sides know', 'the rules of JSON'],
        ['opened', 'Unpacking', '`loads`'],
      ],
      terms: [
        ['JSON', 'A way of writing lists, names with values, numbers and texts, which most languages can read.'],
        ['null', 'The JSON word for “nothing”. In Python it becomes `None`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-fil-story-call', caption: 'What travels, the card or a text?' },
    {
      t: 'reason',
      steps: [
        ['Why can’t I just send my dict?', 'It only exists inside my program. A file or a cable takes text.'],
        ['So what do I have to do?', 'Turn the data into a text, and on the other side turn the text back into data.'],
        ['Who decides what the text looks like?', 'If I do, only my own program can read it. Both sides need the same rules.'],
        ['Are there such rules already?', 'Yes, and nearly every language knows them: **JSON**.'],
        ['Does everything survive the journey?', 'Texts, numbers, lists and dicts do. A tuple comes back as a list, because JSON has only one kind of row.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-fil-json', caption: 'Nearly the same. Nearly.' },
    { t: 'syntax', id: 'json', title: 'With s for text, without for files' },
    {
      t: 'recipe',
      title: 'How to use it, and why',
      steps: [
        ['Build your data from dicts, lists, texts, numbers, `True`, `False` and `None`.', 'JSON knows nothing else.'],
        ['Write with `json.dumps(data)`, or `json.dump(data, f)` into a file.', 'The s stands for string.'],
        ['Read with `json.loads(text)` or `json.load(f)`.', 'You get normal dicts and lists.'],
        ['Ask for keys that may be missing with `get`.', 'Others may have left them out.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other data, step by step',
      goal: 'Send Ravi and the marks 5 and 10 on the way and back.',
      algo: 'pl-py-fil-json',
      input: { w: 'Ravi', a: '5 10' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Settings of a game',
          ask: 'You want to keep `{"sound": True, "level": 3}` until tomorrow. What stands in the file?',
          work: ['Text needs quotes: `"sound"`.', '`True` is written the way JSON does it: `true`.', 'The number stays 3.'],
          answer: '`{"sound": true, "level": 3}`. Read back, it is `True` again.',
        },
        {
          title: 'Numbers as keys',
          ask: 'Seats: `{12: "Asha"}`. You write it as JSON and read it back. What is the key now?',
          work: ['In JSON, a key is always a text.', 'So 12 becomes `"12"`.', '`loads` can’t know that it was a number.'],
          answer: 'The text `"12"`. `seats[12]` is a `KeyError` now.',
        },
        {
          title: 'Short names, small marks',
          ask: 'Send Om with the marks 0 and 1. What is changed when it comes back?',
          algo: 'pl-py-fil-json',
          input: { w: 'Om', a: '0 1' },
          answer: 'Only the tuple, as before. It is `[0, 1]` now.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Websites and apps', 'A server often answers a phone app in JSON.'],
        ['Settings', 'A JavaScript project describes itself in `package.json`.'],
        ['Notebooks', 'A Jupyter notebook, an `.ipynb` file, is JSON inside.'],
      ],
      avoid: [
        'The data is one large table. CSV is smaller, and opens in Excel.',
        'People write the file by hand. JSON allows no comments; TOML does.',
      ],
    },
    { t: 'breakit', id: 'str', title: 'Save it as text', say: 'It should print Asha.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing JSON by hand with `\'` as quotes.', '`JSONDecodeError` when it is read.', 'JSON wants `"`. Let `dumps` write it.'],
        ['Giving a text to `json.load`.', '`AttributeError: \'str\' object has no attribute \'read\'`', 'For a text it is `loads`, with an s.'],
      ],
      points: [
        '`dumps` and `loads` for texts, `dump` and `load` for files.',
        '`True`, `None` become `true`, `null`, and come back.',
        'Keys come back as texts, tuples as lists.',
      ],
    },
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
    {
      t: 'start',
      title: 'A table without lines and colours',
      scene: 'Your class keeps marks in Excel, and you want the average from a program. You save the sheet as text: one line for each row, a comma between the cells.',
      before: 'You cut each line at the commas with `split(",")`.',
      trouble: 'It works until a cell says “Pune, MH”. From there on, every value stands in the wrong column.',
      idea: 'That is **CSV**. A cell that holds a comma itself stands between quotes, and the `csv` module knows it.',
      like: [
        ['grid', 'One row of the sheet', 'one **line**'],
        ['split', 'The line between two cells', 'the **comma**'],
        ['shield', 'Protecting a comma inside a cell', 'the **quotes**'],
      ],
      terms: [
        ['CSV', 'Comma-separated values: a table written as plain text.'],
        ['Header', 'The first line, with the names of the columns.'],
        ['Field', 'One cell of the table.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-fil-story-line', caption: 'Try “Goa” first, then “Pune, MH”.' },
    {
      t: 'reason',
      steps: [
        ['What is a table, if I may only use text?', 'Rows are lines. That is easy. But a line must also show where each cell ends.'],
        ['What can I put between the cells?', 'One sign that everybody knows: a comma.'],
        ['What if that sign is inside a cell?', 'Then nobody can tell a border from a comma. The sign needs a way to say “I am only a comma”.'],
        ['How can a cell say that?', 'With quotes around it. Inside them, nothing is a border.'],
        ['Is `split(",")` still right?', 'No, it doesn’t look at quotes. I need someone who reads the line sign by sign. That is the **`csv`** module.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-fil-csv', caption: 'The grey part stands between quotes.' },
    { t: 'syntax', id: 'csv', title: 'Rows as dicts' },
    {
      t: 'recipe',
      title: 'How to read a table, and why',
      steps: [
        ['Open the file with `newline=""`.', 'The csv module deals with line breaks itself.'],
        ['Read with `csv.DictReader(f)`.', 'Each row is a dict, with the header as its keys.'],
        ['Use the names: `row["city"]`.', 'The columns may stand in another order next time.'],
        ['Turn numbers into numbers yourself.', 'A CSV file holds only text.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another line, step by step',
      goal: 'Cut 5,"a,b",7 into its fields.',
      algo: 'pl-py-fil-csv',
      input: { s: '5,"a,b",7' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'An address book',
          ask: 'The line is `Om,"12, Lake Road",Pune`. How many cells are there?',
          work: ['Om ends at the first comma.', 'Then a quote opens. The comma after 12 is inside, so it is no border.', 'Then Pune.'],
          answer: 'Three: Om / 12, Lake Road / Pune.',
        },
        {
          title: 'Adding up',
          ask: 'The marks column says 8, 9 and 7. You add them with `+`. What do you get?',
          work: ['In a CSV file, everything is text.', '`"8" + "9" + "7"` puts texts side by side: `"897"`.', 'So turn each one into a number: `int(row["marks"])`.'],
          answer: '24, but only after `int`.',
        },
        {
          title: 'No quotes at all',
          ask: 'Cut the line a,b,c. Is it any different from split?',
          algo: 'pl-py-fil-csv',
          input: { s: 'a,b,c' },
          answer: 'No. As long as no cell has a comma, both give three.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['From Excel or Google Sheets to a program', 'Both can save a sheet as CSV.'],
        ['Public data', 'Many offices publish their tables as CSV.'],
        ['Bank statements', 'Many banks offer them as a CSV file.'],
      ],
      avoid: [
        'The data has lists inside lists. JSON can hold those.',
        'You need formulas, colours or several sheets. A CSV has none of them.',
      ],
    },
    { t: 'breakit', id: 'all-text', title: 'The best score', say: 'It should print 85.' },
    {
      t: 'recap',
      mistakes: [
        ['Cutting the lines with `split(",")`.', 'A cell with a comma becomes two.', 'Let `csv.reader` or `DictReader` cut.'],
        ['Looking for a column under a slightly different name.', '`KeyError: \'city\'`, because the header says `City`.', 'Print `reader.fieldnames` once and look.'],
      ],
      points: [
        'One line, one row. The header gives the names.',
        'Quotes protect commas and are taken off.',
        'Every field is a text until you change it.',
      ],
    },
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
