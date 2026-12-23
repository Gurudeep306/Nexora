#include <stdio.h>
#include <stdlib.h>

int cmp_int(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    return (x > y) - (x < y);
}

/* first index with a[i] > x (strict) or a[i] >= x */
static int bound(const int *a, int n, int x, int strict) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (strict ? a[mid] <= x : a[mid] < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int main(void) {
    int n, q;
    if (scanf("%d", &n) != 1) return 0;
    int *S = malloc(sizeof(int) * n), *E = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &S[i], &E[i]);
    qsort(S, n, sizeof(int), cmp_int);
    qsort(E, n, sizeof(int), cmp_int);
    scanf("%d", &q);
    while (q--) {
        int x;
        scanf("%d", &x);
        printf("%d\n", bound(S, n, x, 1) - bound(E, n, x, 0));
    }
    free(S); free(E);
    return 0;
}
