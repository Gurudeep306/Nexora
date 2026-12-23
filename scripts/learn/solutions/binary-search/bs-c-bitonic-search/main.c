#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1; else hi = mid;
    }
    int p = lo;
    while (q--) {
        int x;
        scanf("%d", &x);
        int ans = -1;
        lo = 0; hi = p;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == x) { ans = mid; break; }
            if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
        }
        if (ans < 0) {
            lo = p + 1; hi = n - 1;
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (a[mid] == x) { ans = mid; break; }
                if (a[mid] > x) lo = mid + 1; else hi = mid - 1;
            }
        }
        printf("%d\n", ans);
    }
    free(a);
    return 0;
}
