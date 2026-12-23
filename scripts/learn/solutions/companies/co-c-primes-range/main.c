#include <stdio.h>

#define N 1000000
static char composite[N + 1];
static int pi[N + 1];

int main(void) {
    composite[0] = composite[1] = 1;
    for (long long p = 2; p * p <= N; p++)
        if (!composite[p]) for (long long x = p * p; x <= N; x += p) composite[x] = 1;   /* cross out multiples */
    for (int x = 1; x <= N; x++) pi[x] = pi[x - 1] + !composite[x];                      /* primes <= x */
    int q;
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        int a, b;
        scanf("%d %d", &a, &b);
        printf("%d\n", pi[b] - pi[a - 1]);
    }
    return 0;
}
