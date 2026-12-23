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

static long long *d;

static void relax(int s, long long nd) {
    if (nd < d[s]) { d[s] = nd; hpush(nd, s); }
}

int main(void) {
    int n, m, C;
    if (scanf("%d %d %d", &n, &m, &C) != 3) return 0;
    int *price = malloc(sizeof(int) * (n + 1));
    for (int i = 1; i <= n; i++) scanf("%d", &price[i]);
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
    int S = (n + 1) * (C + 1);
    hk = malloc(sizeof(long long) * (S + 2 * (long long)m * (C + 1) + 4));
    hv = malloc(sizeof(int) * (S + 2 * (long long)m * (C + 1) + 4));
    /* state (town, litres) as town * (C + 1) + litres */
    d = malloc(sizeof(long long) * S);
    for (int s = 0; s < S; s++) d[s] = LLONG_MAX;
    relax(C + 1, 0);
    while (hn > 0) {
        long long c;
        int s;
        hpop(&c, &s);
        if (c > d[s]) continue;
        int u = s / (C + 1), f = s % (C + 1);
        if (u == n) { printf("%lld\n", c); return 0; }
        if (f < C) relax(s + 1, c + price[u]); /* buy one litre */
        for (int e = start[u]; e < start[u + 1]; e++)
            if (f >= wt[e]) relax(to[e] * (C + 1) + f - (int)wt[e], c); /* drive, burning w litres */
    }
    printf("-1\n");
    return 0;
}
