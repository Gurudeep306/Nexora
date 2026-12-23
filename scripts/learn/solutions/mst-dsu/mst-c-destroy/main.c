#include <stdio.h>
#include <stdlib.h>

static int *parent, *sz;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(m * sizeof(int)), *ev = malloc(m * sizeof(int));
    int *order = malloc(m * sizeof(int)), *ans = malloc(m * sizeof(int));
    for (int i = 0; i < m; i++) if (scanf("%d %d", &eu[i], &ev[i]) != 2) return 0;
    for (int i = 0; i < m; i++) { if (scanf("%d", &order[i]) != 1) return 0; order[i]--; }
    parent = malloc((n + 1) * sizeof(int));
    sz = malloc((n + 1) * sizeof(int));
    for (int i = 0; i <= n; i++) { parent[i] = i; sz[i] = 1; }
    int groups = n;
    for (int k = m - 1; k >= 0; k--) { /* play the closures backwards */
        ans[k] = groups; /* state after roads order[0..k] have closed */
        int a = find(eu[order[k]]), b = find(ev[order[k]]);
        if (a == b) continue;
        if (sz[a] < sz[b]) { int t = a; a = b; b = t; }
        parent[b] = a;
        sz[a] += sz[b];
        groups--;
    }
    for (int k = 0; k < m; k++) printf(k ? " %d" : "%d", ans[k]);
    printf("\n");
    return 0;
}
