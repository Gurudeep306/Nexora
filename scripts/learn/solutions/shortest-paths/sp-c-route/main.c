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

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    long long *ew = malloc(sizeof(long long) * (m + 1));
    int *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) {
        scanf("%d %d %lld", &eu[i], &ev[i], &ew[i]);
        start[eu[i] + 1]++;
        start[ev[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *to = malloc(sizeof(int) * (2 * m + 1));
    long long *wt = malloc(sizeof(long long) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        to[fill[eu[i]]] = ev[i]; wt[fill[eu[i]]++] = ew[i];
        to[fill[ev[i]]] = eu[i]; wt[fill[ev[i]]++] = ew[i];
    }
    hk = malloc(sizeof(long long) * (2 * m + 2));
    hv = malloc(sizeof(int) * (2 * m + 2));
    long long *dn = malloc(sizeof(long long) * (n + 1)); /* distance to n */
    for (int u = 0; u <= n; u++) dn[u] = LLONG_MAX;
    dn[n] = 0;
    hpush(0, n);
    while (hn > 0) {
        long long du;
        int u;
        hpop(&du, &u);
        if (du > dn[u]) continue;
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = to[k];
            if (du + wt[k] < dn[v]) { dn[v] = du + wt[k]; hpush(dn[v], v); }
        }
    }
    if (dn[1] == LLONG_MAX) { printf("-1\n"); return 0; }
    int *route = malloc(sizeof(int) * (n + 1)), len = 0;
    route[len++] = 1;
    for (int u = 1; u != n;) {
        int best = INT_MAX;
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = to[k];
            if (dn[v] != LLONG_MAX && dn[v] + wt[k] == dn[u] && v < best) best = v; /* still on a shortest route */
        }
        route[len++] = u = best;
    }
    printf("%lld\n%d\n", dn[1], len);
    for (int i = 0; i < len; i++) printf("%d%c", route[i], i + 1 == len ? '\n' : ' ');
    return 0;
}
