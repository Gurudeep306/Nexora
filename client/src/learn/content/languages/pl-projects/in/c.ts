import type { LangPack } from '../../pack'
import { prog } from '../../prog'
import done from '../solutions/c'

/* The three projects in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-proj-ledger': prog`
int amounts[MOST];
int count = 0;           // @start
while (scanf("%d", &n) == 1) {
  if (n == 0) {
    if (count > 0)
      count--;           // @undo
  } else if (n < 1) {
    printf("refused\n"); // @refuse
  } else {
    amounts[count++] = n; // @keep
  }
}
printf("%d\n",           // @total
  total(amounts, count)); // @total
`,
    'pl-proj-report': prog`
int size = 0;            // @start
for (int i = 0; i < count; i++) {
  int at = find(groups, size, // @add
    names[i]);           // @add
  if (at == size)        // @add
    strcpy(groups[size++], // @add
      names[i]);         // @add
  sums[at] += amounts[i]; // @add
}

for (int i = 0; i < size; i++) {
  int best = largest(sums, // @sort
    size);               // @sort
  printf("%s %d\n",      // @print
    groups[best], sums[best]); // @print
  sums[best] = 0;
}
`,
    'pl-proj-clean': prog`
int clean(char *w) {
  int kept = 0;
  for (int i = 0; w[i]; i++) {
    unsigned char c = w[i];
    if (isalpha(c))
      w[kept++] = tolower(c);
  }
  w[kept] = '\0';
  return kept;
}

char *w = strtok(text, " "); // @split
while (w != NULL) {
  if (clean(w) > 0) {        // @empty
    int at = find(all, size, w);
    if (at == size)          // @old
      strcpy(all[size++], w); // @new
  }
  w = strtok(NULL, " ");     // @split
}
printf("%d\n", size);        // @print
`,
    'pl-proj-index': prog`
int counts[MOST] = {0};     // @start
int on[MOST][MOST];         // @start
while (fgets(line, 200, stdin)) {
  number++;
  while (next_word(line, w)) {
    int at = find(all, size, w);
    counts[at]++;           // @count
    int n = on_count[at];
    if (n == 0 ||
        on[at][n - 1] != number)
      on[at][on_count[at]++]
        = number;           // @line
  }
}
int top = largest(counts, size); // @done
print_lines(all[top], on[top]); // @print
`,
    'pl-proj-walk': prog`
int r = 0, c = 0;            // @start
char *moves = "{=moves}";
for (int i = 0; moves[i]; i++) {
  int way = strchr(WAYS, moves[i])
    - WAYS;
  if (!can_enter(r + DOWN[way], // @stay
        c + RIGHT[way]))
    continue;                // @stay
  r += DOWN[way];            // @go,coin
  c += RIGHT[way];           // @go,coin
  if (grid[r][c] == 'o') {
    coins++;                 // @coin
    grid[r][c] = '.';        // @coin
  }
}
printf("at %d %d\n",         // @print
  r + 1, c + 1);             // @print
`,
    'pl-proj-lamp': prog`
int oil = {=oil};           // @start
for (int i = 0; moves[i]; i++) {
  if (!can_enter(moves[i]))
    continue;             // @shut
  steps++;                // @go
  if (here == 'k')
    has_key = true;       // @key
  if (here == 'D')
    grid[r][c] = '.';     // @open
  if (here == 'X') {
    end = "out";          // @out
    break;
  }
  if (steps == oil) {
    end = "dark";         // @dark
    break;
  }
}
`,
  },
  syntax: {
    commands: [
      'while (',
      ['scanf', 'reads the next piece of input'],
      '("',
      ['%9s', 'one word, at most 9 letters'],
      '", command) ',
      ['== 1', 'stops when nothing could be read'],
      ') {\n    if (',
      ['strcmp(command, "undo") == 0', 'true when the two texts are equal'],
      ') { … }\n}',
    ],
    add: [
      'int at = ',
      ['find(groups, size, name)', 'the place of the name, or size if it is new'],
      ';\nif (',
      ['at == size', 'a new category'],
      ') strcpy(groups[size++], name);\n',
      ['sums[at] += amount', 'adds to the sum at that place'],
      ';',
    ],
    clean: [
      'if (',
      ['isalpha(c)', 'is it a letter?'],
      ') {\n    word[',
      ['kept++', 'the next free place'],
      '] = ',
      ['tolower(c)', 'the letter in small'],
      ';\n}\nword[kept] = ',
      ['\'\\0\'', 'marks the new end of the text'],
      ';',
    ],
    step: [
      'const char WAYS[] = ',
      ['"nesw"', 'the letters, in a fixed order'],
      ';\nconst int ',
      ['DOWN[]', 'one table instead of four ifs'],
      ' = {-1, 0, 1, 0};\nconst int RIGHT[] = {0, 1, 0, -1};\n\nint way = ',
      ['strchr(WAYS, move) - WAYS', 'the place of the letter: 0 to 3'],
      ';',
    ],
  },
  bridge: {
    commands: {
      code: prog`
while (scanf("%9s", command) == 1) {
    if (strcmp(command, "undo") == 0) count--;
}
`,
      rows: {
        until: {
          code: 'while (scanf("%9s", command) == 1)',
          look: 'c-scanf',
          note: '`scanf` hands back how many things it could read.',
        },
        last: {
          code: 'count--',
          look: 'c-count',
          means: 'count',
          note: 'The number stays in the array. It just no longer counts. Check for 0 first.',
        },
      },
    },
    sums: {
      code: prog`
int at = find(names, size, name);
sums[at] += n;
int best = largest(sums, size);
`,
      rows: {
        add: {
          code: 'sums[find(names, size, name)] += n',
          look: 'c-find',
          note: 'C has no map. You look the name up yourself.',
        },
        rank: {
          code: 'largest(sums, size)',
          look: 'c-largest',
          note: 'For long lists there is `qsort`. It may swap equal items.',
        },
      },
    },
    clean: {
      code: prog`
letter = isalpha(c);
word = strtok(line, " ");
`,
      rows: {
        letters: { code: 'isalpha(c)', look: 'isalpha()' },
        split: {
          code: 'strtok(line, " ")',
          look: 'strtok',
          note: 'One word per call, and it writes into the line. Runs of spaces are one gap.',
        },
      },
    },
    index: {
      code: prog`
if (find(ignored, size, word) == size) {
    printf("%d ", length);
    for (int i = 0; i < n; i++) printf("#");
}
`,
      rows: {
        has: { code: 'find(ignored, size, word) < size', look: 'c-find-in', note: 'Your own `find` again.' },
        row: { code: 'for (int i = 0; i < n; i++) printf("#")', look: 'c-loop' },
      },
    },
    map: {
      code: prog`
place = grid[r][c];
row[c] = '.';
`,
      rows: {
        cell: { code: 'grid[r][c]', look: '[][]' },
        change: {
          code: "row[c] = '.'",
          look: '[]=',
          note: 'Only in an array. A text such as `char *row = "@."` must not be written to.',
        },
      },
    },
    end: {
      code: prog`
bool has_key = false;
printf("%s, steps %d\n", end, steps);
`,
      rows: {
        yes: { code: 'bool has_key = false', look: 'false', note: 'Needs `<stdbool.h>` before C23.' },
        say: { code: 'printf("%s, steps %d\\n", end, steps)', look: 'percent' },
      },
    },
  },
  labs: {
    replay: {
      code: prog`
#include <stdio.h>

int main(void) {
    int expenses[10] = {120, 40};
    int count = 2;
    count--;
    expenses[count++] = 5;
    int total = 0;
    for (int i = 0; i < count; i++) total += expenses[i];
    printf("total %d\n", total);
    return 0;
}
`,
      out: 'total 125\n',
    },
    equal: {
      code: prog`
#include <stdio.h>

int main(void) {
    const char *names[] = {"tea", "bus", "pen"};
    int sums[] = {50, 90, 50};
    for (int line = 0; line < 3; line++) {
        int best = 0;
        for (int i = 1; i < 3; i++) {
            if (sums[i] > sums[best]) best = i;
        }
        printf("%s ", names[best]);
        sums[best] = 0;
    }
    printf("\n");
    return 0;
}
`,
      out: 'bus tea pen \n',
    },
    pieces: {
      code: prog`
#include <stdio.h>

int main(void) {
    char text[] = "a  b";
    int pieces = 1;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] == ' ') pieces++;
    }
    printf("%d\n", pieces);
    return 0;
}
`,
      out: '3\n',
    },
    two: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *words[] = {"sea", "the", "big"};
    int counts[] = {2, 3, 2};
    for (int line = 0; line < 2; line++) {
        int best = 0;
        for (int i = 1; i < 3; i++) {
            int more = counts[i] - counts[best];
            if (more > 0 || (more == 0 && strcmp(words[i], words[best]) < 0)) best = i;
        }
        printf("%s ", words[best]);
        counts[best] = 0;
    }
    printf("\n");
    return 0;
}
`,
      out: 'the big \n',
    },
    bump: {
      code: prog`
#include <stdio.h>

int main(void) {
    char row[] = "@..#.";
    int c = 0;
    for (int i = 0; i < 5; i++) {
        if (row[c + 1] != '\0' && row[c + 1] != '#') c++;
    }
    printf("%d\n", c + 1);
    return 0;
}
`,
      out: '3\n',
    },
    drop: {
      code: prog`
#include <stdio.h>

int main(void) {
    int oil = 2;
    int exit_at = 2;
    for (int step = 1; step <= 5; step++) {
        if (step == exit_at) {
            printf("out\n");
            break;
        }
        if (step == oil) {
            printf("dark\n");
            break;
        }
    }
    return 0;
}
`,
      out: 'out\n',
    },
  },
  breaks: {
    left: {
      code: prog`
#include <stdio.h>
#include <string.h>

int find(char names[][20], int count, const char *name) {
    int i = 0;
    while (i < count && strcmp(names[i], name) != 0) i++;
    return i;
}

int main(void) {
    char limited[10][20] = {"food"};
    int limits[10] = {200};
    char names[2][20] = {"food", "bus"};
    int sums[2] = {120, 40};
    for (int i = 0; i < 2; i++) {
        int at = find(limited, 1, names[i]);
        printf("%s has %d left\n", names[i], limits[at] - sums[i]);
    }
    return 0;
}
`,
      kind: 'wrong',
      line: 17,
      shows: 'food has 80 left\nbus has -40 left\n',
      why: 'bus is not in the list of limits, so `find` hands back 1, a place nobody filled. The 0 there is no limit. Compare `at` with the count first.',
      fix: prog`
#include <stdio.h>
#include <string.h>

int find(char names[][20], int count, const char *name) {
    int i = 0;
    while (i < count && strcmp(names[i], name) != 0) i++;
    return i;
}

int main(void) {
    char limited[10][20] = {"food"};
    int limits[10] = {200};
    char names[2][20] = {"food", "bus"};
    int sums[2] = {120, 40};
    for (int i = 0; i < 2; i++) {
        int at = find(limited, 1, names[i]);
        if (at < 1) printf("%s has %d left\n", names[i], limits[at] - sums[i]);
    }
    return 0;
}
`,
      out: 'food has 80 left\n',
    },
    edge: {
      code: prog`
#include <stdio.h>

int main(void) {
    char row[10] = "@.";
    int c = 0;
    for (int i = 0; i < 3; i++) {
        if (row[c + 1] != '#') c++;
    }
    printf("at %d\n", c + 1);
    return 0;
}
`,
      kind: 'wrong',
      line: 7,
      shows: 'at 4\n',
      why: 'Behind the last place stands `\'\\0\'`, the end of the text. That is not a wall, so you walk off the map. Ask for the end first.',
      fix: prog`
#include <stdio.h>

int main(void) {
    char row[10] = "@.";
    int c = 0;
    for (int i = 0; i < 3; i++) {
        if (row[c + 1] != '\0' && row[c + 1] != '#') c++;
    }
    printf("at %d\n", c + 1);
    return 0;
}
`,
      out: 'at 2\n',
    },
  },
  arrange: {
    kinds: {
      before: prog`
#include <stdio.h>

int main(void) {
    int numbers[] = {5, 4, 0, 7, -3};
    int kept[10];
`,
      lines: [
        '    int count = 0;',
        '    for (int i = 0; i < 5; i++) {',
        '        if (numbers[i] == 0) {',
        '            {{count--|count = 0}};',
        '        } else if (numbers[i] {{<|>}} 0) {',
        '            printf("refused %d\\n", numbers[i]);',
        '        } else {',
        '            kept[count++] = numbers[i];',
        '        }',
        '    }',
        '    int sum = 0;',
        '    for (int i = 0; i < {{count|1 - count}}; i++) sum += kept[i];',
        '    printf("%d\\n", sum);',
      ],
      after: prog`
    return 0;
}
`,
      out: 'refused -3\n12\n',
      free: [[8, 9]],
    },
    best: {
      before: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *words[] = {"sea", "big", "bag", "the"};
    int counts[] = {2, 3, 3, 1};
`,
      lines: [
        '    int best = 0;',
        '    for (int i = 0; i < 4; i++) {',
        '        int more = counts[i] - counts[best];',
        '        if (more {{>|<}} 0 || (more == 0 && strcmp(words[i], words[best]) {{<|>}} 0)) {',
        '            best = i;',
        '        }',
        '    }',
        '    printf("%s\\n", words[{{best|0}}]);',
      ],
      after: prog`
    return 0;
}
`,
      out: 'bag\n',
      free: [[5, 6]],
    },
  },
  makes: {
    total: {
      starter: prog`
#include <stdio.h>

int main(void) {
    char command[10];
    char name[20];
    int amount;
    while (scanf("%9s %19s %d", command, name, &amount) == 3) {
        // command is "add", name is "food", amount is 120
    }
    printf("total %d\n", 0);
    return 0;
}
`,
      idiom: '`const int amounts[]` promises that the function only reads the array.',
    },
    refuse: { starter: done.total, idiom: '`continue` early, so the good case is not indented.' },
    undo: { starter: done.refuse, idiom: 'An array and a count make a stack: `count--` is all that `undo` needs.' },
    groups: { starter: done.undo, idiom: '`= {0}` fills a whole array with zeros.' },
    order: { starter: done.groups, idiom: '`>` and not `>=`: of equal sums, the first one found stays the best.' },
    limits: { starter: done.order, idiom: 'A `struct` with a name and a limit would keep the two together.' },
    count: {
      starter: prog`
#include <stdio.h>

int main(void) {
    char line[200];
    int lines = 0;
    while (fgets(line, sizeof line, stdin)) {
        lines++;
    }

    printf("lines %d\n", lines);
    return 0;
}
`,
      idiom: '`fgets` with `sizeof line` can never write past the end.',
    },
    clean: { starter: done.count, idiom: '`isalpha` wants an `unsigned char`: other values are not allowed.' },
    top: { starter: done.clean, idiom: '`strcmp` below 0 means: the first text comes first.' },
    ignore: { starter: done.top, idiom: '`const char *` for texts you only read.' },
    where: { starter: done.ignore, idiom: 'Compare with the last number only: line numbers never go down.' },
    lengths: { starter: done.where, idiom: 'When keys are small numbers, an array does the job of a map.' },
    place: {
      starter: prog`
#include <stdio.h>

#define SIDE 40

int main(void) {
    int rows;
    char grid[SIDE][SIDE];
    scanf("%d", &rows);
    for (int i = 0; i < rows; i++) scanf("%39s", grid[i]);
    printf("at %d %d\n", rows, 1);
    return 0;
}
`,
      idiom: '`strchr` gives the address of the letter. Minus the start of the text, that is its place.',
    },
    walk: { starter: done.place, idiom: 'Two small arrays replace four `if`s.' },
    coins: { starter: done.walk, idiom: "`grid[r][c] = '.'` works, because the rows are arrays you own." },
    door: { starter: done.coins, idiom: '`bool` comes from `<stdbool.h>`; in C23 it is built in.' },
    lamp: { starter: done.door, idiom: '`break` leaves the nearest loop, and only that one.' },
    draw: { starter: done.lamp, idiom: '`puts(grid[i])` prints a row and ends the line.' },
  },
  reviews: {
    tracker: {
      names: {
        before: prog`
int total(const int a[], int n) {
    int x = 0;
    for (int i = 0; i < n; i++) x += a[i];
    return x;
}
`,
        after: prog`
int total(const int amounts[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) sum += amounts[i];
    return sum;
}
`,
      },
      once: {
        before: prog`
        int at = find(limited, limit_count, groups[best]);
        if (at < limit_count && sums[best] > limits[at]) {
            printf("%s %d over by %d\n", groups[best], sums[best], sums[best] - limits[at]);
        } else {
            printf("%s %d\n", groups[best], sums[best]);
        }
`,
        after: prog`
        printf("%s %d", groups[best], sums[best]);
        int at = find(limited, limit_count, groups[best]);
        if (at < limit_count && sums[best] > limits[at]) {
            printf(" over by %d", sums[best] - limits[at]);
        }
        printf("\n");
`,
      },
    },
    counter: {
      number: {
        before: prog`
    for (int n = 0; n < 3 && n < size; n++) {
`,
        after: prog`
    for (int n = 0; n < TOP && n < size; n++) {
`,
      },
      job: {
        before: prog`
            int length = 0;
            for (int i = 0; word[i] != '\0'; i++) {
                if (isalpha((unsigned char)word[i])) word[length++] = (char)tolower((unsigned char)word[i]);
            }
            word[length] = '\0';
`,
        after: prog`
            int length = clean(word);
`,
      },
    },
    game: {
      table: {
        before: prog`
        int down = 0;
        int right = 0;
        if (moves[i] == 'n') down = -1;
        else if (moves[i] == 'e') right = 1;
        else if (moves[i] == 's') down = 1;
        else right = -1;
`,
        after: prog`
        int way = (int)(strchr(DIRECTIONS, moves[i]) - DIRECTIONS);
        int down = DOWN[way];
        int right = RIGHT[way];
`,
      },
      question: {
        before: prog`
        if (r + down < 0 || r + down == rows || c + right < 0 || grid[r + down][c + right] == '\0' || grid[r + down][c + right] == '#' || (grid[r + down][c + right] == 'D' && !has_key)) continue;
`,
        after: prog`
        if (!can_enter(grid, rows, r + down, c + right, has_key)) continue;
`,
      },
    },
  },
}
export default pack
