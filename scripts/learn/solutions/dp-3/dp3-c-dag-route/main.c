#include <stdio.h>

#define N 100000
#define M 200000
int head[N], to[M], nxt[M], indeg[N], order[N], best[N], prv[N], path[N];

int main(void) {
    int n, m;
    scanf("%d %d", &n, &m);
    for (int i = 0; i < n; i++) { head[i] = -1; best[i] = -1; prv[i] = -1; }
    for (int e = 0; e < m; e++) {
        int a, b;
        scanf("%d %d", &a, &b);
        a--, b--;
        to[e] = b; nxt[e] = head[a]; head[a] = e;
        indeg[b]++;
    }
    int len = 0;
    for (int u = 0; u < n; u++) if (!indeg[u]) order[len++] = u;
    for (int i = 0; i < len; i++)
        for (int e = head[order[i]]; e != -1; e = nxt[e]) if (--indeg[to[e]] == 0) order[len++] = to[e];
    best[0] = 1;
    for (int i = 0; i < n; i++) {
        int u = order[i];
        if (best[u] < 0) continue;                    /* not reachable from city 1 */
        for (int e = head[u]; e != -1; e = nxt[e]) {
            int b = to[e];
            if (best[u] + 1 > best[b] || (best[u] + 1 == best[b] && u < prv[b])) { best[b] = best[u] + 1; prv[b] = u; }
        }
    }
    if (best[n - 1] < 0) { puts("IMPOSSIBLE"); return 0; }
    int k = best[n - 1];
    for (int x = n - 1, i = k; x != -1; x = prv[x]) path[--i] = x + 1;
    printf("%d\n", k);
    for (int i = 0; i < k; i++) printf(i ? " %d" : "%d", path[i]);
    printf("\n");
    return 0;
}
