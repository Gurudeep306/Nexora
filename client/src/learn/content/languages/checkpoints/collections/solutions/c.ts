import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const END = '    return 0;\n}\n'
const sum = prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;

    int total = 0;
    for (int i = 0; i < n; i++) {
        char item[20];
        int pieces, price;
        if (scanf("%19s %d %d", item, &pieces, &price) != 3) return 1;
        int money = pieces * price;
        total += money;
    }
    printf("%d sales, %d rupees\n", n, total);
    return 0;
}
`
const biggest = swap(
  sum,
  ['#include <stdio.h>\n', '#include <stdio.h>\n#include <string.h>\n'],
  ['    int total = 0;\n', '    int total = 0, best = 0;\n    char best_item[20] = "";\n'],
  ['        total += money;\n', `        total += money;
        if (money > best) {
            best = money;
            strcpy(best_item, item);
        }
`],
  [END, String.raw`    printf("Biggest: %s, %d\n", best_item, best);
` + END],
)
const items = swap(
  biggest,
  ['int main(void) {\n', `struct sold { char name[20]; int money; };

int main(void) {
`],
  ['best_item[20] = "";\n', 'best_item[20] = "";\n    struct sold sold[50];\n    int size = 0;\n'],
  ['            strcpy(best_item, item);\n        }\n', `            strcpy(best_item, item);
        }

        int at = 0;
        while (at < size && strcmp(sold[at].name, item) != 0) at++;
        if (at == size) {
            strcpy(sold[at].name, item);
            sold[at].money = 0;
            size++;
        }
        sold[at].money += money;
`],
  [END, String.raw`    for (int i = 0; i < size; i++) {
        printf("%s %d\n", sold[i].name, sold[i].money);
    }
` + END],
)
const top = swap(items, [END, String.raw`
    for (int i = 1; i < size; i++) {
        struct sold one = sold[i];
        int at = i;
        while (at > 0 && sold[at - 1].money < one.money) {
            sold[at] = sold[at - 1];
            at--;
        }
        sold[at] = one;
    }
    for (int i = 0; i < size && i < 3; i++) {
        printf("%d. %s %d\n", i + 1, sold[i].name, sold[i].money);
    }
` + END])

const solutions: PackSolutions = {
  sum,
  biggest,
  items,
  top,
  seats: prog`
#include <stdio.h>

int main(void) {
    int rows, k;
    if (scanf("%d %d", &rows, &k) != 2) return 1;

    for (int r = 1; r <= rows; r++) {
        char row[50];
        if (scanf("%49s", row) != 1) return 1;
        int free = 0;
        for (int i = 0; row[i] != '\0'; i++) {
            if (row[i] == '.') free++;
            else free = 0;
            if (free == k) {
                printf("%d\n", r);
                return 0;
            }
        }
    }
    printf("none\n");
    return 0;
}
`,
  both: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Reads the words of one line, and hands back how many there are. */
int read_words(char words[][20]) {
    int n = 0;
    char after = ' ';
    while (n < 50 && after != '\n' && scanf("%19s%c", words[n], &after) == 2) n++;
    return n;
}

int by_name(const void *a, const void *b) { return strcmp(a, b); }

bool has(char words[][20], int n, const char *word) {
    for (int i = 0; i < n; i++) {
        if (strcmp(words[i], word) == 0) return true;
    }
    return false;
}

int main(void) {
    char first[50][20], second[50][20];
    int n = read_words(first);
    int m = read_words(second);

    qsort(first, n, sizeof first[0], by_name);
    for (int i = 0; i < n; i++) {
        if (i > 0 && strcmp(first[i], first[i - 1]) == 0) continue;
        if (has(second, m, first[i])) printf("%s\n", first[i]);
    }
    return 0;
}
`,
}
export default solutions
