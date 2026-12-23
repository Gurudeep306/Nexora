import type { Page } from '@/learn/types'

/*
 * Your first program, in the seven-beat format (../AUTHORING.md): the shared
 * words. Everything written in a language is in in/<language>.ts.
 */

const runs: Page = {
  id: 'runs',
  title: 'From text to program',
  summary: 'A CPU can\'t read text.',
  blocks: [
    { t: 'viz', algo: 'pl-run-pipeline', caption: 'Your file is translated on its way to the CPU, the part that does the work.' },
    { t: 'md', md: 'One command starts the whole trip.' },
    { t: 'syntax', id: 'command', title: 'The command that runs it' },
    {
      t: 'lab',
      id: 'hello',
      title: 'Hello, world',
      ask: {
        q: 'What appears on the screen?',
        options: ['"Hello, world!"', 'Hello, world! and the rest of the code', 'Nothing', 'Hello, world!'],
        answer: 3, miss: ['The quotes only show where the text begins and ends.', 'Only the text inside the quotes goes to the screen.', 'There is a print, so something appears.', ''],
        why: 'The quotes tell the computer where the text begins and ends. They are not printed.',
      },
    },
    { t: 'breakit', id: 'typo', title: 'Start and end', say: 'It should print start, then end. What appears?' },
    {
      t: 'make',
      id: 'two-lines',
      title: 'Say one more thing',
      task: 'Print a second line: `This is my first program`',
      tests: [{ input: '', output: 'I can code\nThis is my first program\n' }],
      noInput: true,
      hints: ['Copy the line that prints `I can code`.', 'Change only the text between the quotes.', 'Your new line goes under the first one, in place of the comment.'],
      slips: [
        { id: 'copied', out: ['I can code\nI can code\n'], say: 'You copied the line. Now change the text between the quotes.' },
        { id: 'replaced', out: ['This is my first program\n'], say: 'The first line is gone. Keep it, and add yours below.' },
      ],
    },
    { t: 'bridge', id: 'command', title: 'The same trip in another language', rows: [{ id: 'translate', name: 'Translate' }, { id: 'run', name: 'Run' }] },
    { t: 'check', ids: ['pf-runs-cpu', 'pf-runs-when', 'pf-runs-order'] },
    {
      t: 'deeper',
      title: 'Compiled, interpreted, and in between',
      blocks: [
        {
          t: 'md',
          md: `**Ahead of time.** C, C++, Go and Rust compilers turn the whole program into machine code once. The file runs on one kind of computer and starts at once.

**Bytecode and a virtual machine.** Java, Python and JavaScript are translated into bytecode, and a program (the JVM, CPython, V8) carries it out. The JVM and V8 also turn the busiest parts into machine code while the program runs. That is called *just-in-time* compiling, JIT for short.

**These words describe tools, not languages.** There are C interpreters, and PyPy runs Python with a JIT. What the language does decide is how much a tool *can* check before running.

**Why the first program prints a greeting.** Kernighan and Ritchie's C book made it famous in 1978. It is small on purpose: if it prints, every part of the chain works.`,
        },
      ],
    },
  ],
}

const anatomy: Page = {
  id: 'anatomy',
  title: 'The parts of a program',
  summary: 'Where a program starts, and what each piece of it is for.',
  blocks: [
    { t: 'viz', algo: 'pl-line-by-line', caption: 'A program is a list of instructions, run one at a time from top to bottom.' },
    { t: 'md', md: 'Tap each piece to see what it is for.' },
    { t: 'syntax', id: 'program', title: 'The smallest whole program' },
    {
      t: 'lab',
      id: 'swapped',
      title: 'Order matters',
      ask: {
        q: 'Which line is printed first?',
        options: ['From: Pune', 'To: Mumbai', 'NexoraGuru Express', 'All three at once'],
        answer: 1, miss: ['That is the second line in the program.', '', 'A title comes first on paper. Here it is written last.', 'One statement after the other.'],
        why: 'The computer follows the order you wrote. It does not know that a ticket starts with its title.',
      },
    },
    { t: 'breakit', id: 'open-quote', title: 'Leaving Pune', say: 'It should print From: Pune.' },
    { t: 'arrange', id: 'ticket', title: 'Build the ticket', goal: 'Print the train, then where it leaves from, then where it goes.' },
    {
      t: 'make',
      id: 'board',
      title: 'A station board',
      task: 'Print these three lines, exactly.',
      tests: [{ input: '', output: 'Train 12951\nMumbai to Delhi\nPlatform 3\n' }],
      noInput: true,
      hints: ['You need three statements, one for each line.', 'Each one looks like the line that printed `From: Pune`.', 'Check capitals and spaces: `Platform 3`, not `platform3`.'],
      slips: [
        { id: 'one-line', out: ['Train 12951 Mumbai to Delhi Platform 3\n'], say: 'Every line of the board needs its own print.' },
        { id: 'small', out: ['train 12951\nmumbai to delhi\nplatform 3\n'], say: 'Capital letters count: Train, Mumbai, Delhi, Platform.' },
      ],
    },
    {
      t: 'bridge',
      id: 'program',
      title: 'The same program in another language',
      rows: [
        { id: 'start', name: 'Where it starts' },
        { id: 'tools', name: 'Bring in printing' },
        { id: 'print', name: 'Print a line' },
      ],
    },
    { t: 'check', ids: ['pf-anat-main', 'pf-anat-twice', 'pf-anat-count'] },
    {
      t: 'deeper',
      title: 'Starting, finishing and names',
      blocks: [
        {
          t: 'md',
          md: `**A program hands back a number.** When it ends, it gives the operating system an *exit status*: 0 means all went well, anything else means it failed. Judges read it too.

**Capitals count.** In all these languages \`main\`, \`Main\` and \`MAIN\` are three different names.`,
        },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Since C99, reaching the end of `main` returns 0 by itself. Writing `return 0;` is still the usual style. `(void)` says that `main` takes nothing.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'Many examples write `using namespace std;` to shorten `std::cout` to `cout`. It pulls in every standard name, and those can clash with yours, so this course writes `std::`.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`public`: anyone may call it. `static`: no object is needed. `void`: it gives nothing back. `String[] args`: words typed after the command. A public class must be in a file of the same name. From Java 25 a small program may be only `void main() { … }`.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Larger programs often end with `if __name__ == "__main__":`. It means "do this only when the file is run directly". You meet it in *Modules and packages*.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'The same file can run in a browser. There, `console.log` writes to the developer tools and not to the page.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Go adds a semicolon at the end of most lines for you. That is why `{` can\'t move to the next line, and why you rarely see a `;`. `Println` has a capital letter because only capitalised names can be used outside their package.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Real projects start with `cargo new hello`, which writes this same program for you. `cargo run` builds and runs it.' }] },
      ],
    },
  ],
}

const printing: Page = {
  id: 'printing',
  title: 'Printing',
  summary: 'Every character has its place. You decide when a new line starts.',
  blocks: [
    { t: 'viz', algo: 'pl-print-cursor', caption: 'The cursor marks where the next character lands. Only a newline moves it down.' },
    { t: 'md', md: 'Text goes in quotes. A sum without quotes is worked out first.' },
    { t: 'syntax', id: 'value', title: 'Text and a number together' },
    {
      t: 'lab',
      id: 'loading',
      title: 'Three prints',
      ask: {
        q: 'How many lines appear?',
        options: ['Two', 'Three', 'One', 'None'],
        answer: 2, miss: ['Look for the place where a line ends. There is only one.', 'Three prints, but only the last one ends its line.', '', 'Every print sends its text to the screen.'],
        why: 'Only the last print ends its line, so all three pieces land next to each other.',
      },
    },
    { t: 'breakit', id: 'inner-quotes', title: 'She said go', say: 'It should print: She said "go"' },
    { t: 'md', md: 'A backslash gives the next character a special job: `\\n` new line, `\\t` tab, `\\"` a quote, `\\\\` a backslash.' },
    { t: 'arrange', id: 'total', title: 'One line, then another', goal: 'Print Total: 177 on one line, and "pass" in quotes below it.' },
    {
      t: 'make',
      id: 'marks-table',
      title: 'A small table',
      task: 'Print a table with a **tab** between the columns, then the result in quotes.',
      tests: [{ input: '', output: 'Name\tMarks\nAsha\t92\nResult: "pass"\n' }],
      noInput: true,
      hints: ['A tab inside text is written `\\t`.', 'The first line is `Name\\tMarks`, with no spaces.', 'In the last line, write each quote as `\\"`.'],
      slips: [
        { id: 'spaces', out: ['Name    Marks\nAsha    92\nResult: "pass"\n'], say: 'It looks right, but those are spaces. A tab is one character, written `\\t`.' },
        { id: 'no-quotes', out: ['Name\tMarks\nAsha\t92\nResult: pass\n'], say: 'The quotes around pass are missing. Write each as `\\"`.' },
      ],
    },
    {
      t: 'bridge',
      id: 'printing',
      title: 'Printing in another language',
      rows: [
        { id: 'stay', name: 'Stay on the line' },
        { id: 'next', name: 'Start a new line' },
        { id: 'value', name: 'Text and a number' },
      ],
    },
    { t: 'check', ids: ['pf-print-end', 'pf-print-escape', 'pf-print-judge'] },
    {
      t: 'deeper',
      title: 'Where printed text goes',
      blocks: [
        {
          t: 'md',
          md: `Every program has a **standard output**: a stream of characters that usually ends in your terminal, or here in the output box. Judges compare that stream with the expected one, so a missing space is a wrong answer.

A tab does not have a fixed width. It jumps to the next tab stop, usually every 8 columns.`,
        },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`+` works from left to right. `"Total: " + 92 + 85` joins `92` to the text first, then `85`, and prints `Total: 9285`. The brackets make the sum happen first.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Because `{}` is a gap to fill, a real brace is written twice: `println!("{{x}}")` prints `{x}`.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Single quotes work too: `print(\'She said "go"\')` needs no backslash.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Single quotes work too: `console.log(\'She said "go"\')` needs no backslash. `process.stdout.write` exists in Node, not in browsers.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`puts("Hi")` prints text and adds the new line by itself. To print a real `%` with `printf`, write `%%`.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::endl` also starts a new line, and forces the text out at once. That is slower when you print a lot, so `"\\n"` is the usual choice.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`fmt.Printf("Total: %d\\n", 177)` fills gaps the way C does. Text in back quotes has no escapes at all.' }] },
      ],
    },
  ],
}

const layout: Page = {
  id: 'layout',
  title: 'Comments and layout',
  summary: 'Notes for people, and how the computer knows where a statement ends.',
  blocks: [
    { t: 'viz', algo: 'pl-skip-comments', caption: 'Everything after a comment mark is for people. The computer skips it.' },
    { t: 'md', md: 'A **statement** is one complete instruction. A **comment** explains why it is there.' },
    { t: 'syntax', id: 'comment', title: 'A statement and a note' },
    {
      t: 'lab',
      id: 'switched-off',
      title: 'A station switched off',
      ask: {
        q: 'Which stations are printed?',
        options: ['Pune, Mumbai', 'Pune, Lonavala, Mumbai', 'Pune only', 'Pune, Mumbai last stop'],
        answer: 0, miss: ['', 'A comment mark stands in front of Lonavala.', 'The comment ends with its line. Mumbai runs.', 'The note stands behind a comment mark.'],
        why: 'The middle line is behind a comment mark, so it never runs. The note after Mumbai is skipped too.',
      },
    },
    { t: 'breakit', id: 'layout', title: 'Two stations', say: 'It should print Pune, then Mumbai.' },
    {
      t: 'make',
      id: 'quiet',
      title: 'Switch a line off',
      task: 'The `debug` line was only for testing. Stop it from printing, but keep it in the file.',
      tests: [{ input: '', output: 'Marks saved\nGoodbye\n' }],
      noInput: true,
      hints: ['You don\'t need to delete anything.', 'Put a comment mark at the start of the line.', 'In the editor, Ctrl + / (⌘ + / on a Mac) does it for you.'],
      slips: [
        { id: 'too-much', out: ['Marks saved\n'], say: 'Goodbye is switched off as well. The mark goes in front of the debug line only.' },
        { id: 'inside', out: ['Marks saved\n// debug: step 2\nGoodbye\n'], say: 'Inside the quotes the mark is just text. Put it at the start of the line.', langs: ['c', 'cpp', 'java', 'js', 'go', 'rust'] },
        { id: 'inside-py', out: ['Marks saved\n# debug: step 2\nGoodbye\n'], say: 'Inside the quotes the mark is just text. Put it at the start of the line.', langs: ['python'] },
      ],
    },
    {
      t: 'bridge',
      id: 'layout',
      title: 'Layout in another language',
      rows: [
        { id: 'comment', name: 'A comment' },
        { id: 'end', name: 'End a statement' },
        { id: 'block', name: 'Group statements' },
      ],
    },
    { t: 'check', ids: ['pf-layout-why', 'pf-layout-inside', 'pf-layout-off'] },
    {
      t: 'deeper',
      title: 'Tools that tidy code for you',
      blocks: [
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'Longer notes go between `/*` and `*/`. Line breaks don\'t change the meaning, except on `#` lines and inside text. `clang-format` lays code out for you.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Longer notes go between `/*` and `*/`. A note that starts with `/**` becomes a reference page (Javadoc). Line breaks don\'t change the meaning.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Longer notes go between `/*` and `*/`. Prettier lays code out for you. JavaScript adds many missing semicolons itself, but the few cases it gets wrong are hard to spot.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`gofmt` comes with Go and lays code out one way for everyone, so all Go code looks alike. A comment straight above a declaration becomes its documentation.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`cargo fmt` lays code out for you. A comment that starts with `///` becomes documentation.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Use 4 spaces for each level (PEP 8), and never mix tabs with spaces. `black` and `ruff format` lay code out for you. Python has no block comment: start every line with `#`.' }] },
      ],
    },
  ],
}

const errors: Page = {
  id: 'errors',
  title: 'Your first errors',
  summary: 'Three kinds of mistake, and how to read what the computer says about them.',
  blocks: [
    { t: 'viz', algo: 'pl-three-gates', caption: 'A mistake can stop you before the run, during it, or not at all.' },
    { t: 'md', md: 'An error message is an address and a reason. Below, `total` is a name for a sum: the next lesson explains names.' },
    { t: 'syntax', id: 'message', title: 'A real message, taken apart' },
    { t: 'breakit', id: 'wrong-name', title: 'Where that message came from', say: 'Run it and find the line it names.' },
    {
      t: 'lab',
      id: 'change',
      title: 'No message at all',
      ask: {
        q: 'You pay 100 for two things, at 30 and 20. It should print the change, 50. What does it print?',
        options: ['Change: 50', 'Change: 70', 'Change: 90', 'An error'],
        answer: 2, miss: ['That is what you wanted, not what is written.', 'That is after the first step. 20 still follows.', '', 'The line is correct code. Only the sum is wrong.'],
        why: 'It goes from left to right: 100 - 30 is 70, and 70 + 20 is 90. The computer did exactly what was written.',
      },
    },
    {
      t: 'make',
      id: 'fix-change',
      title: 'Fix the change',
      task: 'You pay 100 for two things, at 30 and 20. Repair the last line, so that the change is right for any three numbers.',
      tests: [
        { input: '100 30 20\n', output: 'Change: 50\n' },
        { input: '50 10 5\n', output: 'Change: 35\n' },
        { input: '500 120 80\n', output: 'Change: 300\n' },
      ],
      hints: ['What do the two things cost together?', 'That sum has to happen first, and brackets are always worked out first.', 'Put brackets around `first + second`.'],
      slips: [
        { id: 'same-order', out: ['Change: 90\n', 'Change: 45\n', 'Change: 460\n'], say: 'The second price was added, not taken away. Which two numbers belong together?' },
        { id: 'one', out: ['Change: 70\n', 'Change: 40\n', 'Change: 380\n'], say: 'Only the first thing was paid for. Both prices have to go.' },
      ],
    },
    {
      t: 'bridge',
      id: 'message',
      title: 'The same mistake in another language',
      rows: [
        { id: 'where', name: 'Where' },
        { id: 'what', name: 'What is wrong' },
        { id: 'when', name: 'When you hear of it' },
      ],
    },
    { t: 'check', ids: ['pf-err-kinds', 'pf-err-line', 'pf-err-first'] },
    {
      t: 'deeper',
      title: 'Reading messages well, and our sources',
      blocks: [
        {
          t: 'md',
          md: `**The line it names can be one too late.** With a missing semicolon, a compiler often notices only when it meets the next word. Look at the line above too.

**One mistake, many messages.** After a missing bracket everything looks wrong. Fix the first message and most of the others go away.

**The three kinds have names**: compile-time errors, run-time errors and logic errors. The last kind is the hardest, because only you know what the answer should be.

**Sources** for this topic, explained in our own words:

- Kernighan & Ritchie, *The C Programming Language* (2e), ch. 1.1 and 7.1–7.2.
- Bryant & O'Hallaron, *Computer Systems* (3e), ch. 1.1–1.4.
- Nystrom, *Crafting Interpreters*, ch. 2.
- Stroustrup, *A Tour of C++* (3e), ch. 1.2–1.3. Horstmann, *Core Java* (12e), vol. I, ch. 2 and 3.1. Lutz, *Learning Python* (5e), ch. 2. Haverbeke, *Eloquent JavaScript* (4e), ch. 2. Donovan & Kernighan, *The Go Programming Language*, ch. 1.1. Klabnik & Nichols, *The Rust Programming Language*, ch. 1.2–1.3.
- Official: the C17 standard (5.1.2.2), the Java Language Specification (§12.1), the Python Language Reference (§2), the V8 blog (Ignition and TurboFan), the Go documentation and the Rust Reference.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [runs, anatomy, printing, layout, errors]
