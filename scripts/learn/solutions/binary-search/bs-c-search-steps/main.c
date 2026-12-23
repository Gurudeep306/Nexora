#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    while (q--) {
        int x;
        scanf("%d", &x);
        int lo = 0, hi = n - 1, first = 1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            printf(first ? "%d" : " %d", mid);
            first = 0;
            if (a[mid] == x) break;
            if (a[mid] < x) lo = mid + 1;
            else hi = mid - 1;
        }
        putchar('\n');
    }
    free(a);
    return 0;
}
