#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 20005
#define MAXV 1000005
int a[MAXN], vals[MAXN], L[MAXN], R[MAXN], order[MAXN], cnt[MAXV], of[MAXN];
int ans[MAXN], cur;                               /* of[k] counts values seen exactly k times, so the maximum can step down after a removal */
int B;

int cmp_int(const void *x, const void *y) {
    int p = *(const int *)x, q = *(const int *)y;
    return (p > q) - (p < q);
}
int cmp_mo(const void *px, const void *py) {
    int x = *(const int *)px, y = *(const int *)py;
    int bx = L[x] / B, by = L[y] / B;
    if (bx != by) return bx - by;
    return (bx & 1) ? R[y] - R[x] : R[x] - R[y];   /* odd blocks sweep r downwards */
}
void add(int i) { int x = a[i]; { int k = cnt[x]++; of[k]--; of[k + 1]++; if (k + 1 > cur) cur = k + 1; } }
void remove_at(int i) { int x = a[i]; { int k = cnt[x]--; of[k]--; of[k - 1]++; if (k == cur && of[k] == 0) cur = k - 1; } }

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    memcpy(vals, a, sizeof(int) * n);             /* values become 0 .. n-1 */
    qsort(vals, n, sizeof(int), cmp_int);
    int m = 0;
    for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
    for (int i = 0; i < n; i++) {
        int lo = 0, hi = m - 1;
        while (lo < hi) { int mid = (lo + hi) / 2; if (vals[mid] < a[i]) lo = mid + 1; else hi = mid; }
        a[i] = lo;
    }
    for (int i = 0; i < q; i++) { scanf("%d %d", &L[i], &R[i]); L[i]--; R[i]--; order[i] = i; }
    B = 1;
    while (B * B < n) B++;
    qsort(order, q, sizeof(int), cmp_mo);
    int curL = 0, curR = -1;
    for (int k = 0; k < q; k++) {
        int id = order[k];
        while (curR < R[id]) add(++curR);           /* grow first ... */
        while (curL > L[id]) add(--curL);
        while (curR > R[id]) remove_at(curR--);     /* ... then shrink */
        while (curL < L[id]) remove_at(curL++);
        ans[id] = cur;
    }
    for (int i = 0; i < q; i++) printf("%d\n", ans[i]);
    return 0;
}
