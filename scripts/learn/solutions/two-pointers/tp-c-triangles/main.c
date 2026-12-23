#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) { return *(const int *)x - *(const int *)y; }

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    long long cnt = 0;
    for (int k = n - 1; k >= 2; k--) {
        int lo = 0, hi = k - 1;
        while (lo < hi) {
            if (a[lo] + a[hi] > a[k]) { cnt += hi - lo; hi--; }
            else lo++;
        }
    }
    printf("%lld\n", cnt);
    return 0;
}
