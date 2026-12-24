import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Moving on, from C and to it. Outputs are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-next-groups': prog`
int a = {=a}, b = {=b}; // @start
printf("%d\n", a / b);  // @group,done
`,
    'pl-next-shared': prog`
int marks[] = {{=marks}}; // @start
int *ranked = marks;    // @copy,other
ranked[0] = 0;          // @change
printf("%d\n", marks[0]); // @first
`,
    'pl-next-bytes': prog`
char name[] = "{=name}"; // @start,letters
printf("%zu\n",         // @bytes,done
  strlen(name));        // @bytes,done
`,
    'pl-next-missing': prog`
char *names[] =
  {"tea", "pen"};       // @start
int stock[] = {3, 5};   // @start
int at = find(names, 2, // @look
  "{=key}");            // @look
if (at < 2)             // @answer,group
  printf("%d\n", stock[at]);
else
  printf("place %d\n", at);
`,
  },
  syntax: {
    exact: [
      ['7 / 2', 'two whole numbers: the part after the point is gone'],
      '\n',
      ['7 / 2.0', 'one number with a point makes it exact'],
      '\n',
      ['-1 % 24', 'keeps the minus sign: -1'],
    ],
    copy: [
      'int ranked[4];\n',
      ['memcpy', 'copies bytes from one place to another'],
      '(ranked, marks, ',
      ['sizeof marks', 'the whole array, in bytes'],
      ');\nint *same = ',
      ['marks', 'only points at the old array'],
      ';',
    ],
    letters: [
      ['strlen(name)', 'counts bytes: é is two of them'],
      '\n',
      ['strcmp(a, b) == 0', 'true when all letters are equal'],
      '\n',
      ['a == b', 'asks whether both point at the same place'],
    ],
    maybe: [
      'int at = ',
      ['find(names, size, name)', 'your own function: the place, or size if it is missing'],
      ';\nif (',
      ['at < size', 'was it found?'],
      ') printf("%d\\n", ',
      ['stock[at]', 'the number at the same place'],
      ');',
    ],
  },
  bridge: {
    numbers: {
      code: prog`
whole = a / b;
exact = (double)a / b;
clock = (hour % 24 + 24) % 24;
`,
      rows: {
        whole: { code: 'a / b', look: '/ whole' },
        exact: {
          code: '(double)a / b',
          look: 'cast /',
          means: 'exact',
          note: 'Turn one of them into a `double` before dividing.',
        },
        clock: { code: '(hour % 24 + 24) % 24', look: '%+%', means: 'up', note: 'A plain `%` keeps the minus sign.' },
      },
    },
    text: {
      code: prog`
if (strcmp(a, b) == 0) {
    printf("%zu\n", strlen(a));
}
`,
      rows: {
        equal: { code: 'strcmp(a, b) == 0', look: 'strcmp', means: 'letters', note: '`a == b` compares two addresses.' },
        letters: { code: 'strlen(a)', look: 'strlen', means: 'bytes', note: 'Bytes, not letters: é is two.' },
      },
    },
    maybe: {
      code: prog`
int at = find(names, size, name);
if (at < size) {
    printf("%d\n", stock[at]);
}
`,
      rows: {
        has: {
          code: 'find(names, size, name) < size',
          look: 'own find',
          note: 'C has no map. You write the search, or take a library.',
        },
        get: {
          code: 'stock[at]',
          look: '[]',
          means: 'anything',
          note: 'Nothing checks the place. Past the end anything can happen.',
        },
      },
    },
  },
  labs: {
    minus: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", -1 % 24);
    return 0;
}
`,
      out: '-1\n',
      ask: {
        answer: 1,
        miss: ['That is what Python says. Here the rest keeps the minus sign.', '', 'The sign is not dropped.'],
        why: 'The rest has the sign of the first number. Add 24 and take the rest again.',
      },
    },
    order: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int smaller(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int marks[] = {10, 9, 100, 1};
    qsort(marks, 4, sizeof marks[0], smaller);
    for (int i = 0; i < 4; i++) printf("%d ", marks[i]);
    printf("\n");
    return 0;
}
`,
      out: '1 9 10 100 \n',
    },
    equal: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char first[] = "sea";
    char second[10] = "se";
    strcat(second, "a");
    const char *a = first;
    const char *b = second;
    printf("%s\n", a == b ? "same" : "different");
    return 0;
}
`,
      out: 'different\n',
      ask: {
        answer: 1,
        miss: ['The letters are the same, but this asks for something else.', '', 'It runs. That is what makes it a trap.'],
        why: '`==` asks whether both are in the same place in memory. They are two texts with the same letters.',
      },
    },
    absent: {
      code: prog`
#include <stdio.h>
#include <string.h>

int find(char names[][20], int size, const char *name) {
    int i = 0;
    while (i < size && strcmp(names[i], name) != 0) i++;
    return i;
}

int main(void) {
    char names[10][20] = {"tea"};
    int stock[10] = {3};
    printf("%d\n", stock[find(names, 1, "pen")]);
    return 0;
}
`,
      out: '0\n',
      ask: {
        options: ['0', 'none', 'an error'],
        answer: 0,
        miss: ['', '`find` hands back a number. Nobody wrote the word none.', 'C does not check. It reads whatever is there.'],
        why: 'The array was filled with zeros behind the first place, so this is luck. In C you ask `find` first.',
      },
    },
  },
  breaks: {  },
  arrange: {
    median: {
      before: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int smaller(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
`,
      lines: [
        '    int marks[] = {72, 9, 100, 45};',
        '    int ranked[4] = {0};',
        '    memcpy(ranked, marks, {{sizeof marks|4}});',
        '    qsort(ranked, 4, sizeof ranked[0], smaller);',
        '    double middle = (ranked[1] + ranked[2]) / {{2.0|2}};',
        '    printf("%d %.1f\\n", {{marks[0]|ranked[0]}}, middle);',
      ],
      after: prog`
    return 0;
}
`,
      out: '72 58.5\n',
      free: [[0, 1]],
    },
    ask: {
      before: prog`
#include <stdio.h>
#include <string.h>

int find(char names[][20], int size, const char *name) {
    int i = 0;
    while (i < size && strcmp(names[i], name) != 0) i++;
    return i;
}

int main(void) {
    char names[10][20] = {"tea", "pen"};
    int stock[10] = {3, 0};
    const char *asked[] = {"tea", "pen", "cup"};
`,
      lines: [
        '    for (int i = 0; i < 3; i++) {',
        '        int at = find(names, 2, asked[i]);',
        '        if ({{at < 2|stock[at] > 0}}) {',
        '            printf("%s %d\\n", asked[i], stock[at]);',
        '        } else {',
        '            printf("%s none\\n", asked[i]);',
        '        }',
        '    }',
      ],
      after: prog`
    return 0;
}
`,
      out: 'tea 3\npen 0\ncup none\n',
      free: [[6, 7]],
    },
  },
  makes: {
    share: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int a, b, hour, shift;
    scanf("%d %d %d %d", &a, &b, &hour, &shift);
    printf("each %d %d %d %d\n", a, b, hour, shift);
    return 0;
}
`,
      idiom: '`(double)a / b` turns one number into a `double` first; one is enough.',
    },
    marks: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int smaller(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int marks[4];
    for (int i = 0; i < 4; i++) scanf("%d", &marks[i]);
    printf("first %d\n", marks[0]);
    return 0;
}
`,
      idiom: '`memcpy` with `sizeof marks` copies the whole array.',
    },
    words: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char a[60], b[60];
    scanf("%59s %59s", a, b);
    printf("same %s %s\n", a, b);
    return 0;
}
`,
      idiom: 'In UTF-8, every byte that begins with the bits 10 belongs to the letter before.',
    },
    stock: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int find(char names[][20], int size, const char *name) {
    int i = 0;
    while (i < size && strcmp(names[i], name) != 0) i++;
    return i;
}

int main(void) {
    char names[100][20];
    int stock[100];
    int size = 0;
    char command[10], name[20];
    while (scanf("%9s %19s", command, name) == 2) {
        int at = find(names, size, name);
        if (strcmp(command, "put") == 0) {
            if (at == size) strcpy(names[size++], name);
            scanf("%d", &stock[at]);
        }
    }
    return 0;
}
`,
      idiom: 'For many names, sort them and use `bsearch`, or take a library.',
    },
  },
  moves: {
    marks: {
      pieces: {
        list: {
          code: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int smaller(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int marks[] = {72, 9, 100, 45};
`,
          look: 'c-list',
          note: '`qsort` wants a function that compares two numbers, so it comes first.',
        },
        copy: {
          code: prog`
    int *ranked = marks;
`,
          look: 'let b=a',
          means: 'shares',
          note: 'It points at the same array. For a copy, use `memcpy`.',
        },
        sort: {
          code: prog`
    qsort(ranked, 4, sizeof(int), smaller);
`,
          look: 'qsort',
          note: 'It has to be told how many there are, and how large each one is.',
        },
        first: {
          code: prog`
    printf("first %d\n", marks[0]);
`,
          look: 'printf',
          says: 'first 9',
          note: 'The array was sorted through its other name.',
        },
        middle: {
          code: prog`
    printf("middle %d\n", (ranked[1] + ranked[2]) / 2);
`,
          look: 'printf',
          says: 'middle 58',
          note: 'Two whole numbers give a whole number. Divide by `2.0` and print `%.1f`.',
        },
        name: {
          code: prog`
    printf("letters %zu\n", strlen("José"));
    return 0;
}
`,
          look: 'printf',
          says: 'letters 5',
          note: '`strlen` counts bytes, and é takes two.',
        },
      },
      out: 'first 9\nmiddle 58\nletters 5\n',
    },
  },
}
export default pack
