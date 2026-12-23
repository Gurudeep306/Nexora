#include <stdio.h>
#include <stdlib.h>

#define LOG 18
static int *mx[LOG], *mn[LOG];

static int spread(int l, int r) {                 /* max - min of a[l..r], O(1) */
    int k = 31 - __builtin_clz(r - l + 1), s = r - (1 << k) + 1;
    int hi = mx[k][l] > mx[k][s] ? mx[k][l] : mx[k][s];
    int lo = mn[k][l] < mn[k][s] ? mn[k][l] : mn[k][s];
    return hi - lo;
}

int main(void) {
    int n;
    long long lim;
    if (scanf("%d %lld", &n, &lim) != 2) return 0;
    int K = 1;
    while ((1 << K) <= n) K++;
    for (int k = 0; k < K; k++) {
        mx[k] = malloc(n * sizeof(int));
        mn[k] = malloc(n * sizeof(int));
    }
    for (int i = 0; i < n; i++) { scanf("%d", &mx[0][i]); mn[0][i] = mx[0][i]; }
    for (int k = 1; k < K; k++)
        for (int i = 0; i + (1 << k) <= n; i++) {
            int j = i + (1 << (k - 1));
            mx[k][i] = mx[k - 1][i] > mx[k - 1][j] ? mx[k - 1][i] : mx[k - 1][j];
            mn[k][i] = mn[k - 1][i] < mn[k - 1][j] ? mn[k - 1][i] : mn[k - 1][j];
        }
    int best = 0, l = 0;
    for (int r = 0; r < n; r++) {
        while (spread(l, r) > lim) l++;           /* shrink until calm */
        if (r - l + 1 > best) best = r - l + 1;
    }
    printf("%d\n", best);
    return 0;
}
