import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Your first program in C++. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-run-pipeline': prog`
edit main.cpp   # @write
g++ main.cpp -o hello   # @compile,emit
./hello   # @load,run,output
`,
    'pl-line-by-line': prog`
#include <iostream>

int main() {   // @start
    std::cout << "Train 12\n";   // @s1
    std::cout << "Pune\n";   // @s2
    std::cout << "Goa\n";   // @s3
}   // @end
`,
    'pl-print-cursor': prog`
#include <iostream>

int main() {   // @start
    std::cout << "Go";   // @a
    std::cout << "al\n";   // @b,nl
    std::cout << "2-1\n";   // @c,end
}
`,
    'pl-skip-comments': prog`
std::cout << "Pune\n";   // @start,s1
// std::cout << "Agra\n"; @s2
std::cout << "Goa\n";  // end @s3,note
`,
    'pl-three-gates': prog`
std::cout << "Hello\n;   // @quote
std::cout << 6 / n << "\n";   // @crash
std::cout << 6 + 7 << "\n";   // @sum
`,
  },
  syntax: {
    command: [
      ['g++', 'the C++ compiler'],
      ' ',
      ['main.cpp', 'the file you wrote'],
      ' ',
      ['-o hello', 'name the finished program hello'],
      ' ',
      ['&&', 'then, only if that worked'],
      ' ',
      ['./hello', 'run the finished program'],
    ],
    program: [
      ['#include <iostream>', 'brings in input and output'],
      '\n\n',
      ['int main()', 'the program starts here'],
      ' ',
      ['{', 'opens the body of main'],
      '\n    ',
      ['std::cout', 'the screen'],
      ' ',
      ['<<', 'send this to it'],
      ' ',
      ['"Hello, world!\\n"', 'the text; \\n moves to a new line'],
      [';', 'ends the statement, like a full stop'],
      '\n',
      ['}', 'closes the body'],
    ],
    value: [
      ['std::cout', 'the screen'],
      ' << ',
      ['"Total: "', 'printed exactly as written'],
      ' << ',
      ['92 + 85', 'no quotes: worked out, prints 177'],
      ' << ',
      ['"\\n"', 'moves to a new line'],
      ';',
    ],
    comment: [
      ['std::cout << "Pune\\n"', 'the statement: the computer runs this'],
      [';', 'ends the statement, like a full stop'],
      '  ',
      ['//', 'a comment starts: the computer skips the rest'],
      ' ',
      ['first stop', 'a note for people'],
    ],
    message: [
      ['main.cpp', 'the file'],
      ':',
      ['5', 'the line'],
      ':',
      ['18', 'how far along the line'],
      ': ',
      ['error', 'it must be fixed before the program runs'],
      ': ',
      ['‘totl’ was not declared in this scope', 'what is wrong: no such name'],
    ],
  },
  bridge: {
    command: {
      code: 'g++ main.cpp -o hello\n./hello',
      rows: {
        translate: { code: 'g++ main.cpp -o hello', look: 'g++' },
        run: { code: './hello', look: './hello' },
      },
    },
    program: {
      code: '#include <iostream>\n\nint main() {\n    std::cout << "Hello, world!\\n";\n}',
      rows: {
        start: { code: 'int main() {', look: 'int main' },
        tools: { code: '#include <iostream>', look: '#include' },
        print: { code: 'std::cout << "Hello, world!\\n";', look: 'cout' },
      },
    },
    printing: {
      code: 'std::cout << "Hi";\nstd::cout << "Total: " << 92 + 85 << "\\n";',
      rows: {
        stay: { code: 'std::cout << "Hi";', look: 'cout' },
        next: { code: '"\\n"', look: '\\n', note: 'cout never adds a new line by itself.' },
        value: { code: '"Total: " << 177', look: '<<' },
      },
    },
    layout: {
      code: 'std::cout << "Pune\\n";  // first stop',
      rows: {
        comment: { code: '// first stop', look: '//' },
        end: { code: ';', look: ';' },
        block: { code: '{ }', look: '{ }' },
      },
    },
    message: {
      code: 'main.cpp:5:18: error: ‘totl’ was not declared in this scope',
      rows: {
        where: { code: 'main.cpp:5:18', look: 'file:line:column' },
        what: { code: 'was not declared in this scope', look: 'not declared' },
        when: { code: 'before it runs', look: 'check', note: 'Nothing has run yet.' },
      },
    },
  },
  labs: {
    hello: {
      code: prog`
#include <iostream>

int main() {
    std::cout << "Hello, world!\n";
}
`,
      out: 'Hello, world!\n',
    },
    swapped: {
      code: prog`
#include <iostream>

int main() {
    std::cout << "To: Mumbai\n";
    std::cout << "From: Pune\n";
    std::cout << "NexoraGuru Express\n";
}
`,
      out: 'To: Mumbai\nFrom: Pune\nNexoraGuru Express\n',
    },
    loading: {
      code: prog`
#include <iostream>

int main() {
    std::cout << "Loading";
    std::cout << "...";
    std::cout << "done\n";
}
`,
      out: 'Loading...done\n',
    },
    'switched-off': {
      code: prog`
#include <iostream>

int main() {
    std::cout << "Pune\n";
    // std::cout << "Lonavala\n";
    std::cout << "Mumbai\n";  // last stop
}
`,
      out: 'Pune\nMumbai\n',
    },
    change: {
      code: prog`
#include <iostream>

int main() {
    std::cout << "Change: " << 100 - 30 + 20 << "\n";
}
`,
      out: 'Change: 90\n',
    },
  },
  breaks: {
    typo: {
      code: prog`
#include <iostream>

int main() {
    std::cout << "start\n";
    std::cuot << "end\n";
}
`,
      line: 5,
      kind: 'compile',
      shows: 'main.cpp: In function ‘int main()’:\nmain.cpp:5:10: error: ‘cuot’ is not a member of ‘std’; did you mean ‘cout’?\n    5 |     std::cuot << "end\\n";\n      |          ^~~~\n      |          cout',
      match: 'cuot',
      why: 'Every name is checked before the program starts, so even "start" is not printed. Spell it cout.',
      fix: prog`
#include <iostream>

int main() {
    std::cout << "start\n";
    std::cout << "end\n";
}
`,
      out: 'start\nend\n',
    },
    'open-quote': {
      code: prog`
#include <iostream>

int main() {
    std::cout << "From: Pune\n;
}
`,
      line: 4,
      kind: 'compile',
      shows: 'main.cpp:4:18: error: missing terminating " character\n    4 |     std::cout << "From: Pune\\n;\n      |                  ^~~~~~~~~~~~~~',
      match: 'missing terminating',
      why: 'The text never ends, so the rest of the line is swallowed. Nothing runs. Close the text with a second quote.',
      fix: prog`
#include <iostream>

int main() {
    std::cout << "From: Pune\n";
}
`,
      out: 'From: Pune\n',
    },
    'inner-quotes': {
      code: prog`
#include <iostream>

int main() {
    std::cout << "She said "go"\n";
}
`,
      line: 4,
      kind: 'compile',
      shows: 'main.cpp:4:31: error: unable to find string literal operator ‘operator""go’ with ‘const char [11]’, ‘long unsigned int’ arguments\n    4 |     std::cout << "She said "go"\\n";\n      |                               ^~~~',
      match: 'error',
      why: 'The second quote ends the text early. What follows makes no sense as code. Write \\" for a quote inside text.',
      fix: prog`
#include <iostream>

int main() {
    std::cout << "She said \"go\"\n";
}
`,
      out: 'She said "go"\n',
    },
    layout: {
      code: prog`
#include <iostream>

int main() {
    std::cout << "Pune\n"
    std::cout << "Mumbai\n";
}
`,
      line: 4,
      kind: 'compile',
      shows: 'main.cpp:4:26: error: expected ‘;’ before ‘std’\n    4 |     std::cout << "Pune\\n"\n      |                          ^\n      |                          ;\n    5 |     std::cout << "Mumbai\\n";\n      |     ~~~',
      match: 'expected',
      why: 'Without the semicolon, two statements run together. End the first statement with a semicolon.',
      fix: prog`
#include <iostream>

int main() {
    std::cout << "Pune\n";
    std::cout << "Mumbai\n";
}
`,
      out: 'Pune\nMumbai\n',
    },
    'wrong-name': {
      code: prog`
#include <iostream>

int main() {
    int total = 70 + 90;
    std::cout << totl << "\n";
}
`,
      line: 5,
      kind: 'compile',
      shows: 'main.cpp:5:18: error: ‘totl’ was not declared in this scope; did you mean ‘total’?\n    5 |     std::cout << totl << "\\n";\n      |                  ^~~~\n      |                  total',
      match: 'totl',
      why: 'No name totl exists. The message gives the line, and often the name you meant. The name is total.',
      fix: prog`
#include <iostream>

int main() {
    int total = 70 + 90;
    std::cout << total << "\n";
}
`,
      out: '160\n',
    },
  },
  arrange: {
    total: {
      before: '#include <iostream>\n\nint main() {',
      lines: [
        '    std::cout << "{{Total: |Total:\\n|Total:\\t}}";',
        '    std::cout << 92 + 85 << "\\n";',
        '    std::cout << "\\"pass\\"\\n";',
      ],
      after: '}',
      out: 'Total: 177\n"pass"\n',
    },
    ticket: {
      before: '#include <iostream>\n',
      lines: [
        'int main() {',
        '    std::cout << "NexoraGuru Express\\n";',
        '    std::{{cout|cin|print}} << "From: Pune\\n";',
        '    std::cout << "To: Mumbai\\n";',
        '}',
      ],
      out: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
    },
  },
  makes: {
    'two-lines': {
      starter: prog`
#include <iostream>

int main() {
    std::cout << "I can code\n";
    // your code here
}
`,
      idiom: 'One statement for each line of output, each text ending in `\\n`.',
    },
    board: {
      starter: prog`
#include <iostream>

int main() {
    // your code here
}
`,
      idiom: 'One `std::cout` can carry on over several lines, with `<<` in front of every text.',
    },
    'marks-table': {
      starter: prog`
#include <iostream>

int main() {
    std::cout << "Name Marks\n";
    // your code here
}
`,
      idiom: 'Programmers write `\\t` and never a real tab in a text: nobody can see a real one.',
    },
    quiet: {
      starter: prog`
#include <iostream>

int main() {
    std::cout << "Marks saved\n";
    std::cout << "debug: step 2\n";
    std::cout << "Goodbye\n";
}
`,
      idiom: 'Switch a line off while you test. Before you share the program, delete it.',
    },
    'fix-change': {
      starter: prog`
#include <iostream>

int main() {
    // This part reads paid, first and second.
    int paid, first, second;
    std::cin >> paid >> first >> second;

    std::cout << "Change: " << paid - first + second << "\n";
}
`,
      idiom: '`paid - first - second` is right too. Choose the one that reads like your thought.',
    },
  },
  questions: {
    'pf-runs-when': { answer: 0, explain: 'Every name is checked before the program starts, whether or not its line would run.' },
    'pf-anat-main': { answer: 0, explain: 'The program starts at main, wherever main is in the file.' },
    'pf-print-end': { code: 'std::cout << "A";\nstd::cout << "B\\n";\nstd::cout << "C\\n";' },
    'pf-layout-inside': { code: 'std::cout << "5 // 2\\n";', options: ['5 // 2', '5', '2', 'Nothing: it is an error'], answer: 0, miss: ['', 'Nothing is cut off: the mark is inside the quotes.', 'Nothing is worked out: it is a text.', 'Any character may stand between quotes, this mark too.'], explain: 'Inside quotes, // is just text. It starts a comment only outside them.' },
    'pf-err-line': { code: 'main.cpp:17:9: error: expected ‘;’' },
  },
}
export default pack
