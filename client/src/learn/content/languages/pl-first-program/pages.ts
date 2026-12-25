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
    {
      t: 'opening',
      title: 'What this whole course is for',
      points: [
        ['chip', 'A computer is quick, not clever', 'It does millions of small steps a second. It never wonders what you meant.'],
        ['form', 'So someone writes the steps', 'That is programming: saying **exactly** what to do, in an order that works.'],
        ['languages', 'Why there are many languages', 'Each was made for some kind of work. The ideas below them are nearly all the same.'],
        ['route', 'How you learn here', 'First the everyday problem, then the idea, then the code. You try each one yourself.'],
      ],
      stops: [
        ['Your first program', 'You can write a small program, run it, and read what the computer says when it goes wrong.'],
        ['After that: Values', 'You can keep numbers and text, and work with them.'],
        ['Then: Decide and repeat', 'You can let the program choose, and do things again and again.'],
      ],
    },
    {
      t: 'start',
      title: 'Why programs need translating',
      scene: 'You want a computer to greet every visitor with one line on its screen. You can write that wish in letters. The machine inside understands only numbers.',
      before: 'Without a translator you would write the machine’s own numbers yourself, a few for every tiny step.',
      trouble: 'One wrong number and nothing works. And the numbers for one kind of processor mean nothing to another.',
      idea: 'Write in a language people can read. Let another program **translate** it for the machine.',
      like: [
        ['mail', 'A letter in your language', 'your **program**, saved in a file'],
        ['languages', 'The translator', 'the **compiler** or interpreter'],
        ['person', 'The friend who reads it', 'the **CPU**'],
      ],
      but: 'A human translator guesses what you meant. This one never guesses.',
      terms: [
        ['CPU', 'The part of a computer that carries out instructions.'],
        ['Program', 'Instructions for a computer, written down in a file.'],
        ['Compiler', 'A program that translates your file before it runs.'],
        ['Print', 'Put text on the screen. No paper is involved.'],
      ],
    },
    { t: 'viz', algo: 'pl-run-story-list', caption: 'The same problem between two people. Put a word in the list that isn’t in the book.' },
    {
      t: 'reason',
      steps: [
        ['What do I have, and what do I want?', 'A wish, written in my own words. I want a machine to carry it out.'],
        ['Can the machine read my words?', 'No. It works with numbers only, and I would not like to write in those.'],
        ['Must one of us learn the other’s language?', 'No. The shopkeeper and I didn’t either. Someone who knows both can stand between us.'],
        ['What may that someone never do?', 'Guess. A wrong guess would do something I never asked for. Better to stop and tell me which word is unclear.'],
        ['Who does this work for a computer?', 'Another program. I write **source code**, a **compiler or interpreter** translates it, and the CPU carries it out.'],
      ],
    },
    { t: 'viz', algo: 'pl-run-pipeline', caption: 'Your file is translated on its way to the CPU, the part that does the work.' },
    { t: 'md', md: 'One command starts the whole trip.' },
    { t: 'syntax', id: 'command', title: 'The command that runs it' },
    {
      t: 'recipe',
      title: 'From an idea to a line on the screen',
      steps: [
        ['Write the text and save the file.', 'The translator reads the file, not your screen.'],
        ['Give the command.', 'Nothing happens until you ask for it.'],
        ['Read what appears.', 'It shows what the program really does, not what you hoped for.'],
        ['Change the text, save, and run again.', 'The run you saw came from the old text.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same trip, step by step',
      goal: 'One line of text goes in. One greeting comes out.',
      lab: 'hello',
      rows: [
        { do: 'The file is saved. So far it is only text.' },
        { do: 'You give the command, and the file is translated.' },
        { do: 'The result is carried out: the greeting is sent to the screen.', out: 'Hello, world!' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A recipe in a language you can’t read',
          ask: 'You get a recipe in Japanese. You can cook, but you can’t read it. What are the three parts here?',
          work: ['The recipe is what somebody wrote: the program.', 'You are the one who does the work: the CPU.', 'Between you, somebody has to turn Japanese into your language.'],
          answer: 'A translator is missing. A good recipe and a good cook are not enough.',
        },
        {
          title: 'Changed, but not run again',
          ask: 'You print `Hello`, see it, and change the text to `Good morning`. The screen still shows `Hello`. Why?',
          work: ['The screen shows what the last run printed.', 'You changed the file. Nobody has read it since.', 'Save it, and give the command again.'],
          answer: 'The old output belongs to the old text. Run it again, and `Good morning` appears.',
        },
        {
          title: 'One letter wrong',
          ask: 'A friend reads “prnt” and knows you mean “print”. What does the translator do?',
          work: ['It looks the word up, as in the book of the story.', 'There is no such word.', 'It doesn’t guess, so it stops and names the place.'],
          answer: 'An error, and nothing useful is printed. Annoying, but safer than a wrong guess.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every app on your phone', 'People wrote it as text. A translator made what the phone runs.'],
        ['The Run button on this site', 'It gives such a command for you and sends back what was printed.'],
      ],
      avoid: [
        'You need one answer once, such as 12 times 7. A calculator is quicker than a program.',
      ],
    },
    { t: 'breakit', id: 'typo', title: 'Start and end', say: 'It should print start, then end. What appears?' },
    {
      t: 'recap',
      mistakes: [
        ['Changing the text and forgetting to save it.', 'The old output appears again.', 'Save first, then run.'],
        ['Writing the program in a word processor.', 'An error about quotes that look fine.', 'Use a code editor. A word processor changes quotes into curly ones.'],
      ],
      points: [
        'A program is text in a file.',
        'A translator turns it into something the machine can carry out.',
        'Nothing runs until you give the command.',
        'The screen shows what the program did, not what you meant.',
      ],
    },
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
    {
      t: 'start',
      title: 'Order is everything',
      scene: 'You print a train ticket: the train, then where it leaves from, then where it goes. In another order, the same three lines confuse everybody.',
      before: 'You could write the steps in any order and let the computer sort them out.',
      trouble: 'It doesn’t guess. It does the first line, then the second, even when that makes no sense.',
      idea: 'A program is a **list of instructions**. The computer starts at a fixed place and does them one by one, from top to bottom.',
      like: [
        ['form', 'The ticket, line by line', 'the **program**'],
        ['ordered', 'One line of the ticket', 'one **statement**'],
        ['flag', '“Start here”', { any: '`main`', python: 'the first line', js: 'the first line' }],
      ],
      terms: [
        ['Statement', 'One complete instruction.'],
        ['Output', 'Everything a program prints.'],
      ],
    },
    { t: 'viz', algo: 'pl-run-story-ticket', caption: 'Hand the slips over as 1 2 3, then in an order of your own.' },
    {
      t: 'reason',
      steps: [
        ['What should be on the paper at the end?', 'Three lines: the train, where it leaves from, where it goes.'],
        ['Does the helper know that?', 'No. The helper sees one slip at a time and copies it. What the whole should be is only in my head.'],
        ['So who is responsible for the order?', 'I am. What I hand over first stands at the top.'],
        ['And how does the helper know where to begin?', 'We need a fixed starting place. Otherwise the first slip might be any of them.'],
        ['What have I written, then?', 'A list of **statements**, done one after another, from a fixed start to the end. That is the shape of every small program.'],
      ],
    },
    { t: 'viz', algo: 'pl-line-by-line', caption: 'A program is a list of instructions, run one at a time from top to bottom.' },
    { t: 'md', md: 'Tap each piece to see what it is for.' },
    { t: 'syntax', id: 'program', title: 'The smallest whole program' },
    {
      t: 'recipe',
      title: 'How to write a small program, and why',
      steps: [
        ['Say what the output should look like, line by line.', 'Then you know when you are done.'],
        [{ any: 'Write the frame that every program has.', python: 'Start at the top of an empty file.', js: 'Start at the top of an empty file.' }, { any: 'The computer looks for `main` and starts there.', python: 'There is no frame here. The first line is the start.', js: 'There is no frame here. The first line is the start.' }],
        ['Write one print for each line, in that order.', 'The computer never rearranges your lines.'],
        ['Copy every sign exactly.', 'A missing quote or a wrong capital stops the whole program.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The ticket in the wrong order',
      goal: 'Follow the program from top to bottom, as the computer does.',
      lab: 'swapped',
      rows: [
        { do: 'The first statement prints where the train goes.', out: 'To: Mumbai' },
        { do: 'Only now the second one runs.', out: 'From: Pune' },
        { do: 'The title was written last, so it is printed last.', out: 'NexoraGuru Express' },
        { do: 'Nothing is left to do. The program ends.' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Tea, in the wrong order',
          ask: 'The steps are: pour the water into the cup, boil the water, drink. What does a machine do?',
          work: ['It pours cold water into the cup.', 'It boils water. The kettle is empty by now.', 'It drinks cold water.'],
          answer: 'Exactly the three steps, in that order. No step is wrong. The order is.',
        },
        {
          title: 'A bill with four lines',
          ask: 'You want: the shop’s name, an empty line, `Tea 20`, `Thank you`. In which order do you write the prints?',
          work: ['Read the paper from the top.', 'The name comes first, then the empty line. It is a line too, so it needs a print of its own.', 'Then `Tea 20`, then `Thank you`.'],
          answer: 'In the order you read them: four lines, four statements.',
        },
        {
          title: 'The same statement twice',
          ask: 'A program prints `Bye`, then `Bye` again. How many lines appear?',
          work: ['The first statement runs: one line.', 'The second one looks the same. The computer doesn’t care, it runs it too.'],
          answer: 'Two. It never leaves out a line because it was there before.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading someone else’s program', 'Find the start, then follow it line by line, as you just did.'],
        ['Bills, tickets and forms', 'Every one is printed by statements in a fixed order.'],
      ],
      avoid: [
        'Some lines should run only sometimes, or many times. Order alone can’t say that. *If* and *Loops* can.',
      ],
    },
    { t: 'breakit', id: 'open-quote', title: 'Leaving Pune', say: 'It should print From: Pune.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting the computer to see what belongs together.', 'The lines come out in the order you typed them.', 'Put the statements in the order you want to read.'],
        ['Writing a word with a capital where the language has none.', 'An error that says it does not know the word.', 'Copy names letter by letter.'],
      ],
      points: [
        'A program runs from top to bottom, one statement at a time.',
        { any: 'It starts at `main`.', python: 'It starts at the first line.', js: 'It starts at the first line.' },
        'The computer keeps your order, even a silly one.',
        'Capitals and signs count.',
      ],
    },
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
    {
      t: 'start',
      title: 'Who decides where a line ends?',
      scene: 'A screen shows `Loading`, then three dots, then `done`, all on one line. It was not printed at once. How did the parts stay together?',
      before: 'You could expect every print to begin a line of its own.',
      trouble: 'Then the three dots stand under each other. Or two answers stick together on one line.',
      idea: 'The screen has a **cursor**: the place where the next character lands. It goes to a new line only when you tell it to.',
      like: [
        ['pencil', 'The tip of a typewriter', 'the **cursor**'],
        ['undo', 'Pulling the lever for a new line', 'the **newline** character'],
        ['note', 'Copied word for word', 'text in **quotes**'],
      ],
      terms: [
        ['Character', 'One letter, digit, space or sign.'],
        ['Newline', 'A character you can’t see. It moves the cursor to the next line.'],
      ],
    },
    { t: 'viz', algo: 'pl-run-story-typewriter', caption: 'Three pieces, one line. Now pull the lever after piece 1.' },
    {
      t: 'reason',
      steps: [
        ['Three pieces were typed. Why do they share a line?', 'Because each began where the last one had stopped. Nothing told the paper to move up.'],
        ['What decides where the next letter lands?', 'Only the place where the tip stands now. Not which piece the letter belongs to.'],
        ['So how do I get a new line?', 'I have to ask for it. On the typewriter I pull the lever.'],
        ['There is no lever on a keyboard. What can take its place?', 'Something that travels with the text. If the lever were a character like any other, I could put it exactly where I want it.'],
        ['What is that called?', 'The place of the tip is the **cursor**. The lever is the **newline** character, written `\\n`.'],
      ],
    },
    { t: 'viz', algo: 'pl-print-cursor', caption: 'The cursor marks where the next character lands. Only a newline moves it down.' },
    { t: 'md', md: 'Text goes in quotes. A sum without quotes is worked out first.' },
    { t: 'syntax', id: 'value', title: 'Text and a number together' },
    {
      t: 'recipe',
      title: 'How to print exactly what you want',
      steps: [
        ['Put words in quotes.', 'They are printed as they stand.'],
        ['Leave the quotes off a sum.', 'Then it is worked out first, and you see the answer.'],
        ['Decide where each line ends.', 'Two prints without a newline between them land side by side.'],
        ['Write a backslash before a quote inside the text.', 'Otherwise that quote ends the text too early.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three prints, one line',
      goal: 'Watch where the cursor stands after each print.',
      lab: 'loading',
      rows: [
        { do: 'The first print sends seven letters and no newline. The cursor waits behind the g.' },
        { do: 'The dots land right there.' },
        { do: 'The last word follows, and now the line is ended.', out: 'Loading...done' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two prices that stick together',
          ask: 'One print sends `40`, the next sends `25`, and neither ends its line. What is on the screen?',
          work: ['`40` lands at the start, and the cursor waits behind the 0.', '`25` lands right there.'],
          answer: '`4025`. It looks like one large number. A newline or a space between them was forgotten.',
        },
        {
          title: 'One text, three lines',
          ask: 'What does the text `Tea\\nMilk\\nSugar` look like on the screen?',
          work: ['`Tea` is written. Then comes a newline: down, and to the left edge.', '`Milk`, and again a newline.', '`Sugar` follows on the third line.'],
          answer: 'Three lines from one text. The two newlines are not seen, only what they do.',
        },
        {
          title: 'Nothing but a newline',
          ask: 'The line is over, and you print one more newline. What do you see?',
          work: ['The cursor stands at the start of a new line.', 'The newline moves it down once more, before anything was written there.'],
          answer: 'An empty line. That is how you leave space between two parts.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Progress on one line', 'Download tools print dots or a percentage without starting new lines.'],
        ['Tables', 'A tab between the columns, a newline after each row.'],
      ],
      avoid: [
        'The text is long and has a fixed shape. Many prints are hard to read; later you will put such text in a file.',
      ],
    },
    { t: 'breakit', id: 'inner-quotes', title: 'She said go', say: 'It should print: She said "go"' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the space between a word and a value.', '`Total:177`', 'Put the space inside the quotes, or let print add it.'],
        ['Putting a sum in quotes.', 'The sum itself appears, not its answer.', 'Quotes only around words.'],
      ],
      points: [
        'Text goes in quotes, sums don’t.',
        'The cursor stays where the last character ended.',
        'A newline is a character that you print.',
        '`\\n` new line, `\\t` tab, `\\"` a quote.',
      ],
    },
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
    {
      t: 'start',
      title: 'Notes for people',
      scene: 'The bus no longer stops at Lonavala, but it may again next month. You don’t want to erase the stop. You put a line through it and write why.',
      before: 'You could delete the line, and keep the reason in your head.',
      trouble: 'Next month both are gone: the line, and why you took it out.',
      idea: 'Some text in a program is **only for people**. A mark tells the computer to skip it.',
      like: [
        ['pencil', 'A note in the margin', 'a **comment**'],
        ['minus', 'A stop crossed out, still readable', 'a line switched off'],
        ['dot', 'The full stop of a sentence', { any: 'the **semicolon**', python: 'the end of the line', go: 'the end of the line' }],
      ],
    },
    { t: 'viz', algo: 'pl-run-story-stops', caption: 'The line is still there, and the bus drives past it. Cross out another one.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to keep, and what should change?', 'The stop should not be made today. But I want to remember it, and why it is off.'],
        ['What if I erase it?', 'Then the bus does the right thing, and next month nobody knows what stood there.'],
        ['Who reads this list, really?', 'Two readers: the driver, who acts on it, and people like me, who have to understand it later.'],
        ['How can one paper serve both?', 'With a sign that says: this is not for the driver. What stands behind the sign is passed over, and people still read it.'],
        ['What is that in a program?', 'A **comment**. The computer skips it from the mark to the end of the line.'],
      ],
    },
    { t: 'viz', algo: 'pl-skip-comments', caption: 'Everything after a comment mark is for people. The computer skips it.' },
    { t: 'md', md: 'A **statement** is one complete instruction. A **comment** explains why it is there.' },
    { t: 'syntax', id: 'comment', title: 'A statement and a note' },
    {
      t: 'recipe',
      title: 'How to leave a good note, and why',
      steps: [
        ['Write the code so that it needs few notes.', 'Clear names say more than a comment.'],
        ['Say **why**, not what.', 'The code already shows what it does.'],
        ['Put the mark first, then the note.', 'Everything behind the mark is skipped, up to the end of the line.'],
        ['To test without a line, put the mark in front of it.', 'You can bring it back by taking the mark away.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A stop crossed out',
      goal: 'Read the three lines as the computer does.',
      lab: 'switched-off',
      rows: [
        { do: 'A statement. It runs.', out: 'Pune' },
        { do: 'The line begins with a comment mark. Skip it all.' },
        { do: 'A statement again. The note behind it is skipped.', out: 'Mumbai' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which note helps?',
          ask: 'Beside a line that prints 40 stand two notes: “prints 40” and “the bus has 40 seats since May”. Which do you keep?',
          work: ['The first one says what the line says already.', 'The second says where the 40 comes from. No code can tell you that.'],
          answer: 'The second. A good comment holds what the code can’t say.',
        },
        {
          title: 'Finding the bad line',
          ask: 'A program has three prints, and one gives an error. How do you find it without erasing anything?',
          work: ['Put a comment mark in front of the last print, and run.', 'Still an error? Take the mark away and put it in front of another one.', 'When the error is gone, the line behind the mark is the one.'],
          answer: 'Switch the lines off one at a time. Nothing is lost while you search.',
        },
        {
          title: 'A mark inside the quotes',
          ask: { any: 'A text says `"see // below"`. Is the end of it skipped?', python: 'A text says `"seat # 12"`. Is the end of it skipped?' },
          work: ['Between quotes, everything is text and nothing has a meaning of its own.', 'So the mark is only another character there.'],
          answer: 'No, it is printed as it stands. A comment begins only outside the quotes.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Explaining a strange number or a trick', '“The bank rounds down here” saves the next person an hour.'],
        ['Finding a fault', 'Switch one line off, run, and see whether the fault is gone.'],
      ],
      avoid: [
        'Old code that nobody needs. Delete it, or readers will wonder. Tools such as Git keep the old versions.',
      ],
    },
    { t: 'breakit', id: 'layout', title: 'Two stations', say: 'It should print Pune, then Mumbai.' },
    {
      t: 'recap',
      mistakes: [
        ['Repeating the code in words.', 'Two texts to change, and soon they disagree.', 'Write the reason, or nothing.'],
        ['Putting the mark inside the quotes.', 'The mark is printed with the text.', 'The mark goes in front of the statement.'],
      ],
      points: [
        'A comment is for people; the computer skips it.',
        'It ends where the line ends.',
        'Say why, not what.',
        'A line behind a mark is off, not gone.',
      ],
    },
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
    {
      t: 'start',
      title: 'Mistakes are normal',
      scene: 'You pay 100 for two things, at 30 and 20. The program says your change is 90. No alarm, no message. Would you have noticed?',
      before: 'You could run the program once, see no message, and trust it.',
      trouble: '90 looks like any other number. The customer goes home with 40 too much.',
      idea: 'A mistake can show itself at **three moments**: before the program runs, while it runs, or never. Only you can catch the last kind.',
      like: [
        ['inbox', 'The post office refuses a letter without an address', 'an error **before** the run'],
        ['truck', 'The van breaks down on the way', 'an error **during** the run'],
        ['mail', 'It arrives at the wrong house', 'a **wrong answer**, no message'],
      ],
      terms: [
        ['Error message', 'What the computer says when it can’t go on: where, and why.'],
      ],
    },
    { t: 'viz', algo: 'pl-run-story-change', caption: 'No step fails, and the answer is wrong. Change the prices, and look at the last step.' },
    {
      t: 'reason',
      steps: [
        ['Did the machine do anything it should not?', 'No. It took one price away and added the other, just as it was told.'],
        ['Then where is the mistake?', 'In what it was told. The sum I wrote is not the sum I meant.'],
        ['Could the machine have warned me?', 'Only if it could not go on: a word it doesn’t know, or a step nobody can do. Both sums look fine to it.'],
        ['When would I hear from it, then?', 'Before it starts, if it can’t read my text. While it runs, if a step is impossible. And otherwise not at all.'],
        ['What does that mean for me?', 'Three kinds of mistake: an error **before** the run, an error **during** it, and a **wrong answer**. The last one only I can find.'],
      ],
    },
    { t: 'viz', algo: 'pl-three-gates', caption: 'A mistake can stop you before the run, during it, or not at all.' },
    { t: 'md', md: 'An error message is an address and a reason. Below, `total` is a name for a sum: the next lesson explains names.' },
    { t: 'syntax', id: 'message', title: 'A real message, taken apart' },
    {
      t: 'recipe',
      title: 'What to do when it goes wrong',
      steps: [
        ['Read the first message, not the last.', 'One mistake can cause many messages after it.'],
        ['Go to the line it names.', 'That is where the computer noticed. The cause is there or a little above.'],
        ['Say in your own words what it complains about.', 'If you can say it, you can usually see it.'],
        ['Change one thing and run again.', 'With two changes you won’t know which one helped.'],
        ['No message? Check the answer by hand with small numbers.', 'The computer can’t know what you meant.'],
      ],
    },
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
      t: 'worked',
      title: 'The change that is wrong',
      goal: 'Work out `100 - 30 + 20` as the computer does.',
      lab: 'change',
      rows: [
        { do: 'Work from left to right. First 100 − 30 is 70.' },
        { do: 'Then 70 + 20 is 90. The second price was added.' },
        { do: '90 is printed. By hand it is 50, so the sum is wrong, not the computer.', out: 'Change: 90' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which of the three?',
          ask: 'A quote is missing at the end of a text. When do you hear about it?',
          work: ['Where does the text end now? Nobody can say.', 'So the program can’t be read as it stands.', 'The translator stops and shows you the line.'],
          answer: 'Before that program prints anything. This is the friendliest kind: it even names the place.',
        },
        {
          title: 'Sharing among nobody',
          ask: 'A program shares 10 sweets among the guests. Today there are 0 guests. When do you notice?',
          work: ['The text is fine, so the program starts.', 'With 5 guests it works, with 2 as well.', 'With 0 there is no answer to give.'],
          answer: 'While it runs, and only on such a day. Many languages stop there with an error. Others go on with an odd value.',
        },
        {
          title: 'The average that is too large',
          ask: 'The average of 4 and 8 is 6. A program halved only the 8, and says 8. Which kind is that?',
          work: ['It ran to the end, without a message.', 'By hand: 4 + 8 is 12, and half of 12 is 6.', 'The program worked out 4 + 4 instead.'],
          answer: 'A wrong answer. You saw it only because you knew the right one, so test with numbers you can check.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every day of programming', 'Everyone gets errors. The skill is reading them.'],
        ['Checking a bill or a mark sheet', 'Work out one case by hand before you trust a thousand.'],
      ],
      avoid: [
        'No message appears and the program is large. Reading alone is slow; *Reading errors and debugging* shows a fixed way.',
      ],
    },
    { t: 'breakit', id: 'wrong-name', title: 'Where that message came from', say: 'Run it and find the line it names.' },
    {
      t: 'recap',
      mistakes: [
        ['Changing things at random until it works.', 'New faults, and you don’t know what helped.', 'One change, one run.'],
        ['Trusting a program because it gave no error.', 'A wrong total that looks fine.', 'Test with numbers whose answer you know.'],
      ],
      points: [
        'Before the run, during it, or never: three moments.',
        'A message is an address and a reason.',
        'Start with the first message.',
        'No message does not mean a right answer.',
      ],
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
