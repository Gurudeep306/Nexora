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
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *to = malloc(sizeof(int) * (m + 1));
    long long *wt = malloc(sizeof(long long) * (m + 1));
    for (int i = 0; i < m; i++) {
        to[fill[eu[i]]] = ev[i]; wt[fill[eu[i]]++] = ew[i];
    }
    const long long MOD = 1000000007LL;
    hk = malloc(sizeof(long long) * (m + 2));
    hv = malloc(sizeof(int) * (m + 2));
    long long *d = malloc(sizeof(long long) * (n + 1)), *cnt = calloc(n + 1, sizeof(long long));
    int *mn = calloc(n + 1, sizeof(int)), *mx = calloc(n + 1, sizeof(int));
    char *done = calloc(n + 1, 1);
    for (int u = 0; u <= n; u++) d[u] = LLONG_MAX;
    d[1] = 0;
    cnt[1] = 1;
    hpush(0, 1);
    while (hn > 0) {
        long long du;
        int u;
        hpop(&du, &u);
        if (done[u]) continue;
        done[u] = 1; /* u's four values are final now */
        for (int k = start[u]; k < start[u + 1]; k++) {
            int v = to[k];
            long long nd = du + wt[k];
            if (nd < d[v]) {
                d[v] = nd; cnt[v] = cnt[u]; mn[v] = mn[u] + 1; mx[v] = mx[u] + 1;
                hpush(nd, v);
            } else if (nd == d[v]) { /* a tie: merge */
                cnt[v] = (cnt[v] + cnt[u]) % MOD;
                if (mn[u] + 1 < mn[v]) mn[v] = mn[u] + 1;
                if (mx[u] + 1 > mx[v]) mx[v] = mx[u] + 1;
            }
        }
    }
    printf("%lld %lld %d %d\n", d[n], cnt[n], mn[n], mx[n]);
    return 0;
}
