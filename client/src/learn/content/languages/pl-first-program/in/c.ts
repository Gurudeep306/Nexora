import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Your first program in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-run-pipeline': prog`
edit main.c   # @write
gcc main.c -o hello   # @compile,emit
./hello   # @load,run,output
`,
    'pl-line-by-line': prog`
#include <stdio.h>

int main(void) {   // @start
    printf("Train 12\n");   // @s1
    printf("Pune\n");   // @s2
    printf("Goa\n");   // @s3
    return 0;
}   // @end
`,
    'pl-print-cursor': prog`
#include <stdio.h>

int main(void) {   // @start
    printf("Go");   // @a
    printf("al\n");   // @b,nl
    printf("2-1\n");   // @c,end
    return 0;
}
`,
    'pl-skip-comments': prog`
printf("Pune\n");   // @start,s1
// printf("Agra\n"); @s2
printf("Goa\n");  // end @s3,note
`,
    'pl-three-gates': prog`
printf("Hello\n);   // @quote
printf("%d\n", 6 / n);   // @crash
printf("%d\n", 6 + 7);   // @sum
`,
  },
  syntax: {
    command: [
      ['gcc', 'the C compiler'],
      ' ',
      ['main.c', 'the file you wrote'],
      ' ',
      ['-o hello', 'name the finished program hello'],
      ' ',
      ['&&', 'then, only if that worked'],
      ' ',
      ['./hello', 'run the finished program'],
    ],
    program: [
      ['#include <stdio.h>', 'brings in the printing tools'],
      '\n\n',
      ['int main(void)', 'the program starts here'],
      ' ',
      ['{', 'opens the body of main'],
      '\n    ',
      ['printf', 'prints text'],
      '(',
      ['"Hello, world!\\n"', 'the text; \\n moves to a new line'],
      ')',
      [';', 'ends the statement, like a full stop'],
      '\n    ',
      ['return 0;', 'tells the system: finished, all well'],
      '\n',
      ['}', 'closes the body'],
    ],
    value: [
      ['printf', 'prints text'],
      '("Total: ',
      ['%d', 'a gap for a whole number'],
      ['\\n', 'moves to a new line'],
      '", ',
      ['92 + 85', 'worked out first, then fills the gap'],
      ');',
    ],
    comment: [
      ['printf("Pune\\n")', 'the statement: the computer runs this'],
      [';', 'ends the statement, like a full stop'],
      '  ',
      ['//', 'a comment starts: the computer skips the rest'],
      ' ',
      ['first stop', 'a note for people'],
    ],
    message: [
      ['main.c', 'the file'],
      ':',
      ['5', 'the line'],
      ':',
      ['20', 'how far along the line'],
      ': ',
      ['error', 'it must be fixed before the program runs'],
      ': ',
      ['‘totl’ undeclared', 'what is wrong: no such name'],
    ],
  },
  bridge: {
    command: {
      code: 'gcc main.c -o hello\n./hello',
      rows: {
        translate: { code: 'gcc main.c -o hello', look: 'gcc' },
        run: { code: './hello', look: './hello' },
      },
    },
    program: {
      code: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, world!\\n");\n    return 0;\n}',
      rows: {
        start: { code: 'int main(void) {', look: 'int main' },
        tools: { code: '#include <stdio.h>', look: '#include' },
        print: { code: 'printf("Hello, world!\\n");', look: 'printf' },
      },
    },
    printing: {
      code: 'printf("Hi");\nprintf("Total: %d\\n", 92 + 85);',
      rows: {
        stay: { code: 'printf("Hi");', look: 'printf' },
        next: { code: '\\n', look: '\\n', note: 'printf never adds a new line by itself.' },
        value: { code: 'printf("Total: %d\\n", 177);', look: '%d' },
      },
    },
    layout: {
      code: 'printf("Pune\\n");  // first stop',
      rows: {
        comment: { code: '// first stop', look: '//' },
        end: { code: ';', look: ';' },
        block: { code: '{ }', look: '{ }' },
      },
    },
    message: {
      code: 'main.c:5:20: error: ‘totl’ undeclared',
      rows: {
        where: { code: 'main.c:5:20', look: 'file:line:column' },
        what: { code: 'undeclared', look: 'undeclared' },
        when: { code: 'before it runs', look: 'check', note: 'Nothing has run yet.' },
      },
    },
  },
  labs: {
    hello: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("Hello, world!\n");
    return 0;
}
`,
      out: 'Hello, world!\n',
    },
    swapped: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("To: Mumbai\n");
    printf("From: Pune\n");
    printf("NexoraGuru Express\n");
    return 0;
}
`,
      out: 'To: Mumbai\nFrom: Pune\nNexoraGuru Express\n',
    },
    loading: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("Loading");
    printf("...");
    printf("done\n");
    return 0;
}
`,
      out: 'Loading...done\n',
    },
    'switched-off': {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("Pune\n");
    // printf("Lonavala\n");
    printf("Mumbai\n");  // last stop
    return 0;
}
`,
      out: 'Pune\nMumbai\n',
    },
    change: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("Change: %d\n", 100 - 30 + 20);
    return 0;
}
`,
      out: 'Change: 90\n',
    },
  },
  breaks: {
    typo: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("start\n");
    prinft("end\n");
    return 0;
}
`,
      line: 5,
      kind: 'compile',
      shows: 'main.c: In function ‘main’:\nmain.c:5:5: warning: implicit declaration of function ‘prinft’; did you mean ‘printf’? [-Wimplicit-function-declaration]\n    5 |     prinft("end\\n");\n      |     ^~~~~~\n      |     printf\nld: in function `main\':\nmain.c:(.text+0x2b): undefined reference to `prinft\'',
      match: 'prinft',
      why: 'Every name is checked before the program starts, so even "start" is not printed. Spell it printf.',
      fix: prog`
#include <stdio.h>

int main(void) {
    printf("start\n");
    printf("end\n");
    return 0;
}
`,
      out: 'start\nend\n',
    },
    'open-quote': {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("From: Pune\n);
    return 0;
}
`,
      line: 4,
      kind: 'compile',
      shows: 'main.c:4:12: error: missing terminating " character\n    4 |     printf("From: Pune\\n);\n      |            ^~~~~~~~~~~~~~~',
      match: 'missing terminating',
      why: 'The text never ends, so the rest of the line is swallowed. Nothing runs. Close the text with a second quote.',
      fix: prog`
#include <stdio.h>

int main(void) {
    printf("From: Pune\n");
    return 0;
}
`,
      out: 'From: Pune\n',
    },
    'inner-quotes': {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("She said "go"\n");
    return 0;
}
`,
      line: 4,
      kind: 'compile',
      shows: 'main.c:4:23: error: expected ‘)’ before ‘go’\n    4 |     printf("She said "go"\\n");\n      |           ~           ^~\n      |                       )',
      match: 'expected',
      why: 'The second quote ends the text early. What follows makes no sense as code. Write \\" for a quote inside text.',
      fix: prog`
#include <stdio.h>

int main(void) {
    printf("She said \"go\"\n");
    return 0;
}
`,
      out: 'She said "go"\n',
    },
    layout: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("Pune\n")
    printf("Mumbai\n");
    return 0;
}
`,
      line: 4,
      kind: 'compile',
      shows: 'main.c:4:21: error: expected ‘;’ before ‘printf’\n    4 |     printf("Pune\\n")\n      |                     ^\n      |                     ;\n    5 |     printf("Mumbai\\n");\n      |     ~~~~~~',
      match: 'expected',
      why: 'Without the semicolon, two statements run together. End the first statement with a semicolon.',
      fix: prog`
#include <stdio.h>

int main(void) {
    printf("Pune\n");
    printf("Mumbai\n");
    return 0;
}
`,
      out: 'Pune\nMumbai\n',
    },
    'wrong-name': {
      code: prog`
#include <stdio.h>

int main(void) {
    int total = 70 + 90;
    printf("%d\n", totl);
    return 0;
}
`,
      line: 5,
      kind: 'compile',
      shows: 'main.c:5:20: error: ‘totl’ undeclared (first use in this function); did you mean ‘total’?\n    5 |     printf("%d\\n", totl);\n      |                    ^~~~\n      |                    total',
      match: 'totl',
      why: 'No name totl exists. The message gives the line, and often the name you meant. The name is total.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int total = 70 + 90;
    printf("%d\n", total);
    return 0;
}
`,
      out: '160\n',
    },
  },
  arrange: {
    total: {
      before: '#include <stdio.h>\n\nint main(void) {',
      lines: [
        '    printf("{{Total: |Total:\\n|Total:\\t}}");',
        '    printf("%d\\n", 92 + 85);',
        '    printf("\\"pass\\"\\n");',
      ],
      after: '    return 0;\n}',
      out: 'Total: 177\n"pass"\n',
    },
    ticket: {
      before: '#include <stdio.h>\n',
      lines: [
        'int main(void) {',
        '    printf("NexoraGuru Express\\n");',
        '    {{printf|print|println}}("From: Pune\\n");',
        '    printf("To: Mumbai\\n");',
        '    return 0;',
        '}',
      ],
      out: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
    },
  },
  makes: {
    'two-lines': {
      starter: prog`
#include <stdio.h>

int main(void) {
    printf("I can code\n");
    // your code here
    return 0;
}
`,
      idiom: 'One `printf` for each line of output, each ending in `\\n`.',
    },
    board: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // your code here
    return 0;
}
`,
      idiom: 'Several texts next to each other in one `printf` are joined, so a whole board can be one call.',
    },
    'marks-table': {
      starter: prog`
#include <stdio.h>

int main(void) {
    printf("Name Marks\n");
    // your code here
    return 0;
}
`,
      idiom: 'Programmers write `\\t` and never a real tab in a text: nobody can see a real one.',
    },
    quiet: {
      starter: prog`
#include <stdio.h>

int main(void) {
    printf("Marks saved\n");
    printf("debug: step 2\n");
    printf("Goodbye\n");
    return 0;
}
`,
      idiom: 'Switch a line off while you test. Before you share the program, delete it.',
    },
    'fix-change': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads paid, first and second.
    int paid, first, second;
    scanf("%d %d %d", &paid, &first, &second);

    printf("Change: %d\n", paid - first + second);
    return 0;
}
`,
      idiom: '`paid - first - second` is right too. Choose the one that reads like your thought.',
    },
  },
  questions: {
    'pf-runs-when': { answer: 0, explain: 'Every name is checked before the program starts, whether or not its line would run.' },
    'pf-anat-main': { answer: 0, explain: 'The program starts at main, wherever main is in the file.' },
    'pf-print-end': { code: 'printf("A");\nprintf("B\\n");\nprintf("C\\n");' },
    'pf-layout-inside': { code: 'printf("5 // 2\\n");', options: ['5 // 2', '5', '2', 'Nothing: it is an error'], answer: 0, miss: ['', 'Nothing is cut off: the mark is inside the quotes.', 'Nothing is worked out: it is a text.', 'Any character may stand between quotes, this mark too.'], explain: 'Inside quotes, // is just text. It starts a comment only outside them.' },
    'pf-err-line': { code: 'main.c:17:9: error: expected ‘;’' },
  },
}
export default pack
