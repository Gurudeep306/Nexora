#include <stdio.h>
#include <stdlib.h>

typedef struct { int w, u, v, i; } Edge;
static int *parent, *sz;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

/* qsort is not stable, so equal weights compare by input index */
static int by_w(const void *a, const void *b) {
    const Edge *x = a, *y = b;
    if (x->w != y->w) return (x->w > y->w) - (x->w < y->w);
    return x->i - y->i;
}

static int by_int(const void *a, const void *b) { return *(const int *)a - *(const int *)b; }

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    Edge *e = malloc((m + 1) * sizeof(Edge));
    for (int i = 0; i < m; i++) {
        if (scanf("%d %d %d", &e[i].u, &e[i].v, &e[i].w) != 3) return 0;
        e[i].i = i + 1;
    }
    qsort(e, m, sizeof(Edge), by_w);
    parent = malloc((n + 1) * sizeof(int));
    sz = malloc((n + 1) * sizeof(int));
    int *picked = malloc((n + 1) * sizeof(int)), cnt = 0;
    for (int i = 0; i <= n; i++) { parent[i] = i; sz[i] = 1; }
    long long total = 0;
    for (int i = 0; i < m; i++) {
        int a = find(e[i].u), b = find(e[i].v);
        if (a == b) continue;
        if (sz[a] < sz[b]) { int t = a; a = b; b = t; }
        parent[b] = a;
        sz[a] += sz[b];
        total += e[i].w;
        picked[cnt++] = e[i].i;
    }
    if (cnt != n - 1) { puts("-1"); return 0; }
    qsort(picked, cnt, sizeof(int), by_int);
    printf("%lld\n", total);
    for (int i = 0; i < cnt; i++) printf(i ? " %d" : "%d", picked[i]);
    printf("\n");
    return 0;
}
