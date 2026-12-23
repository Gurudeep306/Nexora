#include <stdio.h>
#include <stdlib.h>

static long long *a, *tmp;

static long long solve(int lo, int hi) {
    if (lo >= hi) return 0;
    int mid = (lo + hi) / 2;
    long long cnt = solve(lo, mid) + solve(mid + 1, hi);
    int j = mid + 1;
    for (int i = lo; i <= mid; i++) {
        while (j <= hi && a[i] > 2 * a[j]) j++;
        cnt += j - (mid + 1);
    }
    int i = lo, k = lo;
    j = mid + 1;
    while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
    return cnt;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    a = malloc(sizeof(long long) * n);
    tmp = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    printf("%lld\n", solve(0, n - 1));
    return 0;
}
