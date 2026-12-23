#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { int w, u, v, i; } Edge;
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
    for (int i = 0; i < m; i++) {
        if (scanf("%d %d %d", &e[i].u, &e[i].v, &e[i].w) != 3) return 0;
        e[i].i = i;
    }
    qsort(e, m, sizeof(Edge), by_w);
    parent = malloc((n + 1) * sizeof(int));
    for (int i = 0; i <= n; i++) parent[i] = i;
    int *head = malloc((n + 1) * sizeof(int)), *nxt = malloc(2 * n * sizeof(int));
    int *to = malloc(2 * n * sizeof(int)), *wt = malloc(2 * n * sizeof(int)), cnt = 0;
    char *inTree = calloc(m + 1, 1);
    for (int i = 0; i <= n; i++) head[i] = -1;
    long long W = 0;
    for (int i = 0; i < m; i++) {
        int a = find(e[i].u), b = find(e[i].v);
        if (a == b) continue;
        parent[a] = b;
        inTree[i] = 1;
        W += e[i].w;
        to[cnt] = e[i].v; wt[cnt] = e[i].w; nxt[cnt] = head[e[i].u]; head[e[i].u] = cnt++;
        to[cnt] = e[i].u; wt[cnt] = e[i].w; nxt[cnt] = head[e[i].v]; head[e[i].v] = cnt++;
    }
    /* m1: largest edge on the tree path; m2: largest edge strictly smaller (-1 if none) */
    long N = n + 1;
    int *m1 = malloc(N * N * sizeof(int)), *m2 = malloc(N * N * sizeof(int));
    int *st = malloc(N * sizeof(int));
    char *seen = malloc(N);
    for (long i = 0; i < N * N; i++) m1[i] = m2[i] = -1;
    for (int s = 1; s <= n; s++) {
        int *a1 = m1 + s * N, *a2 = m2 + s * N, top = 0;
        memset(seen, 0, N);
        seen[s] = 1;
        st[top++] = s;
        while (top > 0) {
            int u = st[--top];
            for (int k = head[u]; k >= 0; k = nxt[k]) {
                int v = to[k], w = wt[k];
                if (seen[v]) continue;
                seen[v] = 1;
                int x = a1[u], y = a2[u];
                if (w > x) { a1[v] = w; a2[v] = x; }
                else if (w < x) { a1[v] = x; a2[v] = w > y ? w : y; }
                else { a1[v] = x; a2[v] = y; }
                st[top++] = v;
            }
        }
    }
    long long best = -1;
    for (int i = 0; i < m; i++) {
        if (inTree[i] || e[i].u == e[i].v) continue;
        int x = m1[e[i].u * N + e[i].v], y = m2[e[i].u * N + e[i].v];
        long long c;
        if (e[i].w > x) c = W - x + e[i].w;
        else if (y >= 0) c = W - y + e[i].w;
        else continue;
        if (best < 0 || c < best) best = c;
    }
    printf("%lld\n", best);
    return 0;
}
