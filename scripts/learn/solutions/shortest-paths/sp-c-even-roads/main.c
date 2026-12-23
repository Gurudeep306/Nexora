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
    hk = malloc(sizeof(long long) * (4 * m + 4));
    hv = malloc(sizeof(int) * (4 * m + 4));
    /* state = 2 * town + parity of roads used so far */
    long long *d = malloc(sizeof(long long) * (2 * n + 2));
    for (int s = 0; s < 2 * n + 2; s++) d[s] = LLONG_MAX;
    d[2] = 0;
    hpush(0, 2);
    while (hn > 0) {
        long long du;
        int s;
        hpop(&du, &s);
        if (du > d[s]) continue;
        int u = s / 2, p = s % 2;
        for (int e = start[u]; e < start[u + 1]; e++) {
            int t = 2 * to[e] + (1 - p); /* every road flips the parity */
            if (du + wt[e] < d[t]) { d[t] = du + wt[e]; hpush(d[t], t); }
        }
    }
    printf("%lld\n", d[2 * n] == LLONG_MAX ? -1 : d[2 * n]);
    return 0;
}
