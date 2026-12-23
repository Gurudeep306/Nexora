#include <stdio.h>
#include <stdlib.h>

static long long *a;

static int find(int n, long long x) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;
        if (a[lo] <= a[mid]) {                                /* left half is sorted */
            if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
        } else {                                              /* right half is sorted */
            if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
        }
    }
    return -1;
}

int main(void) {
    int n, q;
    if (scanf("%d", &n) != 1) return 0;
    a = malloc(n * sizeof *a);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    scanf("%d", &q);
    while (q--) { long long x; scanf("%lld", &x); printf("%d\n", find(n, x)); }
    free(a);
    return 0;
}
