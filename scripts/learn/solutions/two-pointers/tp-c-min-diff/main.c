#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    long long *A = malloc(sizeof(long long) * n), *B = malloc(sizeof(long long) * m);
    for (int k = 0; k < n; k++) scanf("%lld", &A[k]);
    for (int k = 0; k < m; k++) scanf("%lld", &B[k]);
    qsort(A, n, sizeof(long long), cmp);
    qsort(B, m, sizeof(long long), cmp);
    int i = 0, j = 0;
    long long best = -1;
    while (i < n && j < m) {
        long long d = A[i] - B[j];
        if (d < 0) d = -d;
        if (best < 0 || d < best) best = d;
        if (A[i] < B[j]) i++; else j++;
    }
    printf("%lld\n", best);
    return 0;
}
