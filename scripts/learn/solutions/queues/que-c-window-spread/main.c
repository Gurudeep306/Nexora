#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    long long *a = malloc(sizeof(long long) * n);
    int *mx = malloc(sizeof(int) * n), *mn = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int xh = 0, xt = 0, nh = 0, nt = 0;       /* mx: decreasing values, mn: increasing values */
    long long total = 0;
    for (int i = 0; i < n; i++) {
        while (xh < xt && a[mx[xt - 1]] <= a[i]) xt--;
        while (nh < nt && a[mn[nt - 1]] >= a[i]) nt--;
        mx[xt++] = i;
        mn[nt++] = i;
        if (mx[xh] <= i - k) xh++;
        if (mn[nh] <= i - k) nh++;
        if (i >= k - 1) total += a[mx[xh]] - a[mn[nh]];
    }
    printf("%lld\n", total);
    free(a); free(mx); free(mn);
    return 0;
}
