import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    weeks: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int steps, total = 0, days = 0;
    while (scanf("%d", &steps) == 1) {
        total += steps;
        days++;
        if (days == 7) {
            printf("%d\n", total);
            days = 0;
        }
    }
    if (days > 0) {
        printf("%d\n", total);
    }
    return 0;
}
`,
      idiom: 'In gdb, `break 9` stops at the line that prints, so only at the end of a week.',
    },
    order: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

bool in_order(const int *xs, int n) {
    bool ok = true;
    for (int i = 1; i < n; i++) {
        ok = xs[i] >= xs[i - 1];
    }
    return ok;
}

int main(void) {
    int row[100];
    int n = 0;
    while (n < 100 && scanf("%d", &row[n]) == 1) n++;
    printf("%s\n", in_order(row, n) ? "yes" : "no");
    return 0;
}
`,
      idiom: '`return false;` right inside the loop does it too, and needs no `ok`.',
    },
    votes: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char names[50][20];
    int counts[50] = {0};
    int n = 0;
    char vote[20];
    while (scanf("%19s", vote) == 1) {
        int i = 0;
        while (i < n && strcmp(names[i], vote) != 0) i++;
        if (i == n) {
            strcpy(names[n], vote);
            n++;
        }
        counts[i]++;
    }

    int best = 0;    // the place of the winner
    int most = 0;
    for (int i = 0; i < n; i++) {
        if (counts[i] > most) {
            best = i;
        }
    }
    printf("%s %d\n", names[best], counts[best]);
    return 0;
}
`,
      idiom: "With `counts[i] > counts[best]` you don't need `most` at all: one thing less that can be forgotten.",
    },
    middle: {
      starter: prog`
#include <stdio.h>

int middle(int a, int b, int c) {
    if (a <= b && b <= c) return b;
    if (a <= c && c <= b) return c;
    if (b <= a && a <= c) return a;
    if (b <= c && c <= a) return b;
    if (c <= a && a <= b) return a;
    return c;
}

int main(void) {
    int a, b, c;
    if (scanf("%d %d %d", &a, &b, &c) != 3) return 1;
    printf("%d\n", middle(a, b, c));
    return 0;
}
`,
      idiom: 'Fewer branches, fewer places for a mistake: sort the three numbers and take the second.',
    },
  },
}
export default pack
