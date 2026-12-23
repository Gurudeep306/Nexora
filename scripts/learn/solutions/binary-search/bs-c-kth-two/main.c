#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m, q;
    if (scanf("%d", &n) != 1) return 0;
    long long *A = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &A[i]);
    scanf("%d", &m);
    long long *B = malloc(sizeof(long long) * m);
    for (int i = 0; i < m; i++) scanf("%lld", &B[i]);
    if (n > m) { long long *tp = A; A = B; B = tp; int ti = n; n = m; m = ti; }
    const long long NEG = -4000000000000000000LL, POS = 4000000000000000000LL;
    scanf("%d", &q);
    while (q--) {
        int k;
        scanf("%d", &k);
        int lo = k - m > 0 ? k - m : 0, hi = k < n ? k : n;
        for (;;) {
            int i = (lo + hi) / 2, j = k - i;
            long long aL = i ? A[i - 1] : NEG, aR = i < n ? A[i] : POS;
            long long bL = j ? B[j - 1] : NEG, bR = j < m ? B[j] : POS;
            if (aL > bR) hi = i - 1;
            else if (bL > aR) lo = i + 1;
            else { printf("%lld\n", aL > bL ? aL : bL); break; }
        }
    }
    free(A);
    free(B);
    return 0;
}
