import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'c',
  starter: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;

    for (int i = 0; i < n; i++) {
        char item[20];
        int pieces, price;
        if (scanf("%19s %d %d", item, &pieces, &price) != 3) return 1;
        printf("%s %d %d\n", item, pieces, price);
    }
    return 0;
}
`,
  idioms: {
    sum: 'Work out `money` once per sale. The next steps need it too.',
    biggest: 'A text is copied with `strcpy`. A plain `=` does not copy it.',
    items: 'C has no map. For a few items, a list and a search do the same.',
    top: 'Insertion sort leaves equal ones in their order. `qsort` does not promise that.',
    seats: 'Count the free seats in a row, and go back to 0 at every `#`.',
    both: '`qsort` puts equal words side by side, so a repeated one is easy to skip.',
  },
  tasks: {
    seats: { starter: prog`
#include <stdio.h>

int main(void) {
    int rows, k;
    if (scanf("%d %d", &rows, &k) != 2) return 1;

    for (int r = 0; r < rows; r++) {
        char row[50];
        if (scanf("%49s", row) != 1) return 1;
        printf("%s\n", row);
    }
    printf("%d\n", k);
    return 0;
}
` },
    both: { starter: prog`
#include <stdio.h>
#include <string.h>

/* Reads the words of one line, and hands back how many there are. */
int read_words(char words[][20]) {
    int n = 0;
    char after = ' ';
    while (n < 50 && after != '\n' && scanf("%19s%c", words[n], &after) == 2) n++;
    return n;
}

int main(void) {
    char first[50][20], second[50][20];
    int n = read_words(first);
    int m = read_words(second);

    printf("%d %s, %d %s\n", n, first[0], m, second[0]);
    return 0;
}
` },
  },
  questions: {
    places: { code: 'int xs[] = {{=a}, {=b}, {=c}, {=d}};\nxs[1] = xs[2];\nprintf("%d\\n", xs[1] + xs[3]);' },
    fields: { code: 'char line[] = "{=s}";\nint pieces = 1;\nfor (int i = 0; line[i] != \'\\0\'; i++) {\n    if (line[i] == \',\') pieces++;\n}\nprintf("%d\\n", pieces);' },
    all: { code: 'int xs[] = {{=a}, {=b}, {=c}};\nint total = 0;\nfor (int i = 1; i < 3; i++) {\n    total += xs[i];\n}\nprintf("%d\\n", total);', line: 3, fix: 'for (int i = 0; i < 3; i++) {', why: 'The first number is at place 0. Starting at 1 leaves it out.' },
    column: { code: 'int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};\nint total = 0;\nfor (int r = 0; r < 2; r++) {\n    total += grid[r][{=c}];\n}\nprintf("%d\\n", total);' },
    letters: { code: 'char word[] = "{=w}";\nint count[26] = {0}, different = 0;\nfor (int i = 0; word[i] != \'\\0\'; i++) {\n    int k = word[i] - \'a\';\n    if (count[k] == 0) different++;\n    count[k]++;\n}\nprintf("%d %d\\n", count[\'{=x}\' - \'a\'], different);' },
    cheaper: { code: 'int prices[] = {{=a}, {=b}, {=c}};\nint total = 0;\nfor (int i = 0; i < 3; i++) {\n    if (prices[i] < 100) continue;\n    total += prices[i] - 10;\n}\nprintf("%d\\n", total);' },
    tea: { code: 'char *items[] = {"tea", "pen", "tea"};\nint pieces[] = {{=a}, {=b}, {=c}};\nint sold = 0;\nfor (int i = 0; i < 3; i++) {\n    if (strcmp(items[i], "tea") == 0) {\n        sold = pieces[i];\n    }\n}\nprintf("%d\\n", sold);', line: 6, fix: '        sold += pieces[i];', why: 'The second tea replaces the first one. The new pieces have to be added to the old.' },
    around: { code: 'char word[] = "{=w}";\nfor (int i = strlen(word) - 1; i >= 0; i--) {\n    printf("%c", word[i]);\n}\nprintf("\\n");' },
    marks: { top: 'int by_mark(const void *a, const void *b) {\n    return *(const int *)a - *(const int *)b;\n}', code: 'int marks[] = {{=a}, {=b}, {=c}};\nqsort(marks, 3, sizeof marks[0], by_mark);\nprintf("%d %d %d\\n", marks[0], marks[1], marks[2]);', line: 2, fix: '    return *(const int *)b - *(const int *)a;', why: '`a` minus `b` puts the smaller one first. Turned around, the larger one comes first.' },
    different: { code: 'int xs[] = {{=a}, {=b}, {=c}, {=d}, {=e}};\nbool seen[10] = {false};\nint count = 0;\nfor (int i = 0; i < 5; i++) {\n    if (!seen[xs[i]]) count++;\n    seen[xs[i]] = true;\n}\nprintf("%d\\n", count);' },
  },
}
export default pack
