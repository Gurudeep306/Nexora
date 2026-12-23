import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  sum: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

bool to_int(const char *text, int *n) {
    char *end;
    *n = (int)strtol(text, &end, 10);
    return end != text && *end == '\0';
}

int main(void) {
    int count, total = 0, bad = 0;
    if (scanf("%d", &count) != 1) return 1;
    for (int i = 0; i < count; i++) {
        char word[20];
        int n;
        if (scanf("%19s", word) != 1) return 1;
        if (to_int(word, &n)) {
            total += n;
        } else {
            bad++;
        }
    }
    printf("%d %d\n", total, bad);
    return 0;
}
`,
  order: prog`
#include <stdio.h>
#include <string.h>

int price(const char *item) {
    if (strcmp(item, "tea") == 0) return 20;
    if (strcmp(item, "milk") == 0) return 30;
    return -1;                  // not on the menu
}

int total(char items[][20], int n) {
    int result = 0;
    for (int i = 0; i < n; i++) {
        int p = price(items[i]);
        if (p < 0) return -1;
        result += p;
    }
    return result;
}

int main(void) {
    int n;
    char items[50][20];
    if (scanf("%d", &n) != 1 || n > 50) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%19s", items[i]) != 1) return 1;
    int t = total(items, n);
    if (t < 0) puts("no bill");
    else printf("%d\n", t);
    return 0;
}
`,
  withdraw: prog`
#include <stdbool.h>
#include <stdio.h>

int balance = 100;

bool take(int n) {
    if (n <= 0 || n > balance) return false;
    balance -= n;
    return true;
}

int main(void) {
    int count, n;
    if (scanf("%d", &count) != 1) return 1;
    while (scanf("%d", &n) == 1) {
        if (take(n)) printf("%d\n", balance);
        else puts("refused");
    }
    return 0;
}
`,
  average: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

bool to_int(const char *text, int *n) {
    char *end;
    *n = (int)strtol(text, &end, 10);
    return end != text && *end == '\0';
}

int main(void) {
    int words, total = 0, count = 0, skipped = 0;
    if (scanf("%d", &words) != 1) return 1;
    for (int i = 0; i < words; i++) {
        char word[20];
        int n;
        if (scanf("%19s", word) != 1) return 1;
        if (to_int(word, &n)) {
            total += n;
            count++;
        } else {
            skipped++;
        }
    }
    if (count == 0) puts("no marks");
    else printf("%d %d\n", total / count, skipped);
    return 0;
}
`,
}
export default solutions
