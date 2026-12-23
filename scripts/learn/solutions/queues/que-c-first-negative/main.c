#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    long long *a = malloc(sizeof(long long) * n);
    int *q = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int h = 0, t = 0;                       /* indices of negatives in the window */
    for (int i = 0; i < n; i++) {
        if (a[i] < 0) q[t++] = i;
        if (h < t && q[h] <= i - k) h++;    /* slid out of the window */
        if (i >= k - 1) printf(i + 1 == n ? "%lld\n" : "%lld ", h < t ? a[q[h]] : 0LL);
    }
    free(a); free(q);
    return 0;
}
