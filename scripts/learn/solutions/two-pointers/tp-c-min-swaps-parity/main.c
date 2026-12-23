#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int lo = 0, hi = n - 1, swaps = 0;
    while (lo < hi) {
        while (lo < hi && a[lo] % 2 == 0) lo++;
        while (lo < hi && a[hi] % 2 != 0) hi--;
        if (lo < hi) { int t = a[lo]; a[lo] = a[hi]; a[hi] = t; swaps++; }
    }
    printf("%d\n", swaps);
    return 0;
}
