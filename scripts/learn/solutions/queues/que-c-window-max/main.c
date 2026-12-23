#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    long long *a = malloc(sizeof(long long) * n);
    int *d = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int h = 0, t = 0;                                /* deque of indices d[h..t-1], values decreasing */
    for (int i = 0; i < n; i++) {
        while (h < t && a[d[t - 1]] <= a[i]) t--;   /* dominated: can never be the maximum */
        d[t++] = i;
        if (d[h] <= i - k) h++;                     /* the front left the window */
        if (i >= k - 1) printf(i + 1 == n ? "%lld\n" : "%lld ", a[d[h]]);
    }
    free(a); free(d);
    return 0;
}
