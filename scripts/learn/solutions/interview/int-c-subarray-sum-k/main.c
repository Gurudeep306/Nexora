#include <stdio.h>
#include <stdlib.h>

/* C has no hash map: sort the running totals and give each a rank, then count
   "how many earlier totals equal P - k" in an array indexed by rank. */
static int cmp(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n; long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    long long *P = malloc(sizeof(long long) * (n + 1)), *s = malloc(sizeof(long long) * (n + 1));
    P[0] = 0;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); P[i + 1] = P[i] + x; }
    for (int i = 0; i <= n; i++) s[i] = P[i];
    qsort(s, n + 1, sizeof(long long), cmp);
    int m = 0;
    for (int i = 0; i <= n; i++) if (i == 0 || s[i] != s[i - 1]) s[m++] = s[i];
    long long *seen = calloc(m, sizeof(long long)), cnt = 0;
    for (int j = 0; j <= n; j++) {
        long long want = P[j] - k;                  /* earlier totals that leave exactly k */
        int lo = 0, hi = m - 1;
        while (lo < hi) { int mid = (lo + hi) / 2; if (s[mid] < want) lo = mid + 1; else hi = mid; }
        if (m > 0 && s[lo] == want) cnt += seen[lo];
        lo = 0; hi = m - 1;
        while (lo < hi) { int mid = (lo + hi) / 2; if (s[mid] < P[j]) lo = mid + 1; else hi = mid; }
        seen[lo]++;                                 /* P[j] is now an earlier total */
    }
    printf("%lld\n", cnt);
    free(P); free(s); free(seen);
    return 0;
}
