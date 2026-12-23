#include <stdio.h>
#include <stdlib.h>

static long long *a, *tmp, cnt = 0;

static void sort_range(int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    sort_range(lo, mid);
    sort_range(mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) {
        cnt++;
        tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    a = malloc(sizeof(long long) * n);
    tmp = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    sort_range(0, n - 1);
    printf("%lld\n", cnt);
    return 0;
}
