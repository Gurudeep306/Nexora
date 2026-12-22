import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Your first program in JavaScript. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-run-pipeline': prog`
edit main.js   # @write
node main.js   # @compile,emit,load,run,output
`,
    'pl-line-by-line': prog`
console.log("Train 12");   // @start,s1
console.log("Pune");   // @s2
console.log("Goa");   // @s3,end
`,
    'pl-print-cursor': prog`
process.stdout.write("Go");   // @start,a
console.log("al");   // @b,nl
console.log("2-1");   // @c,end
`,
    'pl-skip-comments': prog`
console.log("Pune");   // @start,s1
// console.log("Agra"); @s2
console.log("Goa");  // end @s3,note
`,
    'pl-three-gates': prog`
console.log("Hello);   // @quote
console.log(n.length);   // @crash
console.log(6 + 7);   // @sum
`,
  },
  syntax: {
    command: [
      ['node', 'the JavaScript runtime: it translates and runs'],
      ' ',
      ['main.js', 'the file you wrote'],
    ],
    program: [
      ['console', 'the screen, or the browser console'],
      ['.log', 'prints text, then moves to a new line'],
      '(',
      ['"Hello, world!"', 'the text to print; the quotes mark its ends'],
      ')',
      [';', 'ends the statement, like a full stop'],
    ],
    value: [
      ['console.log', 'prints, then moves to a new line'],
      '(',
      ['"Total:"', 'printed exactly as written'],
      [',', 'next value; prints one space between'],
      ' ',
      ['92 + 85', 'no quotes: worked out, prints 177'],
      ');',
    ],
    comment: [
      ['console.log("Pune")', 'the statement: the computer runs this'],
      [';', 'ends the statement, like a full stop'],
      '  ',
      ['//', 'a comment starts: the computer skips the rest'],
      ' ',
      ['first stop', 'a note for people'],
    ],
    message: [
      ['main.js', 'the file'],
      ':',
      ['2', 'the line it stopped on'],
      '\n',
      ['ReferenceError', 'the kind of mistake'],
      ': ',
      ['totl is not defined', 'what is wrong: no such name'],
    ],
  },
  bridge: {
    command: {
      code: 'node main.js',
      rows: {
        translate: { none: true, instead: 'Nothing to do first: node translates each time it runs.' },
        run: { code: 'node main.js', look: 'node main.js' },
      },
    },
    program: {
      code: 'console.log("Hello, world!");',
      rows: {
        start: { none: true, instead: 'Not needed: the file\'s first line is the start.' },
        tools: { none: true, instead: 'Nothing to bring in: console is always there.' },
        print: { code: 'console.log("Hello, world!");', look: 'console.log' },
      },
    },
    printing: {
      code: 'process.stdout.write("Hi");\nconsole.log("Total:", 92 + 85);',
      rows: {
        stay: { code: 'process.stdout.write("Hi");', look: 'process.stdout.write' },
        next: { code: 'console.log("Hi");', look: 'automatic' },
        value: { code: 'console.log("Total:", 177);', look: 'comma', note: 'The comma prints a space for you.' },
      },
    },
    layout: {
      code: 'console.log("Pune");  // first stop',
      rows: {
        comment: { code: '// first stop', look: '//' },
        end: { code: ';', look: ';', note: 'Often added for you, but write it anyway.' },
        block: { code: '{ }', look: '{ }' },
      },
    },
    message: {
      code: 'main.js:2\nReferenceError: totl is not defined',
      rows: {
        where: { code: 'main.js:2', look: 'file:line' },
        what: { code: 'ReferenceError', look: 'ReferenceError' },
        when: { code: 'while it runs', look: 'run', note: 'The lines above it have already run.' },
      },
    },
  },
  labs: {
    hello: {
      code: prog`
console.log("Hello, world!");
`,
      out: 'Hello, world!\n',
    },
    swapped: {
      code: prog`
console.log("To: Mumbai");
console.log("From: Pune");
console.log("NexoraGuru Express");
`,
      out: 'To: Mumbai\nFrom: Pune\nNexoraGuru Express\n',
    },
    loading: {
      code: prog`
process.stdout.write("Loading");
process.stdout.write("...");
console.log("done");
`,
      out: 'Loading...done\n',
    },
    'switched-off': {
      code: prog`
console.log("Pune");
// console.log("Lonavala");
console.log("Mumbai");  // last stop
`,
      out: 'Pune\nMumbai\n',
    },
    change: {
      code: prog`
console.log("Change:", 100 - 30 + 20);
`,
      out: 'Change: 90\n',
    },
  },
  breaks: {
    typo: {
      code: prog`
console.log("start");
consle.log("end");
`,
      line: 2,
      kind: 'runtime',
      shows: 'start\nmain.js:2\nconsle.log("end");\n^\n\nReferenceError: consle is not defined',
      match: 'ReferenceError',
      why: 'Names are looked up only when their line runs, so "start" is printed first. Spell it console.',
      fix: prog`
console.log("start");
console.log("end");
`,
      out: 'start\nend\n',
    },
    'open-quote': {
      code: prog`
console.log("From: Pune);
`,
      line: 1,
      kind: 'compile',
      shows: 'main.js:1\nconsole.log("From: Pune);\n            ^^^^^^^^^^^^^\n\nSyntaxError: Invalid or unexpected token',
      match: 'SyntaxError',
      why: 'The text never ends, so the rest of the line is swallowed. Nothing runs. Close the text with a second quote.',
      fix: prog`
console.log("From: Pune");
`,
      out: 'From: Pune\n',
    },
    'inner-quotes': {
      code: prog`
console.log("She said "go"");
`,
      line: 1,
      kind: 'compile',
      shows: 'main.js:1\nconsole.log("She said "go"");\n            ^^^^^^^^^^^\n\nSyntaxError: missing ) after argument list',
      match: 'SyntaxError',
      why: 'The second quote ends the text early. What follows makes no sense as code. Write \\" for a quote inside text.',
      fix: prog`
console.log("She said \"go\"");
`,
      out: 'She said "go"\n',
    },
    layout: {
      code: prog`
console.log("Pune");  last stop
console.log("Mumbai");
`,
      line: 1,
      kind: 'compile',
      shows: 'main.js:1\nconsole.log("Pune");  last stop\n                           ^^^^\n\nSyntaxError: Unexpected identifier \'stop\'',
      match: 'SyntaxError',
      why: 'Without // the note is read as code. Put // before the note.',
      fix: prog`
console.log("Pune");  // last stop
console.log("Mumbai");
`,
      out: 'Pune\nMumbai\n',
    },
    'wrong-name': {
      code: prog`
const total = 70 + 90;
console.log(totl);
`,
      line: 2,
      kind: 'runtime',
      shows: 'main.js:2\nconsole.log(totl);\n            ^\n\nReferenceError: totl is not defined',
      match: 'ReferenceError',
      why: 'No name totl exists. The message gives the line it stopped on and the unknown name. The name is total.',
      fix: prog`
const total = 70 + 90;
console.log(total);
`,
      out: '160\n',
    },
  },
  arrange: {
    total: {
      lines: [
        'process.stdout.write("{{Total: |Total:\\n|Total:\\t}}");',
        'console.log(92 + 85);',
        'console.log("\\"pass\\"");',
      ],
      out: 'Total: 177\n"pass"\n',
    },
    ticket: {
      lines: [
        'console.log("NexoraGuru Express");',
        'console.{{log|print|write}}("From: Pune");',
        'console.log("To: Mumbai");',
      ],
      out: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
    },
  },
  makes: {
    'two-lines': {
      starter: prog`
console.log("I can code");
// your code here
`,
      idiom: 'One `console.log` for each line of output.',
    },
    board: {
      starter: prog`
// your code here
`,
      idiom: 'For several lines at once, a text in backticks keeps them as you typed them.',
    },
    'marks-table': {
      starter: prog`
console.log("Name Marks");
// your code here
`,
      idiom: 'With quotes inside, use the other kind outside: `\'Result: "pass"\'` needs no backslash.',
    },
    quiet: {
      starter: prog`
console.log("Marks saved");
console.log("debug: step 2");
console.log("Goodbye");
`,
      idiom: 'Switch a line off while you test. Before you share the program, delete it.',
    },
    'fix-change': {
      starter: prog`
// This part reads paid, first and second.
const [paid, first, second] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

console.log("Change:", paid - first + second);
`,
      idiom: '`paid - first - second` is right too. Choose the one that reads like your thought.',
    },
  },
  questions: {
    'pf-runs-when': { answer: 2, miss: ['Your language looks a name up only when its line runs.', 'It would, if the line ever ran.', '', 'A computer never guesses what you meant.'], explain: 'Names are looked up only when their line runs. This line never runs, so nobody notices.' },
    'pf-anat-main': { answer: 1, miss: ['There is no main in this language, unless you write one yourself.', '', 'Lines above the first print run before it.', 'The last line is the end, not the start.'], explain: 'There is no main here: the file runs from its first line to its last.' },
    'pf-print-end': { code: 'process.stdout.write("A");\nconsole.log("B");\nconsole.log("C");' },
    'pf-layout-inside': { code: 'console.log("5 // 2");', options: ['5 // 2', '5', '2', 'Nothing: it is an error'], answer: 0, miss: ['', 'Nothing is cut off: the mark is inside the quotes.', 'Nothing is worked out: it is a text.', 'Any character may stand between quotes, this mark too.'], explain: 'Inside quotes, // is just text. It starts a comment only outside them.' },
    'pf-err-line': { code: 'main.js:17\nSyntaxError: Unexpected identifier' },
  },
}
export default pack
