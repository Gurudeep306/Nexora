#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long lim;
    scanf("%d %lld", &n, &lim);
    long long *a = malloc(sizeof(long long) * n);
    int *mx = malloc(sizeof(int) * n), *mn = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int xh = 0, xt = 0, nh = 0, nt = 0;            /* mx: decreasing values, mn: increasing values */
    int lo = 0, best = 0;
    for (int hi = 0; hi < n; hi++) {
        while (xh < xt && a[mx[xt - 1]] <= a[hi]) xt--;
        while (nh < nt && a[mn[nt - 1]] >= a[hi]) nt--;
        mx[xt++] = hi;
        mn[nt++] = hi;
        while (a[mx[xh]] - a[mn[nh]] > lim) {      /* too wide: shrink from the left */
            lo++;
            if (mx[xh] < lo) xh++;
            if (mn[nh] < lo) nh++;
        }
        if (hi - lo + 1 > best) best = hi - lo + 1;
    }
    printf("%d\n", best);
    free(a); free(mx); free(mn);
    return 0;
}
