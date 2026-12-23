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
    int *deg = calloc(n + 1, sizeof(int));
    for (int i = 0; i <= n; i++) parent[i] = i;
    for (int i = 0; i < m; i++) {
        int u, v;
        if (scanf("%d %d", &u, &v) != 2) return 0;
        deg[u]++; deg[v]++;
        parent[find(u)] = find(v);
    }
    int root = -1, odd = 0;
    for (int v = 1; v <= n; v++) {
        if (!deg[v]) continue;
        odd += deg[v] % 2;
        if (root == -1) root = find(v);
        else if (find(v) != root) { puts("none"); return 0; }
    }
    puts(odd == 0 ? "circuit" : odd == 2 ? "path" : "none");
    return 0;
}
