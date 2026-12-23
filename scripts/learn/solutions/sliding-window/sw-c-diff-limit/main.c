#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long lim;
    if (scanf("%d %lld", &n, &lim) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int *mx = malloc(sizeof(int) * n), *mn = malloc(sizeof(int) * n);
    int xh = 0, xt = 0, nh = 0, nt = 0, l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        while (xt > xh && a[mx[xt - 1]] <= a[r]) xt--;
        mx[xt++] = r;
        while (nt > nh && a[mn[nt - 1]] >= a[r]) nt--;
        mn[nt++] = r;
        while (a[mx[xh]] - a[mn[nh]] > lim) {
            l++;
            if (mx[xh] < l) xh++;
            if (mn[nh] < l) nh++;
        }
        if (r - l + 1 > best) best = r - l + 1;
    }
    printf("%d\n", best);
    return 0;
}
