#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long* a = malloc(sizeof(long long) * n);
    for (int k = 0; k < n; k++) scanf("%lld", &a[k]);
    int i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;       /* skip the decreasing tail */
    if (i >= 0) {
        int j = n - 1;
        while (a[j] <= a[i]) j--;                 /* smallest bigger value in the tail */
        long long t = a[i]; a[i] = a[j]; a[j] = t;
    }
    for (int l = i + 1, r = n - 1; l < r; l++, r--) { long long t = a[l]; a[l] = a[r]; a[r] = t; }
    for (int k = 0; k < n; k++) printf(k ? " %lld" : "%lld", a[k]);
    putchar('\n');
    free(a);
    return 0;
}
