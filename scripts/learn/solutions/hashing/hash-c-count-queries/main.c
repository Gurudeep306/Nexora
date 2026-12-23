#include <stdio.h>
#include <stdlib.h>

typedef unsigned long long u64;
int cmp(const void *a, const void *b) {
    u64 x = *(const u64 *)a, y = *(const u64 *)b;
    return (x > y) - (x < y);
}
static int bound(const u64 *a, int n, u64 x, int upper) {
    int lo = 0, hi = n;
    while (lo < hi) { int m = (lo + hi) / 2; if (a[m] < x || (upper && a[m] == x)) lo = m + 1; else hi = m; }
    return lo;
}

int main(void) {
    int n, q;
    if (scanf("%d", &n) != 1) return 0;
    u64 *a = malloc(sizeof(u64) * n);
    for (int i = 0; i < n; i++) scanf("%llu", &a[i]);
    qsort(a, n, sizeof(u64), cmp);                     /* sorting cannot be attacked */
    scanf("%d", &q);
    while (q--) {
        u64 x;
        scanf("%llu", &x);
        printf("%d\n", bound(a, n, x, 1) - bound(a, n, x, 0));
    }
    return 0;
}
