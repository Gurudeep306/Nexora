#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 20005
#define MAXNODES (MAXN * 18)
int lc[MAXNODES], rc[MAXNODES], cnt[MAXNODES], nodes = 1;   /* node 0 is the empty tree */
int a[MAXN], vals[MAXN], root[MAXN];

int cmp_int(const void *x, const void *y) {
    int p = *(const int *)x, q = *(const int *)y;
    return (p > q) - (p < q);
}
int insert(int prev, int lo, int hi, int x) {               /* a copy of prev with x added */
    int cur = nodes++;
    lc[cur] = lc[prev]; rc[cur] = rc[prev]; cnt[cur] = cnt[prev] + 1;
    if (lo < hi) {
        int mid = (lo + hi) / 2;
        if (x <= mid) lc[cur] = insert(lc[prev], lo, mid, x);
        else rc[cur] = insert(rc[prev], mid + 1, hi, x);
    }
    return cur;
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    memcpy(vals, a, sizeof(int) * n);
    qsort(vals, n, sizeof(int), cmp_int);
    int m = 0;
    for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
    for (int i = 0; i < n; i++) {
        int lo = 0, hi = m - 1;
        while (lo < hi) { int mid = (lo + hi) / 2; if (vals[mid] < a[i]) lo = mid + 1; else hi = mid; }
        root[i + 1] = insert(root[i], 0, m - 1, lo);
    }
    while (q--) {
        int l, r, k;
        scanf("%d %d %d", &l, &r, &k);
        int A = root[l - 1], B = root[r], lo = 0, hi = m - 1;
        while (lo < hi) {                                    /* walk both versions together */
            int mid = (lo + hi) / 2, left = cnt[lc[B]] - cnt[lc[A]];
            if (k <= left) { A = lc[A]; B = lc[B]; hi = mid; }
            else { k -= left; A = rc[A]; B = rc[B]; lo = mid + 1; }
        }
        printf("%d\n", vals[lo]);
    }
    return 0;
}
