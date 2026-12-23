#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *x = malloc(n * sizeof(long long)), *y = malloc(n * sizeof(long long));
    for (int i = 0; i < n; i++) scanf("%lld %lld", &x[i], &y[i]);
    long long s = 0;
    for (int i = 0; i < n; i++) {
        int j = (i + 1) % n;
        s += x[i] * y[j] - x[j] * y[i];           /* cross(P_i, P_(i+1)) */
    }
    if (s < 0) s = -s;                            /* twice the area */
    printf("%lld%s\n", s / 2, s % 2 ? ".5" : "");
    free(x); free(y);
    return 0;
}
