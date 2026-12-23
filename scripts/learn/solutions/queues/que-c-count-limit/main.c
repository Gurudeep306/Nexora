#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long lim;
    scanf("%d %lld", &n, &lim);
    long long *a = malloc(sizeof(long long) * n);
    int *mx = malloc(sizeof(int) * n), *mn = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int xh = 0, xt = 0, nh = 0, nt = 0, lo = 0;    /* mx: decreasing values, mn: increasing values */
    long long total = 0;
    for (int hi = 0; hi < n; hi++) {
        while (xh < xt && a[mx[xt - 1]] <= a[hi]) xt--;
        while (nh < nt && a[mn[nt - 1]] >= a[hi]) nt--;
        mx[xt++] = hi;
        mn[nt++] = hi;
        while (a[mx[xh]] - a[mn[nh]] > lim) {
            lo++;
            if (mx[xh] < lo) xh++;
            if (mn[nh] < lo) nh++;
        }
        total += hi - lo + 1;                      /* every start from lo to hi is valid */
    }
    printf("%lld\n", total);
    free(a); free(mx); free(mn);
    return 0;
}
