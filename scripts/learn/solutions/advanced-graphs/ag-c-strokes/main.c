#include <stdio.h>
#include <stdlib.h>

static int *parent;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    parent = malloc((n + 1) * sizeof(int));
    int *deg = calloc(n + 1, sizeof(int)), *odd = calloc(n + 1, sizeof(int));
    char *used = calloc(n + 1, 1);
    for (int i = 0; i <= n; i++) parent[i] = i;
    for (int i = 0; i < m; i++) {
        int u, v;
        if (scanf("%d %d", &u, &v) != 2) return 0;
        deg[u]++; deg[v]++;
        parent[find(u)] = find(v);
    }
    for (int v = 1; v <= n; v++) if (deg[v]) { used[find(v)] = 1; odd[find(v)] += deg[v] % 2; }
    long long ans = 0;
    for (int r = 1; r <= n; r++) if (used[r]) ans += odd[r] / 2 > 1 ? odd[r] / 2 : 1;
    printf("%lld\n", ans);
    return 0;
}
