#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d", &n) != 1) return 0;
    long long *A = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &A[i]);
    scanf("%d", &m);
    long long *B = malloc(sizeof(long long) * m);
    for (int i = 0; i < m; i++) scanf("%lld", &B[i]);
    if (n > m) { long long *tp = A; A = B; B = tp; int ti = n; n = m; m = ti; }
    const long long NEG = -4000000000000000000LL, POS = 4000000000000000000LL;
    int half = (n + m + 1) / 2, lo = 0, hi = n;
    long long t = 0;
    while (lo <= hi) {
        int i = (lo + hi) / 2, j = half - i;
        long long aL = i ? A[i - 1] : NEG, aR = i < n ? A[i] : POS;
        long long bL = j ? B[j - 1] : NEG, bR = j < m ? B[j] : POS;
        if (aL > bR) hi = i - 1;
        else if (bL > aR) lo = i + 1;
        else {
            long long L = aL > bL ? aL : bL, R = aR < bR ? aR : bR;
            t = (n + m) % 2 ? 2 * L : L + R;
            break;
        }
    }
    if (t % 2 == 0) printf("%lld\n", t / 2);
    else printf("%s%lld.5\n", t < 0 ? "-" : "", (t < 0 ? -t : t) / 2);
    free(A);
    free(B);
    return 0;
}
