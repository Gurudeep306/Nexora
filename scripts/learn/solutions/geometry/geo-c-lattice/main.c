#include <stdio.h>
#include <stdlib.h>

long long gcd(long long a, long long b) { return b == 0 ? a : gcd(b, a % b); }
long long ab(long long a) { return a < 0 ? -a : a; }

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *x = malloc(n * sizeof(long long)), *y = malloc(n * sizeof(long long));
    for (int i = 0; i < n; i++) scanf("%lld %lld", &x[i], &y[i]);
    long long twice = 0, boundary = 0;
    for (int i = 0; i < n; i++) {
        int j = (i + 1) % n;
        twice += x[i] * y[j] - x[j] * y[i];                       /* shoelace */
        boundary += gcd(ab(x[j] - x[i]), ab(y[j] - y[i]));        /* lattice points on this edge, not counting P_i */
    }
    twice = ab(twice);
    printf("%lld %lld\n", (twice - boundary + 2) / 2, boundary);  /* Pick: A = I + B/2 - 1 */
    free(x); free(y);
    return 0;
}
