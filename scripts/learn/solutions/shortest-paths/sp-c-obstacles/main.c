#include <stdio.h>
#include <stdlib.h>

static char g[105][105];

int main(void) {
    int r, c, k;
    if (scanf("%d %d %d", &r, &c, &k) != 3) return 0;
    for (int y = 0; y < r; y++) scanf("%104s", g[y]);
    int n = r * c, *best = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) best[i] = -1; /* most blasts left on arrival so far */
    /* each cell is accepted at most min(k, n) + 1 times */
    long long cap = (long long)n * ((k < n ? k : n) + 1) + 1;
    int *qc = malloc(sizeof(int) * cap), *ql = malloc(sizeof(int) * cap), *qs = malloc(sizeof(int) * cap);
    long long head = 0, tail = 0;
    best[0] = k;
    qc[tail] = 0; ql[tail] = k; qs[tail++] = 0;
    int dy[] = {1, -1, 0, 0}, dx[] = {0, 0, 1, -1};
    while (head < tail) {
        int cell = qc[head], left = ql[head], steps = qs[head++];
        if (cell == n - 1) { printf("%d\n", steps); return 0; }
        int y = cell / c, x = cell % c;
        for (int t = 0; t < 4; t++) {
            int ny = y + dy[t], nx = x + dx[t];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
            int nl = left - (g[ny][nx] == '1'), j = ny * c + nx;
            if (nl >= 0 && nl > best[j]) { /* only an arrival with more blasts left is worth keeping */
                best[j] = nl;
                qc[tail] = j; ql[tail] = nl; qs[tail++] = steps + 1;
            }
        }
    }
    printf("-1\n");
    return 0;
}
