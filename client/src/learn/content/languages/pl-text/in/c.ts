import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Characters and strings in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-text-codes': prog`
const char *word = "{=word}";   // @start,read,end
printf("%d\n", word[0]);   // @print
`,
    'pl-text-utf8': prog`
const char *s = "aéन🙂";   // @start,char
printf("%zu\n", strlen(s));   // @count
`,
    'pl-text-escape': prog`
const char *s = "a\t\"";   // @start,plain,pair
printf("%s\n", s);   // @print
`,
    'pl-text-join': prog`
const char *name = "Asha";   // @start
int score = 92;   // @number
char line[32];
snprintf(line, sizeof line,   // @convert,join
  "%s: %d", name, score);   // @convert,join
puts(line);   // @print
`,
    'pl-text-change': prog`
char s[] = "cat";   // @start
s[0] = 'b';   // @change
printf("%s\n", s);   // @print
`,
  },
  syntax: {
    bytes: [
      ['(int)', 'make it an ordinary int'],
      ' ',
      ['strlen', 'strlen counts bytes already: 18'],
      '(',
      ['s', 'the text नमस्ते'],
      ')',
    ],
    code: [
      'printf("%',
      ['d', 'show it as a number: 65'],
      '\\n", ',
      ['\'A\'', 'one character, in single quotes'],
      ');',
    ],
    length: [
      ['strlen', 'counts bytes, not letters: 18'],
      '(',
      ['"नमस्ते"', 'a text in UTF-8'],
      ')',
    ],
    escape: [
      '"',
      ['C:', 'ordinary characters'],
      ['\\\\', 'two typed, one kept: a backslash'],
      ['docs', 'ordinary again'],
      '"',
    ],
    template: [
      'printf("',
      ['%s', 'a gap for text'],
      ': ',
      ['%d', 'a gap for a whole number'],
      '\\n", ',
      ['name, score', 'what goes in, in order'],
      ');',
    ],
    equal: [
      ['strcmp', 'compares two texts, letter by letter'],
      '(',
      ['a, b', 'the two texts'],
      ') ',
      ['== 0', '0 means: no difference'],
    ],
  },
  bridge: {
    characters: {
      code: 'printf("%d\\n", \'A\');\nprintf("%c\\n", \'A\' + 1);',
      rows: {
        type: { code: 'char', look: 'char', means: 'byte', note: 'One byte.' },
        quote: { code: '\'A\'', look: '\'A\'', note: 'Double quotes make a text, even with one letter.' },
        code: { code: '\'A\'', look: '\'A\'' },
        next: { code: 'printf("%c\\n", \'A\' + 1);', look: '%c' },
      },
    },
    lengths: {
      code: 'strlen(s)',
      rows: {
        length: { code: 'strlen(s)', look: 'strlen(s)', means: 'bytes', note: 'Counts bytes.' },
        chars: { none: true, instead: 'No ready-made count. For a wide text L"…" there is wcslen.' },
        bytes: { code: 'strlen(s)', look: 'strlen' },
      },
    },
    literals: {
      code: '"say \\"hi\\""\n"C:\\\\docs"',
      rows: {
        quote: { code: '"say \\"hi\\""', look: '\\"' },
        back: { code: '"C:\\\\docs"', look: '\\\\' },
        raw: { none: true, instead: 'Not in C: double every backslash.' },
        many: { code: '"one\\n"\n"two\\n"', look: '"…" "…"', note: 'Neighbouring texts are glued together.' },
      },
    },
    joining: {
      code: 'strcat(a, b)\nsnprintf(buf, sizeof buf, "%d", n)',
      rows: {
        join: { code: 'strcat(a, b)', look: 'strcat', note: 'a must have enough room.' },
        number: { code: 'snprintf(buf, sizeof buf, "%d", n)', look: 'snprintf', note: 'buf is a char array you make.' },
        template: { code: '"%s: %d"', look: '%s' },
      },
    },
    changing: {
      code: 'strcmp(a, b) == 0\ns[0] = \'b\';',
      rows: {
        same: { code: 'strcmp(a, b) == 0', look: 'strcmp' },
        order: { code: 'strcmp(a, b) < 0', look: 'strcmp' },
        change: { code: 's[0] = \'b\';', look: 's[0] = ', means: 'in', note: 'Changes s itself.' },
        upper: { none: true, instead: 'Letter by letter, with toupper.' },
      },
    },
  },
  labs: {
    'two-on': {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%c\n", 'A' + 2);
    return 0;
}
`,
      out: 'C\n',
    },
    namaste: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *s = "नमस्ते";
    printf("%zu\n", strlen(s));
    return 0;
}
`,
      out: '18\n',
      ask: { options: ['6', '4', '18', '1'], answer: 2, miss: ['That is the number of characters. Your language counts bytes here.', 'You see four shapes, but the computer stores more than that.', '', 'It is one word, but the question is its length.'], why: 'Your language counts bytes here, and each of the 6 characters takes 3 bytes.' },
    },
    'count-escape': {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *s = "a\tb";
    printf("%zu\n", strlen(s));
    return 0;
}
`,
      out: '3\n',
    },
    'one-two': {
      code: prog`
#include <stdio.h>

int main(void) {
    const char *a = "1";
    const char *b = "2";
    printf("%s%s\n", a, b);
    return 0;
}
`,
      out: '12\n',
    },
    zebra: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *a = "Zebra";
    const char *b = "apple";
    printf("%d\n", strcmp(a, b) < 0);
    return 0;
}
`,
      out: '1\n',
      ask: { options: ['0', '1'], why: '1 means yes. Letters are compared by their codes, and every capital letter comes before every small one.' },
    },
  },
  breaks: {
    'next-letter': {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", 'A' + 1);
    return 0;
}
`,
      line: 4,
      kind: 'wrong',
      shows: '66\n',
      why: 'The sum is a number, 66, and %d shows it as one. %c shows the character with that code.',
      fix: prog`
#include <stdio.h>

int main(void) {
    printf("%c\n", 'A' + 1);
    return 0;
}
`,
      out: 'B\n',
    },
    face: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *s = "🙂";
    printf("%zu\n", strlen(s));
    return 0;
}
`,
      line: [6, 5],
      kind: 'wrong',
      shows: '4\n',
      why: 'strlen counts bytes, and an emoji takes 4. A wide text keeps one character in each place.',
      fix: prog`
#include <stdio.h>
#include <wchar.h>

int main(void) {
    const wchar_t *s = L"🙂";
    printf("%zu\n", wcslen(s));
    return 0;
}
`,
      out: '1\n',
    },
    path: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%s\n", "D:\notes");
    return 0;
}
`,
      line: 4,
      kind: 'wrong',
      shows: 'D:\notes\n',
      why: '\\n is a new line, even in the middle of a path. Type the backslash twice.',
      fix: prog`
#include <stdio.h>

int main(void) {
    printf("%s\n", "D:\\notes");
    return 0;
}
`,
      out: 'D:\\notes\n',
    },
    total: {
      code: prog`
#include <stdio.h>

int main(void) {
    puts("Total: " + 3 + 4);
    return 0;
}
`,
      line: 4,
      kind: 'wrong',
      shows: '\n',
      why: 'A text plus 7 means "start 7 characters later", so nothing is left. Use a gap in printf.',
      fix: prog`
#include <stdio.h>

int main(void) {
    printf("Total: %d\n", 3 + 4);
    return 0;
}
`,
      out: 'Total: 7\n',
    },
    classic: {
      code: prog`
#include <stdio.h>

int main(void) {
    char a[] = "yes";
    char b[] = "yes";
    printf("%d\n", a == b);
    return 0;
}
`,
      line: 6,
      kind: 'wrong',
      shows: '0\n',
      why: '== asks whether both are at the same place in memory. strcmp compares the letters.',
      fix: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char a[] = "yes";
    char b[] = "yes";
    printf("%d\n", strcmp(a, b) == 0);
    return 0;
}
`,
      out: '1\n',
    },
  },
  arrange: {
    'three-on': {
      before: '#include <stdio.h>\n\nint main(void) {',
      lines: [
        '    int code = \'a\';',
        '    code = code + {{3|2|4}};',
        '    printf("%c\\n", code);',
      ],
      after: '    return 0;\n}',
      out: 'd\n',
    },
    build: {
      before: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char line[32] = "Asha";',
      lines: [
        '    strcat(line, {{": "|" : "|":"}});',
        '    strcat(line, "92");',
        '    puts(line);',
      ],
      after: '    return 0;\n}',
      out: 'Asha: 92\n',
    },
  },
  makes: {
    twice: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads d.
    char d;
    scanf("%c", &d);

    printf("%d\n", d * 2);
    return 0;
}
`,
      idiom: '`d - \'0\'` is the usual way. Everybody who reads C knows it.',
    },
    room: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads s.
    char s[100];
    fgets(s, sizeof s, stdin);
    s[strcspn(s, "\n")] = '\0';

    int left = 20;
    printf("%s %d\n", s, left);
    return 0;
}
`,
      idiom: '`strlen` counts bytes, so this is all there is to it.',
    },
    quoted: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads name.
    char name[100];
    fgets(name, sizeof name, stdin);
    name[strcspn(name, "\n")] = '\0';

    printf("%s\n", name);
    return 0;
}
`,
      idiom: 'Paths in C are usually written with `/`. Windows accepts it, and nothing has to be doubled.',
    },
    report: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads name, right and total.
    char name[50];
    int right, total;
    scanf("%49s %d %d", name, &right, &total);

    printf("%s\n", name);
    return 0;
}
`,
      idiom: '`printf` with gaps is the usual way. The compiler checks that each gap fits its value.',
    },
    hat: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads s.
    char s[100];
    fgets(s, sizeof s, stdin);
    s[strcspn(s, "\n")] = '\0';

    printf("%s\n", s);
    return 0;
}
`,
      idiom: 'Check that there is a first letter before you change it: `if (s[0] != \'\\0\')`.',
    },
  },
  questions: {
    'pt-chg-still': { prompt: '`s` is "cat". A line says `toupper(s[0]);` and doesn’t store the answer. What is `s` now?', miss: ['It looks at one letter only, and it doesn’t write into s.', 'Nothing was taken out of s.', '', 'It would be, with `s[0] = toupper(s[0]);`.'], explain: '`toupper` gets a copy of the letter and hands back C. Nobody keeps it. Your own text can change, but only where you write into it.' },
    'pt-lit-count': { code: '"x\\ny\\\\"' },
  },
}
export default pack
