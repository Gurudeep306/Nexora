#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    long long *t = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &t[i]);
    long long total = 0;
    for (int i = 0; i < n; i++) {
        long long cap = i <= k ? t[k] : t[k] - 1;   /* behind k: one round fewer */
        total += t[i] < cap ? t[i] : cap;
    }
    printf("%lld\n", total);
    free(t);
    return 0;
}
