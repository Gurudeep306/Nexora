#include <stdio.h>

#define N 100000
#define M 200000
#define MOD 1000000007
int head[N], to[M], nxt[M], indeg[N], order[N], ways[N];

int main(void) {
    int n, m;
    scanf("%d %d", &n, &m);
    for (int i = 0; i < n; i++) head[i] = -1;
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
    ways[0] = 1;
    for (int i = 0; i < n; i++) {
        int u = order[i];
        if (!ways[u]) continue;
        for (int e = head[u]; e != -1; e = nxt[e]) ways[to[e]] = (ways[to[e]] + ways[u]) % MOD;   /* last step u -> b */
    }
    printf("%d\n", ways[n - 1]);
    return 0;
}
