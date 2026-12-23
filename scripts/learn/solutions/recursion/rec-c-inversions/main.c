#include <stdio.h>
#include <stdlib.h>

long long *a, *buf;

long long count(int lo, int hi) {            /* sorts a[lo, hi), returns inversions */
    if (hi - lo <= 1) return 0;
    int mid = (lo + hi) / 2;
    long long c = count(lo, mid) + count(mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) {
        if (a[i] <= a[j]) buf[k++] = a[i++];
        else { c += mid - i; buf[k++] = a[j++]; }   /* a[j] jumps over mid - i elements */
    }
    while (i < mid) buf[k++] = a[i++];
    while (j < hi) buf[k++] = a[j++];
    for (int t = lo; t < hi; t++) a[t] = buf[t];
    return c;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    a = malloc(sizeof(long long) * n);
    buf = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    printf("%lld\n", count(0, n));
    free(a); free(buf);
    return 0;
}
