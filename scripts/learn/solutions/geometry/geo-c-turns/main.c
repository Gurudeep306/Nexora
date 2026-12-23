#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *x = malloc(n * sizeof(long long)), *y = malloc(n * sizeof(long long));
    for (int i = 0; i < n; i++) scanf("%lld %lld", &x[i], &y[i]);
    char *out = malloc(n + 1);
    int k = 0;
    for (int i = 1; i + 1 < n; i++) {
        /* (P[i] - P[i-1]) x (P[i+1] - P[i]) */
        long long c = (x[i] - x[i - 1]) * (y[i + 1] - y[i]) - (y[i] - y[i - 1]) * (x[i + 1] - x[i]);
        out[k++] = c > 0 ? 'L' : c < 0 ? 'R' : 'S';
    }
    out[k] = 0;
    puts(out);
    free(x); free(y); free(out);
    return 0;
}
