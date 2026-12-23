#include <stdio.h>
#include <stdlib.h>

int cmp_ll(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *S = malloc(sizeof(long long) * n), *E = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &S[i], &E[i]);
    qsort(S, n, sizeof(long long), cmp_ll);
    qsort(E, n, sizeof(long long), cmp_ll);
    int cnt = 0, best = 0, j = 0;
    long long at = S[0];
    for (int i = 0; i < n; i++) {
        while (E[j] < S[i]) { j++; cnt--; }
        if (++cnt > best) { best = cnt; at = S[i]; }
    }
    printf("%d %lld\n", best, at);
    free(S); free(E);
    return 0;
}
