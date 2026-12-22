#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 20005
#define MAXNODES (MAXN * 36)
int lc[MAXNODES], rc[MAXNODES], cnt[MAXNODES], nodes = 1;   /* node 0 is the empty tree */
int a[MAXN], vals[MAXN], last_pos[MAXN], root[MAXN + 1];

int cmp_int(const void *x, const void *y) {
    int p = *(const int *)x, q = *(const int *)y;
    return (p > q) - (p < q);
}
int add(int prev, int lo, int hi, int i, int d) {           /* a copy of prev with d added at i */
    int cur = nodes++;
    lc[cur] = lc[prev]; rc[cur] = rc[prev]; cnt[cur] = cnt[prev] + d;
    if (lo < hi) {
        int mid = (lo + hi) / 2;
        if (i <= mid) lc[cur] = add(lc[prev], lo, mid, i, d);
        else rc[cur] = add(rc[prev], mid + 1, hi, i, d);
    }
    return cur;
}
int from_pos(int node, int lo, int hi, int l) {             /* marks at positions >= l */
    if (hi < l) return 0;
    if (lo >= l) return cnt[node];
    int mid = (lo + hi) / 2;
    return from_pos(lc[node], lo, mid, l) + from_pos(rc[node], mid + 1, hi, l);
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    memcpy(vals, a, sizeof(int) * n);                       /* compress so last_pos is an array */
    qsort(vals, n, sizeof(int), cmp_int);
    int m = 0;
    for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
    for (int i = 0; i < m; i++) last_pos[i] = -1;
    /* version r marks, for each value in a[0..r-1], only its last position */
    for (int i = 0; i < n; i++) {
        int lo = 0, hi = m - 1;
        while (lo < hi) { int mid = (lo + hi) / 2; if (vals[mid] < a[i]) lo = mid + 1; else hi = mid; }
        int r = root[i];
        if (last_pos[lo] >= 0) r = add(r, 0, n - 1, last_pos[lo], -1);
        root[i + 1] = add(r, 0, n - 1, i, 1);
        last_pos[lo] = i;
    }
    int last = 0;
    while (q--) {
        int A, B;
        scanf("%d %d", &A, &B);
        int l = A ^ last, r = B ^ last;
        last = from_pos(root[r], 0, n - 1, l - 1);
        printf("%d\n", last);
    }
    return 0;
}
