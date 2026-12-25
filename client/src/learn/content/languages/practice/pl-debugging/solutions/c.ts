import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  weeks: prog`
#include <stdio.h>

int main(void) {
    int steps, total = 0, days = 0;
    while (scanf("%d", &steps) == 1) {
        total += steps;
        days++;
        if (days == 7) {
            printf("%d\n", total);
            total = 0;
            days = 0;
        }
    }
    if (days > 0) {
        printf("%d\n", total);
    }
    return 0;
}
`,
  order: prog`
#include <stdbool.h>
#include <stdio.h>

bool in_order(const int *xs, int n) {
    bool ok = true;
    for (int i = 1; i < n; i++) {
        if (xs[i] < xs[i - 1]) {
            ok = false;
        }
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
  votes: prog`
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
            most = counts[i];
        }
    }
    printf("%s %d\n", names[best], counts[best]);
    return 0;
}
`,
  middle: prog`
#include <stdio.h>

int middle(int a, int b, int c) {
    if (a <= b && b <= c) return b;
    if (a <= c && c <= b) return c;
    if (b <= a && a <= c) return a;
    if (b <= c && c <= a) return c;
    if (c <= a && a <= b) return a;
    return b;
}

int main(void) {
    int a, b, c;
    if (scanf("%d %d %d", &a, &b, &c) != 3) return 1;
    printf("%d\n", middle(a, b, c));
    return 0;
}
`,
}
export default solutions
