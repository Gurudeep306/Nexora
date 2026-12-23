#include <stdio.h>
#include <stdlib.h>

long long *a, *buf;

void msort(int lo, int hi) {                 /* sorts a[lo, hi) */
    if (hi - lo <= 1) return;
    int mid = (lo + hi) / 2;
    msort(lo, mid);
    msort(mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) buf[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
    while (i < mid) buf[k++] = a[i++];
    while (j < hi) buf[k++] = a[j++];
    for (int t = lo; t < hi; t++) a[t] = buf[t];
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    a = malloc(sizeof(long long) * n);
    buf = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    msort(0, n);
    for (int i = 0; i < n; i++) printf("%lld%c", a[i], i + 1 < n ? ' ' : '\n');
    free(a); free(buf);
    return 0;
}
