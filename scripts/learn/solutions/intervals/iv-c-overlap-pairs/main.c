#include <stdio.h>
#include <stdlib.h>

int cmp_int(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *S = malloc(sizeof(int) * n), *E = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &S[i], &E[i]);
    qsort(E, n, sizeof(int), cmp_int);
    long long apart = 0;
    for (int i = 0; i < n; i++) {
        int lo = 0, hi = n;
        while (lo < hi) { int mid = (lo + hi) / 2; if (E[mid] < S[i]) lo = mid + 1; else hi = mid; }
        apart += lo;
    }
    printf("%lld\n", (long long)n * (n - 1) / 2 - apart);
    free(S); free(E);
    return 0;
}
