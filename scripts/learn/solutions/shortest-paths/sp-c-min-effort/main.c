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
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    int n = r * c, *h = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &h[i]);
    hk = malloc(sizeof(long long) * (4 * n + 2));
    hv = malloc(sizeof(int) * (4 * n + 2));
    long long *e = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) e[i] = LLONG_MAX;
    e[0] = 0;
    hpush(0, 0);
    int dy[] = {1, -1, 0, 0}, dx[] = {0, 0, 1, -1};
    while (hn > 0) {
        long long cur;
        int i;
        hpop(&cur, &i);
        if (cur > e[i]) continue;
        int y = i / c, x = i % c;
        for (int k = 0; k < 4; k++) {
            int ny = y + dy[k], nx = x + dx[k];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
            int j = ny * c + nx;
            long long step = llabs((long long)h[j] - h[i]);
            long long cand = cur > step ? cur : step; /* a route costs its largest step */
            if (cand < e[j]) { e[j] = cand; hpush(cand, j); }
        }
    }
    printf("%lld\n", e[n - 1]);
    return 0;
}
