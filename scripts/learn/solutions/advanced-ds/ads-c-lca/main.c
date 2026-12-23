#include <stdio.h>

#define MAXN 30005
#define LOG 16
int up[LOG][MAXN], depth[MAXN];

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    up[0][1] = 1;                                   /* the root points to itself */
    for (int v = 2; v <= n; v++) {
        scanf("%d", &up[0][v]);
        depth[v] = depth[up[0][v]] + 1;
    }
    for (int b = 1; b < LOG; b++)
        for (int v = 1; v <= n; v++) up[b][v] = up[b - 1][up[b - 1][v]];
    while (q--) {
        int u, v;
        scanf("%d %d", &u, &v);
        if (depth[u] < depth[v]) { int t = u; u = v; v = t; }
        for (int k = depth[u] - depth[v], b = 0; k; b++, k >>= 1)   /* level the depths */
            if (k & 1) u = up[b][u];
        if (u != v) {
            for (int b = LOG - 1; b >= 0; b--)                       /* biggest jumps first */
                if (up[b][u] != up[b][v]) { u = up[b][u]; v = up[b][v]; }
            u = up[0][u];
        }
        printf("%d\n", u);
    }
    return 0;
}
