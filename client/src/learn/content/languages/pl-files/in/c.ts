import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-file-write': prog`
// list.txt holds old text       // @start
FILE *f = fopen("list.txt", "w"); // @open
for (int i = 0; i < n; i++)
    fprintf(f, "%s\n", words[i]); // @put
fclose(f);                       // @close
// the end                       // @done`,
    'pl-file-lines': prog`
f = fopen("prices.txt", "r");
int total = 0;                   // @start
char line[100];
while (fgets(line, 100, f))      // @end
    total += atoi(line);         // @read
printf("%d\n", total);           // @done`,
    'pl-file-close': prog`
FILE *f = fopen(name, "r");      // @open
bool ok = true;
while (ok && fgets(line, 100, f))
    ok = is_number(line);        // @read,fail
fclose(f);                       // @close
return ok;

// in the caller
puts("all read");                // @done
// or, if it got false
puts("bad line");                // @tell`,
    'pl-file-missing': prog`
int best;                        // @start
FILE *f = fopen(name, "r");      // @look
if (f == NULL)                   // @fail
    best = 0;                    // @plan
else
    fscanf(f, "%d", &best);      // @found
printf("%d\n", best);            // @done`,
  },
  syntax: {
    write: [
      ['FILE *f', 'the open file, behind a pointer'],
      ' = fopen("list.txt", ',
      ['"w"', 'for writing: starts from empty'],
      ');\n',
      ['fprintf(f,', 'printf, but into the file'],
      ' "tea',
      ['\\n', 'ends the line'],
      '");\n',
      ['fclose(f);', 'sends the rest and closes'],
    ],
    lines: [
      ['char line[100];', 'room for one line'],
      '\nwhile (',
      ['fgets(line, 100, f)', 'reads a line, at most 99 characters'],
      ')          ',
      ['// NULL at the end', 'and NULL ends the loop'],
      '\n    printf("%s", ',
      ['line', 'a text that still has its newline'],
      ');',
    ],
    close: [
      'FILE *f = fopen("marks.txt", "r");\n',
      ['bool ok = work(f);', 'keep the result; don’t return yet'],
      '\n',
      ['fclose(f);', 'every way out leads past here'],
      '\n',
      ['return ok;', 'the only return of the function'],
    ],
    missing: [
      'int best = 0;\nFILE *f = fopen("best.txt", ',
      ['"r"', 'for reading: the file must exist'],
      ');\nif (',
      ['f != NULL', 'NULL means: could not be opened'],
      ') {\n    fscanf(f, "%d", &best);\n    ',
      ['fclose(f);', 'only what was opened is closed'],
      '\n}',
    ],
  },
  bridge: {
    write: {
      code: prog`
FILE *f = fopen("list.txt", "w");
fprintf(f, "tea\n");
fclose(f);`,
      rows: {
        write: { code: 'fopen("list.txt", "w")', look: '"w"' },
        add: { code: 'fopen("list.txt", "a")', look: '"a"' },
        all: { code: 'fread(text, 1, size, f)', look: 'fread', note: 'You bring the room for it.' },
      },
    },
    lines: {
      code: prog`
char line[100];
while (fgets(line, 100, f)) {
    printf("%s", line);
}`,
      rows: {
        loop: { code: 'while (fgets(line, 100, f))', look: 'while read' },
        mark: { code: 'line[strcspn(line, "\\n")] = 0;', look: 'on the line', means: 'stays on' },
        stop: { code: 'NULL', look: 'null' },
      },
    },
    close: {
      code: prog`
FILE *f = fopen("list.txt", "r");
bool ok = use(f);
fclose(f);
return ok;`,
      rows: {
        how: { code: 'fclose(f); return ok;', look: 'by hand' },
        when: { code: 'where you write it', look: 'where you write it' },
        forget: { code: 'text may be missing', look: 'text may be missing', note: 'At a normal end of main, C closes what is left.' },
      },
    },
    missing: {
      code: prog`
FILE *f = fopen("best.txt", "r");
if (f == NULL) {
    puts("no such file");
}`,
      rows: {
        says: { code: 'NULL', look: 'null', note: 'Use it anyway, and the program crashes.' },
        only: { code: 'errno == ENOENT', look: 'by its code' },
        ask: { code: 'fopen(name, "r") != NULL', look: 'open it' },
      },
    },
  },
  labs: {
    write: {
      code: prog`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("list.txt", "w");
    fprintf(f, "tea\n");
    fprintf(f, "milk\n");
    fclose(f);

    f = fopen("list.txt", "w");
    fprintf(f, "rice\n");
    fclose(f);

    char line[100];
    f = fopen("list.txt", "r");
    while (fgets(line, sizeof line, f)) printf("%s", line);
    fclose(f);
    return 0;
}
`,
      out: 'rice\n',
    },
    lines: {
      code: prog`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("list.txt", "w");
    fprintf(f, "tea\n\nmilk\n");
    fclose(f);

    int count = 0;
    char line[100];
    f = fopen("list.txt", "r");
    while (fgets(line, sizeof line, f)) {
        count++;
        printf("%d %s", count, line);       // line brings its own newline
    }
    fclose(f);
    printf("%d lines\n", count);
    return 0;
}
`,
      out: '1 tea\n2 \n3 milk\n3 lines\n',
    },
    close: {
      code: prog`
#include <stdbool.h>
#include <stdio.h>

bool read_marks(void) {
    FILE *f = fopen("marks.txt", "r");
    bool ok = true;
    char line[100];
    while (ok && fgets(line, sizeof line, f)) {
        int n;
        if (sscanf(line, "%d", &n) == 1) printf("%d\n", n);
        else ok = false;        // don't return here: f is open
    }
    fclose(f);
    puts("closed");
    return ok;
}

int main(void) {
    FILE *f = fopen("marks.txt", "w");
    fprintf(f, "80\nx\n");
    fclose(f);
    if (!read_marks()) puts("bad line");
    return 0;
}
`,
      out: '80\nclosed\nbad line\n',
    },
    missing: {
      code: prog`
#include <stdio.h>

void visit(void) {
    int n = 0;
    FILE *f = fopen("visits.txt", "r");
    if (f != NULL) {                // not there: n stays 0
        if (fscanf(f, "%d", &n) != 1) n = 0;
        fclose(f);
    }
    n++;
    f = fopen("visits.txt", "w");
    fprintf(f, "%d", n);
    fclose(f);
    printf("visit %d\n", n);
}

int main(void) {
    remove("visits.txt");           // so that this is the first run
    visit();
    visit();
    return 0;
}
`,
      out: 'visit 1\nvisit 2\n',
    },
  },
  breaks: {
    write: {
      code: prog`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("list.txt", "w");
    fprintf(f, "tea\n");
    fclose(f);

    f = fopen("list.txt", "w");
    fprintf(f, "milk\n");
    fclose(f);

    char line[100];
    f = fopen("list.txt", "r");
    while (fgets(line, sizeof line, f)) printf("%s", line);
    fclose(f);
    return 0;
}
`,
      kind: 'wrong',
      line: 8,
      shows: 'milk\n',
      why: 'The second `"w"` empties the file again, and tea is gone. To add at the end, open it with `"a"`.',
      fix: prog`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("list.txt", "w");
    fprintf(f, "tea\n");
    fclose(f);

    f = fopen("list.txt", "a");
    fprintf(f, "milk\n");
    fclose(f);

    char line[100];
    f = fopen("list.txt", "r");
    while (fgets(line, sizeof line, f)) printf("%s", line);
    fclose(f);
    return 0;
}
`,
      out: 'tea\nmilk\n',
    },
    lines: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    FILE *f = fopen("list.txt", "w");
    fprintf(f, "tea\nmilk\ntea\n");
    fclose(f);

    int lines = 0, tea = 0;
    char line[100];
    f = fopen("list.txt", "r");
    while (fgets(line, sizeof line, f)) {
        lines++;
        if (strcmp(line, "tea") == 0) tea++;
    }
    fclose(f);
    printf("%d lines, %d tea\n", lines, tea);
    return 0;
}
`,
      kind: 'wrong',
      line: [14, 12, 13],
      shows: '3 lines, 0 tea\n',
      why: '`fgets` keeps the newline, so line is `"tea\\n"`, and that is not equal to `"tea"`. Cut it off first.',
      fix: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    FILE *f = fopen("list.txt", "w");
    fprintf(f, "tea\nmilk\ntea\n");
    fclose(f);

    int lines = 0, tea = 0;
    char line[100];
    f = fopen("list.txt", "r");
    while (fgets(line, sizeof line, f)) {
        lines++;
        line[strcspn(line, "\n")] = '\0';    // end the text at the newline
        if (strcmp(line, "tea") == 0) tea++;
    }
    fclose(f);
    printf("%d lines, %d tea\n", lines, tea);
    return 0;
}
`,
      out: '3 lines, 2 tea\n',
    },
    close: {
      code: prog`
#include <stdio.h>

int main(void) {
    FILE *out = fopen("list.txt", "w");
    fprintf(out, "tea\n");
    fprintf(out, "milk\n");

    int count = 0;
    char line[100];
    FILE *in = fopen("list.txt", "r");
    while (fgets(line, sizeof line, in)) count++;
    fclose(in);
    printf("%d lines\n", count);
    return 0;
}
`,
      kind: 'wrong',
      line: [6, 4, 5],
      shows: '0 lines\n',
      why: 'out was never closed. Both words still wait in memory, and the file on the disk is empty.',
      fix: prog`
#include <stdio.h>

int main(void) {
    FILE *out = fopen("list.txt", "w");
    fprintf(out, "tea\n");
    fprintf(out, "milk\n");
    fclose(out);

    int count = 0;
    char line[100];
    FILE *in = fopen("list.txt", "r");
    while (fgets(line, sizeof line, in)) count++;
    fclose(in);
    printf("%d lines\n", count);
    return 0;
}
`,
      out: '2 lines\n',
    },
    missing: {
      code: prog`
#include <stdio.h>

int main(void) {
    int best = 0;
    FILE *f = fopen("best.txt", "r");
    if (fscanf(f, "%d", &best) != 1) best = 0;
    fclose(f);
    printf("best: %d\n", best);
    return 0;
}
`,
      kind: 'runtime',
      line: [6, 5],
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'There is no such file, so `fopen` handed back NULL. `fscanf` followed that pointer to nowhere, and the program crashed.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int best = 0;
    FILE *f = fopen("best.txt", "r");
    if (f != NULL) {
        if (fscanf(f, "%d", &best) != 1) best = 0;
        fclose(f);
    }
    printf("best: %d\n", best);
    return 0;
}
`,
      out: 'best: 0\n',
    },
  },
  arrange: {
    add: {
      before: prog`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("list.txt", "w");
    fprintf(f, "old\n");
    fclose(f);
`,
      lines: [
        '    f = fopen("list.txt", {{"w"|"a"}});',
        '    fprintf(f, "tea\\n");',
        '    fclose(f);',
        '    f = fopen("list.txt", {{"a"|"w"}});',
        '    fprintf(f, "milk\\n");',
        '    fclose(f);',
      ],
      after: prog`

    char line[100];
    f = fopen("list.txt", "r");
    while (fgets(line, sizeof line, f)) printf("%s", line);
    fclose(f);
    return 0;
}
`,
      out: 'tea\nmilk\n',
    },
    safe: {
      before: prog`
#include <stdio.h>

void close_file(FILE *f) {
    fclose(f);
    puts("closed");
}

void show(void) {
    int n = 0;`,
      lines: [
        '    FILE *f = fopen("mark.txt", {{"r"|"w"}});',
        '    int got = fscanf(f, "%d", &n);',
        '    if (got {{==|!=}} 1) printf("%d\\n", n);',
        '    else puts("no number");',
        '    {{close_file|fclose}}(f);',
      ],
      after: prog`
}

int main(void) {
    const char *texts[] = {"7", "x"};
    for (int i = 0; i < 2; i++) {
        FILE *f = fopen("mark.txt", "w");
        fputs(texts[i], f);
        fclose(f);
        show();
    }
    return 0;
}
`,
      out: '7\nclosed\nno number\nclosed\n',
    },
  },
  makes: {
    save: {
      idiom: '`fputs(word, f)` writes a text, and `fputc(\'\\n\', f)` one character.',
      starter: prog`
#include <stdio.h>

int main(void) {
    int count;
    char word[100];
    if (scanf("%d", &count) != 1) return 1;

    FILE *f = fopen("list.txt", "w");
    for (int i = 0; i < count; i++) {
        if (scanf("%99s", word) != 1) return 1;
        // write the word, on a line of its own
    }
    fclose(f);

    int number = 0;
    f = fopen("list.txt", "r");
    while (fgets(word, sizeof word, f)) {
        number++;
        word[sizeof word - 1] = '\0';
        for (char *p = word; *p; p++) if (*p == '\n') *p = '\0';
        printf("%d %s\n", number, word);
    }
    fclose(f);
    return 0;
}
`,
    },
    total: {
      idiom: '`sscanf` hands back how many values it found: 2 for an item.',
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    FILE *f = fopen("prices.txt", "w");
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    int items = 0, total = 0;
    char line[100];
    f = fopen("prices.txt", "r");
    while (fgets(line, sizeof line, f)) {
        // an empty line, or an item such as "tea 20";
        // sscanf(line, "%*s %d", &price) reads the price
        items += (int)strlen(line);
    }
    fclose(f);
    printf("%d %d\n", items, total);
    return 0;
}
`,
    },
    sum: {
      idiom: 'One exit at the bottom of the function, and every path leads there.',
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

void close_file(FILE *f) {
    fclose(f);
    puts("closed");
}

bool total_of(FILE *f, int *total) {
    char line[100];
    *total = 0;
    while (fgets(line, sizeof line, f)) {
        int n;
        if (sscanf(line, "%d", &n) != 1) return false;
        *total += n;
    }
    return true;
}

int main(void) {
    FILE *f = fopen("marks.txt", "w");
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    int total;
    f = fopen("marks.txt", "r");
    if (!total_of(f, &total)) {
        puts("bad line");
        return 0;               // what about f?
    }
    printf("%d\n", total);
    close_file(f);
    return 0;
}
`,
    },
    best: {
      idiom: 'Read, close, then open again for writing. One file, one job at a time.',
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char old[20];               // "none", or what best.txt holds
    int score;
    if (scanf("%19s %d", old, &score) != 2) return 1;
    FILE *f;
    if (strcmp(old, "none") == 0) {
        remove("best.txt");
    } else {
        f = fopen("best.txt", "w");
        fprintf(f, "%s\n", old);
        fclose(f);
    }

    // read best.txt if it exists, and save score if it is better


    f = fopen("best.txt", "r");
    if (f == NULL) {
        puts("no file");
        return 0;
    }
    for (int ch = fgetc(f); ch != EOF; ch = fgetc(f)) putchar(ch);
    fclose(f);
    return 0;
}
`,
    },
  },
}
export default pack
