#include <stdio.h>
#include <stdlib.h>

static int bound(const int *a, int n, int x, int upper) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x || (upper && a[mid] == x)) lo = mid + 1; else hi = mid;
    }
    return lo;
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    while (q--) {
        int x;
        scanf("%d", &x);
        int r = bound(a, n, x, 1), l = bound(a, n, x, 0);
        if (r > 0) printf("%d", a[r - 1]); else printf("none");
        if (l < n) printf(" %d\n", a[l]); else printf(" none\n");
    }
    free(a);
    return 0;
}
