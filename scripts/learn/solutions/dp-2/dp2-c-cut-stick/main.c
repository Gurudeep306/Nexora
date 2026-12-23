#include <stdio.h>
#include <stdlib.h>

long long p[105], C[105][105];

static int cmp(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;
    return (a > b) - (a < b);
}

int main(void) {
    long long L; int m;
    scanf("%lld %d", &L, &m);
    p[0] = 0; p[m + 1] = L;
    for (int i = 1; i <= m; i++) scanf("%lld", &p[i]);
    qsort(p, m + 2, sizeof(long long), cmp);
    int k = m + 2;
    for (int gap = 2; gap < k; gap++)
        for (int i = 0; i + gap < k; i++) {
            int j = i + gap;
            long long best = -1;
            for (int x = i + 1; x < j; x++) {                   /* first cut at x */
                long long c = C[i][x] + C[x][j];
                if (best < 0 || c < best) best = c;
            }
            C[i][j] = best + p[j] - p[i];                       /* costs the piece */
        }
    printf("%lld\n", C[0][k - 1]);
    return 0;
}
