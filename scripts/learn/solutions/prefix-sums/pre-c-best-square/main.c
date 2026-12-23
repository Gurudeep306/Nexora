#include <stdio.h>
#include <limits.h>

static long long P[501][501];

int main(void) {
    int R, C, k;
    if (scanf("%d %d %d", &R, &C, &k) != 3) return 0;
    for (int i = 0; i < R; i++)
        for (int j = 0; j < C; j++) {
            long long v;
            scanf("%lld", &v);
            P[i + 1][j + 1] = v + P[i][j + 1] + P[i + 1][j] - P[i][j];
        }
    long long best = LLONG_MIN;
    for (int i = 0; i + k <= R; i++)
        for (int j = 0; j + k <= C; j++) {
            long long s = P[i + k][j + k] - P[i][j + k] - P[i + k][j] + P[i][j];
            if (s > best) best = s;
        }
    printf("%lld\n", best);
    return 0;
}
