#include <stdio.h>

static int n;
static long long T, best, a[20];

static void go(int i, long long sum) {
    long long d = sum > T ? sum - T : T - sum;
    if (d < best) best = d;
    if (sum - T >= best || i == n) return;     /* sums only grow: no better below */
    go(i + 1, sum + a[i]);                      /* take a[i] */
    go(i + 1, sum);                             /* skip a[i] */
}

int main(void) {
    scanf("%d %lld", &n, &T);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    best = T;                                   /* the empty subset */
    go(0, 0);
    printf("%lld\n", best);
    return 0;
}
