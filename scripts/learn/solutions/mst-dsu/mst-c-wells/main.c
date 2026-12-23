#include <stdio.h>
#include <stdlib.h>

typedef struct { int w, u, v; } Edge;
static int *parent, *sz;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

static int by_w(const void *a, const void *b) {
    int x = ((const Edge *)a)->w, y = ((const Edge *)b)->w;
    return (x > y) - (x < y);
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    Edge *e = malloc((n + m + 1) * sizeof(Edge));
    for (int i = 0; i < n; i++) { /* node 0: ground water */
        if (scanf("%d", &e[i].w) != 1) return 0;
        e[i].u = 0; e[i].v = i + 1;
    }
    for (int i = n; i < n + m; i++) if (scanf("%d %d %d", &e[i].u, &e[i].v, &e[i].w) != 3) return 0;
    qsort(e, n + m, sizeof(Edge), by_w);
    parent = malloc((n + 1) * sizeof(int));
    sz = malloc((n + 1) * sizeof(int));
    for (int i = 0; i <= n; i++) { parent[i] = i; sz[i] = 1; }
    long long total = 0;
    for (int i = 0; i < n + m; i++) {
        int a = find(e[i].u), b = find(e[i].v);
        if (a == b) continue;
        if (sz[a] < sz[b]) { int t = a; a = b; b = t; }
        parent[b] = a;
        sz[a] += sz[b];
        total += e[i].w;
    }
    printf("%lld\n", total);
    return 0;
}
