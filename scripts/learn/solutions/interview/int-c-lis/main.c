#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *tails = malloc(sizeof(long long) * n);   /* smallest end of a run of each length */
    int len = 0;
    for (int i = 0; i < n; i++) {
        long long x; scanf("%lld", &x);
        int lo = 0, hi = len;                            /* first tail >= x */
        while (lo < hi) { int mid = (lo + hi) / 2; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
        tails[lo] = x;                                   /* a smaller ending, or a longer run */
        if (lo == len) len++;
    }
    printf("%d\n", len);
    free(tails);
    return 0;
}
