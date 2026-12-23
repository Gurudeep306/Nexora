#include <stdio.h>

static long long g[300][300];

int main(void) {
    int r, c, q;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) scanf("%lld", &g[i][j]);
    scanf("%d", &q);
    while (q--) {
        long long x; scanf("%lld", &x);
        int i = 0, j = c - 1, found = 0;                 /* top-right corner */
        while (i < r && j >= 0) {
            if (g[i][j] == x) { found = 1; break; }
            if (g[i][j] > x) j--;                        /* this column is too big from here down */
            else i++;                                    /* this row is too small from here left */
        }
        puts(found ? "YES" : "NO");
    }
    return 0;
}
