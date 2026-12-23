#include <stdio.h>

static int n;
static long long total = 0, best, a[20];

static void go(int i, long long s) {           /* s = team A's total so far */
    if (i == n - 1) {
        long long d = total - 2 * s;
        if (d < 0) d = -d;
        if (d < best) best = d;
        return;
    }
    go(i + 1, s + a[i]);                        /* a[i] joins team A */
    go(i + 1, s);                               /* a[i] joins team B */
}

int main(void) {
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); total += a[i]; }
    best = total;
    go(0, 0);                                   /* a[n-1] always in team B */
    printf("%lld\n", best);
    return 0;
}
