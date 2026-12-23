#include <stdio.h>

static int n;
static long long a[20];

static long long go(int i, long long left) {
    if (i == n) return left == 0;
    return go(i + 1, left)                 /* skip a[i] */
         + go(i + 1, left - a[i]);         /* take a[i] */
}

int main(void) {
    long long T;
    scanf("%d %lld", &n, &T);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    printf("%lld\n", go(0, T));
    return 0;
}
