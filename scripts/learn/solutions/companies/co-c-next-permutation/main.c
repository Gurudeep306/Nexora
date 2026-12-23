#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;            /* the decreasing tail starts at i+1 */
    if (i >= 0) {
        int j = n - 1;
        while (a[j] <= a[i]) j--;                      /* the smallest larger value in the tail */
        long long t = a[i]; a[i] = a[j]; a[j] = t;
    }
    for (int l = i + 1, r = n - 1; l < r; l++, r--) { long long t = a[l]; a[l] = a[r]; a[r] = t; }   /* reverse the tail */
    for (int t = 0; t < n; t++) printf(t ? " %lld" : "%lld", a[t]);
    printf("\n");
    free(a);
    return 0;
}
