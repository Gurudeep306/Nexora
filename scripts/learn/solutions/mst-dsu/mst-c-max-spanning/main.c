#include <stdio.h>
#include <stdlib.h>

typedef struct { int w, u, v; } Edge;
static int *parent, *sz;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

static int by_w_desc(const void *a, const void *b) {
    int x = ((const Edge *)a)->w, y = ((const Edge *)b)->w;
    return (x < y) - (x > y);
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    Edge *e = malloc((m + 1) * sizeof(Edge));
    for (int i = 0; i < m; i++) if (scanf("%d %d %d", &e[i].u, &e[i].v, &e[i].w) != 3) return 0;
    qsort(e, m, sizeof(Edge), by_w_desc);
    parent = malloc((n + 1) * sizeof(int));
    sz = malloc((n + 1) * sizeof(int));
    for (int i = 0; i <= n; i++) { parent[i] = i; sz[i] = 1; }
    long long total = 0;
    int taken = 0;
    for (int i = 0; i < m; i++) {
        int a = find(e[i].u), b = find(e[i].v);
        if (a == b) continue;
        if (sz[a] < sz[b]) { int t = a; a = b; b = t; }
        parent[b] = a;
        sz[a] += sz[b];
        total += e[i].w;
        taken++;
    }
    printf("%lld\n", taken == n - 1 ? total : -1LL);
    return 0;
}
