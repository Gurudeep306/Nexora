#include <stdio.h>

#define N 100000
#define M 200000
int head[N], to[M], nxt[M], indeg[N], order[N];
long long wt[M], best[N];

int main(void) {
    int n, m;
    scanf("%d %d", &n, &m);
    for (int i = 0; i < n; i++) head[i] = -1;
    for (int e = 0; e < m; e++) {
        int a, b;
        scanf("%d %d %lld", &a, &b, &wt[e]);
        a--, b--;
        to[e] = b; nxt[e] = head[a]; head[a] = e;
        indeg[b]++;
    }
    int len = 0;                                      /* Kahn: tasks with no rule left into them */
    for (int u = 0; u < n; u++) if (!indeg[u]) order[len++] = u;
    for (int i = 0; i < len; i++)
        for (int e = head[order[i]]; e != -1; e = nxt[e]) if (--indeg[to[e]] == 0) order[len++] = to[e];
    long long ans = 0;
    for (int i = 0; i < n; i++) {
        int u = order[i];
        if (best[u] > ans) ans = best[u];
        for (int e = head[u]; e != -1; e = nxt[e])
            if (best[u] + wt[e] > best[to[e]]) best[to[e]] = best[u] + wt[e];
    }
    printf("%lld\n", ans);
    return 0;
}
