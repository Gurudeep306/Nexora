#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 20005
#define MAXNODES (MAXN * 18)
int lc[MAXNODES], rc[MAXNODES], cnt[MAXNODES], nodes = 1;   /* node 0 is the empty tree */
int a[MAXN], vals[MAXN], root[MAXN], m;

int cmp_int(const void *x, const void *y) {
    int p = *(const int *)x, q = *(const int *)y;
    return (p > q) - (p < q);
}
int lower_bound(int x) {                                    /* first k with vals[k] >= x */
    int lo = 0, hi = m;
    while (lo < hi) { int mid = (lo + hi) / 2; if (vals[mid] < x) lo = mid + 1; else hi = mid; }
    return lo;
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
    m = 0;
    for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
    for (int i = 0; i < n; i++) root[i + 1] = insert(root[i], 0, m - 1, lower_bound(a[i]));
    int last = 0;
    while (q--) {
        int A0, B0, C0;
        scanf("%d %d %d", &A0, &B0, &C0);
        int l = A0 ^ last, r = B0 ^ last, x = lower_bound(C0 ^ last);   /* count positions < x */
        int A = root[l - 1], B = root[r], lo = 0, hi = m - 1, res = 0;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (x <= mid) { A = lc[A]; B = lc[B]; hi = mid; }
            else { res += cnt[lc[B]] - cnt[lc[A]]; A = rc[A]; B = rc[B]; lo = mid + 1; }
        }
        if (lo < x) res += cnt[B] - cnt[A];
        last = res;
        printf("%d\n", res);
    }
    return 0;
}
