#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) {
    int a = *(const int *)x, b = *(const int *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int *p = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &p[i]);
    qsort(p, n, sizeof(int), cmp);
    int lo = 1, hi = p[n - 1] - p[0];
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        int cnt = 1, last = p[0];
        for (int i = 1; i < n; i++) if (p[i] - last >= mid) { cnt++; last = p[i]; }
        if (cnt >= k) lo = mid; else hi = mid - 1;
    }
    printf("%d\n", lo);
    free(p);
    return 0;
}
