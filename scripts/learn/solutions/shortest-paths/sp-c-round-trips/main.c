#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

/* A binary min-heap of (key, node) pairs; keys are distances. */
static long long *hk;
static int *hv, hn = 0;
static void hpush(long long k, int v) {
    int i = hn++;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (hk[p] <= k) break;
        hk[i] = hk[p]; hv[i] = hv[p];
        i = p;
    }
    hk[i] = k; hv[i] = v;
}
static void hpop(long long *k, int *v) {
    *k = hk[0]; *v = hv[0];
    long long lk = hk[--hn];
    int lv = hv[hn], i = 0;
    for (;;) {
        int c = 2 * i + 1;
        if (c >= hn) break;
        if (c + 1 < hn && hk[c + 1] < hk[c]) c++;
        if (hk[c] >= lk) break;
        hk[i] = hk[c]; hv[i] = hv[c];
        i = c;
    }
    hk[i] = lk; hv[i] = lv;
}

static int n;

static long long *dijkstra(int *start, int *to, long long *wt, int s) {
    long long *d = malloc(sizeof(long long) * (n + 1));
    for (int u = 0; u <= n; u++) d[u] = LLONG_MAX;
    d[s] = 0;
    hpush(0, s);
    while (hn > 0) {
        long long du;
        int u;
        hpop(&du, &u);
        if (du > d[u]) continue;
        for (int e = start[u]; e < start[u + 1]; e++) {
            int v = to[e];
            if (du + wt[e] < d[v]) { d[v] = du + wt[e]; hpush(d[v], v); }
        }
    }
    return d;
}

/* CSR for arrows a[i] -> b[i] */
static void csr(int m, int *a, int *b, long long *w, int **start, int **to, long long **wt) {
    *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) (*start)[a[i] + 1]++;
    for (int u = 1; u <= n + 1; u++) (*start)[u] += (*start)[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = (*start)[u];
    *to = malloc(sizeof(int) * (m + 1));
    *wt = malloc(sizeof(long long) * (m + 1));
    for (int i = 0; i < m; i++) { (*to)[fill[a[i]]] = b[i]; (*wt)[fill[a[i]]++] = w[i]; }
    free(fill);
}

int main(void) {
    int m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    long long *ew = malloc(sizeof(long long) * (m + 1));
    for (int i = 0; i < m; i++) scanf("%d %d %lld", &eu[i], &ev[i], &ew[i]);
    int *fs, *ft, *rs, *rt;
    long long *fw, *rw;
    csr(m, eu, ev, ew, &fs, &ft, &fw);
    csr(m, ev, eu, ew, &rs, &rt, &rw); /* every arrow turned around */
    hk = malloc(sizeof(long long) * (m + 2));
    hv = malloc(sizeof(int) * (m + 2));
    long long *there = dijkstra(fs, ft, fw, 1), *back = dijkstra(rs, rt, rw, 1), total = 0;
    for (int v = 1; v <= n; v++) {
        if (there[v] == LLONG_MAX || back[v] == LLONG_MAX) { printf("-1\n"); return 0; }
        total += there[v] + back[v];
    }
    printf("%lld\n", total);
    return 0;
}
