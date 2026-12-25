import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  better: prog`
#include <stdio.h>

int main(void) {
    // This part reads n, the old marks and the new ones.
    int n, old[100], now[100];
    if (scanf("%d", &n) != 1 || n > 100) return 1;
    for (int i = 0; i < n; i++) if (scanf("%d", &old[i]) != 1) return 1;
    for (int i = 0; i < n; i++) if (scanf("%d", &now[i]) != 1) return 1;

    int count = 0, gained = 0;
    for (int i = 0; i < n; i++) {
        if (now[i] > old[i]) {
            count++;
            gained += now[i] - old[i];
        }
    }
    printf("%d %d\n", count, gained);
    return 0;
}
`,
  bicycle: prog`
#include <stdio.h>

int main(void) {
    // This part reads price and money, day by day. There are n days.
    int price;
    if (scanf("%d", &price) != 1) return 1;
    int money[100];
    int n = 0;
    while (n < 100 && scanf("%d", &money[n]) == 1) n++;

    int saved = 0, day = 0;
    for (int i = 0; i < n; i++) {
        saved += money[i];
        if (saved >= price) {
            day = i + 1;
            break;
        }
    }
    if (day > 0) printf("%d\n", day);
    else printf("not yet\n");
    return 0;
}
`,
  'short-name': prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads the line name.
    char name[200];
    if (fgets(name, sizeof name, stdin) == NULL) return 1;
    name[strcspn(name, "\n")] = '\0';      // the line end goes

    for (int i = 0; name[i] != '\0'; i++) {
        bool starts = i == 0 || name[i - 1] == ' ';
        if (starts && name[i] >= 'A' && name[i] <= 'Z') {
            printf("%c", name[i]);
        }
    }
    printf("\n");
    return 0;
}
`,
  'empty-shop': prog`
#include <stdio.h>
#include <stdlib.h>

struct visit { int in, out; };

int by_in(const void *a, const void *b) {
    return ((const struct visit *)a)->in - ((const struct visit *)b)->in;
}

int main(void) {
    // This part reads n and the visits.
    int n;
    struct visit visits[100];
    if (scanf("%d", &n) != 1 || n > 100) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%d %d", &visits[i].in, &visits[i].out) != 2) return 1;

    qsort(visits, n, sizeof visits[0], by_in);
    int empty = 0;
    int latest = visits[0].out;
    for (int i = 1; i < n; i++) {
        if (visits[i].in > latest) {
            empty += visits[i].in - latest;
        }
        if (visits[i].out > latest) {
            latest = visits[i].out;
        }
    }
    printf("%d\n", empty);
    return 0;
}
`,
}
export default solutions
