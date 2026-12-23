#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) {
    int a = *(const int *)x, b = *(const int *)y;
    return (a > b) - (a < b);
}

static int bound(const int *a, int n, int x, int upper) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x || (upper && a[mid] == x)) lo = mid + 1; else hi = mid;
    }
    return lo;
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    while (q--) {
        int l, r;
        scanf("%d %d", &l, &r);
        printf("%d\n", bound(a, n, r, 1) - bound(a, n, l, 0));
    }
    free(a);
    return 0;
}
