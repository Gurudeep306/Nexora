#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *x = malloc(n * sizeof(long long)), *y = malloc(n * sizeof(long long));
    for (int i = 0; i < n; i++) scanf("%lld %lld", &x[i], &y[i]);
    int left = 0, right = 0;
    for (int i = 0; i < n; i++) {
        int a = (i + n - 1) % n, b = (i + 1) % n;          /* the corner i, with its neighbours */
        long long c = (x[i] - x[a]) * (y[b] - y[i]) - (y[i] - y[a]) * (x[b] - x[i]);
        if (c > 0) left = 1;
        if (c < 0) right = 1;
    }
    puts(left && right ? "NO" : "YES");
    free(x); free(y);
    return 0;
}
