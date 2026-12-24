import type { Page } from '@/learn/types'

/*
 * Files: the beats and the words every language shares. Every program makes
 * its own small files, so it runs anywhere and leaves nothing to set up.
 */

export const write: Page = {
  id: 'write',
  title: 'Write, close, read',
  summary: 'A file stays when the program ends.',
  blocks: [
    { t: 'viz', algo: 'pl-file-write', caption: 'Opening for writing empties the file. Closing makes sure all of it arrives.' },
    { t: 'syntax', id: 'write', title: 'Putting text into a file' },
    {
      t: 'lab',
      id: 'write',
      title: 'Written twice',
      ask: { q: 'It writes tea and milk, then opens the file again and writes rice. What is in the file?', options: ['tea, milk and rice', 'tea and milk', 'rice', 'nothing'], answer: 2, miss: ['That would need adding, not writing.', 'The second time did write something.', '', 'rice was written and the file was closed.'], why: 'Opening for writing starts from empty. Only the second text is left.' },
    },
    { t: 'breakit', id: 'write', title: 'Two items on the list', say: 'It should print tea and milk, each on its own line.' },
    { t: 'arrange', id: 'add', title: 'Start again, then add', goal: 'list.txt holds something old. Make it hold just tea and milk: write tea, then add milk.' },
    {
      t: 'make',
      id: 'save',
      title: 'Save the list',
      task: 'Write the words into `list.txt`, **one on each line**. The rest of the program reads the file and prints its lines with numbers.',
      tests: [
        { input: '2\ntea milk\n', output: '1 tea\n2 milk\n' },
        { input: '1\nrice\n', output: '1 rice\n' },
        { input: '3\nsalt eggs tea\n', output: '1 salt\n2 eggs\n3 tea\n' },
      ],
      hints: ['Open the file once, before the loop.', 'In the loop, write one word and then a newline.', 'After the loop, close the file, so that all of it is there when it is read.'],
      slips: [
        { id: 'overwrites', out: ['1 milk\n', '1 rice\n', '1 tea\n'], say: 'Only the last word is left. Every opening for writing empties the file: how often do you open it?' },
        { id: 'one-line', out: ['1 teamilk\n', '1 rice\n', '1 salteggstea\n'], say: 'All words ended up on one line. What ends a line in a file?' },
        { id: 'spaces', out: ['1 tea milk\n', '1 rice\n', '1 salt eggs tea\n'], say: 'There are spaces between the words now, but they still share one line. What ends a line in a file?' },
      ],
    },
    {
      t: 'bridge',
      id: 'write',
      title: 'Files elsewhere',
      rows: [
        { id: 'write', name: 'Write, starting from empty' },
        { id: 'add', name: 'Add at the end' },
        { id: 'all', name: 'Read all of it' },
      ],
    },
    { t: 'check', ids: ['fil-why', 'fil-over', 'fil-mode', 'fil-order'] },
    {
      t: 'deeper',
      title: 'Why writing waits',
      blocks: [
        { t: 'md', md: 'A disk is slow, and each trip costs about the same for one letter as for four thousand. So text is often collected in a small piece of memory, a **buffer**, and sent in one go: when the buffer is full, when you ask for it (**flush**), or when you close the file.\n\nA text file is just bytes. Say which code turns letters into bytes, and nearly always say UTF-8.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Write `open("list.txt", "w", encoding="utf-8")` in real programs. Before Python 3.15 the default differs between computers.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'The names that end in `Sync` make the program wait. Servers use `fs.promises` with `await` instead. In a web page there is no `fs` at all.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'An `os.File` has no buffer. For many small writes wrap it in `bufio.NewWriter(f)`, and call `Flush` before you close.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A `File` has no buffer. For many small writes wrap it in `BufWriter::new(f)`; it sends the rest when it is dropped, but call `flush()?` to hear of errors.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'For small files, `Files.writeString` and `Files.readString` open, do the work and close in one call. They use UTF-8.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`fclose` can fail too: a full disk often shows only there. Careful programs look at what it hands back.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`"\\n"` only ends the line; `std::endl` also flushes. In a loop over many lines that makes a big difference in speed.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, ch. 7 and 8; Bryant & O’Hallaron, *Computer Systems: A Programmer’s Perspective*, ch. 10; Python’s tutorial, ch. 7.2; the Go docs for os and bufio.' },
      ],
    },
  ],
}

export const lines: Page = {
  id: 'lines',
  title: 'Line by line',
  summary: 'A file is read from front to back.',
  blocks: [
    { t: 'viz', algo: 'pl-file-lines', caption: 'One line at a time, until nothing is left.' },
    { t: 'syntax', id: 'lines', title: 'A loop over the lines' },
    {
      t: 'lab',
      id: 'lines',
      title: 'With an empty line',
      ask: { q: 'The file holds tea, an empty line and milk. How many lines does the loop count?', options: ['1', '2', '3', '4'], answer: 2, miss: ['An empty line is not the end of the file.', 'The empty line is counted as well.', '', 'Behind milk there is no further line.'], why: 'An empty line is a line without letters. The loop ends only where the file ends.' },
    },
    { t: 'breakit', id: 'lines', title: 'How often is tea there?', say: 'The file holds tea, milk, tea. It should print `3 lines, 2 tea`.' },
    {
      t: 'make',
      id: 'total',
      title: 'Add up the prices',
      task: '`prices.txt` holds lines such as `tea 20`, and some empty lines. Print **how many items** there are and what they cost together.',
      tests: [
        { input: 'tea 20\nmilk 30\n', output: '2 50\n' },
        { input: 'tea 20\n\nmilk 30\n', output: '2 50\n' },
        { input: '\ncake 5\n', output: '1 5\n' },
        { input: 'rice 90\nrice 10\n\n\ntea 1\n', output: '3 101\n' },
      ],
      hints: ['Every line is either empty or an item.', 'If the line is empty, go on with the next one.', 'Otherwise split it at the space. Turn the second part into a number, add it, and count one more item.'],
      slips: [
        { id: 'stops', out: ['2 50\n', '1 20\n', '0 0\n', '2 100\n'], say: 'It stops at the first empty line, and there may be more behind it. Which word goes on with the loop?' },
        { id: 'counts-blank', out: ['2 50\n', '3 50\n', '2 5\n', '5 101\n'], say: 'The sum is right, but empty lines were counted as items. Where do you count?' },
      ],
    },
    {
      t: 'bridge',
      id: 'lines',
      title: 'Lines elsewhere',
      rows: [
        { id: 'loop', name: 'For every line' },
        { id: 'mark', name: 'The newline at the end' },
        { id: 'stop', name: 'How the loop ends' },
      ],
    },
    { t: 'check', ids: ['fil-count', 'fil-big', 'fil-text', 'fil-place'] },
    {
      t: 'deeper',
      title: 'What ends a line?',
      blocks: [
        { t: 'md', md: 'On Linux and Mac a line ends with one character, `\\n`. Windows files often have two, `\\r\\n`. If a word that looks right is not equal to what you expect, print its length: an invisible `\\r` may be hanging on.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Python turns `\\r\\n` into `\\n` as it reads. `line.rstrip("\\n")` takes off only the newline, `strip()` also the spaces at both ends.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`fgets` reads at most as many characters as you allow. A longer line comes in several pieces, and only the last one ends with `\\n`.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'A Scanner gives up on lines longer than 64 KB and stops without a word. Look at `sc.Err()` after the loop, or make room with `sc.Buffer`.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`split` needs the whole file in memory. For large files, `readline.createInterface` with `for await` gives one line at a time.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`Files.readAllLines` gives a list of all lines, good for small files. `Files.lines` gives them one at a time, and has to be closed.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`text.lines()` borrows from a text that is in memory already. For large files use `BufReader::new(file).lines()`, where every line is a Result.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::getline` leaves a `\\r` from a Windows file at the end of the line. Mixing it with `>>` is a second trap: `>>` leaves the newline behind.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, ch. 7.7; Kernighan & Pike, *The Practice of Programming*, ch. 4; Donovan & Kernighan, *The Go Programming Language*, §1.3; Python’s docs for io.' },
      ],
    },
  ],
}

export const close: Page = {
  id: 'close',
  title: 'Always close it',
  summary: 'Even when an error cuts the work short.',
  blocks: [
    { t: 'viz', algo: 'pl-file-close', caption: 'However the work ends, the way out leads past the close.' },
    { t: 'syntax', id: 'close', title: 'Closing that can’t be forgotten' },
    {
      t: 'lab',
      id: 'close',
      title: 'A bad second line',
      ask: { q: 'The file holds 80 and x. The function fails at x, and its caller prints “bad line”. When is “closed” printed?', options: ['before “bad line”', 'after “bad line”', 'never', 'before 80'], answer: 0, miss: ['', 'The function is left first, and that closes the file.', 'The close was arranged before anything went wrong.', '80 is read from the open file.'], why: 'The file is closed on the way out of the function. Only then does the caller deal with the error.' },
    },
    { t: 'breakit', id: 'close', title: 'Where did it go?', say: 'It writes tea and milk, then reads the file. It should print `2 lines`.' },
    { t: 'arrange', id: 'safe', title: 'No number, but closed', goal: 'First the file holds 7, then x. Print the number or “no number”, and close the file either way.' },
    {
      t: 'make',
      id: 'sum',
      title: 'One way out',
      task: 'The program adds up the numbers in a file. If a line is no number it should print `bad line` instead. Either way it must **close the file**: `closed` comes last.',
      tests: [
        { input: '10\n20\n', output: '30\nclosed\n' },
        { input: '10\nx\n5\n', output: 'bad line\nclosed\n' },
        { input: '7\n', output: '7\nclosed\n' },
        { input: '?\n', output: 'bad line\nclosed\n' },
      ],
      hints: ['Try the program with a bad line. Is closed still printed?', 'The close must not stand on a path that an error jumps over.', 'Use what this page showed: the closing that runs on every way out.'],
      slips: [
        { id: 'not-closed', out: ['30\nclosed\n', 'bad line\n', '7\nclosed\n', 'bad line\n'], say: 'After a bad line the file stays open. Which way out goes past your close?' },
        { id: 'partial', out: ['30\nclosed\n', '10\nclosed\n', '7\nclosed\n', '0\nclosed\n'], say: 'It is closed, good. But 10 is not the sum of this file, and nobody is told.' },
        { id: 'too-early', out: ['closed\n30\n', 'closed\nbad line\n', 'closed\n7\n', 'closed\nbad line\n'], say: '“closed” is there, but it comes first. The task wants it last: what has to be printed before you close?' },
        { id: 'uncaught', out: ['30\nclosed\n', { stops: { python: 'ValueError', js: 'no number', java: 'NumberFormatException', cpp: 'invalid_argument', rust: 'InvalidDigit' } }, '7\nclosed\n', { stops: { python: 'ValueError', js: 'no number', java: 'NumberFormatException', cpp: 'invalid_argument', rust: 'InvalidDigit' } }], say: 'A bad line ends the program, and the line with close is never reached. Which part has to run either way?', langs: ['python', 'js', 'java', 'cpp', 'rust'] },
      ],
    },
    {
      t: 'bridge',
      id: 'close',
      title: 'Closing elsewhere',
      rows: [
        { id: 'how', name: 'Close, whatever happens' },
        { id: 'when', name: 'It runs' },
        { id: 'forget', name: 'If you forget' },
      ],
    },
    { t: 'check', ids: ['fil-when', 'fil-forget', 'fil-each', 'fil-other'] },
    {
      t: 'deeper',
      title: 'The same idea everywhere',
      blocks: [
        { t: 'md', md: 'Whoever takes something must give it back, on every way out. So write the giving back right beside the taking. This holds for files, for connections, for locks and for memory.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`with` works with anything that knows how to begin and end. One `with` can hold two files: `with open(a) as f, open(b, "w") as g:`.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Several things in the brackets are closed in reverse order. If the close fails as well, its error is attached to the first one as “suppressed”.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'This is called **RAII**: a variable takes something when it is made and gives it back when its block ends. `std::unique_ptr` and `std::lock_guard` do the same for memory and locks.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'The end of a block runs `drop` for each value it owns, in reverse order. A mistake while closing is swallowed there; `f.sync_all()?` lets you see it.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Several defers run in reverse order. A `defer` inside a loop waits until the whole **function** ends, so many files pile up. Put the body in a function of its own.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Newer versions have `using f = …`, which closes at the end of the block, as other languages do. `finally` works in all of them.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'With several things to give back, C programs use one exit at the bottom: `goto done;` jumps there from every failure. The Linux kernel is full of it.' }] },
        { t: 'md', md: '**Sources.** Hunt & Thomas, *The Pragmatic Programmer*, topic 26, “How to balance resources”; Bloch, *Effective Java*, item 9; Stroustrup, *A Tour of C++*, ch. 6; the Go blog, “Defer, Panic, and Recover”.' },
      ],
    },
  ],
}

export const missing: Page = {
  id: 'missing',
  title: 'It may not be there',
  summary: 'Every open can fail. Have a plan.',
  blocks: [
    { t: 'viz', algo: 'pl-file-missing', caption: 'On the first run there is no file yet. That is normal, so have a plan for it.' },
    { t: 'syntax', id: 'missing', title: 'Open it, or do something else' },
    {
      t: 'lab',
      id: 'missing',
      title: 'Counting visits',
      ask: { q: 'visits.txt does not exist yet. The program calls visit() twice. What is the second line?', options: ['0', '1', '2', 'an error'], answer: 2, miss: ['It adds 1 before it prints.', 'That is the first line. Where was it saved?', '', 'The missing file is expected, and handled.'], why: 'The first visit finds no file, starts at 0 and saves 1. The second one finds that 1.' },
    },
    { t: 'breakit', id: 'missing', title: 'No best score yet', say: 'best.txt does not exist yet. It should print `best: 0`.' },
    {
      t: 'make',
      id: 'best',
      title: 'Keep the best score',
      task: '`best.txt` may hold the best score so far, or not exist. Save the new score **only if it is better**, or if there is none yet. The rest prints the file.',
      tests: [
        { input: 'none\n50\n', output: '50\n' },
        { input: '70\n50\n', output: '70\n' },
        { input: '70\n90\n', output: '90\n' },
        { input: 'none\n5\n', output: '5\n' },
        { input: 'none\n0\n', output: '0\n' },
        { input: '90\n100\n', output: '100\n' },
      ],
      hints: ['First find the old best score. If there is no file, start below every score there can be, such as −1.', 'Compare. Only a higher score is written.', 'Open the file for writing, not for adding: the old score has to go.'],
      slips: [
        { id: 'always', out: ['50\n', '50\n', '90\n', '5\n', '0\n', '100\n'], say: '70 was better than 50, and now it is gone. When should you write?' },
        { id: 'appends', out: ['50\n', '70\n', '70\n90\n', '5\n', '0\n', '90\n100\n'], say: 'Now the file holds two scores. Should the new one be added, or take the old one’s place?' },
        { id: 'nothing-saved', out: ['no file\n', '70\n', '90\n', 'no file\n', 'no file\n', '100\n'], say: 'With no file yet, nothing was saved. The first score has nothing to beat, so what should happen to it?' },
        { id: 'zero-lost', out: ['50\n', '70\n', '90\n', '5\n', 'no file\n', '100\n'], say: 'A first score of 0 was not saved. What could the best be before there is any, so that even 0 beats it?' },
        { id: 'as-text', out: ['50\n', '70\n', '90\n', '5\n', '0\n', '90\n'], say: '100 did not beat 90. As texts, 1 comes before 9: what should the two scores be before you compare them?', langs: ['python', 'js'] },
        { id: 'first-run', out: [{ stops: { python: 'FileNotFoundError', js: 'ENOENT', java: 'NoSuchFileException', rust: 'NotFound' } }, '70\n', '90\n', { stops: { python: 'FileNotFoundError', js: 'ENOENT', java: 'NoSuchFileException', rust: 'NotFound' } }, { stops: { python: 'FileNotFoundError', js: 'ENOENT', java: 'NoSuchFileException', rust: 'NotFound' } }, '100\n'], say: 'It works once there is a best score, but the very first run stops. What does opening do when the file isn’t there?', langs: ['python', 'js', 'java', 'rust'] },
      ],
    },
    {
      t: 'bridge',
      id: 'missing',
      title: 'A missing file elsewhere',
      rows: [
        { id: 'says', name: 'What a failed open does' },
        { id: 'only', name: 'Is it just missing?' },
        { id: 'ask', name: 'Only asking: is it there?' },
      ],
    },
    { t: 'check', ids: ['fil-where', 'fil-first', 'fil-check', 'fil-reason'] },
    {
      t: 'deeper',
      title: 'Where is “here”?',
      blocks: [
        { t: 'md', md: 'A name such as `best.txt` is looked up in the folder where the program was **started**, not where its code is saved. A name that begins at the top of the disk, such as `/home/asha/best.txt`, means the same file from anywhere.\n\nTo replace an important file safely, write a new one beside it and then rename it. If the power fails in between, the old file is still whole.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`Path("scores") / "best.txt"` from `pathlib` joins names with the right sign on every system, and `Path.cwd()` tells you where you are.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`path.join(__dirname, "best.txt")` means the file beside the code, wherever the program was started. `process.cwd()` tells you where that was.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`Path.of("scores", "best.txt")` joins names with the right sign on every system. `Path.of("").toAbsolutePath()` tells you where you are.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::filesystem::path` joins names with `/` on every system, and `std::filesystem::current_path()` tells you where you are.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`filepath.Join("scores", "best.txt")` joins names with the right sign on every system. `os.Getwd()` tells you where you are.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`Path::new("scores").join("best.txt")` joins names with the right sign on every system. `env::current_dir()` tells you where you are.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`perror("best.txt")` prints the name and the reason: `best.txt: No such file or directory`. On Linux and Mac, `getcwd` tells you where you are.' }] },
        { t: 'md', md: '**Sources.** Kerrisk, *The Linux Programming Interface*, ch. 4 and 18; Bryant & O’Hallaron, *Computer Systems: A Programmer’s Perspective*, ch. 10; Python’s docs for pathlib; the Rust docs for std::fs.' },
      ],
    },
  ],
}
