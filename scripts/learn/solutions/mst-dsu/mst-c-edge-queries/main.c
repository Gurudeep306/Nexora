#include <stdio.h>
#include <stdlib.h>

typedef struct { int w, u, v; } Edge;
static int *parent;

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
    Edge *e = malloc((m + 1) * sizeof(Edge));
    for (int i = 0; i < m; i++) if (scanf("%d %d %d", &e[i].u, &e[i].v, &e[i].w) != 3) return 0;
    qsort(e, m, sizeof(Edge), by_w);
    parent = malloc((n + 1) * sizeof(int));
    for (int i = 0; i <= n; i++) parent[i] = i;
    int *head = malloc((n + 1) * sizeof(int)), *nxt = malloc(2 * n * sizeof(int));
    int *to = malloc(2 * n * sizeof(int)), *wt = malloc(2 * n * sizeof(int)), cnt = 0;
    for (int i = 0; i <= n; i++) head[i] = -1;
    long long W = 0;
    for (int i = 0; i < m; i++) {
        int a = find(e[i].u), b = find(e[i].v);
        if (a == b) continue;
        parent[a] = b;
        W += e[i].w;
        to[cnt] = e[i].v; wt[cnt] = e[i].w; nxt[cnt] = head[e[i].u]; head[e[i].u] = cnt++;
        to[cnt] = e[i].u; wt[cnt] = e[i].w; nxt[cnt] = head[e[i].v]; head[e[i].v] = cnt++;
    }
    long N = n + 1;
    int *mx = malloc(N * N * sizeof(int)), *st = malloc(N * sizeof(int));
    for (long i = 0; i < N * N; i++) mx[i] = -1;
    for (int s = 1; s <= n; s++) {
        int *row = mx + s * N, top = 0;
        row[s] = 0;
        st[top++] = s;
        while (top > 0) {
            int u = st[--top];
            for (int k = head[u]; k >= 0; k = nxt[k])
                if (row[to[k]] < 0) { row[to[k]] = row[u] > wt[k] ? row[u] : wt[k]; st[top++] = to[k]; }
        }
    }
    int q;
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        int a, b, w;
        if (scanf("%d %d %d", &a, &b, &w) != 3) break;
        int big = mx[a * N + b]; /* largest edge on the loop the new road would close */
        printf("%lld\n", w < big ? W - big + w : W);
    }
    return 0;
}
