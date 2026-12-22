#include <stdio.h>

static int n, cells, taken[10][10];                 /* 1-based with an empty border */

static int safe(int r, int c) {
    for (int dr = -1; dr <= 1; dr++)
        for (int dc = -1; dc <= 1; dc++)
            if (taken[r + dr][c + dc]) return 0;
    return 1;
}

static long long go(int idx, int left) {
    if (left == 0) return 1;
    long long total = 0;
    for (int i = idx; cells - i >= left; i++) {      /* enough cells must remain */
        int r = i / n + 1, c = i % n + 1;
        if (!safe(r, c)) continue;
        taken[r][c] = 1;
        total += go(i + 1, left - 1);
        taken[r][c] = 0;
    }
    return total;
}

int main(void) {
    int k;
    scanf("%d %d", &n, &k);
    cells = n * n;
    printf("%lld\n", go(0, k));
    return 0;
}
