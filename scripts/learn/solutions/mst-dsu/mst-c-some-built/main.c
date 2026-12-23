#include <stdio.h>
#include <stdlib.h>

typedef struct { int w, u, v; } Edge;
static int *parent, *sz, groups;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

static int unite(int a, int b) {
    a = find(a); b = find(b);
    if (a == b) return 0;
    if (sz[a] < sz[b]) { int t = a; a = b; b = t; }
    parent[b] = a;
    sz[a] += sz[b];
    groups--;
    return 1;
}

static int by_w(const void *a, const void *b) {
    int x = ((const Edge *)a)->w, y = ((const Edge *)b)->w;
    return (x > y) - (x < y);
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    parent = malloc((n + 1) * sizeof(int));
    sz = malloc((n + 1) * sizeof(int));
    for (int i = 0; i <= n; i++) { parent[i] = i; sz[i] = 1; }
    groups = n;
    Edge *rest = malloc((m + 1) * sizeof(Edge));
    int cnt = 0;
    for (int i = 0; i < m; i++) {
        int u, v, w, b;
        if (scanf("%d %d %d %d", &u, &v, &w, &b) != 4) return 0;
        if (b) unite(u, v); /* already built: free */
        else { rest[cnt].u = u; rest[cnt].v = v; rest[cnt].w = w; cnt++; }
    }
    qsort(rest, cnt, sizeof(Edge), by_w);
    long long total = 0;
    for (int i = 0; i < cnt; i++) if (unite(rest[i].u, rest[i].v)) total += rest[i].w;
    printf("%lld\n", groups == 1 ? total : -1LL);
    return 0;
}
