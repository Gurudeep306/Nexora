#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long k;
    scanf("%d %lld", &n, &k);
    long long *P = malloc(sizeof(long long) * (n + 1));
    int *d = malloc(sizeof(int) * (n + 1));
    P[0] = 0;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); P[i + 1] = P[i] + x; }
    int h = 0, t = 0, best = n + 1;                   /* starts with increasing prefix sums */
    for (int j = 0; j <= n; j++) {
        while (h < t && P[j] - P[d[h]] >= k) {        /* found its partner */
            if (j - d[h] < best) best = j - d[h];
            h++;
        }
        while (h < t && P[d[t - 1]] >= P[j]) t--;    /* beaten by j: later and no larger */
        d[t++] = j;
    }
    printf("%d\n", best <= n ? best : -1);
    free(P); free(d);
    return 0;
}
