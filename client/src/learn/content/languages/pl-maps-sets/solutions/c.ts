import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { FIND, main, STR } from '../in/c'

const solutions: PackSolutions = {
  'phone-book': main(
    prog`
    char names[100][20];
    int numbers[100];
    int n, size = 0;
    if (scanf("%d", &n) != 1) return 1;
    char name[20];
    for (int k = 0; k < n; k++) {
        int number;
        if (scanf("%19s %d", name, &number) != 2) return 1;
        int i = find(size, names, name);
        if (i == -1) {
            i = size++;
            strcpy(names[i], name);
        }
        numbers[i] = number;
    }
    if (scanf("%19s", name) != 1) return 1;
    int i = find(size, names, name);
    if (i == -1) {
        printf("none\n");
    } else {
        printf("%d\n", numbers[i]);
    }
`,
    STR,
    FIND,
  ),
  'no-repeats': main(
    prog`
    bool seen[100] = {false};
    int x;
    while (scanf("%d", &x) == 1) {
        if (!seen[x]) {
            printf("%d\n", x);
        }
        seen[x] = true;
    }
`,
    '#include <stdbool.h>\n',
  ),
  anagram: main(prog`
    char a[50], b[50];
    if (scanf("%49s %49s", a, b) != 2) return 1;
    int count[26] = {0};
    for (int i = 0; a[i] != '\0'; i++) count[a[i] - 'a']++;
    for (int i = 0; b[i] != '\0'; i++) count[b[i] - 'a']--;
    int same = 1;
    for (int k = 0; k < 26; k++) {
        if (count[k] != 0) same = 0;
    }
    printf("%s\n", same ? "yes" : "no");
`),
  'word-count': main(
    prog`
    char words[100][20];
    int n = 0;
    while (n < 100 && scanf("%19s", words[n]) == 1) n++;
    qsort(words, (size_t)n, sizeof words[0], by_text);
    int count = 0;
    for (int i = 0; i < n; i++) {
        count++;
        if (i == n - 1 || strcmp(words[i], words[i + 1]) != 0) {
            printf("%s %d\n", words[i], count);    // the last of its kind
            count = 0;
        }
    }
`,
    '#include <stdlib.h>\n#include <string.h>\n',
    'int by_text(const void *a, const void *b) {\n    return strcmp(a, b);\n}\n\n',
  ),
  walk: main(
    prog`
    char moves[51];
    if (scanf("%50s", moves) != 1) return 1;
    static bool seen[101][101];      // the start is in the middle
    int x = 50, y = 50, size = 1;
    seen[x][y] = true;
    for (int i = 0; moves[i] != '\0'; i++) {
        if (moves[i] == 'L') x--;
        else if (moves[i] == 'R') x++;
        else if (moves[i] == 'U') y++;
        else y--;
        if (!seen[x][y]) size++;
        seen[x][y] = true;
    }
    printf("%d\n", size);
`,
    '#include <stdbool.h>\n',
  ),
}
export default solutions
