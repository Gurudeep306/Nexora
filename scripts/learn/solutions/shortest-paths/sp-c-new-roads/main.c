#include <stdio.h>

static long long d[305][305];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) scanf("%lld", &d[i][j]);
    int k;
    scanf("%d", &k);
    for (int q = 0; q < k; q++) {
        int a, b;
        long long c;
        scanf("%d %d %lld", &a, &b, &c);
        a--, b--;
        if (c < d[a][b])
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++) { /* use the new road once, in either direction */
                    long long x = d[i][a] + c + d[b][j], y = d[i][b] + c + d[a][j];
                    long long best = x < y ? x : y;
                    if (best < d[i][j]) d[i][j] = best;
                }
        long long sum = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) sum += d[i][j];
        printf("%lld%c", sum / 2, q + 1 == k ? '\n' : ' ');
    }
    return 0;
}
