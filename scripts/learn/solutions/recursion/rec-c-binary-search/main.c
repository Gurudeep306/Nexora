#include <stdio.h>
#include <stdlib.h>

long long *a;

int find(int lo, int hi, long long x) {
    if (lo > hi) return -1;                     /* empty range: not here */
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid;
    if (x < a[mid]) return find(lo, mid - 1, x);
    return find(mid + 1, hi, x);
}

int main(void) {
    int n, q;
    if (scanf("%d", &n) != 1) return 0;
    a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    scanf("%d", &q);
    for (int i = 0; i < q; i++) {
        long long x;
        scanf("%lld", &x);
        printf("%d%c", find(0, n - 1, x), i + 1 < q ? ' ' : '\n');
    }
    free(a);
    return 0;
}
