#include <stdio.h>
#include <stdlib.h>

typedef struct { int w, u, v; } Edge;
typedef struct { int L, a, b, i; } Query;
static int *parent;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

static int by_w(const void *a, const void *b) {
    int x = ((const Edge *)a)->w, y = ((const Edge *)b)->w;
    return (x > y) - (x < y);
}

static int by_L(const void *a, const void *b) {
    int x = ((const Query *)a)->L, y = ((const Query *)b)->L;
    return (x > y) - (x < y);
}

int main(void) {
    int n, m, q;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    Edge *e = malloc((m + 1) * sizeof(Edge));
    for (int i = 0; i < m; i++) if (scanf("%d %d %d", &e[i].u, &e[i].v, &e[i].w) != 3) return 0;
    qsort(e, m, sizeof(Edge), by_w);
    if (scanf("%d", &q) != 1) return 0;
    Query *qs = malloc(q * sizeof(Query));
    for (int i = 0; i < q; i++) {
        if (scanf("%d %d %d", &qs[i].a, &qs[i].b, &qs[i].L) != 3) return 0;
        qs[i].i = i;
    }
    qsort(qs, q, sizeof(Query), by_L);
    parent = malloc((n + 1) * sizeof(int));
    for (int i = 0; i <= n; i++) parent[i] = i;
    char *ans = malloc(q + 1);
    for (int i = 0; i < q; i++) ans[i] = '0';
    ans[q] = 0;
    int j = 0;
    for (int k = 0; k < q; k++) { /* smallest limit first */
        while (j < m && e[j].w < qs[k].L) { /* add every road lighter than L */
            int x = find(e[j].u), y = find(e[j].v);
            if (x != y) parent[x] = y;
            j++;
        }
        if (find(qs[k].a) == find(qs[k].b)) ans[qs[k].i] = '1';
    }
    puts(ans);
    return 0;
}
