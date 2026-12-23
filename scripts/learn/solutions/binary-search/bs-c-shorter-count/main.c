#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) {
    int a = *(const int *)x, b = *(const int *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n, m;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    scanf("%d", &m);
    for (int i = 0; i < m; i++) {
        int h;
        scanf("%d", &h);
        int lo = 0, hi = n;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < h) lo = mid + 1; else hi = mid;
        }
        printf(i ? " %d" : "%d", lo);
    }
    putchar('\n');
    free(a);
    return 0;
}
