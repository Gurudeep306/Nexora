import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    better: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads n, the old marks and the new ones.
    int n, old[100], now[100];
    if (scanf("%d", &n) != 1 || n > 100) return 1;
    for (int i = 0; i < n; i++) if (scanf("%d", &old[i]) != 1) return 1;
    for (int i = 0; i < n; i++) if (scanf("%d", &now[i]) != 1) return 1;

    int count = 0, gained = 0;
    // your code here
    printf("%d %d\n", count, gained);
    return 0;
}
`,
      idiom: 'Two arrays, one `i`: that is how C walks side by side.',
    },
    bicycle: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads price and money, day by day. There are n days.
    int price;
    if (scanf("%d", &price) != 1) return 1;
    int money[100];
    int n = 0;
    while (n < 100 && scanf("%d", &money[n]) == 1) n++;

    int day = 0;    // your code here
    if (day > 0) printf("%d\n", day);
    else printf("not yet\n");
    return 0;
}
`,
      idiom: '`break` ends the walk at the answer. In a function of its own, `return i + 1;` would do it.',
    },
    'short-name': {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads the line name.
    char name[200];
    if (fgets(name, sizeof name, stdin) == NULL) return 1;
    name[strcspn(name, "\n")] = '\0';      // the line end goes

    printf("%s\n", name);    // your code here
    return 0;
}
`,
      idiom: '`isupper(name[i])` from `<ctype.h>` asks the same as the two comparisons.',
    },
    'empty-shop': {
      starter: prog`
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

    int empty = 0;    // your code here
    printf("%d\n", empty);
    return 0;
}
`,
      idiom: '`qsort` moves whole pairs, so a visit never loses its end.',
    },
  },
}
export default pack
