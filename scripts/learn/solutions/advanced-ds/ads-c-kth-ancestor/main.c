#include <stdio.h>
#include <stdlib.h>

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
        int v, k;
        scanf("%d %d", &v, &k);
        if (k > depth[v]) { puts("-1"); continue; }
        for (int b = 0; k; b++, k >>= 1)
            if (k & 1) v = up[b][v];
        printf("%d\n", v);
    }
    return 0;
}
