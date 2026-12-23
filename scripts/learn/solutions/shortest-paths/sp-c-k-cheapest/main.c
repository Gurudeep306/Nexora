#include <stdio.h>
#include <stdlib.h>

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
    int k;
    scanf("%d", &k);
    hk = malloc(sizeof(long long) * ((long long)k * m + 2));
    hv = malloc(sizeof(int) * ((long long)k * m + 2));
    int *pops = calloc(n + 1, sizeof(int)), got = 0;
    long long out[16];
    hpush(0, 1);
    while (hn > 0 && got < k) {
        long long c;
        int u;
        hpop(&c, &u);
        if (pops[u] >= k) continue; /* u already has its k cheapest routes */
        pops[u]++;
        if (u == n) out[got++] = c;
        for (int e = start[u]; e < start[u + 1]; e++)
            if (pops[to[e]] < k) hpush(c + wt[e], to[e]);
    }
    for (int i = 0; i < k; i++) printf("%lld%c", out[i], i + 1 == k ? '\n' : ' ');
    return 0;
}
