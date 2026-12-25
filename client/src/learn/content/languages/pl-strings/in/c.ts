import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Text in C: arrays of char and pointers into them. Outputs are recorded from real runs. */

/** A whole program around the lines of main. */
export const main = (body: string, more = '#include <string.h>\n') => `#include <stdio.h>\n${more}\nint main(void) {\n${body}    return 0;\n}\n`

/** Reads one line without its line end. */
export const read = prog`
    char s[200];
    if (fgets(s, sizeof s, stdin) == NULL) return 1;
    s[strcspn(s, "\n")] = '\0';      // the line end goes
`
export const readTwo = prog`
    char text[200], w[200];
    if (fgets(text, sizeof text, stdin) == NULL) return 1;
    if (fgets(w, sizeof w, stdin) == NULL) return 1;
    text[strcspn(text, "\n")] = '\0';
    w[strcspn(w, "\n")] = '\0';
`
export const NUM = '#include <stdlib.h>\n#include <string.h>\n'

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-str-find': prog`
char *at = strstr(text, word);     // @start,miss
if (at != NULL)
    printf("%d\n",
           (int)(at - text));      // @found
else
    printf("NULL\n");              // @none
`,
    'pl-str-slice': prog`
const char *s = "report.pdf";      // @start
printf("%.*s\n",                   // @ends,take
       end - start, s + start);
`,
    'pl-str-split': prog`
int count = 1;
const char *from = text;           // @start
const char *c = text;
for (; *c; c++) {
    if (*c == ',') {
        add(from, c);              // @cut
        from = c + 1;
        count++;
    }
}
add(from, c);                      // @last
printf("%d\n", count);             // @after
`,
    'pl-str-build': prog`
char s[100] = "";
for (int i = 0; i < n; i++) {      // @start
    char piece[2] = {word[i]};
    strcat(s, piece);              // @add
}
char b[100];                       // @room
int len = 0;
for (int i = 0; i < n; i++) {
    b[len++] = word[i];            // @push
}
b[len] = '\0';
printf("%s\n", b);                 // @after
`,
    'pl-str-parse': prog`
int n = 0;                         // @start
for (int i = 0; s[i]; i++) {
    if (s[i] < '0' || s[i] > '9')
        return 1;                  // @bad
    n = n * 10 + (s[i] - '0');     // @digit
}
printf("%d\n", n);                 // @after
`,
  },
  syntax: {
    search: [
      'char *',
      ['at', 'a pointer to the match, or NULL'],
      ' = ',
      ['strstr(s, "at")', 'where it starts for the first time'],
      ';\nif (',
      ['at != NULL', 'NULL means: it is not there'],
      ') {\n    printf("%d\\n", (int)(',
      ['at - s', 'minus the start gives the position'],
      '));\n}',
    ],
    slice: [
      'const char *s = "2026-12-11";\nprintf("',
      ['%.2s', 'print at most 2 characters'],
      '\\n", ',
      ['s + 5', 'start 5 further on'],
      ');\nprintf("%s\\n", ',
      ['s + 8', 'from 8 to the end; nothing is copied'],
      ');',
    ],
    split: [
      'char text[] = "to  be or";\nchar *w = ',
      ['strtok(text, " ")', 'the first word; it writes into text'],
      ';\nwhile (',
      ['w != NULL', 'NULL means: no more words'],
      ') {\n    printf("%s\\n", w);\n    w = ',
      ['strtok(NULL, " ")', 'NULL here: go on in the same text'],
      ';\n}',
    ],
    build: [
      'char s[100];\n',
      ['int len = 0;', 'remember where the end is'],
      '\nfor (int i = 1; i < 4; i++) {\n    len += ',
      ['snprintf(s + len,', 'write at the end; it tells how much it wrote'],
      ' ',
      ['sizeof s - len,', 'the room that is left'],
      ' "%d", i);\n}',
    ],
    parse: [
      'char *end;\nlong n = ',
      ['strtol(s, &end, 10)', 'reads as many digits as it can'],
      ';\nif (',
      ['end == s', 'it read nothing'],
      ' || ',
      ["*end != '\\0'", 'something is left over'],
      ') {\n    printf("not a number\\n");\n} else {\n    printf("%ld\\n", n + 1);\n}',
    ],
  },
  bridge: {
    search: {
      code: 'char *at = strstr(s, "at");\nif (at != NULL) {\n    printf("%d\\n", (int)(at - s));\n}',
      rows: {
        first: { code: 'strstr(s, "at")', look: 'strstr', note: 'A pointer. `at - s` is the position.' },
        missing: { code: 'NULL', look: 'NULL' },
        whether: { code: 'strstr(s, "at") != NULL', look: 'strstr' },
        begins: { code: 'strncmp(s, "the", 3) == 0', look: 'strncmp' },
        last: { none: true, instead: 'Only for one letter: `strrchr(s, \'t\')`. For a word, search on until there is no more.' },
      },
    },
    slice: {
      code: 'printf("%.2s\\n", s + 5);\nprintf("%s\\n", s + 8);',
      rows: {
        middle: { code: 'printf("%.2s", s + 5)', look: '%.2s' },
        tail: { code: 's + 8', look: 's + 8' },
        three: { code: 's + strlen(s) - 3', look: 'strlen - 3' },
        copy: { code: 's + 5', look: 's + 5', means: 'shared', note: 'No: a pointer into the same text.' },
      },
    },
    split: {
      code: 'char *w = strtok(s, ",");\nwhile (w != NULL) {\n    printf("%s\\n", w);\n    w = strtok(NULL, ",");\n}',
      rows: {
        comma: { code: 'strtok(s, ",")', look: 'strtok', note: 'Skips empty fields. To keep them, look for each comma with `strchr`.' },
        end: { code: 'strtok(s, ",")', look: 'strtok', means: 'dropped', note: '2 fields: the empty one is skipped.' },
        words: { code: 'strtok(s, " \\t\\n")', look: 'strtok' },
        join: { none: true, instead: 'A loop with `snprintf`.' },
      },
    },
    build: {
      code: 'char s[100];\nint len = 0;\nfor (int i = 0; i < n; i++) {\n    s[len++] = word[i];\n}\ns[len] = \'\\0\';',
      rows: {
        change: { code: "s[0] = 'J';", look: "[0] = 'J'", note: 'If s is an array. Not with `char *s = "jo"`.' },
        add: { code: 's[len++] = c;', look: 'len++', note: 'Is there still room? Nobody checks for you.' },
        finish: { code: "s[len] = '\\0';", look: 'zero' },
        reverse: { none: true, instead: 'Swap from both ends, moving inwards.' },
      },
    },
    parse: {
      code: 'char *end;\nlong n = strtol(s, &end, 10);\nprintf("%ld\\n", n + 1);',
      rows: {
        trim: { none: true, instead: 'Step over spaces with `isspace`. `strtol` skips those in front.' },
        lower: { code: 'tolower((unsigned char)s[i])', look: 'tolower', note: 'One letter at a time.' },
        replace: { none: true, instead: 'A loop: `if (s[i] == \' \') s[i] = \'-\';`' },
        number: { code: 'strtol(s, &end, 10)', look: 'strtol' },
        bad: { code: 'strtol("12x", &end, 10)', look: 'strtol', means: 'front', note: '12, and `end` points at the x. Look at it!' },
      },
    },
  },
  labs: {
    where: {
      code: main(prog`
    const char *s = "the cat sat";
    char *at = strstr(s, "at");
    printf("first %d\n", (int)(at - s));
    char *last = at;
    while (at != NULL) {
        last = at;
        at = strstr(at + 1, "at");
    }
    printf("last %d\n", (int)(last - s));
    printf("dog %s\n", strstr(s, "dog") != NULL ? "yes" : "no");
`),
      out: 'first 5\nlast 9\ndog no\n',
    },
    date: {
      code: main(prog`
    const char *date = "2026-12-11";
    printf("year %.4s\n", date);
    printf("month %.2s\n", date + 5);
    printf("day %s\n", date + 8);
`, ''),
      out: 'year 2026\nmonth 12\nday 11\n',
    },
    fields: {
      code: main(prog`
    const char *line = "ravi,19,,Pune";
    int count = 1;
    for (int i = 0; line[i] != '\0'; i++) {
        if (line[i] == ',') count++;
    }
    printf("%d fields\n", count);
    const char *from = line;
    for (int f = 0; f < count; f++) {
        int len = (int)strcspn(from, ",");   // letters before the next comma
        printf("[%.*s]\n", len, from);
        from += len + 1;
    }
`),
      out: '4 fields\n[ravi]\n[19]\n[]\n[Pune]\n',
    },
    cost: {
      code: main(prog`
    static char s[1001] = "";
    int again = 0;
    for (int i = 0; i < 1000; i++) {
        again += (int)strlen(s);     // strcat walks past them
        strcat(s, "x");
    }
    printf("letters %d\n", (int)strlen(s));
    printf("looked at again %d\n", again);
`),
      out: 'letters 1000\nlooked at again 499500\n',
    },
    clean: {
      code: main(prog`
    char text[] = "  Asha Rao ";
    char *s = text;
    while (*s == ' ') s++;                       // the front
    int len = (int)strlen(s);
    while (len > 0 && s[len - 1] == ' ') len--;  // the back
    s[len] = '\0';
    for (int i = 0; i < len; i++) {
        s[i] = (char)tolower((unsigned char)s[i]);
        if (s[i] == ' ') s[i] = '-';
    }
    printf("%s\n", s);
`, '#include <ctype.h>\n#include <string.h>\n'),
      out: 'asha-rao\n',
    },
  },
  breaks: {
    'at-zero': {
      code: main(prog`
    const char *s = "the cat sat";
    char *at = strstr(s, "the");
    if (at - s > 0) {
        printf("found\n");
    } else {
        printf("not found\n");
    }
`),
      line: 7,
      kind: 'wrong',
      shows: 'not found\n',
      why: 'The match is at the very start, so `at - s` is 0. The question to ask is whether `at` is `NULL`.',
      fix: main(prog`
    const char *s = "the cat sat";
    char *at = strstr(s, "the");
    if (at != NULL) {
        printf("found\n");
    } else {
        printf("not found\n");
    }
`),
      out: 'found\n',
    },
    month: {
      code: main(prog`
    const char *date = "2026-12-11";
    printf("%s\n", date + 5);
`, ''),
      line: 5,
      kind: 'wrong',
      shows: '12-11\n',
      why: '`date + 5` is only a place to start. `%s` prints on to the end of the text, so say how many you want.',
      fix: main(prog`
    const char *date = "2026-12-11";
    printf("%.2s\n", date + 5);
`, ''),
      out: '12\n',
    },
    'two-spaces': {
      code: main(prog`
    const char *s = "red  blue";
    int words = 1;
    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] == ' ') words++;
    }
    printf("%d\n", words);
`, ''),
      line: 7,
      kind: 'wrong',
      shows: '3\n',
      why: 'It counts every single space. Between the two spaces lies an empty word.',
      fix: main(prog`
    char s[] = "red  blue";
    int words = 0;
    for (char *w = strtok(s, " "); w != NULL; w = strtok(NULL, " ")) {
        words++;
    }
    printf("%d\n", words);
`),
      out: '2\n',
    },
    capital: {
      code: main(prog`
    char *name = "jo";
    name[0] = 'J';
    printf("%s\n", name);
`, ''),
      line: [4, 5],
      kind: 'runtime',
      shows: 'Segmentation fault (core dumped)\n',
      match: 'Segmentation fault',
      why: '`name` points at the text inside the program itself, and that may not be changed. An array has its own copy.',
      fix: main(prog`
    char name[] = "jo";
    name[0] = 'J';
    printf("%s\n", name);
`, ''),
      out: 'Jo\n',
    },
    'text-sum': {
      code: main(prog`
    const char *s = "5 3";
    printf("%d\n", s[0] + s[2]);
`, ''),
      line: 5,
      kind: 'wrong',
      shows: '104\n',
      why: "The characters '5' and '3' have the codes 53 and 51. C adds the codes.",
      fix: main(prog`
    const char *s = "5 3";
    printf("%d\n", (s[0] - '0') + (s[2] - '0'));
`, ''),
      out: '8\n',
    },
  },
  arrange: {
    'count-all': {
      before: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int count = 0;\n    const char *at = strstr("aaaa", "aa");',
      lines: ['    while (at {{!=|==}} NULL) {', '        count++;', '        at = strstr(at + {{2|1}}, "aa");'],
      after: '    }\n    printf("%d\\n", count);\n    return 0;\n}',
      free: [[1, 2]],
      out: '2\n',
    },
    'last-dot': {
      before: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    const char *s = "report.final.pdf";',
      lines: ["    const char *dot = {{strrchr|strchr}}(s, '.');", '    int len = (int)(dot - s);', '    const char *ending = {{dot + 1|dot}};'],
      after: '    printf("%.*s\\n", len, s);\n    printf("%s\\n", ending);\n    return 0;\n}',
      free: [[1, 2]],
      out: 'report.final\npdf\n',
    },
    join: {
      before: '#include <stdio.h>\n\nint main(void) {\n    const char *words[] = {"red", "green", "blue"};',
      lines: ['    for (int i = 0; i < 3; i++) {', '        if (i {{> 0|>= 0}}) {', '            printf(", ");', '        }', '        printf("%s", words[i]);'],
      after: '    }\n    printf("\\n");\n    return 0;\n}',
      out: 'red, green, blue\n',
    },
    backwards: {
      before: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    const char *s = "stressed";\n    char out[20];\n    int len = 0;',
      lines: ['    for (int i = (int)strlen(s) - {{1|2}}; i {{>= 0|> 0}}; i--) {', '        out[len] = s[i];', '        len++;', '    }'],
      after: '    out[len] = \'\\0\';\n    printf("%s\\n", out);\n    return 0;\n}',
      out: 'desserts\n',
    },
    digits: {
      before: '#include <stdio.h>\n\nint main(void) {\n    const char *s = "407";',
      lines: ['    int n = 0;', "    for (int i = 0; s[i] != '\\0'; i++) {", "        int d = s[i] - {{'0'|0}};", '        n = n {{* 10|* 1}} + d;', '    }', '    printf("%d\\n", n + 1);'],
      after: '    return 0;\n}',
      out: '408\n',
    },
  },
  makes: {
    'every-start': { idiom: '`strstr` gives a pointer. `at - text` turns it into a position.', starter: main(`${readTwo}\n    // your code here\n`) },
    'after-at': { idiom: '`strchr` for one letter, `strstr` for a word. Both give `NULL` for “not there”.', starter: main(`${read}\n    // your code here\n`) },
    'sum-fields': { idiom: '`strtok` would skip empty fields. Here that is even fine, but it also changes s.', starter: main(`${read}\n    // your code here: atoi(p) reads the number at p, and gives 0 if there is none\n`, NUM) },
    squeeze: { idiom: 'With two positions, one to read and one to write, it even works inside s itself.', starter: main(`${read}\n    // your code here\n`) },
    double: { idiom: '`strtol` with an end pointer can say where it stopped. `atoi` can’t.', starter: main(`${read}\n    // your code here\n`, NUM) },
  },
  questions: {
    'st-sea-none': { code: 'strstr(s, "dog")', options: ['-1', 'The end of s', 'NULL'], answer: 2, miss: ['strstr gives an address, not a position.', 'Then you could not tell it from a real place.', ''], explain: 'strstr gives the address where it starts, or NULL. Test for NULL before you use it.' },
    'st-spl-end': { code: 'char s[] = "a,b,";\nint n = 0;\nchar *p = strtok(s, ",");\nwhile (p != NULL) {\n    n++;\n    p = strtok(NULL, ",");\n}\nprintf("%d\\n", n);', answer: 2, explain: 'strtok never gives an empty field. It skips them all, not only the one at the end.' },
    'st-bld-place': { code: 'char s[] = "jo";\ns[0] = \'J\';', answer: 0, miss: ['', 'The text is a block of letters, and you may write into it.', 'Nothing is wrong here. The letters may be changed.'], explain: 's is an array of your own. With `char *s = "jo"` the same line is undefined, and mostly a crash.' },
    'st-prs-abc': { code: 'strtol("abc", &end, 10)', options: ['It gives 0, and end points at the a', 'It stops the program', 'It gives -1'], answer: 0, miss: ['', 'C goes on. It is up to you to look.', 'A −1 could be a real number in the text.'], explain: '`end` shows where the number stopped. If it still points at the start, there was no number.' },
  },
}
export default pack
