#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long p = a[0];
    int i = -1, j = n;
    for (;;) {
        do j--; while (a[j] > p);
        do i++; while (a[i] < p);
        if (i < j) { long long t = a[i]; a[i] = a[j]; a[j] = t; }
        else break;
    }
    printf("%d\n", j);
    for (int k = 0; k < n; k++) printf(k ? " %lld" : "%lld", a[k]);
    printf("\n");
    return 0;
}
