#include <stdio.h>

static long long m[305][305];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int r = 0; r < n; r++) for (int c = 0; c < n; c++) scanf("%lld", &m[r][c]);
    for (int r = 0; r < n; r++)
        for (int c = r + 1; c < n; c++) { long long t = m[r][c]; m[r][c] = m[c][r]; m[c][r] = t; }   /* transpose */
    for (int r = 0; r < n; r++)
        for (int i = 0, j = n - 1; i < j; i++, j--) { long long t = m[r][i]; m[r][i] = m[r][j]; m[r][j] = t; }   /* mirror */
    for (int r = 0; r < n; r++) for (int c = 0; c < n; c++) printf("%lld%c", m[r][c], c + 1 < n ? ' ' : '\n');
    return 0;
}
