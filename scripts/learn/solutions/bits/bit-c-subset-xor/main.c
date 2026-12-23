#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, a[20];
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int *x = calloc((size_t)1 << n, sizeof(int));
    int best = 0;
    for (int mask = 1; mask < (1 << n); mask++) {
        x[mask] = x[mask & (mask - 1)] ^ a[__builtin_ctz(mask)];
        if (x[mask] > best) best = x[mask];
    }
    printf("%d\n", best);
    free(x);
    return 0;
}
