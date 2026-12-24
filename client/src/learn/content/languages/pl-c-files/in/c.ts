import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Files with stdio. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-c-fil-buf': prog`
FILE *f =
  fopen("list.txt", "w");  // @open
for (int i = 0; i < n; i++)
    fprintf(f, "%s\n",
            w[i]);         // @put
// all printed   @wait
fclose(f);                 // @close
// what is in the file?   @after
`,
    'pl-c-fil-fgets': prog`
char s[{=n}];                 // @start
while (fgets(s, sizeof s, f)) // @end
    printf("[%s]", s);     // @read
// two lines were in f   @after
`,
    'pl-c-fil-eof': prog`
int x = 0, sum = 0;        // @start
while (!feof(f)) {         // @test
    fscanf(f, "%d", &x);   // @read,fail
    sum += x;              // @read,add
}
printf("%d\n", sum);       // @after
`,
    'pl-c-fil-seek': prog`
FILE *f =
  fopen("n.bin", "rb");    // @open
int x, k = {=k};
fseek(f, k * sizeof x,
      SEEK_SET);           // @seek
fread(&x, sizeof x, 1, f); // @read,none
printf("%d\n", x);         // @after
`,
    'pl-c-fil-err': prog`
const char *name =
  "{=name}";               // @start
FILE *f = fopen(name, "r"); // @open
if (f == NULL) {
    perror(name);          // @fail
    return 1;              // @out
}
fscanf(f, "%d", &x);       // @read
printf("%d\n", x);         // @read
fclose(f);                 // @close
`,
  },
  syntax: {
    buffer: [
      'FILE *f = fopen("log.txt", ',
      ['"a"', 'add at the end; keep what is there'],
      ');\n',
      ['fprintf(f, "day 1\\n");', 'goes into the buffer'],
      '\n',
      ['fflush(f);', 'send it now, and stay open'],
      '\n',
      ['fclose(f);', 'send the rest, and close'],
      '\nfprintf(',
      ['stderr', 'messages: shown at once, without waiting'],
      ', "done\\n");',
    ],
    lines: [
      'char s[80];\nwhile (',
      ['fgets(s, sizeof s, f)', 'at most 79 characters, or up to the newline'],
      ' ',
      ['!= NULL', 'NULL: nothing was left'],
      ') {\n    char *nl = ',
      ["strchr(s, '\\n')", 'where is the newline? NULL if there is none'],
      ";\n    if (nl != NULL) ",
      ["*nl = '\\0'", 'cut it off'],
      ';\n}',
    ],
    eof: [
      'while (',
      ['fscanf(f, "%d", &x) == 1', 'did it fill in one value?'],
      ')\n    sum += x;\n\n',
      ['int c', 'int, so that EOF fits as well'],
      ';\nwhile ((c = ',
      ['fgetc(f)', 'the next character'],
      ') != ',
      ['EOF', 'nothing was left'],
      ')\n    putchar(c);',
    ],
    seek: [
      'FILE *f = fopen("n.bin", ',
      ['"w+b"', 'new, write and read, plain bytes'],
      ');\nfwrite(',
      ['xs', 'from here'],
      ', ',
      ['sizeof xs[0]', 'bytes of one item'],
      ', ',
      ['n', 'how many items'],
      ', f);\nfseek(f, 8, ',
      ['SEEK_SET', 'count from the start of the file'],
      ');\nif (fread(&x, sizeof x, 1, f) ',
      ['== 1', 'how many items it got'],
      ') …',
    ],
    errors: [
      '#include <errno.h>\n\nFILE *f = fopen(name, "r");\nif (',
      ['f == NULL', 'it did not work'],
      ') {\n    ',
      ['perror(name);', 'prints name, a colon and the reason'],
      '\n    // or:\n    printf("%s\\n", ',
      ['strerror(errno)', 'the same reason, as a text'],
      ');\n    ',
      ['return 1;', 'not 0: the program did not do its job'],
      '\n}',
    ],
  },
  bridge: {},
  labs: {
    'too-soon': {
      code: prog`
#include <stdio.h>

void look(void) {
    char s[20];
    FILE *in = fopen("a.txt", "r");
    if (in == NULL) return;
    if (fgets(s, sizeof s, in) != NULL) printf("%s", s);
    else printf("nothing yet\n");
    fclose(in);
}

int main(void) {
    FILE *out = fopen("a.txt", "w");
    if (out == NULL) return 1;
    fprintf(out, "tea\n");
    look();
    fflush(out);
    look();
    fclose(out);
    return 0;
}
`,
      out: 'nothing yet\ntea\n',
    },
    pieces: {
      code: prog`
#include <stdio.h>

int main(void) {
    char s[6];
    int calls = 0;
    while (fgets(s, sizeof s, stdin) != NULL) {
        calls++;
        printf("%d: %s\n", calls, s);
    }
    return 0;
}
`,
      out: '1: masal\n2: a cha\n3: i\n\n',
    },
    apples: {
      code: prog`
#include <stdio.h>

int main(void) {
    int a = 0, b = 0;
    int got = sscanf("12 apples", "%d %d", &a, &b);
    printf("%d %d\n", got, a);
    return 0;
}
`,
      out: '1 12\n',
    },
    sizes: {
      code: prog`
#include <stdio.h>

int main(void) {
    int n = 1000000000;
    FILE *a = fopen("a.txt", "w");
    FILE *b = fopen("b.bin", "wb");
    if (a == NULL || b == NULL) return 1;

    fprintf(a, "%d", n);
    fwrite(&n, sizeof n, 1, b);
    printf("%ld %ld\n", ftell(a), ftell(b));    // ftell: where are we?
    fclose(a);
    fclose(b);
    return 0;
}
`,
      out: '10 4\n',
    },
    reason: {
      code: prog`
#include <errno.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    FILE *f = fopen("nowhere.txt", "r");
    if (f == NULL) {
        printf("%s\n", strerror(errno));
        return 0;
    }
    fclose(f);
    return 0;
}
`,
      out: 'No such file or directory\n',
    },
  },
  breaks: {
    log: {
      code: prog`
#include <stdio.h>

int main(void) {
    remove("log.txt");
    for (int day = 1; day <= 3; day++) {
        FILE *f = fopen("log.txt", "w");
        if (f == NULL) return 1;
        fprintf(f, "day %d\n", day);
        fclose(f);
    }

    char s[20];
    FILE *f = fopen("log.txt", "r");
    if (f == NULL) return 1;
    while (fgets(s, sizeof s, f) != NULL) printf("%s", s);
    fclose(f);
    return 0;
}
`,
      line: 6,
      kind: 'wrong',
      shows: 'day 3\n',
      why: '"w" empties the file each time it is opened. "a" keeps what is there, and adds at the end.',
      fix: prog`
#include <stdio.h>

int main(void) {
    remove("log.txt");
    for (int day = 1; day <= 3; day++) {
        FILE *f = fopen("log.txt", "a");
        if (f == NULL) return 1;
        fprintf(f, "day %d\n", day);
        fclose(f);
    }

    char s[20];
    FILE *f = fopen("log.txt", "r");
    if (f == NULL) return 1;
    while (fgets(s, sizeof s, f) != NULL) printf("%s", s);
    fclose(f);
    return 0;
}
`,
      out: 'day 1\nday 2\nday 3\n',
    },
    greet: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[50];
    if (fgets(name, sizeof name, stdin) == NULL) return 1;
    if (strcmp(name, "asha") == 0) printf("hello\n");
    else printf("who are you?\n");
    return 0;
}
`,
      line: [6, 7],
      kind: 'wrong',
      shows: 'who are you?\n',
      why: 'fgets keeps the newline, so name is asha and a newline. Cut it off before you compare.',
      fix: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[50];
    if (fgets(name, sizeof name, stdin) == NULL) return 1;
    name[strcspn(name, "\n")] = '\0';
    if (strcmp(name, "asha") == 0) printf("hello\n");
    else printf("who are you?\n");
    return 0;
}
`,
      out: 'hello\n',
    },
    twice: {
      code: prog`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("guests.txt", "w+");
    if (f == NULL) return 1;
    fprintf(f, "asha\nravi\n");
    rewind(f);    // back to the start

    char s[20];
    while (!feof(f)) {
        fgets(s, sizeof s, f);
        printf("%s", s);
    }
    fclose(f);
    return 0;
}
`,
      line: [10, 11],
      kind: 'wrong',
      shows: 'asha\nravi\nravi\n',
      why: 'The third fgets fails and leaves s alone, so ravi is printed again. Let fgets itself decide.',
      fix: prog`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("guests.txt", "w+");
    if (f == NULL) return 1;
    fprintf(f, "asha\nravi\n");
    rewind(f);    // back to the start

    char s[20];
    while (fgets(s, sizeof s, f) != NULL) {
        printf("%s", s);
    }
    fclose(f);
    return 0;
}
`,
      out: 'asha\nravi\n',
    },
    back: {
      code: prog`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("n.bin", "w+b");
    if (f == NULL) return 1;
    int n = 42, x = 0;
    fwrite(&n, sizeof n, 1, f);
    if (fread(&x, sizeof x, 1, f) != 1) printf("nothing there\n");
    else printf("%d\n", x);
    fclose(f);
    return 0;
}
`,
      line: 7,
      missing: true,
      kind: 'wrong',
      shows: 'nothing there\n',
      why: 'After writing, the file stands behind the 42. There is nothing more to read from there. Go back first.',
      fix: prog`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("n.bin", "w+b");
    if (f == NULL) return 1;
    int n = 42, x = 0;
    fwrite(&n, sizeof n, 1, f);
    rewind(f);
    if (fread(&x, sizeof x, 1, f) != 1) printf("nothing there\n");
    else printf("%d\n", x);
    fclose(f);
    return 0;
}
`,
      out: '42\n',
    },
    'first-day': {
      code: prog`
#include <stdio.h>

int main(void) {
    char s[50];
    FILE *f = fopen("list.txt", "r");
    if (fgets(s, sizeof s, f) != NULL) {
        printf("%s", s);
    } else {
        printf("no list yet\n");
    }
    fclose(f);
    return 0;
}
`,
      line: [5, 6],
      kind: 'runtime',
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'fopen gave NULL, and fgets went to look there for a file. Ask first whether f is NULL.',
      fix: prog`
#include <stdio.h>

int main(void) {
    char s[50];
    FILE *f = fopen("list.txt", "r");
    if (f == NULL) {
        printf("no list yet\n");
        return 0;
    }
    if (fgets(s, sizeof s, f) != NULL) {
        printf("%s", s);
    }
    fclose(f);
    return 0;
}
`,
      out: 'no list yet\n',
    },
  },
  arrange: {
    'no-spaces': {
      before: '#include <stdio.h>\n\nint main(void) {',
      lines: ['    int c;', '    while ((c = {{getchar()|EOF}}) != EOF) {', "        if (c {{!=|==}} ' ')", '            putchar(c);', '    }'],
      after: '    return 0;\n}',
      out: 'teaandmilk\n',
    },
    change: {
      before: '#include <stdio.h>\n\nvoid change(int x) {',
      lines: ['    FILE *f = fopen("n.bin", {{"r+b"|"wb"}});', '    fseek(f, {{sizeof x|1}}, SEEK_SET);', '    if (fwrite(&x, sizeof x, 1, f) != 1) perror("n.bin");', '    fclose(f);'],
      after:
        '}\n\nint main(void) {\n    int xs[3] = {10, 20, 30};\n    FILE *f = fopen("n.bin", "wb");\n    if (f == NULL) return 1;\n    fwrite(xs, sizeof xs[0], 3, f);\n    fclose(f);\n\n    change(99);\n\n    f = fopen("n.bin", "rb");\n    if (f == NULL) return 1;\n    int x;\n    while (fread(&x, sizeof x, 1, f) == 1) printf("%d\\n", x);\n    fclose(f);\n    return 0;\n}',
      out: '10\n99\n30\n',
    },
  },
  makes: {
    save: {
      starter: prog`
#include <stdio.h>

void save(const char *name, char words[][20], int n) {
    // your code here
    (void)name, (void)words, (void)n;    // remove this line
}

int main(void) {
    char words[50][20], line[50];
    int n = 0, count = 0;
    while (n < 50 && scanf("%19s", words[n]) == 1) n++;
    save("list.txt", words, n);

    FILE *f = fopen("list.txt", "r");
    if (f == NULL) return 1;
    while (fgets(line, sizeof line, f) != NULL) {
        printf("%s", line);
        count++;
    }
    printf("%d lines\n", count);
    return 0;
}
`,
      idiom: 'Whoever opens a file closes it, in the same function.',
    },
    'count-lines': {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[8];
    int lines = 0;
    while (fgets(s, sizeof s, stdin) != NULL) {
        // does this piece end a line?
    }
    printf("%d\n", lines);
    return 0;
}
`,
      idiom: 'Only to count, `getchar` is shorter: count each newline, and remember the last character.',
    },
    'until-bad': {
      starter: prog`
#include <stdio.h>

int main(void) {
    int x = 0, count = 0, sum = 0;
    // your loop here
    printf("%d %d\n", count, sum + x);
    return 0;
}
`,
      idiom: 'Compare with the number of values you asked for: `== 1` for one, `== 2` for two.',
    },
    at: {
      starter: prog`
#include <stdio.h>

int at(FILE *f, int k) {
    int x = 0;
    if (f == NULL || k < 0) return -1;
    // jump to number k and read it
    return x;
}

int main(void) {
    FILE *f = fopen("n.bin", "w+b");
    int n, x, k;
    if (f == NULL || scanf("%d", &n) != 1) return 1;
    for (int i = 0; i < n && scanf("%d", &x) == 1; i++) {
        fwrite(&x, sizeof x, 1, f);
    }
    if (scanf("%d", &k) != 1) return 1;
    printf("%d\n", at(f, k));
    fclose(f);
    return 0;
}
`,
      idiom: '−1 could be a real number too. Many C functions return success or failure, and store x through a pointer.',
    },
    load: {
      starter: prog`
#include <errno.h>
#include <stdio.h>
#include <string.h>

void load(const char *name) {
    // your code here
    printf("%s\n", name);
}

void make(const char *name, const char *text) {
    FILE *f = fopen(name, "w");
    if (f == NULL) return;
    fputs(text, f);
    fclose(f);
}

int main(void) {
    char name[50];
    make("marks.txt", "70\n");
    make("empty.txt", "");
    if (scanf("%49s", name) == 1) load(name);
    return 0;
}
`,
      idiom: 'In a real program: `perror(name)`. It sends the same line to stderr, away from the results.',
    },
  },
}
export default pack
