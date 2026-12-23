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
    int *ea = malloc(sizeof(int) * (m + 1)), *eb = malloc(sizeof(int) * (m + 1));
    long long *ec = malloc(sizeof(long long) * (m + 1)), *ek = malloc(sizeof(long long) * (m + 1));
    int *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) {
        scanf("%d %d %lld %lld", &ea[i], &eb[i], &ec[i], &ek[i]);
        start[ea[i] + 1]++;
        start[eb[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2)), *to = malloc(sizeof(int) * (2 * m + 1));
    long long *ride = malloc(sizeof(long long) * (2 * m + 1)), *period = malloc(sizeof(long long) * (2 * m + 1));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    for (int i = 0; i < m; i++) {
        int p = fill[ea[i]]++;
        to[p] = eb[i]; ride[p] = ec[i]; period[p] = ek[i];
        p = fill[eb[i]]++;
        to[p] = ea[i]; ride[p] = ec[i]; period[p] = ek[i];
    }
    hk = malloc(sizeof(long long) * (2 * m + 2));
    hv = malloc(sizeof(int) * (2 * m + 2));
    long long *t = malloc(sizeof(long long) * (n + 1));
    for (int u = 0; u <= n; u++) t[u] = LLONG_MAX;
    t[1] = 0;
    hpush(0, 1);
    while (hn > 0) {
        long long T;
        int u;
        hpop(&T, &u);
        if (T > t[u]) continue;
        for (int e = start[u]; e < start[u + 1]; e++) {
            long long leave = (T + period[e] - 1) / period[e] * period[e]; /* the next train at or after T */
            int v = to[e];
            if (leave + ride[e] < t[v]) { t[v] = leave + ride[e]; hpush(t[v], v); }
        }
    }
    printf("%lld\n", t[n] == LLONG_MAX ? -1 : t[n]);
    return 0;
}
