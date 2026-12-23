#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d", &n) != 1) return 0;
    long long *as = malloc(sizeof(long long) * n), *ae = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &as[i], &ae[i]);
    scanf("%d", &m);
    long long *bs = malloc(sizeof(long long) * m), *be = malloc(sizeof(long long) * m);
    for (int i = 0; i < m; i++) scanf("%lld %lld", &bs[i], &be[i]);
    long long d;
    scanf("%lld", &d);
    int i = 0, j = 0, done = 0;
    while (i < n && j < m) {
        long long lo = as[i] > bs[j] ? as[i] : bs[j];
        long long hi = ae[i] < be[j] ? ae[i] : be[j];
        if (hi - lo >= d) { printf("%lld %lld\n", lo, lo + d); done = 1; break; }
        if (ae[i] < be[j]) i++; else j++;
    }
    if (!done) puts("-1");
    free(as); free(ae); free(bs); free(be);
    return 0;
}
