#include <stdio.h>
#include <limits.h>

#define MAXN 20005
#define LOG 15
int up[LOG][MAXN], mn[LOG][MAXN], depth[MAXN];   /* mn[b][v]: weakest bridge on the jump up[b][v] */

static int min2(int a, int b) { return a < b ? a : b; }

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int b = 0; b < LOG; b++) mn[b][1] = INT_MAX;
    up[0][1] = 1;
    for (int v = 2; v <= n; v++) {
        scanf("%d %d", &up[0][v], &mn[0][v]);
        depth[v] = depth[up[0][v]] + 1;
    }
    for (int b = 1; b < LOG; b++)
        for (int v = 1; v <= n; v++) {
            up[b][v] = up[b - 1][up[b - 1][v]];
            mn[b][v] = min2(mn[b - 1][v], mn[b - 1][up[b - 1][v]]);
        }
    while (q--) {
        int u, v, best = INT_MAX;
        scanf("%d %d", &u, &v);
        if (depth[u] < depth[v]) { int t = u; u = v; v = t; }
        for (int k = depth[u] - depth[v], b = 0; k; b++, k >>= 1)
            if (k & 1) { best = min2(best, mn[b][u]); u = up[b][u]; }
        if (u != v) {
            for (int b = LOG - 1; b >= 0; b--)
                if (up[b][u] != up[b][v]) {
                    best = min2(best, min2(mn[b][u], mn[b][v]));
                    u = up[b][u]; v = up[b][v];
                }
            best = min2(best, min2(mn[0][u], mn[0][v]));   /* the last two bridges */
        }
        printf("%d\n", best);
    }
    return 0;
}
